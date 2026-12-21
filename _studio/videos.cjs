// SQUID videos, rendered frame by frame from a seekable page.  node _studio/videos.cjs [name] | still <name> <t,t,...>
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process'), { open } = require('./cdp.cjs'), { P, HEAD, DRAW, MARK, SQUID, SEAL, LINE, TICK } = require('./lib.cjs');
const B = path.join(__dirname, '..', 'brand'), K = path.join(__dirname, 'kit'), FPS = 30, url = (f) => 'file:///' + f.split(path.sep).join('/');
fs.mkdirSync(B, { recursive: true }); fs.mkdirSync(K, { recursive: true });
const VCSS = `.s{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;opacity:0;padding:0 150px}.s .h{position:static;font-size:150px}.sub{font-weight:500;font-size:42px;line-height:1.35;color:${P.ink2};margin-top:36px;max-width:1300px}
#es{position:absolute;right:170px;top:170px;opacity:0}#ew{position:absolute;left:150px;top:250px;font:800 270px/.9 'Shippori Mincho';letter-spacing:.02em;opacity:0}#el{position:absolute;left:156px;top:560px;font:800 66px 'Shippori Mincho';opacity:0}#el em{font-style:normal;color:${P.violet}}
#e2{position:absolute;left:158px;top:680px;font-weight:500;font-size:34px;color:${P.ink2};opacity:0}#ef{position:absolute;left:158px;top:880px;display:flex;align-items:center;gap:20px;opacity:0;font:700 20px 'Zen Kaku Gothic New';letter-spacing:.22em;color:${P.wash}}#ef b{color:${P.violet}}
.vc{position:absolute;left:150px;top:110px;font:700 20px 'Zen Kaku Gothic New';letter-spacing:.26em;text-transform:uppercase;color:${P.ink2}}.vc i{display:inline-block;width:34px;height:5px;background:${P.violet};margin-right:16px;vertical-align:middle}`;
const JS = `const $=(i)=>document.getElementById(i),cl=(x)=>Math.max(0,Math.min(1,x)),e=(x)=>1-Math.pow(1-cl(x),3),win=(t,a,b,f=.45)=>cl(Math.min((t-a)/f,(b-t)/f));
const show=(id,t,a,b)=>{const o=win(t,a,b),el=$(id);el.style.opacity=o;el.style.transform='translateY('+((1-o)*24).toFixed(1)+'px)';el.style.filter='blur('+((1-o)*6).toFixed(1)+'px)';};
const pop=(id,t,a,d=.4)=>{const q=e((t-a)/d),el=$(id);el.style.opacity=q;el.style.transform='translateY('+((1-q)*20).toFixed(1)+'px)';};
const c=$('bg'),W=c.width=1920,H=c.height=1080,g=c.getContext('2d');
const sky=(t,endAt)=>{const z=t-endAt,o=z<0?0:e(z/1.2);INK.draw(g,W,H,{x:.8,y:.5,n:10,spread:1,power:.55+.6*o},t*.5+o*3);
  const s=g.createLinearGradient(0,0,W,0);s.addColorStop(0,'rgba(246,243,255,.95)');s.addColorStop(.55,'rgba(246,243,255,'+(.82-.25*o)+')');s.addColorStop(1,'rgba(246,243,255,'+(.4-.25*o)+')');g.fillStyle=s;g.fillRect(0,0,W,H);
  const q=cl((z-.1)/.9);$('es').style.opacity=q;$('es').style.transform='scale('+(.9+.1*e((z-.1)/1.2))+')';$('ew').style.opacity=cl((z-.3)/.6);$('ew').style.filter='blur('+((1-cl((z-.3)/.7))*10)+'px)';$('el').style.opacity=cl((z-.9)/.5);$('e2').style.opacity=cl((z-1.3)/.5);$('ef').style.opacity=cl((z-1.6)/.5);};`;
const page = (body, line, seek, endAt) => HEAD(1920, 1080, VCSS) + `<canvas class="bg" id="bg"></canvas>` + body + `<div id="es">${SQUID(560)}</div><div id="ew">SQUID</div><div id="el">Ink that <em>spreads.</em></div><div id="e2">${line}</div><div id="ef">${MARK(38)}<span>${LINE} · <b>${TICK}</b></span></div>` +
  `<script>${DRAW}${JS}window.__seek=(t)=>{${seek}sky(t,${endAt});};document.fonts.ready.then(()=>{window.__seek(0);window.__ready=true;});</script></body></html>`;
const ct = (tag, head, inner) => `<div id="ct" style="position:absolute;inset:0;opacity:0"><div class="vc"><i></i>${tag}</div><div class="h" style="left:150px;top:190px;font-size:104px;width:1650px">${head}</div>${inner}</div>`;
const box = (id, l, t, w, h, inner, cls = '') => `<div id="${id}" class="pan ${cls}" style="left:${l}px;top:${t}px;width:${w}px;height:${h}px;opacity:0;padding:34px;display:flex;flex-direction:column;justify-content:space-between">${inner}</div>`;
const lb = (t, c = '') => `<span class="lbl" style="font-size:19px;${c ? 'color:' + c : ''}">${t}</span>`;
const num = (id, t, sz = 112, c = '') => `<div id="${id}" class="num" style="font-size:${sz}px;${c ? 'color:' + c : ''}">${t}</div>`;
const sm = (t, c = '') => `<div style="font-size:24px;font-weight:500;color:${c || P.ink2}">${t}</div>`;
// 1,000 SQUID over 30 days at 0.3% per 8h epoch
const PTS = Array.from({ length: 91 }, (_, i) => [150 + i * 18, 880 - (1000 * Math.pow(1.003, i) - 1000) / 310 * 380]);
const PATH = 'M' + PTS.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join('L');
const CAPS = [['Sector, Nov 2021', 8.03, '$8.03B'], ['Olympus · OHM', 4.35, '$4.35B'], ['Wonderland · TIME', 2.08, '$2.08B'], ['KlimaDAO · KLIMA', 1.1, '$1.1B+']];
const CELLS = [['(3,3)', '(1,3)', '(−1,−1)'], ['(3,1)', '(1,1)', '(−1,−3)'], ['(−1,−1)', '(−3,−1)', '(−3,−3)']], LAB = ['Stake', 'Bond', 'Sell'];

const V = {
  'squid-ink-12s': [12, page(`<div class="s" id="a"><div class="h">Every chain got<br><em>an OHM fork.</em></div></div>
    <div class="s" id="b"><div class="h">Ink didn't.</div><div class="sub">Kraken's L2. ETH gas. One-second blocks. No (3,3) reserve.</div></div>
    <div class="s" id="c"><div class="h">Until the squid<br><em>showed up.</em></div></div>`,
    'The OHM fork of Ink. Stake, compound, bond ETH.', `show('a',t,0,2.5);show('b',t,2.5,5.6);show('c',t,5.6,7.9);`, 7.9)],
  'squid-rebase-11s': [11, page(ct('Rebase · every 8 hours', 'Your stake grows <em>while you sleep.</em>',
      box('k0', 150, 470, 510, 340, lb('Epochs') + num('m0', '0') + sm('three a day, onchain')) +
      box('k1', 700, 470, 510, 340, lb('Your sSQUID') + num('m1', '1,000', 104) + sm('staked 1,000 on day 0')) +
      box('k2', 1250, 470, 510, 340, lb('Days', '#fff') + num('m2', '0', 112, '#fff') + sm('no claims, no restaking', '#fff'), 'fill')),
    'Stake once. The index does the rest.', `$('ct').style.opacity=win(t,0,7.6,.5);pop('k0',t,.8);pop('k1',t,1.2);pop('k2',t,1.6);const q=e((t-1.8)/4.4),n=Math.round(90*q);$('m0').textContent=n;$('m2').textContent=Math.floor(n/3);$('m1').textContent=Math.round(1000*Math.pow(1.003,n)).toLocaleString('en-US');`, 7.6)],
  'squid-apy-11s': [11, page(ct('The math', '0.3% an epoch. <em>1,095 epochs a year.</em>',
      `<div id="f1" class="num" style="position:absolute;left:150px;top:420px;font-size:120px;opacity:0">1.003<sup style="font-size:60px">1095</sup></div>
       <div id="f2" class="num" style="position:absolute;left:820px;top:420px;font-size:120px;opacity:0">= <span id="x">1.0</span>×</div>
       <div id="f3" class="num vio" style="position:absolute;left:150px;top:610px;font-size:220px;opacity:0"><span id="apy">0</span>% APY</div>
       <div id="f4" class="p" style="left:156px;top:880px;font-size:30px;opacity:0">At the launch rate, paid from the reward pool the contract holds.</div>`),
    'Compounding, three times a day.', `$('ct').style.opacity=win(t,0,7.6,.5);pop('f1',t,.8);pop('f2',t,1.6);const q=e((t-1.8)/2.6);$('x').textContent=(1+25.58*q).toFixed(1);pop('f3',t,3.2);$('apy').textContent=Math.round(2558*e((t-3.2)/2)).toLocaleString('en-US');pop('f4',t,5.2);`, 7.6)],
  'squid-mcap-12s': [12, page(ct('Market caps · the (3,3) run', 'Same model. <em>New chain.</em>',
      CAPS.map(([n, v, l], i) => `<div style="position:absolute;left:150px;top:${430 + i * 120}px;width:430px;font-size:30px;font-weight:700">${n}</div><div id="bar${i}" style="position:absolute;left:600px;top:${428 + i * 120}px;height:72px;width:0;background:${i ? P.ink : P.violet}"></div><div id="bv${i}" class="num" style="position:absolute;left:620px;top:${436 + i * 120}px;font-size:56px;opacity:0;color:${i ? P.ink : P.violet}">${l}</div>`).join('') +
      `<div id="mq" class="p" style="left:156px;top:930px;font-size:34px;opacity:0;color:${P.ink}">SQUID is the OHM fork of Ink. <b style="color:${P.violet}">Day one.</b></div>`),
    'Peak market caps, November 2021.', `$('ct').style.opacity=win(t,0,8.6,.5);${CAPS.map(([, v], i) => `{const q=e((t-1-${i}*.6)/1.1),w=${v}/8.03*1000*q;$('bar${i}').style.width=w+'px';$('bv${i}').style.opacity=cl((t-1.6-${i}*.6)/.4);$('bv${i}').style.left=(620+w)+'px';}`).join('')}$('mq').style.opacity=cl((t-4.8)/.5);`, 8.6)],
  'squid-vault-11s': [11, page(ct('Custody', 'In a contract. <em>Not a wallet.</em>',
      [['Move staked SQUID', 0], ['Touch SQUID owed to bonders', 0], ['Pause unstaking', 0], ['Mint new SQUID', 0], ['Tune the rate, capped at 0.5%', 1]].map(([a, ok], i) => `<div id="r${i}" style="position:absolute;left:150px;top:${430 + i * 96}px;display:flex;align-items:center;gap:28px;opacity:0"><span style="display:inline-grid;place-items:center;width:62px;height:62px;border-radius:6px;background:${ok ? P.violet : P.ink};color:#fff;font:800 36px 'Shippori Mincho'">${ok ? '✓' : '✕'}</span><span style="font:700 44px 'Shippori Mincho'">${a}</span></div>`).join('') +
      `<div id="vq" class="lbl" style="position:absolute;left:1220px;top:470px;width:560px;font-size:22px;line-height:1.6;opacity:0;color:${P.ink2}">WHAT THE OWNER KEY CAN DO, READ STRAIGHT FROM SquidReserve.sol</div>`),
    'balanceOf(reserve) ≥ staked + owed. Always.', `$('ct').style.opacity=win(t,0,7.6,.5);for(let i=0;i<5;i++)pop('r'+i,t,.9+i*.55);$('vq').style.opacity=cl((t-3.8)/.5);`, 7.6)],
  'squid-bond-12s': [12, page(ct('Bonds', 'ETH in. <em>SQUID below market.</em>',
      [['01', 'Send ETH', 'from any Ink wallet'], ['02', 'Get the discount', 'market price, less up to 30%'], ['03', 'Vest 5 days', 'released by the second'], ['04', 'Claim', 'any time, as it vests']].map(([n, a, b], i) => `<div id="s${i}" class="pan" style="left:${150 + i * 410}px;top:480px;width:380px;height:300px;opacity:0;padding:30px;display:flex;flex-direction:column;justify-content:space-between"><span class="lbl vio" style="font-size:20px;color:${P.violet}">${n}</span><div class="num" style="font-size:50px">${a}</div><div style="font-size:24px;font-weight:500;color:${P.ink2}">${b}</div></div>`).join('') +
      `<div id="dl" class="lbl" style="position:absolute;left:150px;top:840px;font-size:22px;opacity:0;color:${P.ink2}">YOUR SQUID IS LOCKED ASIDE FOR YOU THE SECOND YOU BOND · THE ETH BUILDS THE TREASURY</div>`),
    'Bond ETH. Get SQUID at a discount.', `$('ct').style.opacity=win(t,0,8.6,.5);for(let i=0;i<4;i++){pop('s'+i,t,1+i*1.2);$('s'+i).classList.toggle('on',t>1.3+i*1.2&&t<1.3+(i+1)*1.2||(i===3&&t>4.9));}$('dl').style.opacity=cl((t-6.1)/.5);`, 8.6)],
  'squid-33-11s': [11, page(ct('Game theory', 'Everyone stakes. <em>Everyone wins.</em>',
      `<div style="position:absolute;left:150px;top:440px;display:grid;grid-template-columns:150px repeat(3,290px);grid-auto-rows:120px;gap:14px">${[''].concat(LAB).map((x) => `<div class="lbl" style="display:flex;align-items:flex-end;justify-content:center;padding-bottom:10px;font-size:20px">${x}</div>`).join('')}${CELLS.map((r, ri) => `<div class="lbl" style="display:flex;align-items:center;font-size:20px">${LAB[ri]}</div>` + r.map((x, i) => `<div id="c${ri}${i}" class="pan" style="position:static;opacity:0;display:flex;align-items:center;justify-content:center;font:800 50px 'Shippori Mincho';color:${P.ink2}">${x}</div>`).join('')).join('')}</div>
       <div id="tx" class="p" style="left:1270px;top:540px;width:520px;font-size:38px;opacity:0;color:${P.ink}">Two stakers, both compounding: the best square on the board.</div>`),
    'Stake. Bring a friend.', `$('ct').style.opacity=win(t,0,7.6,.5);let k=0;for(let r=2;r>=0;r--)for(let i=2;i>=0;i--){pop('c'+r+i,t,.9+k*.33);k++;}const hot=t>4.4,c0=$('c00');c0.classList.toggle('fill',hot);c0.style.color=hot?'#fff':'${P.ink2}';$('tx').style.opacity=cl((t-4.8)/.6);`, 7.6)],
  'squid-how-10s': [10, page(ct('How it works', 'Stake. Rebase. <em>Bond.</em>',
      [['Stake', 'SQUID into SquidReserve on Ink. You hold sSQUID.'], ['Rebase', 'Every 8 hours the index rises. So does your balance.'], ['Bond', 'ETH in at a discount. The treasury grows.']].map(([a, b], i) => `<div id="h${i}" class="pan" style="left:${150 + i * 550}px;top:470px;width:510px;height:320px;opacity:0;padding:34px;display:flex;flex-direction:column;justify-content:space-between"><span style="display:inline-grid;place-items:center;width:58px;height:58px;background:${P.violet};color:#fff;font:800 30px 'Shippori Mincho';border-radius:5px;transform:rotate(-5deg)">${'一二三'[i]}</span><div class="num" style="font-size:72px">${a}</div><div style="font-size:26px;font-weight:500;line-height:1.35;color:${P.ink2}">${b}</div></div>`).join('') +
      `<div id="hl" class="lbl" style="position:absolute;left:150px;top:860px;font-size:24px;opacity:0;color:${P.violet}">THEN IT RUNS AGAIN · 1,095 TIMES A YEAR</div>`),
    'The OHM loop, on Ink.', `$('ct').style.opacity=win(t,0,6.5,.45);for(let i=0;i<3;i++){pop('h'+i,t,.7+i*1.1);$('h'+i).classList.toggle('on',t>1+i*1.1&&t<1+(i+1)*1.1);}$('hl').style.opacity=cl((t-4.6)/.5);`, 6.5)],
};

async function render(c, name, dur, html) { const FR = path.join(os.tmpdir(), 'squid-frames-' + name); fs.rmSync(FR, { recursive: true, force: true }); fs.mkdirSync(FR, { recursive: true });
  const f = path.join(K, name + '.html'); fs.writeFileSync(f, html); await c.load(url(f), 1920, 1080);
  const N = Math.round(dur * FPS); for (let i = 0; i < N; i++) { await c.ev('__seek(' + (i / FPS).toFixed(4) + ')'); await c.shot(path.join(FR, 'f_' + String(i).padStart(4, '0') + '.jpg'), 'jpeg'); }
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', path.join(FR, 'f_%04d.jpg'), '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100', '-shortest', '-vf', 'scale=1920:1080:in_range=full:out_range=tv,format=yuv420p', '-color_range', 'tv', '-c:v', 'libx264', '-profile:v', 'high', '-level', '4.1', '-crf', '18', '-preset', 'slow', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', path.join(B, name + '.mp4')]);
  fs.rmSync(FR, { recursive: true, force: true }); console.log('OK', name); }
(async () => { const c = await open('about:blank', 1920, 1080, +process.env.CDP || 9873);
  try { if (process.argv[2] === 'still') { const name = Object.keys(V).find((n) => n.includes(process.argv[3])); const f = path.join(K, name + '.html'); fs.writeFileSync(f, V[name][1]); await c.load(url(f), 1920, 1080);
      for (const t of process.argv[4].split(',')) { await c.ev('__seek(' + t + ')'); await c.shot(path.join(K, 'still-' + name + '-' + t + '.jpg'), 'jpeg'); } console.log('stills', name); }
    else for (const n of Object.keys(V).filter((x) => !process.argv[2] || process.argv[2].split(',').some((p) => x.includes(p)))) await render(c, n, V[n][0], V[n][1]); } finally { c.close(); } })().catch((e) => { console.error(e); process.exit(1); });
