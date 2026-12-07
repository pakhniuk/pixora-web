/// <reference lib="webworker" />

import type { Photo, PhotoGroup, ScanTally, ScanUpdate } from './photo-scan.ts';

const worker = self as unknown as DedicatedWorkerGlobalScope;
const SIDE = 144;
const SCREENSHOT_NAME =
  /^(?:screen[ ._-]*(?:shot|capture)|screencap|знімок екрана|скриншот)(?=[ ._(-]|\d|$)/iu;

type Sample = {
  id: number;
  width: number;
  height: number;
  edges: number;
  exposure: number;
  dark: boolean;
  hash: Uint8Array;
  colors: Uint8Array;
};

function progress(phase: 'reading' | 'grouping' | 'previews', current: number, total: number) {
  worker.postMessage({ type: 'progress', phase, current, total } satisfies ScanUpdate);
}

async function sample(
  file: File,
  id: number,
  context: OffscreenCanvasRenderingContext2D,
): Promise<Sample> {
  const image = await createImageBitmap(file);
  try {
    context.fillStyle = '#fff';
    context.fillRect(0, 0, SIDE, SIDE);
    context.drawImage(image, 0, 0, SIDE, SIDE);

    const pixels = context.getImageData(0, 0, SIDE, SIDE).data;
    const light = new Float32Array(SIDE * SIDE);
    const hashCells = new Float32Array(9 * 8);
    const colorCells = new Float32Array(4 * 4 * 3);
    let exposure = 0;
    let shadowPixels = 0;
    for (let y = 0; y < SIDE; y++) {
      for (let x = 0; x < SIDE; x++) {
        const index = y * SIDE + x;
        const red = pixels[index * 4];
        const green = pixels[index * 4 + 1];
        const blue = pixels[index * 4 + 2];
        const brightness = 0.299 * red + 0.587 * green + 0.114 * blue;
        light[index] = brightness;
        exposure += brightness;
        shadowPixels += Number(brightness < 40);
        hashCells[Math.floor(y / 18) * 9 + Math.floor(x / 16)] += brightness;
        const cell = (Math.floor(y / 36) * 4 + Math.floor(x / 36)) * 3;
        colorCells[cell] += red;
        colorCells[cell + 1] += green;
        colorCells[cell + 2] += blue;
      }
    }

    const hash = new Uint8Array(64);
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        hash[y * 8 + x] = Number(hashCells[y * 9 + x] > hashCells[y * 9 + x + 1]);
      }
    }

    let edges = 0;
    for (let y = 1; y < SIDE - 1; y++) {
      for (let x = 1; x < SIDE - 1; x++) {
        const center = y * SIDE + x;
        edges += Math.abs(
          4 * light[center] -
            light[center - 1] -
            light[center + 1] -
            light[center - SIDE] -
            light[center + SIDE],
        );
      }
    }

    return {
      id,
      width: image.width,
      height: image.height,
      edges: edges / (SIDE - 2) ** 2,
      exposure: exposure / SIDE ** 2,
      // A dark background alone is insufficient. Look for both deep shadows and low mean light.
      dark: exposure / SIDE ** 2 < 42 && shadowPixels / SIDE ** 2 > 0.8,
      hash,
      colors: Uint8Array.from(colorCells, (value) => Math.round(value / 36 ** 2)),
    };
  } finally {
    image.close();
  }
}

function similar(first: Sample, second: Sample) {
  const aspect = (first.width * second.height) / (first.height * second.width);
  if (Math.abs(Math.log(aspect)) >= 0.12) return false;

  let difference = 0;
  for (let i = 0; i < first.hash.length; i++) {
    difference += first.hash[i] ^ second.hash[i];
    if (difference > 9) return false;
  }

  let colorDistance = 0;
  for (let i = 0; i < first.colors.length; i++) {
    colorDistance += Math.abs(first.colors[i] - second.colors[i]);
    if (colorDistance > 22 * first.colors.length) return false;
  }
  return true;
}

function quality(photo: Sample) {
  return photo.edges / (1 + Math.abs(photo.exposure - 128) / 128);
}

async function preview(file: File) {
  const image = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 960 / Math.max(image.width, image.height));
    const canvas = new OffscreenCanvas(
      Math.max(1, Math.round(image.width * scale)),
      Math.max(1, Math.round(image.height * scale)),
    );
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Preview canvas unavailable');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.85 });
  } finally {
    image.close();
  }
}

async function scan(files: File[]) {
  const samples: Sample[] = [];
  const skipped: string[] = [];
  const screenshots: ScanTally = { count: 0, bytes: 0 };
  const noPreview = new Set<number>();
  const canvas = new OffscreenCanvas(SIDE, SIDE);
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Scan canvas unavailable');
  const fileName = (file: File) => file.webkitRelativePath || file.name;

  for (const [id, file] of files.entries()) {
    try {
      // Reject known non-image types. Try decoding files for which the OS has no MIME type.
      if (file.type && !file.type.startsWith('image/')) throw new Error('Not an image');
      const signature = await sample(file, id, context);
      if (SCREENSHOT_NAME.test(file.name)) {
        screenshots.count++;
        screenshots.bytes += file.size;
      } else {
        samples.push(signature);
      }
    } catch {
      skipped.push(fileName(file));
    }
    progress('reading', id + 1, files.length);
  }

  progress('grouping', 0, samples.length);
  // Every pair in a group must match, so a chain of marginal matches cannot join unrelated shots.
  const clusters: Sample[][] = [];
  for (const item of samples) {
    const match = clusters.find((group) => group.every((member) => similar(member, item)));
    if (match) match.push(item);
    else clusters.push([item]);
  }

  const matches = clusters.filter((group) => group.length > 1);
  const total = matches.reduce((sum, group) => sum + group.length, 0);
  let current = 0;
  const groups: PhotoGroup[] = [];
  if (total) progress('previews', 0, total);
  for (const cluster of matches) {
    const available: { photo: Photo; score: number }[] = [];
    for (const item of cluster) {
      const file = files[item.id];
      try {
        available.push({
          photo: {
            id: item.id,
            name: fileName(file),
            bytes: file.size,
            preview: await preview(file),
          },
          score: quality(item),
        });
      } catch {
        noPreview.add(item.id);
        skipped.push(fileName(file));
      }
      progress('previews', ++current, total);
    }
    if (available.length < 2) continue;
    available.sort((a, b) => b.score - a.score || a.photo.id - b.photo.id);
    const suggested = available[0].photo.id;
    groups.push({ id: suggested, suggested, photos: available.map(({ photo }) => photo) });
  }
  groups.sort((a, b) => b.photos.length - a.photos.length || a.id - b.id);

  const grouped = new Set(groups.flatMap(({ photos }) => photos.map(({ id }) => id)));
  const dark: ScanTally = { count: 0, bytes: 0 };
  for (const item of samples) {
    if (item.dark && !grouped.has(item.id) && !noPreview.has(item.id)) {
      dark.count++;
      dark.bytes += files[item.id].size;
    }
  }

  worker.postMessage({
    type: 'complete',
    groups,
    read: files.length - skipped.length,
    skipped,
    dark,
    screenshots,
  } satisfies ScanUpdate);
}

worker.onmessage = ({ data }: MessageEvent<File[]>) => {
  void scan(data).catch(() => worker.postMessage({ type: 'error' } satisfies ScanUpdate));
};
