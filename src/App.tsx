import { HeroDemo } from './components/HeroDemo.tsx';
import { Logo } from './components/Logo.tsx';
import { NetworkPanel } from './components/NetworkPanel.tsx';

export const REPO_URL = 'https://github.com/pakhniuk/pixora-web';

const PROMISES = [
  {
    title: 'Nothing is uploaded',
    text: 'Every photo is read and compared inside this browser tab.',
  },
  { title: 'Works offline', text: 'Once the page and model have loaded, the network can go away.' },
  { title: 'Open source', text: 'MIT licensed. Read every line that touches your photos.' },
];

const STEPS = [
  {
    title: 'Drop a folder',
    text: 'Pick a folder or drag photos in. Pixora reads them in place; nothing is copied anywhere.',
  },
  {
    title: 'Compare on your device',
    text: 'A small image model turns every photo into a fingerprint in a Web Worker, then groups the ones that look alike.',
  },
  {
    title: 'Keep one, clear the rest',
    text: 'Pixora suggests the sharpest, best-lit shot. You decide what stays, and nothing is removed until you confirm.',
  },
];

const STACK = [
  { name: 'React 19 + TypeScript', note: 'Strict types, no UI framework' },
  { name: 'Web Workers', note: 'The page stays at 60 fps while photos are compared' },
  { name: 'WebGPU', note: 'With a WebAssembly fallback for older browsers' },
  { name: 'Image embeddings', note: 'transformers.js, a model small enough to cache' },
  { name: 'IndexedDB', note: 'Fingerprints are kept, so a second scan is instant' },
  { name: 'Virtualised grid', note: 'Smooth with 10,000+ thumbnails' },
];

const ROADMAP = [
  { item: 'Landing page', status: 'Done' },
  { item: 'Folder import and a fast thumbnail grid', status: 'Next' },
  { item: 'On-device similarity and grouping', status: 'Planned' },
  { item: 'Best-shot suggestion: sharpness and exposure', status: 'Planned' },
  { item: 'Review, then clear the rest with a confirmation', status: 'Planned' },
];

export function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <nav className="container nav" aria-label="Main">
          <a className="brand" href="#top" aria-label="Pixora, back to top">
            <Logo />
            <span>Pixora</span>
          </a>
          <ul className="nav-links">
            <li>
              <a href="#how">How it works</a>
            </li>
            <li>
              <a href="#privacy">Privacy</a>
            </li>
            <li>
              <a href="#roadmap">Roadmap</a>
            </li>
          </ul>
          <a className="button button-small" href={REPO_URL}>
            GitHub
          </a>
        </nav>
      </header>

      <main id="main">
        <section className="hero container" id="top" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">Open source · Runs in your browser</p>
            <h1 id="hero-title">Keep the best shot. Clear&nbsp;the&nbsp;rest.</h1>
            <p className="lead">
              Drop a folder of photos. Pixora groups the near-duplicates, suggests the best shot in
              each group and helps you clear the rest, without uploading a single file.
            </p>
            <div className="actions">
              <a className="button" href={REPO_URL}>
                Follow the build on GitHub
              </a>
              <a className="button button-quiet" href="#how">
                How it works
              </a>
            </div>
            <p className="note">
              The web app is in development. Pixora for iPhone is in closed beta.
            </p>
          </div>
          <HeroDemo />
        </section>

        <section className="container promises" aria-label="Promises">
          <ul>
            {PROMISES.map((promise) => (
              <li key={promise.title}>
                <h2>{promise.title}</h2>
                <p>{promise.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="container section" id="how" aria-labelledby="how-title">
          <h2 id="how-title" className="section-title">
            How it works
          </h2>
          <ol className="steps">
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <span className="step-number" aria-hidden="true">
                  {index + 1}
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="privacy" id="privacy" aria-labelledby="privacy-title">
          <div className="container privacy-inner">
            <div>
              <h2 id="privacy-title" className="section-title">
                Your photos never leave this tab.
              </h2>
              <p className="lead">
                Don&rsquo;t take our word for it. Open DevTools, switch to the Network panel and
                drop a folder. You will see the app and its model load once, and then nothing.
              </p>
              <ul className="checks">
                <li>No server ever receives a photo</li>
                <li>No account, no sign-up</li>
                <li>Clearing is always your decision</li>
              </ul>
            </div>
            <NetworkPanel />
          </div>
        </section>

        <section className="container section" id="stack" aria-labelledby="stack-title">
          <h2 id="stack-title" className="section-title">
            Under the hood
          </h2>
          <p className="section-lead">
            What the app is being built with. Follow along as each piece lands.
          </p>
          <ul className="stack">
            {STACK.map((entry) => (
              <li key={entry.name}>
                <h3>{entry.name}</h3>
                <p>{entry.note}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="container section" id="roadmap" aria-labelledby="roadmap-title">
          <h2 id="roadmap-title" className="section-title">
            Roadmap
          </h2>
          <ol className="roadmap">
            {ROADMAP.map((entry) => (
              <li key={entry.item}>
                <span>{entry.item}</span>
                <span className={`status status-${entry.status.toLowerCase()}`}>
                  {entry.status}
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="container iphone" aria-labelledby="iphone-title">
          <h2 id="iphone-title">Started on iPhone</h2>
          <p>
            Pixora began as a native iOS app built with SwiftUI, PhotoKit and Vision. The web
            version brings the same idea, and the same promise, to any laptop.
          </p>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span className="brand">
            <Logo size={20} />
            <span>Pixora</span>
          </span>
          <p>
            Built in public by <a href="https://github.com/pakhniuk">Alona Pakhniuk</a> · MIT
            License
          </p>
        </div>
      </footer>
    </>
  );
}
