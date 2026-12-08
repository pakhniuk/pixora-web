import { expect, test } from '@playwright/test';
import {
  CYCLE,
  DURATION,
  frameAt,
  loopOpacity,
  loopTime,
  phase,
} from '../src/components/scan-timeline.ts';

// The timeline is the same as ScanTileGrid in Pixora for iOS; these checks pin its key moments.

test('a round scans, groups, then suggests, as on iPhone', () => {
  expect(phase(0)).toBe('scanning');
  expect(phase(0.78)).toBe('grouping');
  expect(phase(1.42)).toBe('suggested');
  expect(phase(DURATION)).toBe('suggested');
});

test('the loop fades out at the end of a round and back in, but not on the first round', () => {
  expect(loopTime(CYCLE + 1)).toBeCloseTo(1);
  expect(loopOpacity(0)).toBe(1);
  expect(loopOpacity(3.9)).toBe(1);
  expect(loopOpacity(CYCLE - 0.001)).toBeCloseTo(0, 2);
  expect(loopOpacity(CYCLE + 0.125)).toBeCloseTo(0.5);
});

test('a finished round leaves one checked tile per group and the unmatched photos in place', () => {
  const frame = frameAt(DURATION);
  const suggested = frame.tiles.filter((tile) => tile.selection > 0);
  expect(suggested.map(({ x, y }) => [x, y])).toEqual([
    [0.5, 4],
    [2.5, 4],
    [4.5, 4],
  ]);
  expect(suggested.every((tile) => tile.grouped && tile.selection === 1)).toBe(true);
  // The suggested tiles draw last, so the others fold in behind them.
  expect(frame.tiles.slice(-3)).toEqual(suggested);

  const folded = frame.tiles.filter((tile) => tile.selection === 0 && tile.grouped);
  expect(folded.every((tile) => tile.opacity === 0)).toBe(true);
  const unmatched = frame.tiles.filter((tile) => tile.symbol === 'moon' || tile.symbol === 'sun');
  expect(unmatched.map(({ x, y, opacity }) => [x, y, opacity])).toEqual([
    [4, 1, 1],
    [0, 0, 1],
  ]);
  expect(frame.groups.every((group) => group.opacity === 0)).toBe(true);
  expect(frame.othersOpacity).toBeCloseTo(0.45);
  expect(frame.sweep).toBeNull();
});

test('the scan line sweeps down once at the start of a round', () => {
  expect(frameAt(0).sweep).toBeNull();
  expect(frameAt(0.43).sweep).toBeCloseTo(0.5);
  expect(frameAt(0.7).sweep).toBeNull();
  expect(frameAt(0).tiles.some((tile) => tile.grouped)).toBe(false);
});
