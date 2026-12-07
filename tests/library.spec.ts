import { mkdtemp, readFile, writeFile, rm, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';

const cat = new URL('../public/demo/studio-cat-1.jpg', import.meta.url);
const otherCat = new URL('../public/demo/studio-cat-4.jpg', import.meta.url);

test('opens the library, scans a folder recursively and reviews the result locally', async ({
  page,
}) => {
  const directory = await mkdtemp(join(tmpdir(), 'pixora-e2e-'));
  try {
    await mkdir(join(directory, 'inside'));
    const photo = await readFile(cat);
    const alternate = await readFile(otherCat);
    const original = join(directory, 'first.jpg');
    const copy = join(directory, 'inside', 'second.jpg');
    await Promise.all([
      writeFile(original, photo),
      writeFile(copy, photo),
      writeFile(join(directory, 'unrelated.jpg'), alternate),
      writeFile(join(directory, 'notes.txt'), 'not an image'),
    ]);

    await page.goto('/');
    await page.getByRole('link', { name: 'Open Pixora' }).click();
    await expect(page.getByRole('heading', { name: 'Library', exact: true })).toBeVisible();

    const chooser = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Choose folder' }).click();
    await (await chooser).setFiles(directory);

    await expect(page.getByText('3 photos read · 1 group to review')).toBeVisible();
    await expect(page.getByText('1 file couldn’t be opened')).toBeVisible();
    await expect(page.locator('.library-thumbnails img')).toHaveCount(2);
    const compare = page.getByRole('button', { name: 'Compare', exact: true });
    const dialog = page.getByRole('dialog', { name: 'Compare photos' });
    await compare.click();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { name: 'Compare photos' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await expect(compare).toBeFocused();
    await compare.click();
    await expect
      .poll(() =>
        page
          .locator('.library-active img')
          .evaluate((image: HTMLImageElement) => image.naturalWidth),
      )
      .toBeGreaterThan(0);
    const audit = await new AxeBuilder({ page }).analyze();
    expect(
      audit.violations.flatMap(({ id, nodes }) => nodes.map(({ target }) => ({ id, target }))),
    ).toEqual([]);

    const keep = page.getByRole('button', { name: 'Keep this photo', exact: true });
    await keep.click();
    await expect(page.getByRole('button', { name: 'Save · 2 to clear' })).toBeDisabled();
    await page.getByRole('button', { name: /View photo 2/ }).click();
    await keep.click();
    await dialog.getByRole('button', { name: 'Save · 1 to clear' }).click();
    await expect(dialog).not.toBeVisible();

    await page.getByRole('button', { name: 'Ready to clear · 1' }).click();
    await expect(page.locator('.library-queue li')).toContainText('first.jpg');
    await keep.click();
    await expect(page.getByText('No photos waiting to clear.')).toBeVisible();
    expect(await readFile(original)).toEqual(photo);
    expect(await readFile(copy)).toEqual(photo);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('groups a re-encoded image with its original and keeps the unrelated image out', async ({
  page,
}) => {
  await page.goto('/?view=library');
  const variant = await page.evaluate(async () => {
    const image = new Image();
    image.src = '/demo/studio-cat-1.jpg';
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 400;
    const context = canvas.getContext('2d')!;
    context.filter = 'brightness(1.1)';
    context.drawImage(image, 0, 0, 400, 400);
    return canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
  });
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Choose photos' }).click();
  await (
    await chooser
  ).setFiles([
    { name: 'original.jpg', mimeType: 'image/jpeg', buffer: await readFile(cat) },
    { name: 'lighter.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(variant, 'base64') },
    { name: 'unrelated.jpg', mimeType: 'image/jpeg', buffer: await readFile(otherCat) },
  ]);
  await expect(page.getByText('3 photos read · 1 group to review')).toBeVisible();
  await expect(page.locator('.library-thumbnails img')).toHaveCount(2);
  await page.getByRole('button', { name: 'Keep suggested' }).click();
  await expect(page.getByRole('button', { name: 'Ready to clear · 1' })).toBeVisible();
});

test('animates the scan and counts each photo in only one cleanup category', async ({ page }) => {
  await page.goto('/?view=library');
  const dark = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 40;
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#111';
    context.fillRect(0, 0, 40, 40);
    return canvas.toDataURL().split(',')[1];
  });
  const photo = await readFile(cat);
  await page.locator('input[aria-label="Photo files"]').setInputFiles([
    { name: 'first.jpg', mimeType: 'image/jpeg', buffer: photo },
    { name: 'second.jpg', mimeType: 'image/jpeg', buffer: photo },
    { name: 'Screenshot_2026.jpg', mimeType: 'image/jpeg', buffer: photo },
    { name: 'Screen Shot 2026.png', mimeType: 'image/png', buffer: Buffer.from(dark, 'base64') },
    { name: 'night.png', mimeType: 'image/png', buffer: Buffer.from(dark, 'base64') },
  ]);
  const animation = page.locator('.library-scan-grid');
  await expect(animation).toBeVisible();
  await expect(page.getByRole('progressbar', { name: 'Scan progress' })).toBeVisible();

  const dashboard = page.getByRole('region', { name: 'You can free' });
  await expect(dashboard).toBeVisible();
  await expect(animation).not.toBeVisible();
  await expect(dashboard.getByText('4 photos to review')).toBeVisible();
  const row = (name: string) => dashboard.locator('dl > div').filter({ hasText: name });
  await expect(row('Similar groups')).toContainText('1 group · 1 photo');
  await expect(row('Dark photos')).toContainText('1 photo');
  await expect(row('Screenshots')).toContainText('2 photos');

  await page.getByRole('button', { name: 'Keep suggested' }).click();
  await expect(row('Similar groups')).toContainText('0 groups · 0 photos');
  await expect(dashboard.getByText('3 photos to review')).toBeVisible();
});
