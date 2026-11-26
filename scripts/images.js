import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SRC = 'src/assets/images-src';
const OUT = 'src/assets/images';

// Ширини за префіксом імені файлу: work-01.svg -> 'work'
const WIDTHS = { work: [400, 800], journal: [150, 300] };

await mkdir(OUT, { recursive: true });

for (const file of await readdir(SRC)) {
  const { name, ext } = path.parse(file);
  if (!/^\.(svg|png|jpe?g)$/i.test(ext)) continue;

  const widths = WIDTHS[name.split('-')[0]] ?? [400, 800];

  for (const width of widths) {
    // density потрібна лише для SVG: він растеризується з високою чіткістю
    const image = sharp(path.join(SRC, file), { density: 300 }).resize({ width });

    await Promise.all([
      image.clone().avif({ quality: 50 }).toFile(`${OUT}/${name}-${width}.avif`),
      image.clone().webp({ quality: 75 }).toFile(`${OUT}/${name}-${width}.webp`),
      image.clone().jpeg({ quality: 80, mozjpeg: true }).toFile(`${OUT}/${name}-${width}.jpg`),
    ]);
    console.log(`✓ ${name}-${width}`);
  }
}
