import React from 'react';
import './landing.css';

const canonicalPackageURL = 'https://github.com/suho-han/astryx-swift.git';
const gettingStartedURL = 'https://github.com/suho-han/astryx-swift/blob/main/docs/getting-started.md';
const readmeURL = 'https://github.com/suho-han/astryx-swift/blob/main/README.md';
const packageURL = 'https://github.com/suho-han/astryx-swift';

function withBase(basePath, targetPath) {
  const normalizedBase = basePath.endsWith('/') ? basePath : `${basePath}/`;
  return `${normalizedBase}${targetPath.replace(/^\//, '')}`;
}

const buttonExample = `import SwiftUI
import Astryft

struct ContentView: View {
    var body: some View {
        Astryft.Button(label: "Continue", action: {})
            .astryftTheme(.neutralLight)
    }
}`;

export default function Landing({basePath = '/'}) {
  const compareHref = withBase(basePath, '/compare');

  return (
    <div className="landing-page">
      <a className="landing-skip-link" href="#landing-main">Skip to main content</a>
      <header className="landing-header">
        <a className="landing-brand" href={withBase(basePath, '/')}>Astryft</a>
        <nav className="landing-nav" aria-label="Primary">
          <a href={gettingStartedURL}>Getting started</a>
          <a href={readmeURL}>README</a>
          <a href={compareHref}>Compare</a>
        </nav>
      </header>

      <main id="landing-main" className="landing-main">
        <section className="landing-hero" aria-labelledby="landing-title">
          <p className="landing-kicker">SwiftUI-native Meta astryx reinterpretation</p>
          <h1 id="landing-title">Astryft brings the astryx design vocabulary to SwiftUI.</h1>
          <p className="landing-summary">
            Add the package from GitHub, render your first Astryft button, and compare SwiftUI output against the React source of truth.
          </p>
          <div className="landing-actions" aria-label="Primary actions">
            <a className="landing-button landing-button-primary" href={gettingStartedURL}>Read the setup guide</a>
            <a className="landing-button landing-button-secondary" href={compareHref}>Open comparison viewer</a>
          </div>
        </section>

        <section className="landing-card-grid" aria-label="Install and usage">
          <article className="landing-card">
            <h2>SwiftPM branch install</h2>
            <p>Pin the public repository to <code>main</code> for this readiness milestone.</p>
            <pre className="landing-code"><code>{`.package(url: "${canonicalPackageURL}", branch: "main")`}</code></pre>
          </article>

          <article className="landing-card">
            <h2>First component</h2>
            <p>Render a SwiftUI-native Astryft button with the Neutral light theme.</p>
            <pre className="landing-code"><code>{buttonExample}</code></pre>
          </article>
        </section>

        <section className="landing-links" aria-labelledby="landing-links-title">
          <h2 id="landing-links-title">Project links</h2>
          <ul>
            <li><a href={packageURL}>GitHub repository</a></li>
            <li><a href={gettingStartedURL}>GitHub getting-started docs</a></li>
            <li><a href={readmeURL}>GitHub README</a></li>
          </ul>
        </section>
      </main>

      <footer className="landing-footer">
        <p>Pre-release status: <code>0.0.0</code> is acceptable for this milestone; no semver tag is required.</p>
      </footer>
    </div>
  );
}
