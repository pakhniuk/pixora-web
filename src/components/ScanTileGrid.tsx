import { useEffect, useRef } from 'react';
import {
  COLUMNS,
  DURATION,
  OTHERS,
  ROWS,
  frameAt,
  loopOpacity,
  loopTime,
  type OtherSymbol,
  type TILE_SYMBOLS,
} from './scan-timeline.ts';

/** Outline glyphs on a 24-unit grid, standing in for the SF Symbols the iOS grid draws. */
const GLYPHS: Record<(typeof TILE_SYMBOLS)[number] | OtherSymbol | 'check', string> = {
  flower:
    'M12 21v-8M12 13c-3 0-5-2-5-5V5l2.5 2L12 4l2.5 3L17 5v3c0 3-2 5-5 5ZM12 17c-2-2-4.5-2-6-1.5M12 18c2-2 4.5-2 6-1.5',
  mountain: 'm3 19 6-10 4 6 3-4 5 8Z',
  camera:
    'M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1ZM12 10.5a3 3 0 1 0 0 6 3 3 0 1 0 0-6Z',
  moon: 'M20.7 14A8.9 8.9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8ZM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  leaf: 'M5 19c0-9 6-14 15-14 0 9-5 15-14 15M5 19l8-8',
  cloud: 'M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18Z',
  heart: 'M12 20s-7-4.4-8.6-9A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.6 4c-1.6 4.6-8.6 9-8.6 9Z',
  person: 'M12 4a4 4 0 1 0 0 8 4 4 0 1 0 0-8ZM5 21a7 7 0 0 1 14 0',
  car: 'M4 16v-4l2-5h12l2 5v4ZM4 12h16M7 16v2M17 16v2',
  building: 'M5 21V5l7-2v18M12 9h7v12M3 21h18M8 8h1M8 12h1M8 16h1M15 13h1M15 17h1',
  fish: 'M3 12c3-5 9-6 13-3l5-3v12l-5-3c-4 3-10 2-13-3ZM8 11h.01',
  check: 'm5 12 4 4L19 6',
};

const paths = new Map<string, Path2D>();
const glyphPath = (name: keyof typeof GLYPHS) => {
  let path = paths.get(name);
  if (!path) {
    path = new Path2D(GLYPHS[name]);
    paths.set(name, path);
  }
  return path;
};

interface Palette {
  ink: string;
  paper: string;
  soft: string;
  sage: string;
  sageInk: string;
}

function drawGlyph(
  context: CanvasRenderingContext2D,
  name: keyof typeof GLYPHS,
  centerX: number,
  centerY: number,
  size: number,
  color: string,
  weight = 1.7,
) {
  context.save();
  context.translate(centerX - size / 2, centerY - size / 2);
  context.scale(size / 24, size / 24);
  context.strokeStyle = color;
  context.lineWidth = weight;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.stroke(glyphPath(name));
  context.restore();
}

function draw(context: CanvasRenderingContext2D, width: number, time: number, colors: Palette) {
  const cell = width / COLUMNS;
  const height = cell * ROWS;
  const frame = frameAt(time);
  const side = cell * 0.73;
  const radius = cell * 0.1;
  const square = (x: number, y: number) => {
    const left = (x + 0.5) * cell - side / 2;
    const top = (y + 0.5) * cell - side / 2;
    return { left, top, path: roundedRect(left, top, side, side, radius) };
  };

  context.lineWidth = 1;
  context.strokeStyle = mix(colors.ink, 0.1);
  context.beginPath();
  for (let column = 1; column < COLUMNS; column++) {
    context.moveTo(column * cell, 0);
    context.lineTo(column * cell, height);
  }
  for (let row = 0; row <= ROWS; row++) {
    context.moveTo(0, row * cell);
    context.lineTo(width, row * cell);
  }
  context.stroke();

  context.globalAlpha = frame.othersOpacity;
  for (const other of OTHERS) {
    context.fillStyle = colors.soft;
    context.fill(square(other.column, other.row).path);
    drawGlyph(
      context,
      other.symbol,
      (other.column + 0.5) * cell,
      (other.row + 0.5) * cell,
      cell * 0.36,
      mix(colors.ink, 0.45),
    );
  }

  for (const group of frame.groups) {
    if (group.opacity <= 0) continue;
    context.globalAlpha = group.opacity;
    const outline = roundedRect(
      group.x * cell + 2,
      3 * cell + 2,
      2 * cell - 4,
      2 * cell - 4,
      cell * 0.14,
    );
    context.fillStyle = mix(colors.ink, 0.05);
    context.fill(outline);
    context.strokeStyle = mix(colors.ink, 0.55);
    context.stroke(outline);
  }

  for (const tile of frame.tiles) {
    if (tile.opacity <= 0) continue;
    context.globalAlpha = tile.opacity;
    const { left, top, path } = square(tile.x, tile.y);
    context.fillStyle = tile.grouped ? colors.ink : colors.paper;
    context.fill(path);
    if (!tile.grouped) {
      context.strokeStyle = mix(colors.ink, 0.3);
      context.lineWidth = 1;
      context.stroke(path);
    }
    drawGlyph(
      context,
      tile.symbol,
      left + side / 2,
      top + side / 2,
      cell * 0.4,
      tile.grouped ? colors.paper : colors.ink,
    );
    if (tile.selection > 0) {
      context.globalAlpha = tile.opacity * tile.selection;
      context.strokeStyle = colors.sageInk;
      context.lineWidth = 1.5;
      context.stroke(roundedRect(left - 1, top - 1, side + 2, side + 2, radius + 1));
      const diameter = side * 0.38;
      const badgeX = left + side - diameter * 0.76 + diameter / 2;
      const badgeY = top - diameter * 0.24 + diameter / 2;
      context.beginPath();
      context.arc(badgeX, badgeY, diameter / 2, 0, Math.PI * 2);
      context.fillStyle = colors.sage;
      context.fill();
      context.lineWidth = 1;
      context.stroke();
      drawGlyph(context, 'check', badgeX, badgeY, diameter * 0.62, colors.sageInk, 3);
    }
  }
  context.globalAlpha = 1;

  if (frame.sweep !== null) {
    const y = frame.sweep * height;
    const band = context.createLinearGradient(0, y - 12, 0, y);
    band.addColorStop(0, mix(colors.paper, 0));
    band.addColorStop(1, mix(colors.paper, 0.85));
    context.fillStyle = band;
    context.fillRect(0, y - 12, width, 12);
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.strokeStyle = colors.paper;
    context.lineWidth = 4;
    context.stroke();
    context.strokeStyle = mix(colors.ink, 0.88);
    context.lineWidth = 1.5;
    context.stroke();
  }
}

function roundedRect(x: number, y: number, width: number, height: number, radius: number) {
  const path = new Path2D();
  path.roundRect(x, y, width, height, radius);
  return path;
}

/** A palette colour, `#rrggbb` as the canvas reports it, at `alpha`. */
const mix = (color: string, alpha: number) => {
  const value = parseInt(color.slice(1), 16);
  return `rgb(${value >> 16} ${(value >> 8) & 255} ${value & 255} / ${alpha})`;
};

/**
 * The scan picture from Pixora for iOS. With `loop` it repeats for as long as a scan runs;
 * without it, one round plays and the suggested shots stay checked. With Reduce Motion it
 * shows the finished picture only. It is decoration: the status line beside it is what
 * assistive technology reads.
 */
export function ScanTileGrid({ loop = false, className }: { loop?: boolean; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext('2d');
    if (!element || !context) return;

    const style = getComputedStyle(element);
    // The canvas turns any CSS colour into #rrggbb, which `mix` can then fade.
    const read = (name: string) => {
      context.fillStyle = style.getPropertyValue(name).trim();
      return String(context.fillStyle);
    };
    const colors: Palette = {
      ink: read('--ink'),
      paper: read('--paper'),
      soft: read('--soft'),
      sage: read('--sage'),
      sageInk: read('--sage-ink'),
    };
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const started = performance.now();
    let frameRequest = 0;
    let width = 0;

    const render = () => {
      const elapsed = (performance.now() - started) / 1000;
      const finished = still || (!loop && elapsed >= DURATION);
      const time = finished ? DURATION : loop ? loopTime(elapsed) : elapsed;
      const ratio = window.devicePixelRatio || 1;
      const cssWidth = element.clientWidth;
      if (cssWidth !== width) {
        width = cssWidth;
        element.width = Math.round(cssWidth * ratio);
        element.height = Math.round(((cssWidth * ROWS) / COLUMNS) * ratio);
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, element.width, element.height);
      element.style.opacity = String(loop && !still ? loopOpacity(elapsed) : 1);
      draw(context, width, time, colors);
      if (!finished) frameRequest = requestAnimationFrame(render);
    };

    render();
    const resize = new ResizeObserver(() => {
      if (element.clientWidth !== width) {
        cancelAnimationFrame(frameRequest);
        render();
      }
    });
    resize.observe(element);
    return () => {
      cancelAnimationFrame(frameRequest);
      resize.disconnect();
    };
  }, [loop]);

  return (
    <canvas
      ref={canvas}
      className={`scan-tile-grid ${className ?? ''}`.trim()}
      aria-hidden="true"
      data-testid="scan-tile-grid"
    />
  );
}
