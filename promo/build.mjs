// Renders poster.html to poster.png, then checks the result. Exit 1 if any check fails.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // preinstalled globally
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';

export const URL_ = 'https://habit-tracker-iota-flax-37.vercel.app/';
const W = 1080, H = 1350;
const here = p => fileURLToPath(new URL(p, import.meta.url));

const qr = await QRCode.toString(URL_, { type: 'svg', errorCorrectionLevel: 'M', margin: 4, color: { dark: '#000000', light: '#ffffff' } });
const logo = readFileSync(here('../public/icon.svg'), 'utf8').replace(/<metadata>[\s\S]*?<\/metadata>/, '');
const html = readFileSync(here('poster.html'), 'utf8').replace('{{QR}}', qr).replace('{{LOGO}}', logo);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
const info = await page.evaluate(({ W, H }) => {
  const out = [];
  for (const el of document.querySelectorAll('.poster *')) {
    const r = el.getBoundingClientRect();
    if (r.width && (r.right > W + 0.5 || r.bottom > H + 0.5 || r.left < -0.5 || r.top < -0.5)) out.push(el.className || el.tagName);
    if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== 'visible') out.push('clip:' + (el.className || el.tagName));
  }
  const gap = document.querySelector('.bottom').getBoundingClientRect().top - document.querySelector('.cols').getBoundingClientRect().bottom;
  if (gap < 32) out.push(`qr block only ${Math.round(gap)}px below cards`);
  // Every font family the poster uses must draw Mongolian Ө/Ү itself, not fall back.
  const ctx = document.createElement('canvas').getContext('2d');
  const w = f => { ctx.font = f; return ctx.measureText('ӨөҮү').width; };
  const fams = new Set([...document.querySelectorAll('.poster *')].map(e => getComputedStyle(e).fontFamily.split(',')[0].trim().replace(/["']/g, '')));
  for (const f of fams) if (w(`800 60px "${f}", monospace`) === w('800 60px monospace')) out.push(`font ${f} lacks Ө/Ү`);
  return { outside: out, fonts: ['Onest'].every(n => [...document.fonts].some(f => f.family.replace(/"/g,'') === n && f.status === 'loaded')), qrPx: document.querySelector('.qr svg')?.getBoundingClientRect().width ?? 0 };
}, { W, H });
await page.screenshot({ path: here('poster.png'), clip: { x: 0, y: 0, width: W, height: H } });
await browser.close();

const fails = [];
// Claims must match the app: default helper is a cat (src/lib/pets.ts), Android menu may say either label (src/i18n.ts installHow.android).
const text = readFileSync(here('poster.html'), 'utf8');
if (/туслах туулай/i.test(text)) fails.push('claim: helper is not always a bunny');
if (!/Add to Home screen/.test(text)) fails.push('claim: Android step must also name "Add to Home screen"');
const png = PNG.sync.read(readFileSync(here('poster.png')));
if (png.width !== W || png.height !== H) fails.push(`size ${png.width}x${png.height}`);
const code = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
if (code?.data !== URL_) fails.push(`qr decoded: ${code?.data}`);
if (info.outside.length) fails.push(`overflow: ${info.outside.join(', ')}`);
if (!info.fonts) fails.push('fonts not loaded');
if (info.qrPx < 280) fails.push(`qr too small: ${info.qrPx}px (min 280)`);
if (fails.length) { console.error('FAIL\n- ' + fails.join('\n- ')); process.exit(1); }
console.log(`PASS size ${W}x${H}, qr=${code.data}, qr ${Math.round(info.qrPx)}px, fonts ok, no overflow`);
