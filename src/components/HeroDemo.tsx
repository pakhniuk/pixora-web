import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon.tsx';
import { ScanTileGrid } from './ScanTileGrid.tsx';
import { DURATION } from './scan-timeline.ts';

const SHOTS = [
  { file: 'studio-cat-1.jpg', description: 'Cat looking straight ahead', size: 4.2 },
  { file: 'studio-cat-2.jpg', description: 'Cat in profile', size: 3.9 },
  { file: 'studio-cat-3.jpg', description: 'Cat looking up', size: 4.4 },
  { file: 'studio-cat-4.jpg', description: 'Cat with its eyes closed', size: 3.6 },
] as const;
const SUGGESTED = 1;
const DISPLAY_ORDER = [SUGGESTED, 0, 2, 3];
const suggestedChoice = () => new Set([SUGGESTED]);

const PHASES = ['Scan', 'Compare', 'Review'] as const;
/** One round of the scan picture and a short hold on its checked tiles. */
const SCAN_ROUND_MS = DURATION * 1000 + 350;

type Stage = 'scan' | 'similar' | 'compare' | 'queue' | 'done';
const TITLES: Record<Stage, string> = {
  scan: 'Scan your library',
  similar: 'Similar photos',
  compare: 'Compare photos',
  queue: 'Ready to clear',
  done: 'Cleanup complete',
};

export function HeroDemo({ startScanning }: { startScanning: boolean }) {
  const [stage, setStage] = useState<Stage>(startScanning ? 'scan' : 'similar');
  const [kept, setKept] = useState(suggestedChoice);
  const [active, setActive] = useState(SUGGESTED);
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusHeading = useRef(false);

  useEffect(() => {
    if (focusHeading.current) {
      heading.current?.focus({ preventScroll: true });
      focusHeading.current = false;
    }
    if (stage !== 'scan') return;
    // The sample scan lasts one round of the scan picture, then shows its result.
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => setStage('similar'), still ? 1450 : SCAN_ROUND_MS);
    return () => window.clearTimeout(timer);
  }, [stage]);

  const clearing = DISPLAY_ORDER.filter((index) => !kept.has(index));
  const space = clearing.reduce((sum, index) => sum + SHOTS[index].size, 0).toFixed(1);
  const summary =
    clearing.length === 0
      ? 'Keeping all 4. Nothing to clear.'
      : `Keep ${kept.size} · Clear ${clearing.length} · ≈ ${space} MB`;

  const phase =
    stage === 'scan' ? 'Scan' : stage === 'queue' || stage === 'done' ? 'Review' : 'Compare';
  const compareLabel = kept.has(active) ? 'Kept' : 'To clear';

  function navigate(next: Stage) {
    focusHeading.current = true;
    setStage(next);
  }

  function reset() {
    setKept(suggestedChoice());
    setActive(SUGGESTED);
    navigate('scan');
  }

  function toggle(index: number) {
    setKept((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  function save() {
    navigate(clearing.length === 0 ? 'done' : 'queue');
  }

  function confirm() {
    dialog.current?.close();
    navigate(stage === 'queue' ? 'done' : 'queue');
  }

  return (
    <section
      className="demo"
      data-stage={stage}
      id="demo"
      aria-labelledby="demo-title"
      tabIndex={-1}
    >
      <div className="demo-bar">
        <span className="demo-label">
          <Icon name="layers" size={16} /> Live demo
        </span>
        <ol className="demo-phases" aria-label="Demo progress">
          {PHASES.map((item) => (
            <li key={item} aria-current={item === phase ? 'step' : undefined}>
              {item}
            </li>
          ))}
        </ol>
        <button
          className="icon-button"
          type="button"
          onClick={reset}
          aria-label="Restart sample scan"
          disabled={stage === 'scan'}
        >
          <Icon name="refresh" size={17} />
        </button>
      </div>
      <div className="demo-content">
        <div className="demo-heading">
          <div>
            <h2 id="demo-title" ref={heading} tabIndex={-1} aria-live="polite">
              {TITLES[stage]}
            </h2>
            <p>{stage === 'similar' ? 'Studio cat · 4 photos' : 'Sample library'}</p>
          </div>
          {stage === 'similar' && <span className="demo-chip">1 group</span>}
          {stage === 'queue' && <span className="demo-chip amber">{clearing.length} to clear</span>}
        </div>

        {stage === 'scan' && (
          <div className="scan-preview" role="status">
            <ScanTileGrid className="demo-scan-grid" />
            <p>Finding similar photos…</p>
          </div>
        )}

        {stage === 'similar' && (
          <>
            <div className="shot-grid">
              {DISPLAY_ORDER.map((index, position) => (
                <button
                  key={index}
                  type="button"
                  className="shot"
                  aria-pressed={kept.has(index)}
                  aria-label={`Keep photo ${position + 1}, ${SHOTS[index].description}${index === SUGGESTED ? ', suggested' : ''}`}
                  data-testid={`shot-${index}`}
                  onClick={() => toggle(index)}
                >
                  <img src={`./demo/${SHOTS[index].file}`} alt="" width="627" height="627" />
                  {index === SUGGESTED && (
                    <span className="suggested">
                      <Icon name="check" size={13} /> Suggested
                    </span>
                  )}
                  <span className="selection-icon">
                    {kept.has(index) && <Icon name="check" size={15} />}
                  </span>
                </button>
              ))}
            </div>
            <div className="demo-footer">
              <p className="demo-summary" aria-live="polite" data-testid="demo-summary">
                {summary}
              </p>
              <div className="demo-actions">
                <button
                  className="demo-button secondary"
                  type="button"
                  onClick={() => navigate('compare')}
                >
                  <Icon name="compare" size={16} /> Compare
                </button>
                {kept.size === 1 && kept.has(SUGGESTED) ? (
                  <button className="demo-button sage" type="button" onClick={save}>
                    <Icon name="check" size={16} /> Keep suggested
                  </button>
                ) : (
                  <button
                    className="demo-button sage"
                    type="button"
                    onClick={() => (kept.size === 0 ? dialog.current?.showModal() : save())}
                  >
                    {clearing.length === 0
                      ? 'Save · Keep all'
                      : `Save · ${clearing.length} to clear`}
                  </button>
                )}
              </div>
            </div>
          </>
        )}

        {stage === 'compare' && (
          <>
            <button
              className="compare-photo"
              type="button"
              onClick={() => toggle(active)}
              aria-label={`Keep photo: ${SHOTS[active].description}. ${active === SUGGESTED ? 'Suggested. ' : ''}${compareLabel}`}
              aria-pressed={kept.has(active)}
            >
              <img src={`./demo/${SHOTS[active].file}`} alt="" width="627" height="627" />
              {active === SUGGESTED && <span className="suggested">Suggested</span>}
              <span className="selection-icon">
                {kept.has(active) && <Icon name="check" size={15} />}
              </span>
              <span className="compare-label">{compareLabel}</span>
            </button>
            <div className="filmstrip" aria-label="Photos to compare">
              {DISPLAY_ORDER.map((index, position) => (
                <button
                  key={index}
                  className="thumb"
                  type="button"
                  aria-label={`View photo ${position + 1}`}
                  aria-pressed={index === active}
                  onClick={() => setActive(index)}
                >
                  <img src={`./demo/${SHOTS[index].file}`} alt="" width="627" height="627" />
                </button>
              ))}
            </div>
            <div className="demo-actions">
              <button
                className="demo-button secondary"
                type="button"
                onClick={() => navigate('similar')}
              >
                Similar photos
              </button>
              <button
                className="demo-button primary"
                type="button"
                onClick={() => (kept.size === 0 ? dialog.current?.showModal() : save())}
              >
                {clearing.length === 0 ? 'Save · Keep all' : `Save · ${clearing.length} to clear`}
              </button>
            </div>
          </>
        )}

        {stage === 'queue' && (
          <>
            <div className="queue-list">
              {clearing.map((index) => (
                <div className="queue-shot" key={index}>
                  <img
                    src={`./demo/${SHOTS[index].file}`}
                    alt={SHOTS[index].description}
                    width="627"
                    height="627"
                  />
                  <button
                    className="demo-button secondary"
                    type="button"
                    onClick={() => {
                      toggle(index);
                      if (clearing.length === 1) navigate('done');
                      else heading.current?.focus({ preventScroll: true });
                    }}
                  >
                    Keep this photo
                  </button>
                </div>
              ))}
            </div>
            <div className="demo-footer">
              <p className="demo-summary">Frees about {space} MB · Demo only</p>
              <div className="demo-actions">
                <button
                  className="demo-button secondary"
                  type="button"
                  onClick={() => navigate('compare')}
                >
                  Compare
                </button>
                <button
                  className="demo-button danger"
                  type="button"
                  onClick={() => dialog.current?.showModal()}
                >
                  <Icon name="trash" size={16} /> Delete {clearing.length}{' '}
                  {clearing.length === 1 ? 'photo' : 'photos'}
                </button>
              </div>
            </div>
          </>
        )}

        {stage === 'done' && (
          <div className="demo-done">
            <span className="step-icon step-scan">
              <Icon name="check" size={25} />
            </span>
            <h3>{clearing.length > 0 ? `≈ ${space} MB freed in the demo` : 'All 4 photos kept'}</h3>
            <p>
              {clearing.length > 0
                ? 'Only the sample photos were cleared.'
                : 'There are no photos waiting to clear.'}
            </p>
            <button className="demo-button primary" type="button" onClick={reset}>
              Try again
            </button>
          </div>
        )}
      </div>

      <dialog ref={dialog} className="demo-dialog" aria-labelledby="confirm-title">
        <h3 id="confirm-title">
          {stage === 'queue' ? 'Delete sample photos?' : 'Send all 4 photos to Ready to clear?'}
        </h3>
        <p>
          {stage === 'queue'
            ? 'This simulates the confirmation in Pixora for iPhone. Your library stays untouched.'
            : 'You haven’t marked a photo to keep. You can review all 4 in Ready to clear.'}
        </p>
        <div className="demo-actions">
          <button
            className="demo-button secondary"
            type="button"
            onClick={() => dialog.current?.close()}
          >
            Cancel
          </button>
          <button
            className={`demo-button ${stage === 'queue' ? 'danger' : 'sage'}`}
            type="button"
            onClick={confirm}
          >
            {stage === 'queue' ? 'Confirm demo deletion' : 'Send all 4'}
          </button>
        </div>
      </dialog>
    </section>
  );
}
