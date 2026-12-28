// Jalankan: node desain-listing/build.mjs  -> hasil/<id>.png (1080x1920 @2x)
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import data from './data.mjs';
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
const foto = (id, n) => {
  for (const e of ['jpg', 'jpeg', 'png', 'webp']) {
    const f = path.join(dir, 'foto', id, `${n}.${e}`);
    if (fs.existsSync(f)) return uri(f, `image/${e === 'jpg' ? 'jpeg' : e}`);
  }
};
const css = `
@font-face{font-family:YS;src:url(${uri(path.join(dir, 'fonts/young-serif.woff2'), 'font/woff2')})}
@font-face{font-family:AS;font-weight:100 900;src:url(${uri(path.join(dir, 'fonts/albert-sans.woff2'), 'font/woff2')})}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;display:flex;flex-direction:column;background:#fff;color:#1b2422;font:500 33px/1.25 AS;overflow:hidden}
.grid{flex:1 1 0;min-height:0;display:grid;grid-template:1fr 1fr/1fr 1fr;gap:8px}
.grid>*{width:100%;height:100%;min-height:0;object-fit:cover}
.slot{background:var(--m);color:var(--w);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:40px;font-size:30px}
.slot b{font:400 64px/1.1 YS}
.head{background:var(--w);color:#fff;padding:44px 64px 42px;position:relative}
h1{font:400 80px/1.04 YS;letter-spacing:-.01em;white-space:nowrap}
h1.pjg{font-size:76px}
.ket{margin-top:16px;font-size:35px;line-height:1.32;max-width:900px;text-wrap:pretty}
.tanda{position:absolute;right:64px;top:0;transform:translateY(-72%);background:#fff;color:var(--w);font-weight:750;font-size:36px;padding:14px 30px;border-radius:99px}
.body{padding:36px 64px 48px;display:flex;flex-direction:column;gap:30px}
.harga{display:grid;grid-template-columns:repeat(var(--n),1fr);column-gap:40px}
.harga span{display:block;white-space:nowrap;font-size:29px;color:#46524f}
.harga strong{display:block;font:750 64px/1.15 AS;letter-spacing:-.025em;color:var(--w);white-space:nowrap}
.spek{display:grid;grid-template-columns:1fr 1fr;gap:15px 40px}
.spek div{display:flex;align-items:center;gap:18px}
svg{width:42px;height:42px;flex:none;color:var(--w)}
.dekat{background:var(--m);border-radius:20px;padding:24px 30px;display:grid;grid-template-columns:1fr 1fr;gap:11px 48px;font-size:29px}
.dekat.satu{grid-template-columns:1fr;font-size:32px}
.dekat div{display:flex;justify-content:space-between;gap:14px}
.dekat b{font-weight:750;white-space:nowrap}
.alamat{display:flex;align-items:center;gap:16px;font-weight:650;font-size:32px}
.alamat i{margin-left:auto;font:500 27px AS;color:#5b6663;white-space:nowrap}
`;
const html = d => `<!doctype html><html lang="id"><meta charset="utf-8"><style>${css}</style>
<body style="--w:${d.warna};--m:${d.muda};--n:${d.harga.length}">
<div class="grid">${d.slot.map((s, i) => { const f = foto(d.id, i + 1); return f ? `<img src="${f}" style="object-position:${d.fokus?.[i] ?? 'center'}">` : `<div class="slot"><b>Foto ${i + 1}</b>${s}</div>`; }).join('')}</div>
<div class="head">${d.tanda ? `<div class="tanda">${d.tanda}</div>` : ''}<h1 class="${d.judul.length > 20 ? 'pjg' : ''}">${d.judul}</h1><p class="ket">${d.ket}</p></div>
<div class="body">
<div class="harga">${d.harga.map(([a, b]) => `<div><span>${a}</span><strong>${b}</strong></div>`).join('')}</div>
<div class="spek">${d.spek.map(([i, t]) => `<div>${ic(i)}${t}</div>`).join('')}</div>
<div class="dekat ${d.dekat.length < 4 ? 'satu' : ''}">${d.dekat.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</div>
<div class="alamat">${ic('pin')}${d.alamat}${d.kode ? `<i>Kode ${d.kode}</i>` : ''}</div>
</div></body></html>`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 2 });
for (const d of data) {
  await p.setContent(html(d)); await p.evaluate(() => document.fonts.ready);
  const info = await p.evaluate(() => {
    const over = [...document.querySelectorAll('body *')].filter(e => e.scrollWidth > e.clientWidth + 1 && e.clientWidth && getComputedStyle(e).display !== 'inline' && !e.closest('svg')).map(e => e.className || e.tagName);
    return { grid: Math.round(document.querySelector('.grid').offsetHeight), bawah: Math.round(document.querySelector('.body').getBoundingClientRect().bottom), over };
  });
  await p.screenshot({ path: path.join(dir, 'hasil', `${d.id}.png`) });
  console.log(d.id, JSON.stringify(info));
}
await b.close();
