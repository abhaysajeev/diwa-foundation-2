// Regenerate hero at high quality + build a tiny blur-up LQIP. Run: node hero-hq.js
const sharp = require('sharp');
const fs = require('fs');

(async () => {
  const meta = await sharp('assets/hero.png').metadata();

  // High-quality hero (native source width, q90 — removes the q74 artifacts)
  await sharp('assets/hero.png')
    .resize({ width: Math.min(1672, meta.width), withoutEnlargement: true })
    .webp({ quality: 90 })
    .toFile('assets/hero.webp');
  const kb = (fs.statSync('assets/hero.webp').size / 1024).toFixed(0);

  // LQIP: 32px wide, blurred, tiny — inlined as a base64 data URI for instant paint
  const buf = await sharp('assets/hero.png')
    .resize({ width: 32 })
    .blur(1.2)
    .webp({ quality: 45 })
    .toBuffer();
  const dataUri = 'data:image/webp;base64,' + buf.toString('base64');
  fs.writeFileSync('lqip.txt', dataUri);

  console.log('hero.webp:', kb, 'KB (' + meta.width + 'x' + meta.height + ' source)');
  console.log('LQIP:', buf.length, 'bytes  | dataUri chars:', dataUri.length);
})().catch((e) => { console.error(e); process.exit(1); });
