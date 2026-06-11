import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const source = path.join(root, 'public', 'assets', 'hidden-lion.webp');
const dest = path.join(root, 'src', 'app', 'opengraph-image.png');

// 1200x630 share card: navy gradient, gold hairline, bilingual title,
// lion portrait on the left. SVG text is shaped by librsvg/pango, which
// handles Arabic correctly (unlike satori).
const W = 1200;
const H = 630;

const bg = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#101732"/>
      <stop offset="1" stop-color="#0a0e1f"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <rect x="40" y="40" width="${W - 80}" height="${H - 80}" fill="none" stroke="#d4a843" stroke-opacity="0.35" stroke-width="2" rx="18"/>
  <text x="760" y="270" text-anchor="middle" font-family="Tahoma, 'Segoe UI', sans-serif" font-size="92" font-weight="bold" fill="#f4c964">الأسد الخفي</text>
  <text x="760" y="360" text-anchor="middle" font-family="Tahoma, 'Segoe UI', sans-serif" font-size="48" fill="#f4ecd6">The Hidden Lion</text>
  <text x="760" y="430" text-anchor="middle" font-family="Tahoma, 'Segoe UI', sans-serif" font-size="26" fill="#9aa0b5">لعبة ورق سياسيّة استراتيجيّة</text>
  <text x="760" y="475" text-anchor="middle" font-family="Tahoma, 'Segoe UI', sans-serif" font-size="26" fill="#9aa0b5">A strategic political card game</text>
</svg>`);

const portraitH = H - 120;
const portrait = await sharp(source)
  .resize({ height: portraitH })
  .toBuffer();
const portraitMeta = await sharp(portrait).metadata();

const framed = await sharp({
  create: { width: portraitMeta.width + 8, height: portraitH + 8, channels: 4, background: { r: 212, g: 168, b: 67, alpha: 1 } },
})
  .composite([{ input: portrait, top: 4, left: 4 }])
  .png()
  .toBuffer();

await sharp(bg)
  .composite([{ input: framed, top: 60, left: 80 }])
  .png({ compressionLevel: 9 })
  .toFile(dest);

console.log(`Wrote ${path.relative(root, dest)} (${W}x${H})`);
