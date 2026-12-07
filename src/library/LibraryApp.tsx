import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Icon } from '../components/Icon.tsx';
import { Logo } from '../components/Logo.tsx';
import type { Photo, PhotoGroup, ScanUpdate } from './photo-scan.ts';
import { imageCount, ScanDashboard, sizeLabel } from './ScanDashboard.tsx';

type Result = Extract<ScanUpdate, { type: 'complete' }>;
type Progress = Extract<ScanUpdate, { type: 'progress' }>;
type Review = { group: PhotoGroup; active: Photo; kept: Set<number> };

const PHOTO_ACCEPT = 'image/*,.heic,.heif,.avif,.webp';
function PhotoPreview({ photo, eager = false }: { photo: Photo; eager?: boolean }) {
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const element = image.current;
    if (!element) return;
    const url = URL.createObjectURL(photo.preview);
    element.src = url;
    return () => URL.revokeObjectURL(url);
  }, [photo.preview]);

  return <img ref={image} alt="" loading={eager ? 'eager' : 'lazy'} />;
}

export function LibraryApp() {
  const [result, setResult] = useState<Result>();
  const [progress, setProgress] = useState<Progress>();
  const [error, setError] = useState('');
  const [queued, setQueued] = useState<Record<number, Photo[]>>({});
  const [review, setReview] = useState<Review>();
  const [showQueue, setShowQueue] = useState(false);
  const [status, setStatus] = useState('');
  const worker = useRef<Worker | undefined>(undefined);
  const scanTimer = useRef<number | undefined>(undefined);
  const folderPicker = useRef<HTMLInputElement>(null);
  const filePicker = useRef<HTMLInputElement>(null);
  const chooseFolder = useRef<HTMLButtonElement>(null);
  const queueButton = useRef<HTMLButtonElement>(null);
  const compareDialog = useRef<HTMLDialogElement>(null);
  const compareTrigger = useRef<HTMLButtonElement>(null);
  const compareTitle = useRef<HTMLHeadingElement>(null);
  const queueTitle = useRef<HTMLHeadingElement>(null);
  const listTitle = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    document.title = 'Library · Pixora for Web';
    return () => {
      worker.current?.terminate();
      window.clearTimeout(scanTimer.current);
    };
  }, []);

  const openReview = review !== undefined;
  useEffect(() => {
    const dialog = compareDialog.current;
    if (openReview && dialog && !dialog.open) {
      dialog.showModal();
      compareTitle.current?.focus({ preventScroll: true });
    }
  }, [openReview]);

  useEffect(() => {
    if (showQueue) queueTitle.current?.focus();
  }, [showQueue]);

  function stopScan() {
    worker.current?.terminate();
    worker.current = undefined;
    window.clearTimeout(scanTimer.current);
    setProgress(undefined);
  }

  function importSelection(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = '';
    if (!files.length) return;

    stopScan();
    setError('');
    setStatus('');
    const started = performance.now();
    const minimum = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650;
    setProgress({ type: 'progress', phase: 'reading', current: 0, total: files.length });

    const fail = () => {
      stopScan();
      setError(
        'Pixora couldn’t scan this selection. Try again with fewer files or a different browser.',
      );
    };

    try {
      const scanner = new Worker(new URL('./photo-scan.worker.ts', import.meta.url), {
        type: 'module',
      });
      worker.current = scanner;
      scanner.onmessage = ({ data }: MessageEvent<ScanUpdate>) => {
        if (worker.current !== scanner) return;
        if (data.type === 'progress') {
          setProgress(data);
          return;
        }
        if (data.type === 'error') {
          fail();
          return;
        }
        scanner.terminate();
        worker.current = undefined;
        // Let the scan animation register even when a small selection finishes immediately.
        scanTimer.current = window.setTimeout(
          () => {
            stopScan();
            compareDialog.current?.close();
            setResult(data);
            setQueued({});
            setReview(undefined);
            setShowQueue(false);
          },
          Math.max(0, minimum - (performance.now() - started)),
        );
      };
      scanner.onerror = () => {
        if (worker.current === scanner) fail();
      };
      scanner.postMessage(files);
    } catch {
      fail();
    }
  }

  const queue = Object.entries(queued).flatMap(([id, photos]) =>
    photos.map((photo) => ({ photo, groupId: Number(id) })),
  );
  const queuedBytes = queue.reduce((bytes, { photo }) => bytes + photo.bytes, 0);
  const pending = result?.groups.filter(({ id }) => !Object.hasOwn(queued, id)) ?? [];

  function saveGroup(group: PhotoGroup, kept: Set<number>) {
    const extras = group.photos.filter(({ id }) => !kept.has(id));
    setQueued((current) => ({ ...current, [group.id]: extras }));
    compareDialog.current?.close();
    setReview(undefined);
    setStatus(
      extras.length
        ? `${imageCount(extras.length)} added to Ready to clear.`
        : 'Group reviewed. All photos kept.',
    );
    requestAnimationFrame(() => listTitle.current?.focus({ preventScroll: true }));
  }

  function closeReview() {
    compareDialog.current?.close();
    setReview(undefined);
    compareTrigger.current?.focus({ preventScroll: true });
  }

  function restoreGroup(id: number) {
    setQueued((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
    setShowQueue(false);
    setStatus('Group returned to Similar photos.');
    requestAnimationFrame(() => listTitle.current?.focus());
  }

  function closeQueue() {
    setShowQueue(false);
    queueButton.current?.focus();
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <nav className="container library-nav" aria-label="Main">
          <a className="brand" href="./" aria-label="Pixora home">
            <Logo />
          </a>
          <a className="button button-secondary" href="./#demo">
            Try the demo
          </a>
        </nav>
      </header>

      <main className="container library" id="main">
        <div className="library-heading">
          <div>
            <h1>Library</h1>
            <p>Find similar photos and choose which ones to keep.</p>
          </div>
          <button
            ref={queueButton}
            className="button button-secondary queue-button"
            type="button"
            data-has-photos={queue.length > 0}
            onClick={() => setShowQueue(true)}
          >
            <Icon name="tray" size={17} /> Ready to clear{queue.length > 0 && ` · ${queue.length}`}
          </button>
        </div>

        <section className="import-card" aria-labelledby="import-title">
          <div>
            <h2 id="import-title">Scan your photos</h2>
            <p>
              Choose a folder or select photos. Files are processed in this browser, and your picks
              last for this session.
            </p>
          </div>
          <input
            ref={folderPicker}
            aria-label="Photo folder"
            type="file"
            webkitdirectory=""
            onChange={importSelection}
            hidden
          />
          <input
            ref={filePicker}
            aria-label="Photo files"
            type="file"
            accept={PHOTO_ACCEPT}
            multiple
            onChange={importSelection}
            hidden
          />
          {progress ? (
            <div className="scan-status">
              <div className="library-scan-grid" aria-hidden="true" data-phase={progress.phase}>
                {Array.from({ length: 24 }, (_, index) => (
                  <span key={index} />
                ))}
              </div>
              <p role="status">
                {progress.phase === 'grouping'
                  ? 'Finding similar photos…'
                  : `${progress.phase === 'previews' ? 'Preparing previews' : 'Scanning photos'} · ${progress.current} of ${progress.total}`}
              </p>
              <progress
                aria-label="Scan progress"
                max={progress.total || 1}
                value={progress.phase === 'grouping' ? undefined : progress.current}
              />
              <button
                className="button button-secondary"
                type="button"
                onClick={() => {
                  stopScan();
                  setStatus('Scan canceled.');
                  requestAnimationFrame(() => chooseFolder.current?.focus());
                }}
              >
                Cancel scan
              </button>
            </div>
          ) : (
            <div className="library-actions">
              <button
                ref={chooseFolder}
                className="button button-primary"
                type="button"
                onClick={() => folderPicker.current?.click()}
              >
                <Icon name="scan" size={17} /> Choose folder
              </button>
              <button
                className="button button-secondary"
                type="button"
                onClick={() => filePicker.current?.click()}
              >
                Choose photos
              </button>
            </div>
          )}
          {error && <p role="alert">{error}</p>}
        </section>

        <p className="library-status" role="status">
          {status}
        </p>

        {result && !showQueue && !progress && (
          <ScanDashboard pending={pending} dark={result.dark} screenshots={result.screenshots} />
        )}

        {result && !showQueue && !progress && (
          <section className="library-section" aria-labelledby="library-groups">
            <div className="library-section-heading">
              <h2 id="library-groups" tabIndex={-1} ref={listTitle}>
                Similar photos
              </h2>
              <p role="status">
                {imageCount(result.read)} read · {pending.length}{' '}
                {pending.length === 1 ? 'group' : 'groups'} to review
              </p>
            </div>
            {result.skipped.length > 0 && (
              <details className="library-skipped">
                <summary>
                  {result.skipped.length} {result.skipped.length === 1 ? 'file' : 'files'} couldn’t
                  be opened
                </summary>
                <ul>
                  {result.skipped.map((name, index) => (
                    <li key={index}>{name}</li>
                  ))}
                </ul>
              </details>
            )}
            {pending.length === 0 && (
              <p className="library-empty">
                {result.groups.length
                  ? 'All groups reviewed.'
                  : result.read
                    ? 'No similar photos found in this selection.'
                    : 'No readable photos in this selection.'}
              </p>
            )}
            <ol className="library-groups">
              {pending.map((group) => (
                <li className="library-group" key={group.id}>
                  <h3>{group.photos[0].name.split('/').at(-1)}</h3>
                  <p className="library-group-count">{imageCount(group.photos.length)}</p>
                  <div className="library-thumbnails">
                    {group.photos.slice(0, 4).map((photo) => (
                      <figure key={photo.id}>
                        <PhotoPreview photo={photo} />
                        {photo.id === group.suggested && <figcaption>Suggested</figcaption>}
                      </figure>
                    ))}
                  </div>
                  <div className="library-actions">
                    <button
                      className="button button-secondary"
                      type="button"
                      onClick={(event) => {
                        compareTrigger.current = event.currentTarget;
                        setReview({
                          group,
                          active: group.photos[0],
                          kept: new Set([group.suggested]),
                        });
                      }}
                    >
                      <Icon name="compare" size={17} /> Compare
                    </button>
                    <button
                      className="button button-suggested"
                      type="button"
                      onClick={() => saveGroup(group, new Set([group.suggested]))}
                    >
                      <Icon name="check" size={17} /> Keep suggested
                    </button>
                  </div>
                </li>
              ))}
            </ol>
            {result.groups.some(({ id }) => Object.hasOwn(queued, id)) && (
              <details className="library-skipped">
                <summary>Reviewed groups</summary>
                <ul>
                  {result.groups
                    .filter(({ id }) => Object.hasOwn(queued, id))
                    .map((group) => (
                      <li key={group.id}>
                        <span>{group.photos[0].name}</span>{' '}
                        <button
                          className="button button-secondary"
                          type="button"
                          onClick={() => restoreGroup(group.id)}
                        >
                          Review again
                        </button>
                      </li>
                    ))}
                </ul>
              </details>
            )}
          </section>
        )}

        {review && (
          <dialog
            className="library-compare"
            aria-labelledby="compare-title"
            ref={compareDialog}
            onCancel={(event) => {
              event.preventDefault();
              closeReview();
            }}
          >
            <header className="library-compare-header">
              <h2 id="compare-title" tabIndex={-1} ref={compareTitle}>
                Compare photos
              </h2>
              <button
                type="button"
                className="library-close-compare"
                aria-label="Close comparison"
                onClick={closeReview}
              >
                <Icon name="close" size={20} />
              </button>
            </header>
            <div className="library-active">
              <PhotoPreview photo={review.active} eager />
              {review.active.id === review.group.suggested && (
                <span className="library-suggested-tag">Suggested</span>
              )}
            </div>
            <div className="library-photo-detail">
              <p>{review.active.name}</p>
              <button
                className="button button-secondary"
                type="button"
                aria-pressed={review.kept.has(review.active.id)}
                onClick={() =>
                  setReview((current) => {
                    if (!current) return current;
                    const kept = new Set(current.kept);
                    if (kept.has(current.active.id)) kept.delete(current.active.id);
                    else kept.add(current.active.id);
                    return { ...current, kept };
                  })
                }
              >
                Keep this photo
              </button>
            </div>
            <div className="library-filmstrip" role="group" aria-label="Photos in this group">
              {review.group.photos.map((photo, index) => (
                <button
                  key={photo.id}
                  type="button"
                  aria-label={`View photo ${index + 1}, ${photo.name}`}
                  aria-pressed={review.active.id === photo.id}
                  onClick={() => setReview({ ...review, active: photo })}
                >
                  <PhotoPreview photo={photo} />
                  {review.kept.has(photo.id) && (
                    <span>
                      <Icon name="check" size={14} />
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div className="library-actions">
              <button className="button button-secondary" type="button" onClick={closeReview}>
                Back to groups
              </button>
              <button
                className="button button-primary"
                type="button"
                disabled={!review.kept.size}
                onClick={() => saveGroup(review.group, review.kept)}
              >
                {review.kept.size === review.group.photos.length
                  ? 'Save · Keep all'
                  : `Save · ${review.group.photos.length - review.kept.size} to clear`}
              </button>
            </div>
            {review.kept.size === 0 && (
              <p className="library-compare-note">Choose at least one photo to keep.</p>
            )}
          </dialog>
        )}

        {showQueue && (
          <section className="library-section" aria-labelledby="queue-title">
            <div className="library-section-heading">
              <h2 id="queue-title" tabIndex={-1} ref={queueTitle}>
                Ready to clear
              </h2>
              <button className="button button-secondary" type="button" onClick={closeQueue}>
                Done
              </button>
            </div>
            <p className="queue-note">
              {queue.length
                ? `${imageCount(queue.length)} · ${sizeLabel(queuedBytes)}. Your original files stay in their folder.`
                : 'No photos waiting to clear.'}
            </p>
            {queue.length > 0 && (
              <ul className="library-queue">
                {queue.map(({ photo, groupId }) => (
                  <li key={photo.id}>
                    <PhotoPreview photo={photo} />
                    <p>{photo.name}</p>
                    <button
                      className="button button-secondary"
                      type="button"
                      onClick={() => {
                        setQueued((current) => ({
                          ...current,
                          [groupId]: current[groupId].filter(({ id }) => id !== photo.id),
                        }));
                        queueTitle.current?.focus();
                        setStatus('Photo kept.');
                      }}
                    >
                      Keep this photo
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </main>
    </>
  );
}
