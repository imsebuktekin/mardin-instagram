#!/usr/bin/env node
// Gönderi görsellerini üretir: node tools/render.js posts/2026-12-02
// post.json içindeki "slides" dizisini şablonlara göre 1080x1350 JPEG'e çevirir.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const W = 1080, H = 1350;
const brand = JSON.parse(fs.readFileSync(path.join(ROOT, 'brand/brand.json'), 'utf8'));
const C = brand.colors;

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// **kalın** ve satır sonu desteği
const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
const fileUrl = p => 'file://' + path.resolve(ROOT, p);

function fontFaces() {
  const dir = path.join(ROOT, 'brand/fonts');
  const out = [];
  for (const f of fs.readdirSync(dir)) {
    const m = f.match(/^(playfair-display|montserrat)-(latin|latin-ext)-(\d+)-(normal|italic)\.woff2$/);
    if (!m) continue;
    const fam = m[1] === 'montserrat' ? 'Montserrat' : 'Playfair Display';
    const range = m[2] === 'latin'
      ? 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
      : 'U+0100-02AF,U+0304,U+0308,U+0329,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
    out.push(`@font-face{font-family:'${fam}';font-weight:${m[3]};font-style:${m[4]};src:url('${fileUrl('brand/fonts/' + f)}') format('woff2');unicode-range:${range};}`);
  }
  return out.join('\n');
}

const BASE_CSS = `
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:${C.navy}}
body{font-family:'Montserrat',sans-serif;color:${C.cream};-webkit-font-smoothing:antialiased}
.slide{position:relative;width:${W}px;height:${H}px;overflow:hidden}
.bg{position:absolute;inset:0;background-size:cover;background-position:center}
.shade{position:absolute;inset:0}
.logo{position:absolute;top:56px;left:64px;height:44px;opacity:.95}
.handle{position:absolute;bottom:52px;left:64px;font-size:26px;letter-spacing:2px;font-weight:600;opacity:.9}
.pager{position:absolute;bottom:52px;right:64px;font-size:24px;letter-spacing:3px;font-weight:600;opacity:.8}
.kicker{display:inline-block;font-size:26px;font-weight:700;letter-spacing:5px;text-transform:uppercase;color:${C.navy};background:${C.sand};padding:12px 22px;border-radius:4px}
h1{font-family:'Playfair Display',serif;font-weight:800;line-height:1.05;letter-spacing:-1px}
h2{font-family:'Playfair Display',serif;font-weight:700;line-height:1.1}
p{line-height:1.45}
b{color:${C.sand};font-weight:700}
.rule{width:120px;height:6px;background:${C.accent};border-radius:3px}
`;

const T = {};

// Tam ekran fotoğraf + alt kısımda büyük başlık
T.kapak = (s, ctx) => `
<div class="slide">
  <div class="bg" style="background-image:url('${fileUrl(s.photo)}');background-position:${s.focus || 'center'}"></div>
  <div class="shade" style="background:linear-gradient(180deg,rgba(20,26,36,.55) 0%,rgba(20,26,36,0) 22%,rgba(20,26,36,0) 42%,rgba(20,26,36,.92) 78%,rgba(20,26,36,.97) 100%)"></div>
  <img class="logo" src="${fileUrl('brand/logo/logo.png')}">
  <div style="position:absolute;left:64px;right:64px;bottom:150px">
    ${s.kicker ? `<div class="kicker">${esc(s.kicker)}</div>` : ''}
    <h1 style="font-size:${s.size || 104}px;margin-top:34px">${rich(s.title)}</h1>
    ${s.subtitle ? `<p style="font-size:36px;margin-top:30px;font-weight:500;max-width:900px">${rich(s.subtitle)}</p>` : ''}
  </div>
  <div class="handle">@${brand.instagram}</div>
  ${ctx.total > 1 ? `<div class="pager">KAYDIR →</div>` : ''}
</div>`;

// Üstte fotoğraf, altta numaralı bilgi kartı
T.durak = (s, ctx) => `
<div class="slide" style="background:${C.navy}">
  <div class="bg" style="bottom:auto;height:880px;background-image:url('${fileUrl(s.photo)}');background-position:${s.focus || 'center'}"></div>
  <div class="shade" style="bottom:auto;height:880px;background:linear-gradient(180deg,rgba(20,26,36,.45) 0%,rgba(20,26,36,0) 25%,rgba(20,26,36,0) 70%,${C.navy} 100%)"></div>
  <img class="logo" src="${fileUrl('brand/logo/logo.png')}">
  <div style="position:absolute;left:64px;right:64px;top:760px">
    <div style="display:flex;align-items:center;gap:26px">
      ${s.num ? `<div style="font-family:'Playfair Display';font-weight:800;font-size:96px;color:${C.accent};line-height:1">${esc(s.num)}</div>` : ''}
      <div>
        ${s.kicker ? `<div style="font-size:24px;font-weight:700;letter-spacing:4px;color:${C.sand};text-transform:uppercase">${esc(s.kicker)}</div>` : ''}
        <h2 style="font-size:${s.size || 68}px;margin-top:6px">${rich(s.title)}</h2>
      </div>
    </div>
    <p style="font-size:37px;margin-top:30px;font-weight:400;color:${C.cream}">${rich(s.text)}</p>
  </div>
  <div class="handle">@${brand.instagram}</div>
  <div class="pager">${ctx.index}/${ctx.total}</div>
</div>`;

// Fotoğrafsız, kum rengi zeminde madde listesi
T.liste = (s, ctx) => `
<div class="slide" style="background:${C.sandLight};color:${C.navy}">
  <div class="shade" style="background:radial-gradient(circle at 85% 10%,rgba(232,94,52,.18),transparent 45%),radial-gradient(circle at 0% 100%,rgba(31,42,54,.10),transparent 50%)"></div>
  <svg style="position:absolute;right:-60px;top:-60px;opacity:.10" width="420" height="420" viewBox="0 0 100 100"><g fill="none" stroke="${C.navy}" stroke-width="1.2">${[...Array(6)].map((_, i) => `<path d="M${10 + i * 6} 100 V${50 + i * 3} A${40 - i * 6} ${40 - i * 6} 0 0 1 ${90 - i * 6} ${50 + i * 3} V100"/>`).join('')}</g></svg>
  <div style="position:absolute;left:72px;right:72px;top:110px">
    ${s.kicker ? `<div class="kicker" style="background:${C.navy};color:${C.sandLight}">${esc(s.kicker)}</div>` : ''}
    <h2 style="font-size:${s.size || 72}px;margin-top:34px;color:${C.navy}">${esc(s.title)}</h2>
    <div class="rule" style="margin-top:34px"></div>
    <div style="margin-top:46px;display:flex;flex-direction:column;gap:${s.gap || 50}px">
      ${(s.items || []).map(it => `
      <div style="display:flex;gap:26px;align-items:flex-start">
        <div style="flex:0 0 76px;height:76px;border-radius:50%;background:${C.navy};color:${C.sandLight};display:flex;align-items:center;justify-content:center;font-size:32px">${esc(it.icon || '•')}</div>
        <p style="font-size:${s.itemSize || 38}px;color:${C.navy};padding-top:6px">${rich(it.text).replace(/<b>/g, `<b style="color:${C.accentDark}">`)}</p>
      </div>`).join('')}
    </div>
  </div>
  <div class="handle" style="color:${C.navy}">@${brand.instagram}</div>
  ${ctx.total > 1 ? `<div class="pager" style="color:${C.navy}">${ctx.index}/${ctx.total}</div>` : ''}
</div>`;

// Kapanış: WhatsApp çağrısı
T.cta = (s, ctx) => `
<div class="slide" style="background:${C.navy}">
  ${s.photo ? `<div class="bg" style="background-image:url('${fileUrl(s.photo)}');opacity:.28;filter:grayscale(.2)"></div>` : ''}
  <div class="shade" style="background:linear-gradient(180deg,rgba(20,26,36,.6),rgba(20,26,36,.92))"></div>
  <img class="logo" src="${fileUrl('brand/logo/logo.png')}">
  <div style="position:absolute;left:72px;right:72px;top:${s.top || 330}px;text-align:left">
    <h2 style="font-size:${s.size || 84}px">${rich(s.title || 'Rotanızı birlikte\nplanlayalım')}</h2>
    <div class="rule" style="margin-top:40px"></div>
    <p style="font-size:36px;margin-top:40px;font-weight:500">${rich(s.text || 'Fiyat ve rezervasyon için\n**WhatsApp**\'tan yazın')}</p>
    <div style="margin-top:54px;display:inline-flex;align-items:center;gap:24px;background:${C.whatsapp};color:#fff;padding:26px 40px;border-radius:80px;font-size:46px;font-weight:700;letter-spacing:1px">
      <svg width="54" height="54" viewBox="0 0 32 32" fill="#fff"><path d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.4c-2.1 0-4.1-.6-5.8-1.7l-.4-.3-3.8 1.2 1.2-3.7-.3-.4c-1.2-1.8-1.9-3.9-1.9-6.1C5 9.9 9.9 5.2 16 5.2s11 4.7 11 10.6-4.9 10.6-11 10.6zm6-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.8-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.6 5.8 5 .8.4 1.4.6 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.3.2-1.5-.1-.1-.3-.2-.6-.4z"/></svg>
      ${esc(brand.whatsappDisplay)}
    </div>
    <p style="font-size:30px;margin-top:60px;opacity:.85">${esc(brand.website)}</p>
    <p style="font-size:24px;margin-top:14px;opacity:.6;letter-spacing:1px">TÜRSAB Belge No: ${esc(brand.tursab)}</p>
  </div>
  <div class="handle">@${brand.instagram}</div>
  ${ctx.total > 1 ? `<div class="pager">${ctx.index}/${ctx.total}</div>` : ''}
</div>`;

// Büyük alıntı/söz, fotoğraf üstünde ortalanmış
T.soz = (s, ctx) => `
<div class="slide">
  <div class="bg" style="background-image:url('${fileUrl(s.photo)}');background-position:${s.focus || 'center'}"></div>
  <div class="shade" style="background:rgba(20,26,36,${s.dim ?? .55})"></div>
  <img class="logo" src="${fileUrl('brand/logo/logo.png')}">
  <div style="position:absolute;left:90px;right:90px;top:50%;transform:translateY(-50%);text-align:center">
    ${s.kicker ? `<div class="kicker">${esc(s.kicker)}</div>` : ''}
    <h2 style="font-size:${s.size || 76}px;margin-top:40px;font-style:italic;font-weight:700">${rich(s.title)}</h2>
    ${s.text ? `<p style="font-size:34px;margin-top:36px;font-weight:500">${rich(s.text)}</p>` : ''}
  </div>
  <div class="handle">@${brand.instagram}</div>
  ${ctx.total > 1 ? `<div class="pager">${ctx.index}/${ctx.total}</div>` : ''}
</div>`;

// Misafir yorumu kartı: fotoğraf zemin, krem kart, yıldızlar, alıntı, isim ve kaynak.
// Alanlar: photo, stars (1-5), quote, author, meta (ör. "Ekim 2025 · Mardin turu"), source ("Google" | "Tripadvisor"), kicker
T.yorum = (s, ctx) => {
  const n = Math.max(0, Math.min(5, s.stars ?? 5));
  const len = String(s.quote || '').length;
  const size = s.size || (len > 260 ? 34 : len > 170 ? 39 : len > 100 ? 45 : 52);
  return `
<div class="slide">
  ${s.photo ? `<div class="bg" style="background-image:url('${fileUrl(s.photo)}');background-position:${s.focus || 'center'};filter:blur(3px);transform:scale(1.04)"></div>` : ''}
  <div class="shade" style="background:${s.photo ? 'rgba(20,26,36,.55)' : C.navy}"></div>
  <img class="logo" src="${fileUrl('brand/logo/logo.png')}">
  <div style="position:absolute;left:70px;right:70px;top:50%;transform:translateY(-50%);background:${C.cream};border-radius:28px;padding:70px 68px 56px;box-shadow:0 30px 80px rgba(0,0,0,.35);color:${C.navy}">
    <div style="position:absolute;top:-58px;left:56px;width:116px;height:116px;border-radius:50%;background:${C.accent};display:flex;align-items:center;justify-content:center;font-family:'Playfair Display';font-weight:800;font-size:120px;color:#fff;line-height:1;padding-top:48px">“</div>
    <div style="display:flex;justify-content:space-between;align-items:center">
      <div style="font-size:44px;letter-spacing:6px;color:#F5B83D">${'★'.repeat(n)}<span style="color:#d9cfbf">${'★'.repeat(5 - n)}</span></div>
      <div style="font-size:22px;font-weight:700;letter-spacing:4px;text-transform:uppercase;color:${C.accentDark}">${esc(s.kicker || 'Misafir yorumu')}</div>
    </div>
    <p style="font-family:'Playfair Display';font-style:italic;font-weight:500;font-size:${size}px;line-height:1.38;margin-top:34px">${rich(s.quote).replace(/<b>/g, `<b style="color:${C.accentDark}">`)}</p>
    <div style="width:90px;height:5px;background:${C.sand};border-radius:3px;margin-top:40px"></div>
    <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:26px;gap:20px">
      <div>
        <div style="font-size:34px;font-weight:700">${esc(s.author)}</div>
        ${s.meta ? `<div style="font-size:24px;margin-top:8px;opacity:.7">${esc(s.meta)}</div>` : ''}
      </div>
      ${s.source ? `<div style="flex:none;font-size:22px;font-weight:700;letter-spacing:2px;border:2px solid ${C.navy};border-radius:40px;padding:10px 22px">${esc(s.source)} yorumu</div>` : ''}
    </div>
  </div>
  <div class="handle">@${brand.instagram}</div>
  ${ctx.total > 1 ? `<div class="pager">${ctx.index}/${ctx.total}</div>` : ''}
</div>`;
};

async function main() {
  const dir = path.resolve(process.argv[2] || '');
  const postFile = path.join(dir, 'post.json');
  if (!fs.existsSync(postFile)) { console.error('post.json bulunamadı: ' + postFile); process.exit(1); }
  const post = JSON.parse(fs.readFileSync(postFile, 'utf8'));
  const slides = post.slides || [];
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const images = [];
  for (let i = 0; i < slides.length; i++) {
    const s = slides[i];
    const tpl = T[s.template];
    if (!tpl) throw new Error('Bilinmeyen şablon: ' + s.template);
    if (s.photo && !fs.existsSync(path.resolve(ROOT, s.photo))) throw new Error('Fotoğraf yok: ' + s.photo);
    const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><style>${fontFaces()}${BASE_CSS}</style></head><body>${tpl(s, { index: i + 1, total: slides.length })}</body></html>`;
    const tmp = path.join(dir, '.render.html');
    fs.writeFileSync(tmp, html);
    await page.goto('file://' + tmp);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);
    const out = `${String(i + 1).padStart(2, '0')}.jpg`;
    await page.screenshot({ path: path.join(dir, out), type: 'jpeg', quality: 90 });
    fs.unlinkSync(tmp);
    images.push(out);
    console.log('✓', path.relative(ROOT, path.join(dir, out)));
  }
  await browser.close();
  post.images = images;
  fs.writeFileSync(postFile, JSON.stringify(post, null, 2) + '\n');
}

main().catch(e => { console.error(e); process.exit(1); });
