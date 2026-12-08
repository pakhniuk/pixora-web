// Draws public/og.png, the 1200 × 630 preview LinkedIn, X and Slack show for a link to the site.
// It uses the Studio palette, the tile wordmark and the demo's cat photos, so rerun it after a
// change to any of them:
//
//   npm run og-image

import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const root = new URL('../', import.meta.url);
const photo = async (name) =>
  `data:image/jpeg;base64,${(await readFile(new URL(`public/demo/${name}`, root))).toString('base64')}`;
const cats = await Promise.all([2, 1, 3, 4].map((n) => photo(`studio-cat-${n}.jpg`)));

// The letterforms of StudioWordmark in Pixora for iOS, as in src/components/Logo.tsx.
const letters = [
  ['111.', '1..1', '1..1', '111.', '1...', '1...'],
  ['1', '1', '1', '1', '1', '1'],
  ['1..1', '1..1', '.11.', '.11.', '1..1', '1..1'],
  ['.11.', '1..1', '1..1', '1..1', '1..1', '.11.'],
  ['111.', '1..1', '1..1', '111.', '1.1.', '1..1'],
  ['.11.', '1..1', '1..1', '1111', '1..1', '1..1'],
];
let column = 0;
const tiles = [];
for (const letter of letters) {
  letter.forEach((line, row) =>
    [...line].forEach((mark, x) => {
      if (mark === '1')
        tiles.push(`<rect x="${column + x}" y="${row}" width=".84" height=".84" rx=".2"/>`);
    }),
  );
  column += letter[0].length + 1;
}
const wordmark = `<svg viewBox="0 0 ${column - 1.16} 5.84" height="34" fill="#191917">${tiles.join('')}</svg>`;

const check = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6"/></svg>`;

const html = `<!doctype html>
<html><head><style>
  * { box-sizing: border-box; margin: 0; }
  body {
    width: 1200px; height: 630px; overflow: hidden; position: relative;
    font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, sans-serif;
    color: #191917; background: #f3f1ee;
  }
  .grid {
    position: absolute; inset: 0;
    background:
      radial-gradient(ellipse 40% 60% at 78% 62%, rgb(217 223 205 / 80%), transparent 100%),
      linear-gradient(90deg, rgb(25 25 23 / 8%) 1px, transparent 1px) center / 56px 56px,
      linear-gradient(rgb(25 25 23 / 8%) 1px, transparent 1px) center / 56px 56px;
  }
  .copy { position: absolute; left: 72px; top: 64px; width: 620px; }
  h1 { margin-top: 104px; font-size: 64px; line-height: 1.02; font-weight: 600; letter-spacing: -0.03em; }
  h1 span { display: block; color: #57524a; }
  p { max-width: 520px; margin-top: 26px; font-size: 26px; line-height: 1.35; color: #57524a; }
  .foot {
    position: absolute; left: 72px; bottom: 56px;
    font: 500 16px ui-monospace, 'SF Mono', Menlo, monospace; letter-spacing: 0.08em; color: #57524a;
  }
  .card {
    position: absolute; right: 60px; top: 78px; width: 420px; padding: 18px;
    border: 1px solid #e1dfda; border-radius: 18px; background: #f3f1ee;
  }
  .card h2 { font-size: 22px; font-weight: 600; letter-spacing: -0.01em; }
  .card small { display: block; margin-top: 2px; font-size: 15px; color: #57524a; }
  .shots { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 14px; }
  .shot { position: relative; aspect-ratio: 1.25; border-radius: 12px; overflow: hidden; }
  .shot img { width: 100%; height: 100%; object-fit: cover; }
  .shot.dim img { opacity: .62; }
  .shot.kept { outline: 3px solid #191917; outline-offset: -3px; }
  .badge {
    position: absolute; left: 9px; top: 9px; display: flex; align-items: center; gap: 4px;
    padding: 4px 10px; border-radius: 99px; background: #d9dfcd; color: #2f3a22;
    font-size: 14px; font-weight: 600;
  }
  .mark {
    position: absolute; right: 9px; bottom: 9px; width: 26px; height: 26px; border-radius: 50%;
    display: grid; place-items: center; background: #191917; color: #f3f1ee;
  }
  .row { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; }
  .row span { font-size: 15px; color: #57524a; font-variant-numeric: tabular-nums; }
  .pill {
    display: flex; align-items: center; gap: 6px; padding: 11px 16px; border-radius: 99px;
    background: #d9dfcd; color: #2f3a22; font-size: 15px; font-weight: 600;
  }
</style></head><body>
  <div class="grid"></div>
  <div class="copy">
    ${wordmark}
    <h1>Keep the best shot. <span>Clear the rest.</span></h1>
    <p>Find similar photos and keep the best one, right in your browser.</p>
  </div>
  <div class="foot">PHOTO CLEANUP · NOTHING UPLOADED</div>
  <div class="card">
    <h2>Similar photos</h2>
    <small>Studio cat · 4 photos</small>
    <div class="shots">
      ${cats
        .map(
          (src, index) => `<div class="shot ${index === 0 ? 'kept' : 'dim'}">
        <img src="${src}">
        ${index === 0 ? `<span class="badge">${check} Suggested</span><span class="mark">${check}</span>` : ''}
      </div>`,
        )
        .join('')}
    </div>
    <div class="row"><span>Keep 1 · Clear 3</span><span class="pill">${check} Keep suggested</span></div>
  </div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: 'load' });
await page.screenshot({ path: new URL('public/og.png', root).pathname });
await browser.close();
console.log('Wrote public/og.png');
