import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const source = path.join(root, 'public', 'assets', 'hidden-lion.webp');
const appDir = path.join(root, 'src', 'app');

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
  .resize(32, 32, { fit: 'cover' })
  .png({ compressionLevel: 9 })
  .toFile(path.join(appDir, 'icon.png'));

await square
  .clone()
  .resize(180, 180, { fit: 'cover' })
  .png({ compressionLevel: 9 })
  .toFile(path.join(appDir, 'apple-icon.png'));

// Modern browsers accept PNG bytes served with an .ico extension — this
// replaces the default Next.js favicon.ico so legacy /favicon.ico requests
// also return the pig instead of the Next.js triangle.
await square
  .clone()
  .resize(48, 48, { fit: 'cover' })
  .png({ compressionLevel: 9 })
  .toFile(path.join(appDir, 'favicon.ico'));

console.log('Wrote src/app/icon.png (32x32), apple-icon.png (180x180), favicon.ico (48x48 PNG)');
