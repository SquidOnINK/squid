// SQUID site demo: drives the real site in headless Chrome and records it frame by frame.  node _studio/demo.cjs [baseUrl]
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { open, sleep } = require('./cdp.cjs');
const BASE = process.argv[2] || 'http://localhost:8400', W = 1920, H = 1080, FPS = 30;
const FR = path.join(__dirname, 'kit', 'demo-frames'), OUT = path.join(__dirname, '..', 'brand', 'squid-demo.mp4');
fs.rmSync(FR, { recursive: true, force: true }); fs.mkdirSync(FR, { recursive: true });
let n = 0;
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

(async () => {
  const c = await open('about:blank', W, H, 9877);
  const shot = async () => { await c.shot(path.join(FR, 'f_' + String(n++).padStart(4, '0') + '.jpg'), 'jpeg'); };
  const hold = async (sec) => { const end = n + Math.round(sec * FPS); while (n < end) { await shot(); await sleep(18); } };
  const go = async (u) => { await c.send('Page.navigate', { url: BASE + u }); for (let i = 0; i < 60; i++) { await sleep(150); if (await c.ev('document.readyState==="complete"').catch(() => 0)) break; } await c.ev('document.fonts.ready.then(()=>1)'); await sleep(1800);
    await c.ev(`(()=>{document.documentElement.style.scrollBehavior='auto';document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in'));const s=document.createElement('style');s.textContent='.reveal{transition:none!important}#cap{position:fixed;left:40px;bottom:40px;z-index:999;background:rgba(10,7,20,.88);border:1px solid #7c4dff;color:#f3efff;font:600 26px "Inter Tight",sans-serif;padding:16px 24px;border-radius:14px;box-shadow:0 20px 60px rgba(0,0,0,.5);transition:opacity .3s;letter-spacing:-.01em}#cap b{color:#b69cff}';document.head.appendChild(s);const d=document.createElement('div');d.id='cap';d.style.opacity=0;document.body.appendChild(d);})()`); };
  const cap = (html) => c.ev(`(()=>{const d=document.getElementById('cap');d.innerHTML=${JSON.stringify(html)};d.style.opacity=${html ? 1 : 0};})()`);
  const scroll = async (to, sec) => { const from = await c.ev('scrollY'); const target = typeof to === 'string' ? await c.ev(`Math.max(0,document.querySelector('${to}').getBoundingClientRect().top+scrollY-80)`) : to; const f = Math.round(sec * FPS);
    for (let i = 1; i <= f; i++) { await c.ev(`scrollTo(0,${from + (target - from) * ease(i / f)})`); await shot(); } };
  const type = async (sel, text) => { await c.ev(`(()=>{const e=document.querySelector('${sel}');e.focus();e.value='';})()`); for (const ch of text) { await c.ev(`(()=>{const e=document.querySelector('${sel}');e.value+=${JSON.stringify(ch)};e.dispatchEvent(new Event('input',{bubbles:true}));})()`); await shot(); await shot(); await shot(); } };
  const tab = (v) => c.ev(`document.querySelector('[data-view=${v}]').click()`);

  // 1 · landing
  await go('/'); await cap('<b>SQUID</b> · the OHM fork of Ink'); await hold(3.2);
  await cap('Stake. Rebase every 8 hours. <b>2,558% APY</b>'); await hold(2.4);
  await cap(''); await scroll('#how', 1.6); await cap('Three moves, <b>one flywheel</b>'); await hold(2.4);
  await cap(''); await scroll('#bonds', 1.4); await cap('Bond ETH, get SQUID <b>below market</b>'); await hold(2.4);
  await cap(''); await scroll('#treasury', 1.4); await cap('Treasury balance vs what stakers are owed, <b>live</b>'); await hold(3);
  // 2 · app dashboard
  await go('/app'); await cap('The app: <b>live dashboard</b>'); await hold(3);
  await cap(''); await scroll(560, 1.4); await cap('Every stake and bond on the tape'); await hold(2.6);
  await cap(''); await scroll(0, 0.8);
  // 3 · stake
  await tab('stake'); await sleep(300); await cap('Stake SQUID · <b>compounds every epoch</b>'); await hold(1); await type('#stakeAmt', '250000'); await hold(2);
  // 4 · bond
  await tab('bond'); await sleep(300); await cap('Bond ETH at <b>8% off</b>'); await hold(1); await type('#bondAmt_eth', '0.5'); await hold(2.4);
  // 5 · calculator
  await tab('calc'); await sleep(300); await cap('Project your stack'); await hold(0.8);
  for (let i = 0, f = Math.round(2.6 * FPS); i <= f; i++) { const d = Math.round(30 + 335 * ease(i / f)); await c.ev(`(()=>{const r=document.getElementById('calcDays');r.value=${d};r.dispatchEvent(new Event('input'));})()`); await shot(); }
  await hold(2);
  // 6 · docs + end
  await go('/docs'); await cap('Docs: rebases, bonds, custody, coverage'); await hold(1.4); await scroll(900, 2); await hold(1);
  await go('/'); await cap('<b>squidink.finance</b> · @SquidOHMInk'); await hold(3.5);
  c.close();
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', path.join(FR, 'f_%04d.jpg'), '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100', '-shortest',
    '-vf', 'scale=1920:1080:in_range=full:out_range=tv,format=yuv420p', '-color_range', 'tv', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', OUT]);
  console.log('OK', OUT, n, 'frames', (n / FPS).toFixed(1) + 's');
})().catch((e) => { console.error(e); process.exit(1); });
