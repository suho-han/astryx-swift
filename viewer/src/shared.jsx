import React from 'react';

export const repoURL = 'https://github.com/suho-han/astryx-swift';
export const gettingStartedURL = `${repoURL}/blob/main/docs/getting-started.md`;
export const readmeURL = `${repoURL}/blob/main/README.md`;
export const gettingStartedRawURL = 'https://raw.githubusercontent.com/suho-han/astryx-swift/main/docs/getting-started.md';
export const readmeRawURL = 'https://raw.githubusercontent.com/suho-han/astryx-swift/main/README.md';
export const astryxURL = 'https://astryx.atmeta.com/';

export function pathFor(basePath, route) {
  return `${basePath.endsWith('/') ? basePath : `${basePath}/`}${route.replace(/^\//, '')}`;
}

export function docsPathFor(basePath, documentID) {
  return `${pathFor(basePath, '/docs')}#${documentID}`;
}


export function SharedHeader({basePath, activeRoute, activeDocument}) {
  return (
    <header className="landing-header">
      <a className="landing-brand" href={pathFor(basePath, '/')}>Astryft</a>
      <nav className="landing-nav" aria-label="Primary">
        <a aria-current={activeRoute === '/' ? 'page' : undefined} href={pathFor(basePath, '/')}>Home</a>
        <a aria-current={activeRoute === '/docs' && activeDocument === 'readme' ? 'page' : undefined} href={docsPathFor(basePath, 'readme')}>README</a>
        <a aria-current={activeRoute === '/docs' && activeDocument === 'getting-started' ? 'page' : undefined} href={docsPathFor(basePath, 'getting-started')}>Getting started</a>
        <a aria-current={activeRoute === '/compare' ? 'page' : undefined} href={pathFor(basePath, '/compare')}>Compare</a>
      </nav>
    </header>
  );
}
export function AttributionNotice() {
  return (
    <p className="attribution-notice">
      Astryft is an independent SwiftUI reinterpretation of Meta's <a href={astryxURL}>astryx</a> design vocabulary. Meta and astryx are referenced for source attribution only; this project is not affiliated with or endorsed by Meta.
    </p>
  );
}