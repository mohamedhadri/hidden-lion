import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs/promises';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const source = path.join(root, 'public', 'assets', 'hidden-lion.webp');
const iconsDir = path.join(root, 'public', 'icons');

await fs.mkdir(iconsDir, { recursive: true });

const meta = await sharp(source).metadata();
const size = Math.min(meta.width, meta.height);

const square = sharp(source).extract({
  left: Math.round((meta.width - size) / 2),
  top: 0,
  width: size,
  height: size,
});

await square
  .clone()
  .resize(192, 192, { fit: 'cover' })
  .png({ compressionLevel: 9 })
  .toFile(path.join(iconsDir, 'icon-192.png'));

await square
  .clone()
  .resize(512, 512, { fit: 'cover' })
  .png({ compressionLevel: 9 })
  .toFile(path.join(iconsDir, 'icon-512.png'));

// Maskable: artwork inside the ~80% safe zone on the navy background.
const inner = await square.clone().resize(410, 410, { fit: 'cover' }).png().toBuffer();
await sharp({
  create: { width: 512, height: 512, channels: 4, background: { r: 10, g: 14, b: 31, alpha: 1 } },
})
  .composite([{ input: inner, gravity: 'center' }])
  .png({ compressionLevel: 9 })
  .toFile(path.join(iconsDir, 'icon-512-maskable.png'));

console.log('Wrote public/icons/icon-192.png, icon-512.png, icon-512-maskable.png');
