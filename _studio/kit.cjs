// SQUID brand kit: pfp, banner, share image and graphics.  node _studio/kit.cjs [name]
'use strict';
const fs = require('fs'), path = require('path'), { open } = require('./cdp.cjs'), { P, MARK, SQUID, SEAL, HEAD, DRAW, FOOT, grow } = require('./lib.cjs');
const OUT = path.join(__dirname, '..', 'brand'), SRC = path.join(__dirname, 'kit'); fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(SRC, { recursive: true });
const url = (f) => 'file:///' + f.split(path.sep).join('/'), W = 1600, H = 900;
const LEFT = 'linear-gradient(90deg,rgba(246,243,255,.97) 30%,rgba(246,243,255,.78) 58%,rgba(246,243,255,.1))', FULL = 'rgba(246,243,255,.86)';
const page = (w, h, o, body, shade = LEFT) => HEAD(w, h) + `<canvas class="bg" id="bg"></canvas><div class="sh" style="background:${shade}"></div>` + body +
  `<script>${DRAW}const c=document.getElementById('bg');c.width=${w};c.height=${h};INK.draw(c.getContext('2d'),${w},${h},${JSON.stringify(o)},${o.t == null ? 4 : o.t});document.fonts.ready.then(()=>{window.__ready=true;});</script></body></html>`;
const chip = (t) => `<div class="chip" style="left:70px;top:66px"><i></i>${t}</div>`;
const h = (t, top, size = 100, w = 1250) => `<div class="h" style="left:70px;top:${top}px;width:${w}px;font-size:${size}px">${t}</div>`;
const p = (t, top, w = 800, size = 30) => `<div class="p" style="left:70px;top:${top}px;width:${w}px;font-size:${size}px">${t}</div>`;
const pan = (l, t, w, hh, inner, cls = '') => `<div class="pan ${cls}" style="left:${l}px;top:${t}px;width:${w}px;height:${hh}px">${inner}</div>`;
const col = (inner, pad = 30) => `<div style="padding:${pad}px;height:100%;display:flex;flex-direction:column;justify-content:space-between">${inner}</div>`;
const lbl = (t, c) => `<span class="lbl"${c ? ` style="color:${c}"` : ''}>${t}</span>`;
const big = (n, sz = 88, c = '') => `<div class="num" style="font-size:${sz}px;${c ? 'color:' + c : ''}">${n}</div>`;
const sub = (t, c) => `<div style="font-size:20px;font-weight:500;color:${c || P.ink2}">${t}</div>`;
const art = (s = 520, r = 90, t = 170) => `<div style="position:absolute;right:${r}px;top:${t}px">${SQUID(s)}</div>`;
const F = { x: 0.8, y: 0.5 };
const n0 = (x) => Math.round(x).toLocaleString('en-US'), n1 = (x) => x.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const APY = Math.round((Math.pow(1.003, 1095) - 1) * 100).toLocaleString('en-US');

const G = {
  'squid-pfp': [800, 800, () => HEAD(800, 800) + `<div style="position:absolute;inset:0;background:${P.violet}"></div><div style="position:absolute;left:110px;top:90px">${SQUID(580, '#fff', P.violet)}</div><script>window.__ready=true</script></body></html>`],
  'squid-banner': [1500, 500, () => page(1500, 500, { x: 0.82, y: 0.5, n: 8, spread: 1.1 }, `<div class="h" style="left:70px;top:100px;font-size:104px;width:1000px">Ink that <em>spreads</em><br>while you sleep.</div><div class="p" style="left:74px;top:340px;font-size:27px;width:860px">The OHM fork of Ink. Stake, rebase every 8 hours, bond ETH.</div><div class="fr" style="left:74px;bottom:40px">squidink.finance · <b>$SQUID</b></div><div style="position:absolute;right:110px;top:70px">${SQUID(330)}</div>`)],
  'squid-og': [1200, 630, () => page(1200, 630, { x: 0.82, y: 0.5, n: 8 }, `<div class="chip" style="left:60px;top:56px"><i></i>OHM fork · Ink chain</div><div class="h" style="left:60px;top:120px;font-size:84px;width:760px">Ink that <em>spreads</em> while you sleep.</div><div class="p" style="left:62px;top:430px;font-size:26px;width:640px">Stake $SQUID, compound every 8 hours. Bond ETH at a discount. Treasury coverage live.</div><div class="ft" style="left:60px;bottom:40px;font-size:30px">${MARK(44)}SQUID</div><div style="position:absolute;right:40px;top:120px">${SQUID(380)}</div>`)],
  'squid-g01-keyart': [W, H, () => page(W, H, F, chip('OHM fork · Ink chain 57073') + h('Ink that <em>spreads</em><br>while you sleep.', 160, 112, 900) + p('SQUID is the (3,3) reserve of Ink. Stake for sSQUID that compounds three times a day. Bond ETH below market.', 590, 760, 31) + art(500, 80, 150) + FOOT())],
  'squid-g02-name': [W, H, () => page(W, H, F, chip('The name') + h('Squids make ink.<br><em>We build on it.</em>', 170, 110, 1100) + p('Ink is Kraken\'s L2. SQUID is its OHM fork: the reserve that spreads across the chain one rebase at a time.', 470, 820, 31) + art(500, 80, 150) + FOOT())],
  'squid-g03-how': [W, H, () => page(W, H, F, chip('How it works') + h('Stake. Rebase. <em>Bond.</em>', 160, 100) +
    [['Stake', 'Send SQUID to the treasury on Ink. Your stake grows with the index.'], ['Rebase', 'Every 8 hours the index rises 0.3%. Your balance rises with it.'], ['Bond', 'Pay ETH, get SQUID below market, vesting over 5 days.']].map(([a, b], i) => pan(70 + i * 495, 360, 460, 380, col(`<span>${SEAL('一二三'[i], 64)}</span>` + big(a, 72) + `<div style="font-size:23px;font-weight:500;line-height:1.4;color:${P.ink2}">${b}</div>`, 34), i === 1 ? 'on' : '')).join('') + FOOT(), FULL)],
  'squid-g04-rebase': [W, H, () => page(W, H, F, chip('Rebase') + h('Three paydays <em>a day.</em>', 160, 104) +
    [['00:00', 'UTC'], ['08:00', 'UTC'], ['16:00', 'UTC']].map(([a, b], i) => pan(70 + i * 330, 380, 300, 220, col(lbl('Epoch ' + (i + 1)) + big(a, 76, i === 0 ? P.violet : '') + sub(b), 28))).join('') +
    p('Anyone can call <b>rebase()</b> once an epoch ends. The index steps up, every staker\'s balance steps up. Nothing to claim.', 650, 980, 27) + FOOT(), FULL)],
  'squid-g05-compound': [W, H, () => page(W, H, F, chip('Compounding · 0.3% per epoch') + h('1,000 SQUID, <em>left alone.</em>', 160, 100) +
    [['48 hours', grow(6)], ['7 days', grow(21)], ['30 days', grow(90)], ['1 year', grow(1095)]].map(([a, v], i) => pan(70 + i * 370, 380, 340, 260, col(lbl(a) + big(v > 9999 ? n0(v) : n1(v), v > 9999 ? 74 : 70, i === 3 ? '#fff' : '') + sub('sSQUID', i === 3 ? '#fff' : ''), 30), i === 3 ? 'fill' : '')).join('') +
    p('Every rebase pays on the one before. No claiming, no restaking.', 690, 1000, 28) + FOOT(), FULL)],
  'squid-g06-apy': [W, H, () => page(W, H, F, chip('The math') + h(`1.003<sup style="font-size:.5em">1095</sup> ≈ <em>26.6×</em>`, 190, 130) + h(`${APY}% APY`, 400, 150, 1300).replace('class="h"', 'class="h" data-x') + p('0.3% per 8-hour epoch, three epochs a day, 1,095 a year. Paid in SQUID at the launch rate.', 620, 900, 28) + FOOT())],
  'squid-g07-bonds': [W, H, () => page(W, H, F, chip('Bonds') + h('ETH in. <em>SQUID under market.</em>', 160, 92, 1400) +
    [['Pay', 'ETH', 'from any Ink wallet'], ['Discount', '8%', 'at launch'], ['Vest', '5 days', 'released by the second'], ['Claim', 'any time', 'as it vests']].map(([a, b, c], i) => pan(70 + i * 370, 360, 340, 280, col(lbl(a) + big(b, 60, i === 1 ? P.violet : '') + sub(c), 30))).join('') +
    p('Your SQUID is booked the moment your ETH lands in the treasury on Ink. The ETH builds the treasury.', 690, 1100, 26) + FOOT(), FULL)],

  'squid-g09-33': [W, H, () => { const L = ['Stake', 'Bond', 'Sell'], C = [['(3,3)', '(1,3)', '(−1,−1)'], ['(3,1)', '(1,1)', '(−1,−3)'], ['(−1,−1)', '(−3,−1)', '(−3,−3)']];
    return page(W, H, F, chip('Game theory') + h('One square <em>pays best.</em>', 150, 96) + `<div style="position:absolute;left:70px;top:290px;display:grid;grid-template-columns:120px repeat(3,230px);grid-auto-rows:96px;gap:12px">${[''].concat(L).map((x) => `<div class="lbl" style="display:flex;align-items:flex-end;justify-content:center;padding-bottom:8px">${x}</div>`).join('')}${C.map((r, ri) => `<div class="lbl" style="display:flex;align-items:center">${L[ri]}</div>` + r.map((x, i) => `<div class="pan ${ri + i === 0 ? 'fill' : ''}" style="position:static;display:flex;align-items:center;justify-content:center;font:800 42px 'Shippori Mincho'">${x}</div>`).join('')).join('')}</div>` + p('Both stake: both compound. That is (3,3).', 470, 480, 32).replace('left:70px', 'left:1040px') + FOOT(), FULL); }],
  'squid-g10-mcap': [W, H, () => page(W, H, F, chip('Peak market caps · Nov 2021') + h('The (3,3) run, <em>by market cap.</em>', 150, 84, 1400) +
    [['Rebase sector', 8.03, '$8.03B'], ['Olympus · OHM', 4.35, '$4.35B'], ['Wonderland · TIME', 2.08, '$2.08B'], ['KlimaDAO · KLIMA', 1.1, '$1.1B+']].map(([a, v, l], i) => `<div style="position:absolute;left:70px;top:${330 + i * 100}px;font-size:26px;font-weight:700;width:300px">${a}</div><div style="position:absolute;left:380px;top:${322 + i * 100}px;height:60px;width:${v / 8.03 * 900}px;background:${i ? P.ink : P.violet}"></div><div class="num" style="position:absolute;left:${400 + v / 8.03 * 900}px;top:${328 + i * 100}px;font-size:48px;color:${i ? P.ink : P.violet}">${l}</div>`).join('') +
    p('Ink has its OHM fork now. <b style="color:#7132f5">SQUID.</b>', 740, 1000, 32) + FOOT(), FULL)],
  'squid-g11-start': [W, H, () => page(W, H, F, chip('Getting started') + h('Four steps <em>to staked.</em>', 150, 100) +
    [['Bridge', 'ETH to Ink'], ['Connect', 'Rabby, MetaMask or Kraken Wallet'], ['Stake', 'SQUID, or bond ETH'], ['Sleep', 'the ink spreads by itself']].map(([a, b], i) => pan(70 + i * 370, 370, 340, 270, col(`<span>${SEAL(String(i + 1), 58)}</span>` + big(a, 62, i === 3 ? P.violet : '') + sub(b), 30))).join('') + FOOT(), FULL)],
  'squid-g12-numbers': [W, H, () => page(W, H, F, chip('By the numbers') + h('SQUID, <em>measured.</em>', 150, 100) +
    [['8h', 'per epoch'], ['3', 'rebases a day'], [APY + '%', 'APY at launch rate'], ['8%', 'ETH bond discount'], ['5 days', 'bond vesting'], ['Live', 'treasury coverage']].map(([a, b], i) => pan(70 + (i % 3) * 497, 330 + Math.floor(i / 3) * 200, 463, 176, col(big(a, 64, i === 2 ? P.violet : '') + sub(b), 26))).join('') + FOOT(), FULL)],
  'squid-g13-ink': [W, H, () => page(W, H, F, chip('Why Ink') + h('Kraken built the chain.<br><em>The reserve was missing.</em>', 150, 80, 1200) +
    [['ETH', 'is the gas, and the bond asset'], ['1s', 'blocks, so rebases and claims land fast'], ['OP Stack', 'Superchain L2, cents per transaction']].map(([a, b], i) => pan(70, 420 + i * 92, 1000, 76, `<div style="padding:0 28px;height:100%;display:flex;align-items:center;gap:26px"><span class="num" style="font-size:32px;width:170px;color:${P.violet}">${a}</span><span style="font-size:24px;font-weight:500;color:${P.ink2}">${b}</span></div>`)).join('') + art(380, 70, 330) + FOOT())],
  'squid-g14-live': [W, H, () => page(W, H, { x: 0.7, y: 0.5, n: 12, spread: 1.2, power: 1.2 }, chip('Launch') + h('The ink is <em>in the water.</em>', 200, 130, 1000) + p('Staking is open on Ink. Bonds are open. The next rebase is under 8 hours away.', 520, 760, 32) + art(520, 70, 150) + FOOT())],
  'squid-g15-sentry': [W, H, () => { const s = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(__dirname, 'assets', 'sentry.jpg')).toString('base64');
    return page(W, H, { x: 0.5, y: 0.42, n: 10, spread: 1.15, power: 1.1 }, chip('Launch') +
      `<div style="position:absolute;left:0;right:0;top:150px;display:flex;align-items:center;justify-content:center;gap:70px">
        <div style="width:260px;height:260px;border-radius:44px;background:${P.violet};display:grid;place-items:center;box-shadow:0 24px 60px rgba(113,50,245,.35)">${SQUID(200, '#fff', P.violet)}</div>
        <div class="h" style="position:static;font-size:150px;line-height:1;color:${P.ink}">×</div>
        <img src="${s}" style="width:260px;height:260px;border-radius:50%;box-shadow:0 24px 60px rgba(20,80,60,.3)"></div>
       <div class="h" style="left:0;right:0;width:auto;top:470px;text-align:center;font-size:92px">$SQUID launches on <em>Sentry.</em></div>
       <div class="p" style="left:0;right:0;width:auto;top:610px;text-align:center;font-size:30px">The OHM fork of Ink goes live on Sentry, the launchpad on Ink.</div>` + FOOT(), 'rgba(246,243,255,.72)'); }],
  'squid-g16-boost': [W, H, () => page(W, H, { x: 0.8, y: 0.5, n: 12, spread: 1.25, power: 1.3 }, chip('APY boost · live now') +
    h('<em>1,000,000,000%</em>', 170, 128, 1200) + h('APY on staked $SQUID.', 360, 78, 1300) +
    p('Live now, through the next rebase. Stake before it lands and that epoch pays about five times the normal reward.', 500, 900, 32) +
    `<div style="position:absolute;left:70px;top:615px;display:flex;gap:18px">` + [['Now', 'boost is live'], ['1', 'rebase inside it'], ['~5×', 'that epoch\'s reward']].map(([a, b]) => `<div class="pan" style="position:static;width:250px;height:118px"><div style="padding:18px 26px">` + big(a, 56) + sub(b) + '</div></div>').join('') + '</div>' + art(360, 60, 300) + FOOT())],
  'squid-g17-boost-rate': [W, H, () => page(W, H, F, chip('APY boost · next rebase') + h('Same epoch. <em>4.9× the pay.</em>', 150, 100, 1400) +
    [['Launch rate', 0.3, '0.30%', '2,558% APY'], ['Boosted', 1.48, '1.48%', '1,000,000,000% APY']].map(([a, v, l, s], i) => `<div style="position:absolute;left:70px;top:${345 + i * 180}px;width:300px"><div style="font-size:32px;font-weight:700">${a}</div><div style="font-size:21px;font-weight:500;color:${P.ink2};margin-top:6px">${s}</div></div><div style="position:absolute;left:400px;top:${335 + i * 180}px;height:110px;width:${v / 1.48 * 840}px;background:${i ? P.violet : P.ink}"></div><div class="num" style="position:absolute;left:${430 + v / 1.48 * 840}px;top:${350 + i * 180}px;font-size:80px;color:${i ? P.violet : P.ink}">${l}</div>`).join('') +
    p('Added to every staked balance when the index steps up. One 8-hour epoch.', 700, 1100, 28) + FOOT(), FULL)],
  'squid-g18-boost-5m': [W, H, () => page(W, H, F, chip('APY boost · one rebase') + h('5,000,000 SQUID, <em>one rebase.</em>', 150, 92, 1450) +
    [['At the launch rate', '+15,000', 'SQUID · 0.30%'], ['At the boosted rate', '+74,000', 'SQUID · 1.48%']].map(([a, b, c], i) => pan(70 + i * 740, 340, 700, 310, col(lbl(a, i ? '#fff' : '') + big(b, 128, i ? '#fff' : '') + '<div style="font-size:28px;font-weight:500;color:' + (i ? '#fff' : P.ink2) + '">' + c + '</div>', 40), i ? 'fill' : '')).join('') +
    p('5M is the minimum stake. Rounded to the nearest thousand.', 695, 1100, 28) + FOOT(), FULL)],
  'squid-g19-boost-math': [W, H, () => page(W, H, F, chip('APY boost · the math') + h('1.0148<sup style="font-size:.5em">1095</sup> ≈ <em>10,000,000×</em>', 150, 118, 1500) +
    [['1.48%', 'per rebase, boosted'], ['× 3', 'rebases a day'], ['× 365', 'days, if the rate held'], ['1B%', 'APY']].map(([a, b], i) => pan(70 + i * 370, 380, 340, 220, col(big(a, 84, i === 3 ? '#fff' : '') + sub(b, i === 3 ? '#fff' : ''), 32), i === 3 ? 'fill' : '')).join('') +
    p('The boost covers the next rebase. After it, SQUID compounds at 2,558% APY.', 660, 1200, 30) + FOOT(), FULL)],
  'squid-g20-docs-github': [W, H, () => page(W, H, F, chip('Docs + GitHub') + h('Read the docs.<br><em>Then read the code.</em>', 140, 98, 1400) +
    [['Docs', 'squidink.finance/docs', ['Staking and rebases', 'Bonds and vesting', 'Custody, payouts, coverage']], ['GitHub', 'github.com/SquidOnInk/squid', ['Deposit checks on Ink', 'Index and APY math', 'The whole site']]].map(([a, u, li], i) => pan(70 + i * 740, 400, 700, 350, col(big(a, 72, i ? '#fff' : '') + '<div style="font-size:27px;font-weight:500;line-height:1.55">' + li.join('<br>') + '</div><div style="font-size:26px;font-weight:700;color:' + (i ? '#fff' : P.violet) + '">' + u + '</div>', 34), i ? 'fill' : '')).join('') + FOOT(), FULL)],
};
(async () => {
  const only = process.argv[2], names = Object.keys(G).filter((n) => !only || only.split(',').some((x) => n.includes(x))); const c = await open('about:blank', W, H, 9871);
  try { for (const n of names) { const [w, hh, html] = G[n]; const f = path.join(SRC, n + '.html'); fs.writeFileSync(f, html()); await c.load(url(f), w, hh); await c.shot(path.join(OUT, n + '.png')); console.log('OK', n); }
    if (names.includes('squid-og')) fs.copyFileSync(path.join(OUT, 'squid-og.png'), path.join(__dirname, '..', 'client', 'og.png'));
  } finally { c.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
