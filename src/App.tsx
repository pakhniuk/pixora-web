import { useState } from 'react';
import { HeroDemo } from './components/HeroDemo.tsx';
import { Icon } from './components/Icon.tsx';
import { Logo } from './components/Logo.tsx';

const REPO_URL = 'https://github.com/pakhniuk/pixora-web';

const STEPS = [
  {
    icon: 'scan',
    title: 'Scan your library',
    text: 'Pixora finds bursts and near-identical shots and groups them together on your device.',
  },
  {
    icon: 'layers',
    title: 'Keep the best shot',
    text: 'Keep the suggestion in one tap, or compare photos up close and choose your favorites.',
  },
  {
    icon: 'tray',
    title: 'Review what goes',
    text: 'Extras wait in Ready to clear. Review them together, then confirm when you’re ready.',
  },
] as const;

export function App() {
  const [demoRun, setDemoRun] = useState(0);
  const startDemo = () => setDemoRun((run) => run + 1);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <nav className="container nav" aria-label="Main">
          <a className="brand" href="#" aria-label="Pixora, back to top">
            <span className="brand-mark">
              <Logo size={19} />
            </span>
            Pixora
          </a>
          <div className="nav-links">
            <a href="#demo">Demo</a>
            <a href="#how">How it works</a>
            <a href="#privacy">Privacy</a>
          </div>
          <a className="button button-outline" href={REPO_URL}>
            <Icon name="github" size={17} /> GitHub
          </a>
        </nav>
      </header>

      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="container hero-copy">
            <p className="eyebrow">Pixora for Web</p>
            <h1 id="hero-title">
              <span>Keep the best shot.</span> <span className="hero-muted">Clear the rest.</span>
            </h1>
            <p className="lead">Find similar photos, pick your favorites, and review what goes.</p>
            <div className="actions">
              <a className="button button-primary" href="#demo" onClick={startDemo}>
                <Icon name="play" size={17} /> Try the demo
              </a>
              <a className="button button-outline" href="#how">
                How it works
              </a>
            </div>
            <p className="hero-note">
              <Icon name="lock" size={15} /> Sample photos only · No library access
            </p>
          </div>
          <div className="container demo-frame">
            <HeroDemo key={demoRun} startScanning={demoRun > 0} />
          </div>
        </section>

        <section className="container how" id="how" aria-labelledby="how-title">
          <h2 className="section-heading" id="how-title">
            How it works
          </h2>
          <ol className="steps">
            {STEPS.map((step) => (
              <li key={step.title}>
                <span className={`step-icon step-${step.icon}`}>
                  <Icon name={step.icon} size={23} />
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="container privacy" id="privacy" aria-labelledby="privacy-title">
          <div className="privacy-copy">
            <span className="step-icon step-scan">
              <Icon name="lock" size={23} />
            </span>
            <h2 id="privacy-title">Your photos stay with you.</h2>
            <p>
              Pixora for iPhone compares photos on your device and puts you in control of every
              deletion.
            </p>
          </div>
          <ul className="privacy-list">
            <li>
              <Icon name="check" /> Photos are processed on your device
            </li>
            <li>
              <Icon name="check" /> Favorites and edited photos are always kept
            </li>
            <li>
              <Icon name="check" /> You confirm what gets deleted
            </li>
          </ul>
        </section>

        <section className="container roadmap" id="roadmap" aria-labelledby="roadmap-title">
          <div>
            <h2 id="roadmap-title">Pixora for Web is in development.</h2>
            <p>The demo is ready to try. Library import and on-device grouping are planned.</p>
          </div>
          <a className="button button-outline" href={REPO_URL}>
            Follow the build on GitHub
          </a>
        </section>
      </main>

      <footer className="container footer">
        <a className="brand" href="#" aria-label="Pixora, back to top">
          <span className="brand-mark">
            <Logo size={16} />
          </span>
          Pixora
        </a>
        <p>
          Built by <a href="https://github.com/pakhniuk">Alona Pakhniuk</a> · MIT License
        </p>
      </footer>
    </>
  );
}
