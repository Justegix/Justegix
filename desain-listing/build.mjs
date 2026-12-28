// Jalankan: node desain-listing/build.mjs  -> hasil/listing.png dan hasil/listing-gelap.png (1080x1920 @2x)
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import data, { judul } from './data.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const dir = path.dirname(fileURLToPath(import.meta.url));
const uri = (f, m) => `data:${m};base64,${fs.readFileSync(f).toString('base64')}`;
const foto = n => {
  for (const e of ['jpg', 'jpeg', 'png', 'webp']) {
    const f = path.join(dir, 'foto', `${n}.${e}`);
    if (fs.existsSync(f)) return uri(f, `image/${e === 'jpg' ? 'jpeg' : e}`);
  }
  throw new Error(`Foto ${n} tidak ada`);
};
const css = `
@font-face{font-family:YS;src:url(${uri(path.join(dir, 'fonts/young-serif.woff2'), 'font/woff2')})}
@font-face{font-family:AS;font-weight:100 900;src:url(${uri(path.join(dir, 'fonts/albert-sans.woff2'), 'font/woff2')})}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;position:relative;background:var(--latar);color:var(--teks);font:500 30px/1.3 AS;overflow:hidden}
.logo{position:absolute;left:40px;top:14px;height:118px;z-index:3}
h1{position:absolute;left:150px;top:33px;font:400 80px/1.1 YS;letter-spacing:-.01em;white-space:nowrap;z-index:3}
.baris{position:absolute;left:0;width:1080px;height:430px}
/* Terasering: cincin hijau bertingkat mengikuti lengkung foto */
.teras,.foto{position:absolute;top:10px;left:0;width:560px;height:398px;border-radius:0 199px 199px 0}
.teras{box-shadow:0 0 0 14px #A77B2C,0 0 0 28px var(--teras2),0 0 0 42px var(--teras3)}
.foto{z-index:2;overflow:hidden;display:grid;grid-template:1fr 1fr/176px 1fr;gap:8px;background:#A77B2C}
.foto img{width:100%;height:100%;min-height:0;min-width:0;object-fit:cover;display:block}
.foto .utama{grid-area:1/2/3/3}
.kanan .teras,.kanan .foto{left:auto;right:0;border-radius:199px 0 0 199px}
.kanan .foto{grid-template-columns:1fr 176px}
.kanan .foto .utama{grid-area:1/1/3/2}
.teks{position:absolute;z-index:3;top:0;height:100%;left:622px;width:430px;display:flex;flex-direction:column;justify-content:center}
.kanan .teks{left:40px}
h2{font:400 52px/1.15 YS;white-space:nowrap}
.harga{margin:10px 0 14px}
.harga div{display:flex;align-items:baseline;gap:10px;white-space:nowrap;font-size:26px}
.harga strong{font-size:44px;line-height:1.24;font-weight:800;letter-spacing:-.025em;color:var(--harga)}
.harga.satu div{display:block}
.harga.satu strong{display:block;font-size:68px;line-height:1.08}
.teks p{white-space:nowrap;font-size:29px;line-height:1.38}
.tanda{position:absolute;z-index:3;bottom:32px;left:204px;background:#A77B2C;color:#fff;font-weight:800;font-size:28px;padding:8px 20px;border-radius:99px}
.kanan .tanda{left:auto;right:204px}
.catatan{position:absolute;z-index:3;top:26px;left:200px;background:rgba(0,0,0,.6);color:#fff;font-size:23px;padding:4px 12px;border-radius:8px}
`;
const baris = (d, i) => `<section class="baris ${i % 2 ? 'kanan' : ''}" style="top:${178 + i * 430}px">
<div class="teras"></div>
<div class="foto">${[1, 2, 3].map(n => `<img class="${n === 1 ? 'utama' : ''}" src="${foto(`${d.id}-${n}`)}" style="object-position:${d.fokus[n - 1]}">`).join('')}</div>
${d.tanda ? `<div class="tanda">${d.tanda}</div>` : ''}${d.catatan ? `<div class="catatan">${d.catatan}</div>` : ''}
<div class="teks"><h2>${d.nama}</h2>
<div class="harga ${d.harga.length < 2 ? 'satu' : ''}">${d.harga.map(([a, b]) => `<div><strong>${a}</strong>${b}</div>`).join('')}</div>
${d.info.map(t => `<p>${t}</p>`).join('')}</div></section>`;
const tema = {
  'listing': '--latar:#fff;--teks:#2B2111;--harga:#A77B2C;--teras2:#CDAE72;--teras3:#EBDDC0',
  'listing-gelap': '--latar:#1F170B;--teks:#FBF6EC;--harga:#DDB05A;--teras2:#6F5320;--teras3:#413114',
};
const html = t => `<!doctype html><html lang="id"><meta charset="utf-8"><style>${css}</style><body style="${t}"><img class="logo" src="${uri(path.join(dir, 'logo.png'), 'image/png')}"><h1>${judul}</h1>${data.map(baris).join('')}</body></html>`;
fs.mkdirSync(path.join(dir, 'hasil'), { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 2 });
for (const [nama, t] of Object.entries(tema)) {
  await p.setContent(html(t)); await p.evaluate(() => document.fonts.ready);
  console.log(nama, 'teks meluber:', await p.evaluate(() => [...document.querySelectorAll('.teks *')].filter(e => e.scrollWidth > e.clientWidth + 1 && e.clientWidth).map(e => e.textContent)));
  await p.screenshot({ path: path.join(dir, 'hasil', `${nama}.png`) });
}
await b.close();
