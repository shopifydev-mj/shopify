// Builds every portrait on the site from one transparent cutout.
// To change the photo, replace the source file, then run:
//   npm run build:portrait && npm run build:site
import { join } from 'node:path';
import sharp from 'sharp';
import { ROOT } from './site-layout.mjs';

export const portraitSource = join(ROOT, 'images/json_avatay_new.png');

// Dark hair needs something lighter than the page colour behind it.
export const backdrop = (width, height) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <defs><radialGradient id="g" cx="52%" cy="32%" r="75%"><stop offset="0" stop-color="#5a6f3f"/><stop offset=".55" stop-color="#2c3a20"/><stop offset="1" stop-color="#151c10"/></radialGradient></defs>
  <rect width="100%" height="100%" fill="url(#g)"/></svg>`);

async function photo(file, { width, height, scaledWidth, left, top }) {
  const person = await sharp(portraitSource).resize({ width: scaledWidth }).extract({ left, top, width, height }).toBuffer();
  const full = await sharp(backdrop(width, height)).composite([{ input: person }]).png().toBuffer();
  await sharp(full).jpeg({ quality: 86, mozjpeg: true }).toFile(join(ROOT, 'images', file));
  console.log(`Built images/${file} (${width}x${height})`);
  return full;
}

if (process.argv[1]?.endsWith('optimize-portrait.mjs')) {
  // The homepage "O" and the phone CV crop both rely on where the face sits in this frame.
  const portrait = await photo('jason-portrait.jpg', { width: 640, height: 800, scaledWidth: 690, left: 23, top: 0 });
  // Homepage copies: the small face inside the "O", and the About photo.
  await sharp(portrait).webp({ quality: 80 }).toFile(join(ROOT, 'images/jason-portrait.webp'));
  for (const width of [160, 320]) {
    await sharp(portrait).resize({ width }).webp({ quality: 80 }).toFile(join(ROOT, `images/hero-portrait-${width}.webp`));
  }
  // Header logo and browser tab icon share one file.
  await sharp(join(ROOT, 'images/jason_logo.png')).resize(96, 96).png({ palette: true, quality: 90, compressionLevel: 9 }).toFile(join(ROOT, 'images/logo-96.png'));
  await photo('jason-avatar.jpg', { width: 192, height: 192, scaledWidth: 460, left: 143, top: 38 });
}
