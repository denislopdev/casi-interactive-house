/**
 * Pre-renders the social share pictures (1200x630) that the static pages
 * /s/<appliance>/ and the home page point to:
 *   public/share/<applianceId>.jpg   (broken appliance + funny caption + CASI logo)
 *   public/og-image.png              (generic house picture used by the home page)
 *
 * Needs a running build:  npm run build && npm run preview &   then:  node scripts/make-share-cards.mjs
 * Env: BASE_URL (default http://127.0.0.1:4173/), CHROME_PATH, ONLY=fireplace,washer (subset)
 * Re-run it (and commit the result) when you change models, captions or brand colours.
 */
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4173/';
const CHROME = process.env.CHROME_PATH || '/usr/local/bin/google-chrome';
const only = (process.env.ONLY || '').split(',').filter(Boolean);
const outDir = path.resolve('public/share');
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.goto(`${BASE}?debug&quality=medium&walls=half`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__casi && window.__casi.sim && window.__casi.snapshotOk(), null, { timeout: 120000 });
await page.waitForTimeout(2500);

const save = (file, dataUrl) => {
  const buf = Buffer.from(dataUrl.split(',')[1], 'base64');
  fs.writeFileSync(file, buf);
  console.log(`${path.relative(process.cwd(), file)}  ${(buf.length / 1024).toFixed(0)} KB`);
};

const ids = await page.evaluate(() => window.__casi.APPLIANCE_IDS);
const captions = await page.evaluate(() => Object.fromEntries(window.__casi.APPLIANCES.map((a) => [a.id, a.shareCaption])));

for (const id of ids) {
  if (only.length && !only.includes(id)) continue;
  await page.evaluate((i) => {
    const c = window.__casi;
    c.actions.resetHouse();
    c.store.setState({ dockOpen: false, selected: null });
    c.sim.minutes = 13 * 60;
    c.ff(20);
    c.sim.breakAppliance(i, 'card');
    c.camera.focusAppliance(i, 6);
    if (i === 'poolHeater') c.camera.focusPoint(-3, 0, -10, 7.5);
  }, id);
  await page.waitForTimeout(9000);
  const url = await page.evaluate(([cap]) => window.__casi.cardDataUrl(cap, 'image/jpeg', 0.8), [captions[id]]);
  save(path.join(outDir, `${id}.jpg`), url);
}

if (!only.length || only.includes('og')) {
  await page.evaluate(() => {
    const c = window.__casi;
    c.actions.resetHouse();
    c.sim.minutes = 13 * 60;
    c.ff(20);
    c.camera.reset();
  });
  await page.waitForTimeout(3000);
  const url = await page.evaluate(() => window.__casi.cardDataUrl('Break My House (Virtually)!', 'image/png'));
  save(path.resolve('public/og-image.png'), url);
}
await browser.close();
