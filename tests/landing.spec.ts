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
