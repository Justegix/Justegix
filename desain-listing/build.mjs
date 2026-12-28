// Jalankan: node desain-listing/build.mjs  -> hasil/listing.png (1080x1920 @2x)
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import data, { judul } from './data.mjs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const dir = path.dirname(fileURLToPath(import.meta.url));
const uri = (f, m) => `data:${m};base64,${fs.readFileSync(f).toString('base64')}`;
const I = {
  bed: '<path d="M3 19v-7h18v7M3 16h18M5 12V6h14v6M8 12V9.5h8V12"/>',
  bath: '<path d="M3 12h18v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM6 12V5.5A2 2 0 0 1 10 5M7 19v2M17 19v2"/>',
  pool: '<path d="M2 16c2 0 2 1.5 4 1.5S8 16 10 16s2 1.5 4 1.5S16 16 18 16s2 1.5 4 1.5M2 20.500c2 0 2 1 4 1s2-1 4-1 2 1 4 1 2-1 4-1 2 1 4 1M8 14V5a2 2 0 0 1 4 0M16 14V5a2 2 0 0 1 4 0M8 10h8"/>',
  land: '<path d="M4 4h16v16H4zM4 9h3M4 14h3M10 20v-3M15 20v-3"/>',
  house: '<path d="M3 11.500 12 4l9 7.500M5.500 10v10h13V10M10 20v-6h4v6"/>',
  road: '<path d="M8 3 4 21M16 3l4 18M12 4v3M12 10.500v3M12 17v3"/>',
  bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
  zone: '<path d="M3 6.500 9 4l6 2.500L21 4v13.500L15 20l-6-2.500L3 20zM9 4v13.500M15 6.500V20"/>',
  sofa: '<path d="M5 11V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4M3 11a2 2 0 0 1 4 0v3h10v-3a2 2 0 0 1 4 0v7H3zM6 18v2M18 18v2"/>',
  kitchen: '<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7M17 14c-2 0-3-2-3-5.500S15.500 3 17 3s3 2 3 5.500-1 5.500-3 5.500z"/>',
  leaf: '<path d="M5 19C4 10 9 4 20 4c0 11-6 16-15 15zM5 19 14 10"/>',
  doc: '<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7"/>',
  pin: '<path d="M12 21.500s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12z"/><circle cx="12" cy="9.500" r="2.500"/>',
};
const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${I[n]}</svg>`;
const foto = id => {
  for (const e of ['jpg', 'jpeg', 'png', 'webp']) {
    const f = path.join(dir, 'foto', `${id}.${e}`);
    if (fs.existsSync(f)) return uri(f, `image/${e === 'jpg' ? 'jpeg' : e}`);
  }
};
const css = `
@font-face{font-family:YS;src:url(${uri(path.join(dir, 'fonts/young-serif.woff2'), 'font/woff2')})}
@font-face{font-family:AS;font-weight:100 900;src:url(${uri(path.join(dir, 'fonts/albert-sans.woff2'), 'font/woff2')})}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;display:grid;grid-template:168px 1fr 1fr/1fr 1fr;gap:0 8px;background:#fff;color:#fff;font:500 28px/1.25 AS;overflow:hidden}
h1{grid-column:1/-1;font:400 74px/1 YS;letter-spacing:-.01em;color:#1b2422;display:flex;align-items:center;padding:0 36px}
.kotak{background:var(--w);display:flex;flex-direction:column;min-height:0;min-width:0}
.foto{flex:1 1 0;min-height:0;position:relative;background:var(--m);color:var(--w);display:flex;flex-direction:column;align-items:center;justify-content:center}
.foto img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.foto b{font:400 56px/1.2 YS}
.tanda{position:absolute;left:36px;bottom:24px;background:#fff;color:var(--w);font-weight:750;font-size:29px;padding:10px 22px;border-radius:99px}
.catatan{position:absolute;right:20px;bottom:20px;background:rgba(0,0,0,.6);color:#fff;font-size:24px;padding:6px 14px;border-radius:8px}
.isi{padding:28px 32px 36px 36px}
h2{font:400 48px/1.25 YS;white-space:nowrap}
.harga{height:112px;margin:10px 0 22px;display:flex;flex-direction:column;justify-content:space-between}
.harga div{display:flex;align-items:baseline;gap:12px;white-space:nowrap;font-size:27px}
.harga strong{font-size:45px;line-height:1.15;font-weight:750;letter-spacing:-.025em}
.harga.satu div{flex-direction:column;gap:2px}
.harga.satu strong{font-size:64px;line-height:1.1}
.info{display:grid;gap:11px}
.info div{display:flex;align-items:center;gap:13px;white-space:nowrap}
svg{width:35px;height:35px;flex:none}
`;
const kotak = d => { const f = foto(d.id); return `<section class="kotak" style="--w:${d.warna};--m:${d.muda}">
<div class="foto">${f ? `<img src="${f}" style="object-position:${d.fokus ?? 'center'}">` : `<b>Foto</b>${d.slot}`}${d.tanda ? `<div class="tanda">${d.tanda}</div>` : ''}${d.catatan ? `<div class="catatan">${d.catatan}</div>` : ''}</div>
<div class="isi"><h2>${d.nama}</h2>
<div class="harga ${d.harga.length < 2 ? 'satu' : ''}">${d.harga.map(([a, b]) => `<div><strong>${a}</strong>${b}</div>`).join('')}</div>
<div class="info">${d.info.map(([i, t]) => `<div>${ic(i)}${t}</div>`).join('')}</div></div></section>`; };
const html = `<!doctype html><html lang="id"><meta charset="utf-8"><style>${css}</style><body><h1>${judul}</h1>${data.map(kotak).join('')}</body></html>`;
fs.mkdirSync(path.join(dir, 'hasil'), { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 2 });
await p.setContent(html); await p.evaluate(() => document.fonts.ready);
console.log(await p.evaluate(() => ({ foto: [...document.querySelectorAll('.foto')].map(e => e.offsetWidth + 'x' + e.offsetHeight), meluber: [...document.querySelectorAll('h1,h2,.harga,.harga div,.info div,.isi,.kotak')].filter(e => e.scrollWidth > e.clientWidth || e.scrollHeight > e.clientHeight + 2).map(e => e.textContent) })));
await p.screenshot({ path: path.join(dir, 'hasil', 'listing.png') });
await b.close();
