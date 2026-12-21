// SQUID front end: reads SquidReserve over JSON-RPC, writes through the injected wallet. No libraries.
const SEL = {
  staked: '0b76619b', free: '1370128e', rate: '2c4e722e', index: '2986c0e5', epochNumber: 'f4145a83', nextEpoch: 'aea0e78b',
  bondOwed: '9233bcaa', bondsOpen: '4b58c535', bondPrice: 'd7ccfb0b', discountBps: '6c1f5633', vestSeconds: '8f77b8c8',
  maxPayout: 'e0176de8', priceUpdatedAt: 'b11c4eec', squid: '2e10d36c',
  balanceOf: '70a08231', claimable: '402914f5', allowance: 'dd62ed3e', approve: '095ea7b3',
  stake: 'a694fc3a', unstake: '2e17de78', unstakeAll: '35322f37', bond: '9940686e', claim: '4e71d92d', rebase: 'af14052c',
};
const $ = (id) => document.getElementById(id);
let C, me = null, S = {};

const pad = (h) => h.replace(/^0x/, '').padStart(64, '0');
const enc = (sel, ...args) => '0x' + sel + args.map((a) => pad(typeof a === 'bigint' ? a.toString(16) : a)).join('');
const toWei = (s, d = 18) => { s = String(s).trim(); if (!/^\d*\.?\d*$/.test(s) || !s || s === '.') return 0n; const [i, f = ''] = s.split('.'); return BigInt(i || 0) * 10n ** BigInt(d) + BigInt((f + '0'.repeat(d)).slice(0, d) || 0); };
const fmt = (w, dp = 2) => { const n = Number(w) / 1e18; return n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n.toLocaleString(undefined, { maximumFractionDigits: dp }); };
const toast = (m) => { const t = $('toast'); t.textContent = m; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), 5000); };

async function rpc(method, params) {
  const r = await fetch(C.chain.rpc, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) });
  const j = await r.json(); if (j.error) throw new Error(j.error.message); return j.result;
}
const call = (to, data) => rpc('eth_call', [{ to, data }, 'latest']).then((h) => BigInt(h === '0x' ? 0 : h));

async function load() {
  C = await (await fetch('/api/config')).json();
  if (C.x) { $('xlink').href = C.x; $('xlink').hidden = false; }
  if (C.github) { $('ghlink').href = C.github; $('ghlink').hidden = false; }
  if (!C.reserve) { $('status').textContent = 'The reserve contract is not deployed yet. Numbers appear here the block it is.'; disable(true); return; }
  $('reserve-link').href = `${C.chain.explorer}/address/${C.reserve}`;
  if (!C.squid) C.squid = '0x' + (await call(C.reserve, '0x' + SEL.squid)).toString(16).padStart(40, '0');
  $('foot-ca').textContent = 'CA ' + C.squid;
  await refresh(); setInterval(refresh, 15000);
}

async function refresh() {
  try {
    const keys = ['staked', 'free', 'rate', 'index', 'epochNumber', 'nextEpoch', 'bondOwed', 'bondsOpen', 'bondPrice', 'discountBps', 'vestSeconds', 'maxPayout', 'priceUpdatedAt'];
    const vals = await Promise.all(keys.map((k) => call(C.reserve, '0x' + SEL[k])));
    keys.forEach((k, i) => (S[k] = vals[i]));
    S.held = await call(C.squid, enc(SEL.balanceOf, C.reserve));
    const now = Number(BigInt((await rpc("eth_getBlockByNumber", ["latest", false])).timestamp));
    const r = Number(S.rate) / 1e6;
    $('m-staked').textContent = fmt(S.staked); $('m-free').textContent = fmt(S.free);
    $('m-rate').textContent = (r * 100).toFixed(2) + '%';
    $('m-apy').textContent = r ? Math.round((Math.pow(1 + r, 1095) - 1) * 100).toLocaleString() + '%' : '—';
    $('m-index').textContent = (Number(S.index) / 1e18).toFixed(4);
    const left = Math.max(0, Number(S.nextEpoch) - now);
    $('m-epoch').textContent = `#${S.epochNumber} · ${Math.floor(left / 3600)}h ${Math.floor((left % 3600) / 60)}m`;
    $('m-owed').textContent = fmt(S.bondOwed); $('m-held').textContent = fmt(S.held);
    $('status').textContent = `Live from ${C.chain.name} (chain ${C.chain.chainId}), refreshed every 15s.`;
    const fresh = now <= Number(S.priceUpdatedAt) + 86400;
    S.bondLive = S.bondsOpen === 1n && fresh;
    $('b-open').textContent = S.bondLive ? 'open' : 'closed';
    $('b-price').textContent = S.bondPrice ? fmt(S.bondPrice, 0) + ' / ETH' : '—';
    $('b-disc').textContent = (Number(S.discountBps) / 100).toFixed(1) + '%';
    $('b-vest').textContent = (Number(S.vestSeconds) / 86400).toFixed(1) + 'd';
    quote();
    if (me) {
      S.wallet = await call(C.squid, enc(SEL.balanceOf, me));
      S.mine = await call(C.reserve, enc(SEL.balanceOf, me));
      S.claim = await call(C.reserve, enc(SEL.claimable, me));
      $('u-wallet').textContent = fmt(S.wallet); $('u-staked').textContent = fmt(S.mine); $('b-claim').textContent = fmt(S.claim);
    }
  } catch (e) { $('status').textContent = 'Could not reach the Ink RPC: ' + e.message; }
}

function quote() { const w = toWei($('bond-amt').value); $('b-quote').textContent = S.bondPrice && w ? fmt((w * S.bondPrice) / 10n ** 18n) : '—'; }
function disable(on) { document.querySelectorAll('.sheet button').forEach((b) => (b.disabled = on)); }

async function connect() {
  if (!window.ethereum) return toast('No wallet found. Install a browser wallet (Rabby, MetaMask, Kraken Wallet).');
  [me] = await ethereum.request({ method: 'eth_requestAccounts' });
  const hex = '0x' + C.chain.chainId.toString(16);
  try { await ethereum.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: hex }] }); }
  catch (e) {
    if (e.code !== 4902) throw e;
    await ethereum.request({ method: 'wallet_addEthereumChain', params: [{ chainId: hex, chainName: C.chain.name, rpcUrls: [C.chain.rpc], nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 }, blockExplorerUrls: [C.chain.explorer] }] });
  }
  $('connect').textContent = me.slice(0, 6) + '…' + me.slice(-4);
  refresh();
}

async function send(to, data, value = 0n, label = 'Transaction') {
  if (!me) await connect(); if (!me) return;
  try {
    const hash = await ethereum.request({ method: 'eth_sendTransaction', params: [{ from: me, to, data, value: '0x' + value.toString(16) }] });
    toast(`${label} sent. Waiting for Ink…`);
    for (let i = 0; i < 60; i++) { const rc = await rpc('eth_getTransactionReceipt', [hash]); if (rc) { toast(rc.status === '0x1' ? `${label} confirmed.` : `${label} reverted.`); break; } await new Promise((r) => setTimeout(r, 1500)); }
    refresh();
  } catch (e) { toast(e.message || String(e)); }
}

$('connect').onclick = () => connect().catch((e) => toast(e.message));
$('bond-amt').oninput = quote;
document.querySelector('[data-max="wallet"]').onclick = () => { if (S.wallet) $('stake-amt').value = (Number(S.wallet) / 1e18).toString(); };
$('do-stake').onclick = async () => {
  const w = toWei($('stake-amt').value); if (!w) return toast('Enter an amount.');
  if (!me) await connect();
  const a = await call(C.squid, enc(SEL.allowance, me, C.reserve));
  if (a < w) await send(C.squid, enc(SEL.approve, C.reserve, (1n << 256n) - 1n), 0n, 'Approval');
  send(C.reserve, enc(SEL.stake, w), 0n, 'Stake');
};
$('do-unstake').onclick = () => { const w = toWei($('stake-amt').value); if (!w) return toast('Enter an amount.'); send(C.reserve, enc(SEL.unstake, w), 0n, 'Unstake'); };
$('do-unstake-all').onclick = () => send(C.reserve, enc(SEL.unstakeAll), 0n, 'Unstake');
$('do-bond').onclick = () => {
  if (!S.bondLive) return toast('Bonds are closed right now.');
  const w = toWei($('bond-amt').value); if (!w) return toast('Enter ETH.');
  const min = (w * S.bondPrice / 10n ** 18n) * 99n / 100n; // 1% slippage guard
  send(C.reserve, enc(SEL.bond, min), w, 'Bond');
};
$('do-claim').onclick = () => send(C.reserve, enc(SEL.claim), 0n, 'Claim');

load();
