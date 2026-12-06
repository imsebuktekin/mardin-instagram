#!/usr/bin/env node
// Misafir/tanıtım videosunu Instagram Reels'e hazırlar:
//   node tools/reel.js <girdi-video> posts/<tarih> [--etiket "Misafirimiz anlatıyor"] [--alt "Mardin turu deneyimi"]
// Çıktı: posts/<tarih>/reel.mp4 (1080x1920, H.264/AAC), posts/<tarih>/kapak.jpg
// Uygulanan: sıcak renk filtresi, hafif vinyet ve netlik, logo + @hesap filigranı,
// ilk saniyelerde alt bant, sonda 3,5 sn WhatsApp kapanış kartı, ses seviyesi dengeleme.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const brand = JSON.parse(fs.readFileSync(path.join(ROOT, 'brand/brand.json'), 'utf8'));
const C = brand.colors;
const W = 1080, H = 1920, FPS = 30, END = 3.5;

function arg(name, def) {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : def;
}
const input = process.argv[2];
const outDir = path.resolve(process.argv[3] || '');
if (!input || !fs.existsSync(input) || !process.argv[3]) {
  console.error('Kullanım: node tools/reel.js <video> posts/<tarih> [--etiket ".."] [--alt ".."]');
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });
const etiket = arg('--etiket', 'Misafirimiz anlatıyor');
const alt = arg('--alt', 'Mardin turu deneyimi');

const fileUrl = p => 'file://' + path.resolve(ROOT, p);
function fontFaces() {
  const dir = path.join(ROOT, 'brand/fonts');
  return fs.readdirSync(dir).map(f => {
    const m = f.match(/^(playfair-display|montserrat)-(latin|latin-ext)-(\d+)-(normal|italic)\.woff2$/);
    if (!m) return '';
    const fam = m[1] === 'montserrat' ? 'Montserrat' : 'Playfair Display';
    return `@font-face{font-family:'${fam}';font-weight:${m[3]};font-style:${m[4]};src:url('${fileUrl('brand/fonts/' + f)}')}`;
  }).join('\n');
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const page = (body, bg = 'transparent') => `<!doctype html><html lang="tr"><head><meta charset="utf-8"><style>${fontFaces()}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:${W}px;height:${H}px;background:${bg};overflow:hidden}
body{font-family:Montserrat,sans-serif;color:${C.cream};-webkit-font-smoothing:antialiased}
b{color:${C.sand}}</style></head><body>${body}</body></html>`;

const WATERMARK = page(`
<div style="position:absolute;left:0;right:0;top:0;height:260px;background:linear-gradient(180deg,rgba(20,26,36,.55),rgba(20,26,36,0))"></div>
<img src="${fileUrl('brand/logo/logo.png')}" style="position:absolute;top:70px;left:60px;height:58px">
<div style="position:absolute;left:0;right:0;bottom:0;height:200px;background:linear-gradient(0deg,rgba(20,26,36,.5),rgba(20,26,36,0))"></div>
<div style="position:absolute;left:60px;bottom:70px;font-size:30px;font-weight:600;letter-spacing:2px;opacity:.92">@${brand.instagram}</div>
<div style="position:absolute;right:60px;bottom:70px;font-size:26px;font-weight:500;opacity:.8">${esc(brand.website)}</div>`);

const ALTBANT = page(`
<div style="position:absolute;left:60px;right:60px;bottom:230px;background:rgba(20,26,36,.82);border-left:10px solid ${C.accent};border-radius:14px;padding:34px 40px">
  <div style="font-size:40px;letter-spacing:6px;color:#F5B83D">★★★★★</div>
  <div style="font-family:'Playfair Display';font-weight:800;font-size:66px;margin-top:10px;line-height:1.1">${esc(etiket)}</div>
  <div style="font-size:34px;font-weight:500;margin-top:12px;color:${C.sand}">${esc(alt)}</div>
</div>`);

const KAPANIS = page(`
<div style="position:absolute;inset:0;background:radial-gradient(circle at 80% 15%,rgba(232,94,52,.25),transparent 45%),${C.navy}"></div>
<img src="${fileUrl('brand/logo/logo.png')}" style="position:absolute;top:120px;left:80px;height:70px">
<div style="position:absolute;left:80px;right:80px;top:560px">
  <div style="font-size:44px;letter-spacing:8px;color:#F5B83D">★★★★★</div>
  <div style="font-family:'Playfair Display';font-weight:800;font-size:104px;line-height:1.05;margin-top:30px">Sıradaki<br>misafirimiz<br>siz olun</div>
  <div style="width:140px;height:8px;background:${C.accent};border-radius:4px;margin-top:50px"></div>
  <div style="font-size:42px;margin-top:50px;font-weight:500;line-height:1.4">Fiyat ve rezervasyon için<br><b>WhatsApp</b>'tan yazın</div>
  <div style="margin-top:56px;display:inline-flex;align-items:center;gap:26px;background:${C.whatsapp};color:#fff;padding:30px 48px;border-radius:90px;font-size:56px;font-weight:700">
    <svg width="64" height="64" viewBox="0 0 32 32" fill="#fff"><path d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.4c-2.1 0-4.1-.6-5.8-1.7l-.4-.3-3.8 1.2 1.2-3.7-.3-.4c-1.2-1.8-1.9-3.9-1.9-6.1C5 9.9 9.9 5.2 16 5.2s11 4.7 11 10.6-4.9 10.6-11 10.6zm6-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.8-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.6 5.8 5 .8.4 1.4.6 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.3.2-1.5-.1-.1-.3-.2-.6-.4z"/></svg>
    ${esc(brand.whatsappDisplay)}
  </div>
</div>
<div style="position:absolute;left:80px;bottom:110px;font-size:32px;opacity:.85">${esc(brand.website)}</div>
<div style="position:absolute;left:80px;bottom:66px;font-size:26px;opacity:.6">TÜRSAB Belge No: ${esc(brand.tursab)}</div>`, C.navy);

async function shots(tmp) {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H } });
  for (const [name, html, transparent] of [['wm', WATERMARK, true], ['bant', ALTBANT, true], ['son', KAPANIS, false]]) {
    const f = path.join(tmp, name + '.html');
    fs.writeFileSync(f, html);
    await p.goto('file://' + f);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(tmp, name + '.png'), omitBackground: transparent });
  }
  await b.close();
}

(async () => {
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'reel-'));
  await shots(tmp);
  const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', input]).toString());
  const total = dur + END;
  const out = path.join(outDir, 'reel.mp4');
  const fc = [
    // ffmpeg telefon döndürme bilgisini kendisi uygular; dikey kırp + ölçekle
    `[0:v]fps=${FPS},scale=${W}:${H}:force_original_aspect_ratio=increase:flags=lanczos,crop=${W}:${H},setsar=1,` +
      `eq=contrast=1.07:saturation=1.18:gamma=1.03,colortemperature=temperature=5400:mix=0.5,` +
      `vignette=angle=PI/6,unsharp=5:5:0.6,format=yuv420p[v0]`,
    `[v0][1:v]overlay=0:0:shortest=1[v1]`,
    `[2:v]format=rgba,fade=t=in:st=0.6:d=0.5:alpha=1,fade=t=out:st=6.0:d=0.6:alpha=1[bant]`,
    `[v1][bant]overlay=0:0:enable='between(t,0.5,6.8)'[v2]`,
    `[3:v]fps=${FPS},format=yuv420p,fade=t=in:st=0:d=0.5[son]`,
    `[v2]trim=duration=${dur.toFixed(3)},setpts=PTS-STARTPTS,fade=t=out:st=${(dur - 0.5).toFixed(2)}:d=0.5[v3]`,
    `[v3][son]concat=n=2:v=1:a=0[v]`,
    `[0:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,afade=t=out:st=${(dur - 0.8).toFixed(2)}:d=0.8,apad=whole_dur=${total.toFixed(2)}[a]`,
  ].join(';');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', input,
    '-loop', '1', '-i', path.join(tmp, 'wm.png'),
    '-loop', '1', '-t', String(dur), '-i', path.join(tmp, 'bant.png'),
    '-loop', '1', '-t', String(END), '-i', path.join(tmp, 'son.png'),
    '-filter_complex', fc, '-map', '[v]', '-map', '[a]', '-t', total.toFixed(2),
    '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'slow', '-crf', '23', '-maxrate', '6M', '-bufsize', '12M',
    '-pix_fmt', 'yuv420p', '-r', String(FPS), '-g', String(FPS * 2),
    '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', out], { stdio: 'inherit' });
  // Kapak: alt bantlı ilk saniyelerden bir kare
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', '2.5', '-i', out, '-frames:v', '1', '-q:v', '3', path.join(outDir, 'kapak.jpg')]);
  if (process.env.REEL_KEEP) console.log('geçici:', tmp); else fs.rmSync(tmp, { recursive: true, force: true });
  const mb = (fs.statSync(out).size / 1048576).toFixed(1);
  console.log(`✓ ${path.relative(ROOT, out)} (${total.toFixed(1)} sn, ${mb} MB) + kapak.jpg`);
})().catch(e => { console.error(e); process.exit(1); });
