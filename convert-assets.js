// One-off asset optimizer: PNG -> WebP, right-sized. Run: node convert-assets.js
const sharp = require('sharp');
const path = require('path');

// [source, output, maxWidth, quality]
const jobs = [
  ['assets/hero.png',          'assets/hero.webp',          1920, 74],
  ['assets/logo.png',          'assets/logo.webp',           320, 90],
  ['women_empowered.png',      'women_empowered.webp',       360, 82],
  ['children_supported.png',   'children_supported.webp',    360, 82],
  ['community_programs.png',    'community_programs.webp',    360, 82],
  ['last_one.png',             'last_one.webp',              360, 82],
];

(async () => {
  for (const [src, out, maxW, q] of jobs) {
    const inPath = path.join(__dirname, src);
    const outPath = path.join(__dirname, out);
    const meta = await sharp(inPath).metadata();
    await sharp(inPath)
      .resize({ width: Math.min(maxW, meta.width), withoutEnlargement: true })
      .webp({ quality: q })
      .toFile(outPath);
    const fs = require('fs');
    const before = (fs.statSync(inPath).size / 1024).toFixed(0);
    const after = (fs.statSync(outPath).size / 1024).toFixed(0);
    console.log(`${src} (${meta.width}x${meta.height}, ${before}KB) -> ${out} (${after}KB)`);
  }
})().catch((e) => { console.error(e); process.exit(1); });
