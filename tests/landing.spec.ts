import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('the hero says what Pixora does and links to the repository', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    /Keep the best shot\.\s*Clear\s*the\s*rest\./,
  );
  await expect(page.getByRole('link', { name: 'Follow the build on GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/pakhniuk/pixora-web',
  );
});

test('the demo starts with the suggested shot kept and updates as shots are chosen', async ({
  page,
}) => {
  await page.goto('/');
  const summary = page.getByTestId('demo-summary');
  await expect(summary).toHaveText('Keep 1 · Clear 3 · ≈ 12.2 MB');
  await expect(page.getByTestId('shot-1')).toHaveAttribute('aria-pressed', 'true');

  await page.getByTestId('shot-0').click();
  await expect(page.getByTestId('shot-0')).toHaveAttribute('aria-pressed', 'true');
  await expect(summary).toHaveText('Keep 2 · Clear 2 · ≈ 8.0 MB');

  await page.getByTestId('shot-2').click();
  await page.getByTestId('shot-3').click();
  await expect(summary).toHaveText('Keeping all 4. Nothing to clear.');

  await page.getByTestId('shot-1').click();
  await expect(summary).toHaveText('Keep 3 · Clear 1 · ≈ 3.9 MB');
});

test('every section in the navigation exists', async ({ page }) => {
  await page.goto('/');
  for (const id of ['how', 'privacy', 'roadmap']) {
    await expect(page.locator(`#${id}`)).toBeAttached();
  }
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`no accessibility violations in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/');
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([]);
  });
}

test('sample scan leads through Compare, Ready to clear and confirmation', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Try the demo' }).click();
  const currentPhase = page
    .getByRole('list', { name: 'Demo progress' })
    .locator('[aria-current=step]');
  await expect(page.getByRole('status')).toHaveText('Finding similar photos…');
  await expect(currentPhase).toHaveText('Scan');
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  await expect(currentPhase).toHaveText('Compare');
  await page.getByRole('button', { name: 'View photo 2' }).click();
  await page.getByRole('button', { name: /Keep photo:/ }).click();
  await page.getByRole('button', { name: 'Save · 2 to clear' }).click();

  await expect(page.getByRole('heading', { name: 'Ready to clear', exact: true })).toBeVisible();
  await expect(currentPhase).toHaveText('Review');
  await page.getByRole('button', { name: 'Keep this photo' }).first().click();
  await page.getByRole('button', { name: 'Delete 1 photo', exact: true }).click();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.getByRole('button', { name: 'Delete 1 photo', exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Delete 1 photo', exact: true }).click();
  await page.getByRole('button', { name: 'Confirm demo deletion' }).click();
  await expect(page.getByRole('heading', { name: 'Cleanup complete' })).toBeVisible();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByTestId('demo-summary')).toHaveText('Keep 1 · Clear 3 · ≈ 12.2 MB');
});

test('clearing the whole group requires a choice before it is queued', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('shot-1').click();
  await page.getByRole('button', { name: 'Save · 4 to clear' }).click();
  await expect(page.getByRole('dialog')).toHaveAccessibleName(
    'Send all 4 photos to Ready to clear?',
  );
  await page.getByRole('button', { name: 'Send all 4', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Delete 4 photos', exact: true })).toBeVisible();
});

test('the sample scan draws the iOS scan picture with a sage check on each suggestion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('link', { name: 'Try the demo' }).click();
  const grid = page.getByTestId('scan-tile-grid');
  await expect(grid).toBeVisible();
  // With Reduce Motion the finished picture shows at once: read the first group's check badge.
  const color = await grid.evaluate((canvas: HTMLCanvasElement) => {
    const ratio = canvas.width / canvas.clientWidth;
    const cell = canvas.clientWidth / 6;
    const side = cell * 0.73;
    const left = cell - side / 2;
    const top = 4.5 * cell - side / 2;
    const badge = side * 0.38;
    const x = left + side - badge * 0.76 + badge / 2 - badge * 0.25;
    const y = top - badge * 0.24 + badge / 2 - badge * 0.25;
    const [r, g, b] = canvas
      .getContext('2d')!
      .getImageData(Math.round(x * ratio), Math.round(y * ratio), 1, 1).data;
    return [r, g, b];
  });
  // Sage, rgb(217 223 205), within anti-aliasing.
  expect(Math.abs(color[0] - 217)).toBeLessThan(12);
  expect(Math.abs(color[1] - 223)).toBeLessThan(12);
  expect(Math.abs(color[2] - 205)).toBeLessThan(12);
  await expect(page.getByRole('heading', { name: 'Similar photos' })).toBeVisible();
});

test('the iPhone section shows the native app and the privacy copy fits the web version', async ({
  page,
}) => {
  await page.goto('/');
  const iphone = page.getByRole('region', { name: 'Started on iPhone.' });
  await iphone.scrollIntoViewIfNeeded();
  for (const screen of await iphone.getByRole('img').all()) {
    await expect(screen).toBeVisible();
    expect(await screen.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(
      0,
    );
  }
  await expect(iphone.getByRole('img')).toHaveCount(2);
  // iOS-only promises belong to the iPhone section, not to the web's privacy list.
  const privacy = page.getByRole('region', { name: 'Your photos stay with you.' });
  await expect(privacy).toContainText('Nothing is uploaded');
  await expect(privacy).not.toContainText('Favorites');
});

test('links to the site show a large preview image', async ({ page, request }) => {
  await page.goto('/');
  const image = page.locator('meta[property="og:image"]');
  await expect(image).toHaveAttribute('content', /\/og\.png$/);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    'content',
    'summary_large_image',
  );
  const response = await request.get('/og.png');
  expect(response.headers()['content-type']).toBe('image/png');
});
