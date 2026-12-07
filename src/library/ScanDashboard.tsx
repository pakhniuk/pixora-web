import { Icon } from '../components/Icon.tsx';
import type { PhotoGroup, ScanTally } from './photo-scan.ts';

const formatSize = new Intl.NumberFormat('en', { maximumFractionDigits: 1 });

export function sizeLabel(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${formatSize.format(bytes / 1024)} KB`;
  if (bytes < 1024 ** 3) return `${formatSize.format(bytes / 1024 ** 2)} MB`;
  return `${formatSize.format(bytes / 1024 ** 3)} GB`;
}

export function imageCount(count: number) {
  return `${count} ${count === 1 ? 'photo' : 'photos'}`;
}

export function ScanDashboard({
  pending,
  dark,
  screenshots,
}: {
  pending: PhotoGroup[];
  dark: ScanTally;
  screenshots: ScanTally;
}) {
  const extras = pending.flatMap(({ photos, suggested }) =>
    photos.filter(({ id }) => id !== suggested),
  );
  const similarBytes = extras.reduce((bytes, photo) => bytes + photo.bytes, 0);
  const total = similarBytes + dark.bytes + screenshots.bytes;
  const count = extras.length + dark.count + screenshots.count;
  const groupCount = pending.length === 1 ? '1 group' : `${pending.length} groups`;
  const categories = [
    {
      title: 'Similar groups',
      icon: 'layers',
      detail: `${groupCount} · ${imageCount(extras.length)}`,
      bytes: similarBytes,
    },
    { title: 'Dark photos', icon: 'moon', detail: imageCount(dark.count), bytes: dark.bytes },
    {
      title: 'Screenshots',
      icon: 'screen',
      detail: imageCount(screenshots.count),
      bytes: screenshots.bytes,
    },
  ] as const;

  return (
    <section className="scan-dashboard" aria-labelledby="scan-dashboard-title">
      <header>
        <div>
          <h2 id="scan-dashboard-title">You can free</h2>
          <p>{imageCount(count)} to review</p>
        </div>
        <strong>{sizeLabel(total)}</strong>
      </header>
      <dl>
        {categories.map(({ title, icon, detail, bytes }) => (
          <div key={title}>
            <dt>
              <Icon name={icon} size={20} /> {title}
            </dt>
            <dd>
              <span>{detail}</span>
              <strong>{sizeLabel(bytes)}</strong>
            </dd>
          </div>
        ))}
      </dl>
      <p className="scan-dashboard-note">
        Dark photos are estimated from exposure. Screenshots are identified by filename.
      </p>
    </section>
  );
}
