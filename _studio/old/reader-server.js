// SQUID — static site + read-only API. Every number is read from Ink; this server holds no funds and no keys.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', 'client');
const PORT = process.env.PORT || 8400;
const NET = process.env.CHAIN === 'sepolia'
  ? { chainId: 763373, name: 'Ink Sepolia', rpc: 'https://rpc-gel-sepolia.inkonchain.com', explorer: 'https://explorer-sepolia.inkonchain.com' }
  : { chainId: 57073, name: 'Ink', rpc: 'https://rpc-gel.inkonchain.com', explorer: 'https://explorer.inkonchain.com' };
const CHAIN = { ...NET, rpc: process.env.RPC_URL || NET.rpc, chainId: Number(process.env.CHAIN_ID || NET.chainId) };
const RESERVE = (process.env.RESERVE_ADDR || '').toLowerCase();
let SQUID = (process.env.SQUID_ADDR || '').toLowerCase();

const config = () => ({
  chain: CHAIN, chainId: CHAIN.chainId, rpcUrl: CHAIN.rpc, explorer: CHAIN.explorer,
  reserve: RESERVE, squid: SQUID, mint: SQUID,
  x: process.env.X_URL || 'https://x.com/SquidOHMInk',
  github: process.env.GITHUB_URL || 'https://github.com/SquidOnInk/squid',
});

// ---------- JSON-RPC ----------
let rid = 0;
async function rpc(method, params) {
  const r = await fetch(CHAIN.rpc, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: ++rid, method, params }) });
  const j = await r.json(); if (j.error) throw new Error(j.error.message); return j.result;
}
const pad = (h) => String(h).replace(/^0x/, '').padStart(64, '0');
const enc = (sel, ...a) => '0x' + sel + a.map((x) => pad(typeof x === 'bigint' ? x.toString(16) : x)).join('');
const callRaw = (to, data) => rpc('eth_call', [{ to, data }, 'latest']);
const call = (to, data) => callRaw(to, data).then((h) => BigInt(!h || h === '0x' ? 0 : h));
const S = {
  staked: '0b76619b', free: '1370128e', rate: '2c4e722e', index: '2986c0e5', epochNumber: 'f4145a83', nextEpoch: 'aea0e78b',
  bondOwed: '9233bcaa', bondsOpen: '4b58c535', bondPrice: 'd7ccfb0b', discountBps: '6c1f5633', vestSeconds: '8f77b8c8',
  maxPayout: 'e0176de8', priceUpdatedAt: 'b11c4eec', squid: '2e10d36c', treasury: '61d027b3', nextReward: '6da4fe26',
  balanceOf: '70a08231', claimable: '402914f5', totalSupply: '18160ddd', bondsOf: '9570370f',
};
const T = {
  stake: '0x1449c6dd7851abc30abf37f57715f492010519147cc2652fbc38202c18a6ee90',
  unstake: '0x7fc4727e062e336010f2c282598ef5f14facb3de68cf8195c2f23e1454b2b74e',
  bond: '0xc579ae8f1f1c8088cfef60c0d3a6a4c68b47eae33a2546e5c1fa54a3d82e6829',
  claim: '0xd8138f8a3f377c5259ca548e70e4c2de94f129f5a11036a15b69513cba2b426a',
};
const num = (b) => Number(b) / 1e18;
const addr = (topic) => '0x' + topic.slice(-40);

// ---------- event index: stakers + tape ----------
const holders = new Set(); let tape = []; let cursor = null; const tsCache = new Map();
async function blockTs(n) { if (tsCache.has(n)) return tsCache.get(n); const b = await rpc('eth_getBlockByNumber', ['0x' + n.toString(16), false]); const t = Number(BigInt(b.timestamp)); if (tsCache.size > 2000) tsCache.clear(); tsCache.set(n, t); return t; }
async function scanLogs(head) {
  if (cursor == null) cursor = process.env.DEPLOY_BLOCK ? Number(process.env.DEPLOY_BLOCK) : Math.max(0, head - 200000);
  const STEP = 10000;
  while (cursor <= head) {
    const to = Math.min(head, cursor + STEP - 1);
    const logs = await rpc('eth_getLogs', [{ address: RESERVE, fromBlock: '0x' + cursor.toString(16), toBlock: '0x' + to.toString(16), topics: [[T.stake, T.unstake, T.bond, T.claim]] }]);
    for (const l of logs) {
      const who = addr(l.topics[1]), d = l.data.slice(2);
      const w0 = BigInt('0x' + d.slice(0, 64)), w1 = d.length >= 128 ? BigInt('0x' + d.slice(64, 128)) : 0n;
      let type, amount, eth;
      if (l.topics[0] === T.stake) { type = 'stake'; amount = num(w0); holders.add(who); }
      else if (l.topics[0] === T.unstake) { type = 'unstake'; amount = num(w0); }
      else if (l.topics[0] === T.bond) { type = 'bond'; amount = num(w1); eth = num(w0); }
      else { type = 'claim'; amount = num(w0); }
      tape.unshift({ type, w: who.slice(0, 6) + '…' + who.slice(-4), amount, eth, block: Number(BigInt(l.blockNumber)), tx: l.transactionHash });
    }
    cursor = to + 1;
  }
  tape = tape.slice(0, 40);
  for (const e of tape) if (!e.t) { try { e.t = (await blockTs(e.block)) * 1000; } catch (_) {} }
}

// ---------- prices (best effort, cached) ----------
const px = { eth: 0, squid: 0, mcap: 0, at: 0 };
async function prices() {
  if (Date.now() - px.at < 30000) return px;
  px.at = Date.now();
  try { const j = await (await fetch('https://api.coinbase.com/v2/prices/ETH-USD/spot')).json(); px.eth = +j.data.amount || px.eth; } catch (_) {}
  if (SQUID && CHAIN.chainId === 57073) {
    try { const j = await (await fetch('https://api.dexscreener.com/latest/dex/tokens/' + SQUID)).json(); const p = (j.pairs || []).filter((x) => x.chainId === 'ink').sort((a, b) => ((b.liquidity || {}).usd || 0) - ((a.liquidity || {}).usd || 0))[0]; if (p) { px.squid = +p.priceUsd || 0; px.mcap = +(p.marketCap || p.fdv) || 0; } } catch (_) {}
  }
  return px;
}

// ---------- metrics ----------
let M = null, mAt = 0, busy = null;
async function metrics() {
  if (M && Date.now() - mAt < 5000) return M;
  if (busy) return busy;
  busy = (async () => {
    if (!RESERVE) { M = { live: false, chain: CHAIN.name }; mAt = Date.now(); return M; }
    if (!SQUID) SQUID = '0x' + (await call(RESERVE, '0x' + S.squid)).toString(16).padStart(40, '0');
    const keys = ['staked', 'free', 'rate', 'index', 'epochNumber', 'nextEpoch', 'bondOwed', 'bondsOpen', 'bondPrice', 'discountBps', 'vestSeconds', 'maxPayout', 'priceUpdatedAt', 'treasury', 'nextReward'];
    const [vals, blk, held, supply, P] = await Promise.all([
      Promise.all(keys.map((k) => call(RESERVE, '0x' + S[k]))),
      rpc('eth_getBlockByNumber', ['latest', false]),
      call(SQUID, enc(S.balanceOf, RESERVE)), call(SQUID, '0x' + S.totalSupply), prices(),
    ]);
    const v = {}; keys.forEach((k, i) => (v[k] = vals[i]));
    const now = Number(BigInt(blk.timestamp)), head = Number(BigInt(blk.number));
    const treasury = '0x' + v.treasury.toString(16).padStart(40, '0');
    const treEth = num(BigInt(await rpc('eth_getBalance', [treasury, 'latest'])));
    try { await scanLogs(head); } catch (e) { console.error('logs', e.message); }
    const list = [...holders].slice(0, 300);
    const bals = await Promise.all(list.map((a) => call(RESERVE, enc(S.balanceOf, a)).then(num).catch(() => 0)));
    const board = list.map((a, i) => ({ a, staked: bals[i] })).filter((x) => x.staked > 0).sort((a, b) => b.staked - a.staked);
    const rate = Number(v.rate) / 1e6, rebaseSec = 8 * 3600;
    const staked = num(v.staked), free = num(v.free), perEpoch = staked * rate, sup = num(supply);
    const bondPerEth = num(v.bondPrice), disc = Number(v.discountBps) / 10000;
    const fresh = now <= Number(v.priceUpdatedAt) + 86400;
    M = {
      live: true, chain: CHAIN.name, block: head, now,
      reserve: RESERVE, mint: SQUID, treasuryAddr: treasury,
      rate, rebaseSec, apy: (Math.pow(1 + rate, 1095) - 1) * 100,
      index: num(v.index), epoch: Number(v.epochNumber), nextRebaseIn: Math.max(0, Number(v.nextEpoch) - now),
      totalStaked: staked, free, held: num(held), bondOwed: num(v.bondOwed), nextReward: num(v.nextReward),
      supply: sup, stakingRatio: sup ? staked / sup : 0,
      runwayDays: perEpoch > 0 ? (free / perEpoch) * rebaseSec / 86400 : null,
      treasuryEth: treEth, treasury: treEth * px.eth, ethUsd: P.eth,
      price: P.squid, marketCap: P.mcap || P.squid * sup,
      bonds: [{ id: 'eth', name: 'ETH', open: v.bondsOpen === 1n && fresh, discount: disc, squidPerEth: bondPerEth, marketPerEth: bondPerEth * (1 - disc),
        price: bondPerEth && P.eth ? P.eth / bondPerEth : 0, assetUsd: P.eth, vestDays: Number(v.vestSeconds) / 86400, maxPayout: num(v.maxPayout) }],
      stakers: board.length,
      leaderboard: board.slice(0, 8).map((x) => ({ wallet: x.a.slice(0, 6) + '…' + x.a.slice(-4), staked: x.staked, share: staked ? x.staked / staked : 0 })),
      tape: tape.slice(0, 25),
    };
    mAt = Date.now(); return M;
  })().finally(() => (busy = null));
  return busy;
}

async function account(w) {
  if (!RESERVE || !/^0x[0-9a-fA-F]{40}$/.test(w)) return { error: 'bad wallet' };
  const m = await metrics(); w = w.toLowerCase();
  const [st, bal, cl, raw] = await Promise.all([call(RESERVE, enc(S.balanceOf, w)), call(SQUID, enc(S.balanceOf, w)), call(RESERVE, enc(S.claimable, w)), callRaw(RESERVE, enc(S.bondsOf, w))]);
  const d = raw.slice(2), n = d.length >= 128 ? Number(BigInt('0x' + d.slice(64, 128))) : 0, bonds = [];
  for (let i = 0; i < n && i < 100; i++) {
    const o = 128 + i * 256, g = (k) => BigInt('0x' + d.slice(o + k * 64, o + k * 64 + 64));
    const payout = num(g(0)), claimed = num(g(1)), start = Number(g(2)), end = Number(g(3));
    const pct = end > start ? Math.min(1, Math.max(0, (m.now - start) / (end - start))) : 1;
    if (claimed < payout) bonds.push({ market: 'ETH', payout, claimed, pct, claimable: Math.max(0, payout * pct - claimed), end });
  }
  return { staked: num(st), index: m.index, wallet: num(bal), claimable: num(cl), bonds };
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.ico': 'image/x-icon' };
const json = (res, o, code = 200) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(o)); };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname === '/api/config') return json(res, config());
    if (url.pathname === '/api/metrics') return json(res, await metrics());
    if (url.pathname === '/api/account') return json(res, await account(url.searchParams.get('w') || ''));
  } catch (e) { return json(res, { error: e.message }, 502); }
  let p = url.pathname;
  if (p === '/') p = '/landing.html';
  else if (p === '/app') p = '/index.html';
  else if (p === '/docs') p = '/docs.html';
  else if (p.startsWith('/client/')) p = p.slice(7);
  const file = path.normalize(path.join(ROOT, p));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404, { 'content-type': 'text/plain' }); return res.end('not found'); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(buf);
  });
}).listen(PORT, () => console.log(`SQUID on http://localhost:${PORT} (${CHAIN.name})`));
