import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs/promises';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const assetsDir = path.join(root, 'public', 'assets');

// Converts every PNG under public/assets to WebP next to the original.
// Non-destructive: the source PNGs are kept for visual comparison and
// only deleted manually once the WebP output has been checked.
const files = (await fs.readdir(assetsDir)).filter((f) => f.endsWith('.png'));

let totalBefore = 0;
let totalAfter = 0;

for (const file of files) {
  const src = path.join(assetsDir, file);
  const dest = src.replace(/\.png$/, '.webp');
  const before = (await fs.stat(src)).size;

  await sharp(src)
    .resize({ width: 1024, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(dest);

  const after = (await fs.stat(dest)).size;
  totalBefore += before;
  totalAfter += after;
  console.log(`${file}: ${(before / 1024).toFixed(0)}KB -> ${(after / 1024).toFixed(0)}KB`);
}

console.log(`\nTotal: ${(totalBefore / 1024).toFixed(0)}KB -> ${(totalAfter / 1024).toFixed(0)}KB`);
