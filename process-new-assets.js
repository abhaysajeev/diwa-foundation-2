// Process the new background + logo. Run: node process-new-assets.js
const sharp = require('sharp');
const fs = require('fs');

(async () => {
  // ---- HERO: new_background.PNG -> high-quality webp + blur-up LQIP ----
  const bgMeta = await sharp('new_background.PNG').metadata();
  await sharp('new_background.PNG')
    .resize({ width: Math.min(1672, bgMeta.width), withoutEnlargement: true })
    .webp({ quality: 90 })
    .toFile('assets/hero.webp');
  const heroKb = (fs.statSync('assets/hero.webp').size / 1024).toFixed(0);

  const lqipBuf = await sharp('new_background.PNG')
    .resize({ width: 32 }).blur(1.2).webp({ quality: 45 }).toBuffer();
  const dataUri = 'data:image/webp;base64,' + lqipBuf.toString('base64');
  fs.writeFileSync('lqip.txt', dataUri);

  // ---- LOGO: new_logo.jpeg -> knock out white bg -> transparent webp ----
  const { data, info } = await sharp('new_logo.jpeg')
    .ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    // near-white pixel -> fully transparent (colored shapes are saturated, untouched)
    if (data[i] > 238 && data[i + 1] > 238 && data[i + 2] > 238) data[i + 3] = 0;
  }
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .trim()                       // crop away the now-transparent margin
    .resize({ width: 320 })
    .webp({ quality: 92 })
    .toFile('assets/logo.webp');
  const logoKb = (fs.statSync('assets/logo.webp').size / 1024).toFixed(0);

  console.log('hero.webp:', heroKb, 'KB (' + bgMeta.width + 'x' + bgMeta.height + ')');
  console.log('logo.webp:', logoKb, 'KB (white removed, trimmed, transparent)');
  console.log('LQIP dataUri chars:', dataUri.length);
})().catch((e) => { console.error(e); process.exit(1); });
