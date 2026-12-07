import { useState } from 'react';
import { Scene } from './Scene.tsx';

/** A burst of four near-identical shots. Pixora suggests one; the visitor can change the choice. */
const SHOTS = [
  { name: 'IMG_2041', reason: 'Blurry', megabytes: 4.2, shift: -2, look: 'blurry' },
  { name: 'IMG_2042', reason: 'Sharpest', megabytes: 3.9, shift: 0, look: 'best' },
  { name: 'IMG_2043', reason: 'Too dark', megabytes: 4.4, shift: 3, look: 'dark' },
  { name: 'IMG_2044', reason: 'Near copy', megabytes: 3.6, shift: 1, look: 'copy' },
] as const;
const SUGGESTED = 1;

export function HeroDemo() {
  const [kept, setKept] = useState<ReadonlySet<number>>(() => new Set([SUGGESTED]));
  const toggle = (index: number) =>
    setKept((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  const clearing = SHOTS.filter((_, index) => !kept.has(index));
  const megabytes = clearing.reduce((sum, shot) => sum + shot.megabytes, 0);

  return (
    <figure className="demo" aria-labelledby="demo-title">
      <div className="demo-head">
        <p id="demo-title" className="demo-title">
          Similar photos
        </p>
        <span className="demo-pill">Demo · tap to choose</span>
      </div>
      <div className="demo-grid">
        {SHOTS.map((shot, index) => {
          const isKept = kept.has(index);
          return (
            <button
              key={shot.name}
              type="button"
              className={`shot shot-${shot.look}`}
              aria-pressed={isKept}
              data-testid={`shot-${index}`}
              onClick={() => toggle(index)}
            >
              <span className="visually-hidden">{shot.name}, </span>
              <span className="shot-photo">
                <Scene shift={shot.shift} />
              </span>
              <span className="shot-meta">
                <span className="shot-reason">
                  {shot.reason}
                  <span className="visually-hidden">, </span>
                </span>
                <span className={`shot-state ${isKept ? 'is-kept' : 'is-clear'}`}>
                  {isKept ? 'Keep' : 'Clear'}
                </span>
              </span>
              {index === SUGGESTED && (
                <span className="shot-badge">
                  <span className="visually-hidden">, </span>Suggested
                </span>
              )}
            </button>
          );
        })}
        <span className="scan-line" aria-hidden="true" />
      </div>
      <figcaption className="demo-summary" aria-live="polite" data-testid="demo-summary">
        {clearing.length === 0
          ? 'Keeping all 4. Nothing to clear.'
          : `Keep ${kept.size} · Clear ${clearing.length} · ≈ ${megabytes.toFixed(1)} MB`}
      </figcaption>
    </figure>
  );
}
