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
            <Logo />
          </a>
          <div className="nav-links">
            <a href="#demo">Demo</a>
            <a href="#how">How it works</a>
            <a href="#privacy">Privacy</a>
          </div>
          <a className="button button-secondary" href={REPO_URL}>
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
              <a className="button button-primary" href="?view=library">
                <Icon name="scan" size={17} /> Open Pixora
              </a>
              <a className="button button-secondary" href="#demo" onClick={startDemo}>
                <Icon name="play" size={17} /> Try the demo
              </a>
            </div>
            <p className="hero-note">
              <Icon name="lock" size={15} /> Your photos stay in your browser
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
              Pixora reads and compares your photos right here in your browser. Nothing is uploaded,
              and deciding never deletes anything.
            </p>
          </div>
          <ul className="privacy-list">
            <li>
              <Icon name="check" /> Photos are compared in your browser
            </li>
            <li>
              <Icon name="check" /> Nothing is uploaded or sent anywhere
            </li>
            <li>
              <Icon name="check" /> Your choices wait in Ready to clear
            </li>
          </ul>
        </section>

        <section className="container iphone" aria-labelledby="iphone-title">
          <div className="iphone-copy">
            <p className="eyebrow">Pixora for iPhone</p>
            <h2 id="iphone-title">Started on iPhone.</h2>
            <p>
              The native app finds similar photos, screenshots, large videos and blurry shots on
              your iPhone. Favorites and edited photos are always kept, and nothing is deleted until
              you confirm in iOS.
            </p>
            <p className="iphone-note">In closed beta</p>
          </div>
          <div className="iphone-screens">
            <img
              src="/iphone/home.jpg"
              width={526}
              height={1114}
              loading="lazy"
              alt="Pixora for iPhone: the Library screen with Similar photos, blurry and dark photos, large videos and screenshots."
            />
            <img
              src="/iphone/groups.jpg"
              width={526}
              height={1114}
              loading="lazy"
              alt="Pixora for iPhone: Similar photos, with a group of four cat photos, the suggested one checked, and Keep suggested and Compare buttons."
            />
          </div>
        </section>

        <section className="container roadmap" id="roadmap" aria-labelledby="roadmap-title">
          <div>
            <h2 id="roadmap-title">Pixora for Web is in development.</h2>
            <p>
              Try local photo scanning and review. Ready to clear keeps a list of your choices for
              this session.
            </p>
          </div>
          <a className="button button-secondary" href={REPO_URL}>
            Follow the build on GitHub
          </a>
        </section>
      </main>

      <footer className="container footer">
        <a className="brand" href="#" aria-label="Pixora, back to top">
          <Logo size={19} />
        </a>
        <p>
          Built by <a href="https://github.com/pakhniuk">Alona Pakhniuk</a> · MIT License
        </p>
      </footer>
    </>
  );
}
