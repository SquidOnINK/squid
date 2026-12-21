// SQUID brand kit, shared pieces: Ink palette, type, the squid mark and the spreading-ink field
'use strict';
const TICK = '$SQUID', LINE = 'SQUIDINK.FINANCE';
const P = { paper: '#f6f3ff', paper2: '#ebe4ff', ink: '#160b33', ink2: '#463a66', wash: '#8a80a8', violet: '#7132f5', lilac: '#b49bff' };
const BODY = 'M32 9c-9 0-15 8-15 17 0 6 3 10 6 12-2 4-6 7-10 8 5 1 9-1 12-4 0 5-2 9-5 12 5-1 9-5 10-10 1 5 5 9 10 10-3-3-5-7-5-12 3 3 7 5 12 4-4-1-8-4-10-8 3-2 6-6 6-12 0-9-6-17-15-17z';
const MARK = (s = 44) => `<svg width="${s}" height="${s}" viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="${P.violet}"/><path d="${BODY}" fill="#fff"/><circle cx="27" cy="25" r="2.6" fill="${P.violet}"/><circle cx="37" cy="25" r="2.6" fill="${P.violet}"/></svg>`;
// the brush squid from the site's hero, for key art
const SQUID = (s, c = P.ink, eye = P.paper) => `<svg width="${s}" height="${s * 1.05}" viewBox="0 0 400 420"><g filter="url(#brush)" fill="none" stroke="${c}" stroke-linecap="round"><circle cx="200" cy="190" r="150" stroke-width="16" stroke-dasharray="860 80" opacity=".92"/></g><g filter="url(#brush)" fill="${c}"><path d="M200 70c-44 0-70 38-70 82 0 30 14 48 30 58-10 22-32 40-58 46 28 6 50-4 66-20 0 28-10 48-28 66 28-4 48-26 54-52 6 26 26 48 54 52-18-18-28-38-28-66 16 16 38 26 66 20-26-6-48-24-58-46 16-10 30-28 30-58 0-44-26-82-70-82z"/></g><circle cx="178" cy="150" r="9" fill="${eye}"/><circle cx="222" cy="150" r="9" fill="${eye}"/></svg>`;
const SEAL = (t, s = 90, rot = -6) => `<div style="display:inline-grid;place-items:center;width:${s}px;height:${s}px;background:${P.violet};color:#fff;font:800 ${Math.round(s * .36)}px 'Shippori Mincho';border-radius:6px;transform:rotate(${rot}deg);box-shadow:3px 3px 0 ${P.ink}">${t}</div>`;
const FILTERS = `<svg width="0" height="0" style="position:absolute"><filter id="brush"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter></svg>`;
const CSS = `*{margin:0;box-sizing:border-box}html,body{background:${P.paper}}body{color:${P.ink};font-family:'Zen Kaku Gothic New',sans-serif;position:relative;overflow:hidden}
canvas.bg{position:absolute;inset:0;width:100%;height:100%}.sh{position:absolute;inset:0}
.vio{color:${P.violet}}.dim{color:${P.wash}}.soft{color:${P.ink2}}
.chip{position:absolute;font:700 16px 'Zen Kaku Gothic New';letter-spacing:.24em;text-transform:uppercase;color:${P.ink2}}.chip i{display:inline-block;width:26px;height:4px;background:${P.violet};margin-right:14px;vertical-align:middle}
.h{position:absolute;font-family:'Shippori Mincho';font-weight:800;line-height:1;letter-spacing:-.01em}.h em{font-style:normal;color:${P.violet}}
.p{position:absolute;font-weight:500;line-height:1.45;color:${P.ink2}}
.pan{position:absolute;background:#fff;border:1.5px solid ${P.ink};box-shadow:6px 6px 0 rgba(22,11,51,.12)}.pan.on{border-color:${P.violet};box-shadow:6px 6px 0 ${P.violet}}.pan.fill{background:${P.violet};border-color:${P.violet};color:#fff;box-shadow:6px 6px 0 ${P.ink}}
.lbl{font:700 15px 'Zen Kaku Gothic New';letter-spacing:.2em;text-transform:uppercase;color:${P.wash}}.num{font-family:'Shippori Mincho';font-weight:800;letter-spacing:-.02em;line-height:1}
.ft{position:absolute;display:flex;align-items:center;gap:14px;font:800 34px 'Shippori Mincho';letter-spacing:.08em}
.fr{position:absolute;font:700 16px 'Zen Kaku Gothic New';letter-spacing:.22em;text-transform:uppercase;color:${P.wash}}.fr b{color:${P.violet}}`;
const HEAD = (w, h, extra = '') => `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@500;700;800&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap" rel="stylesheet"><style>${CSS}body{width:${w}px;height:${h}px}${extra}</style></head><body>${FILTERS}`;
// the ink field: rice-paper grain, then blooms of ink that spread outward over t. Deterministic in t.
const DRAW = `const rnd=(n)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const INK={draw(g,W,H,o,t){g.fillStyle='${P.paper}';g.fillRect(0,0,W,H);const k=o.power==null?1:o.power,N=o.n||9,cx=W*(o.x==null?.78:o.x),cy=H*(o.y==null?.5:o.y),sp=(o.spread||1)*H;
  for(let i=0;i<520;i++){g.fillStyle='rgba(22,11,51,'+(.025*rnd(i*3)).toFixed(3)+')';g.fillRect(rnd(i*7)*W,rnd(i*11)*H,1+2*rnd(i),1+2*rnd(i*5));}
  for(let i=0;i<N;i++){const bx=cx+(rnd(i*17+1)-.5)*sp*1.3,by=cy+(rnd(i*23+4)-.5)*sp*.9,grow=1-Math.exp(-(t*(.25+.35*rnd(i*5))+rnd(i*9)*2)),R=(40+sp*.26*rnd(i*29+2))*grow*k,vi=rnd(i*31)<.35;
    for(let l=0;l<7;l++){const r=R*(1-l*.11),a=(vi?.06:.075)*k;g.fillStyle=(vi?'rgba(113,50,245,':'rgba(22,11,51,')+a.toFixed(3)+')';g.beginPath();
      for(let s=0;s<=48;s++){const th=s/48*6.2832,w=1+.18*Math.sin(th*3+i+l)+.1*Math.sin(th*7+t*.6+l*2)+.06*Math.sin(th*13+i*3);const x=bx+Math.cos(th)*r*w,y=by+Math.sin(th)*r*w;s?g.lineTo(x,y):g.moveTo(x,y);}g.fill();}
    for(let d=0;d<10;d++){const th=rnd(i*41+d)*6.28,dd=R*(1.05+.5*rnd(i*43+d)),rr=1.5+4*rnd(i*47+d);g.fillStyle='rgba(22,11,51,'+(.35*k*grow).toFixed(3)+')';g.beginPath();g.arc(bx+Math.cos(th)*dd,by+Math.sin(th)*dd,rr,0,6.29);g.fill();}}}};`;
const FOOT = (pad = 70, x = '') => `<div class="ft" style="left:${pad}px;bottom:${pad - 20}px">${MARK(50)}SQUID</div><div class="fr" style="right:${pad}px;bottom:${pad - 4}px">${LINE}${x ? ' · ' + x : ''} · <b>${TICK}</b></div>`;
// compounding at the launch rate: 0.3% per 8h epoch
const RATE = 0.003, grow = (epochs, base = 1000) => base * Math.pow(1 + RATE, epochs);
module.exports = { P, TICK, LINE, MARK, SQUID, SEAL, CSS, HEAD, DRAW, FOOT, RATE, grow };
