/**
 * The timing and layout of the scan picture, ported number for number from `ScanTileGrid` in
 * Pixora for iOS (ios/Pixora/StudioStyle.swift). Photos are tiles on a 6 × 5 grid: matching
 * tiles slide into three groups along the bottom, fold into one tile each, and the suggested
 * shot gets a sage check. Positions are in grid cells; times in seconds.
 */

export const COLUMNS = 6;
export const ROWS = 5;
/** One round ends here, with the suggested shots checked. */
export const DURATION = 3.2;
/** The checked tiles stay until here, then fade out before the next round. */
const HOLD_END = 3.9;
/** A whole round, fade included. */
export const CYCLE = 4.4;
const FADE_IN = 0.25;

const GROUPING_START = 2.95;
const FINISH_GROUPING = 0.78;
const FINISH_SELECTION = 1.42;
const FINISH_MERGE = 1.94;
const COMPLETED_GROUPS = 4.45;

/** The glyphs on the moving tiles: the three groups use the first three. */
export const TILE_SYMBOLS = ['flower', 'mountain', 'camera', 'moon', 'sun'] as const;
/** The glyphs on photos with no match, which stay where they are. */
export type OtherSymbol = 'leaf' | 'cloud' | 'heart' | 'person' | 'car' | 'building' | 'fish';

interface Tile {
  symbol: number;
  column: number;
  row: number;
  target?: { x: number; y: number };
  representative?: boolean;
}

const TILES: Tile[] = [
  { symbol: 0, column: 1, row: 2, target: { x: 0, y: 4 }, representative: true },
  { symbol: 1, column: 3, row: 2, target: { x: 2, y: 4 }, representative: true },
  { symbol: 3, column: 4, row: 1 },
  { symbol: 0, column: 0, row: 1, target: { x: 1, y: 4 } },
  { symbol: 2, column: 5, row: 2, target: { x: 4, y: 4 }, representative: true },
  { symbol: 1, column: 2, row: 1, target: { x: 3, y: 4 } },
  { symbol: 0, column: 1, row: 1, target: { x: 0, y: 3 } },
  { symbol: 4, column: 0, row: 0 },
  { symbol: 2, column: 4, row: 2, target: { x: 5, y: 4 } },
  { symbol: 1, column: 3, row: 1, target: { x: 2, y: 3 } },
  { symbol: 2, column: 5, row: 1, target: { x: 4, y: 3 } },
];

export const OTHERS: { symbol: OtherSymbol; column: number; row: number }[] = [
  { symbol: 'leaf', column: 1, row: 0 },
  { symbol: 'cloud', column: 2, row: 0 },
  { symbol: 'heart', column: 3, row: 0 },
  { symbol: 'person', column: 4, row: 0 },
  { symbol: 'car', column: 5, row: 0 },
  { symbol: 'building', column: 0, row: 2 },
  { symbol: 'fish', column: 2, row: 2 },
];

export type Phase = 'scanning' | 'grouping' | 'suggested';

export const ease = (value: number) => {
  const t = Math.min(Math.max(value, 0), 1);
  return t * t * (3 - 2 * t);
};
const lerp = (from: number, to: number, progress: number) => from + (to - from) * progress;

/** Where in its round the picture is, `elapsed` seconds after the scan started. */
export const loopTime = (elapsed: number) => Math.max(0, elapsed) % CYCLE;

/**
 * The picture fades out at the end of a round and back in at the start of the next, so the
 * loop never jumps. The very first round starts at full strength.
 */
export function loopOpacity(elapsed: number) {
  const time = loopTime(elapsed);
  if (time >= HOLD_END) return Math.max(0, 1 - (time - HOLD_END) / (CYCLE - HOLD_END));
  if (elapsed >= CYCLE && time < FADE_IN) return time / FADE_IN;
  return 1;
}

export function phase(time: number): Phase {
  if (time >= FINISH_SELECTION) return 'suggested';
  return time >= FINISH_GROUPING ? 'grouping' : 'scanning';
}

export interface Frame {
  /** How far the unmatched photos have faded back, 0 to 1. */
  othersOpacity: number;
  /** The three group outlines along the bottom. */
  groups: { x: number; opacity: number }[];
  /** Tiles in drawing order: the suggested ones last, so the others fold behind them. */
  tiles: {
    symbol: (typeof TILE_SYMBOLS)[number];
    x: number;
    y: number;
    opacity: number;
    grouped: boolean;
    /** The sage check on a suggested tile, 0 to 1. */
    selection: number;
  }[];
  /** The sweeping scan line's position, 0 to 1 down the grid, or null when it is not shown. */
  sweep: number | null;
}

/** Everything the picture shows `time` seconds into a round. */
export function frameAt(time: number): Frame {
  const staged = Math.min(
    COMPLETED_GROUPS,
    GROUPING_START + Math.max(0, time - FINISH_GROUPING) * 2.2,
  );
  const groupStart = (group: number) => GROUPING_START + group * 0.19;
  const dockAt = (group: number) => ease((staged - groupStart(group)) / 0.46);
  const mergeAt = (group: number) => ease((time - FINISH_MERGE - group * 0.1) / 0.48);
  const selection = ease((time - FINISH_SELECTION) / 0.18);

  const ordered = [
    ...TILES.filter((t) => !t.representative),
    ...TILES.filter((t) => t.representative),
  ];
  const tiles = ordered.map((tile) => {
    let x = tile.column;
    let y = tile.row;
    let opacity = 1;
    let grouped = false;
    if (tile.target) {
      const dock = dockAt(tile.symbol);
      const merge = mergeAt(tile.symbol);
      x = lerp(lerp(x, tile.target.x, dock), tile.symbol * 2 + 0.5, merge);
      y = lerp(lerp(y, tile.target.y, dock), 4, merge);
      grouped = dock === 1;
      if (!tile.representative) {
        opacity = (1 - selection * 0.38) * (1 - ease((merge - 0.52) / 0.48));
      }
    }
    return {
      symbol: TILE_SYMBOLS[tile.symbol],
      x,
      y,
      opacity,
      grouped,
      selection: tile.representative ? selection : 0,
    };
  });

  const sweepProgress = (time - 0.18) / 0.5;
  return {
    othersOpacity: 1 - ease((time - FINISH_GROUPING) / 0.6) * 0.55,
    groups: [0, 1, 2].map((group) => ({
      x: group * 2,
      opacity: dockAt(group) * (1 - mergeAt(group)),
    })),
    tiles,
    sweep: sweepProgress >= 0 && sweepProgress <= 1 ? 0.05 + sweepProgress * 0.9 : null,
  };
}
