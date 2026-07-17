import React from 'react';

export const repoURL = 'https://github.com/suho-han/astryx-swift';
export const gettingStartedURL = `${repoURL}/blob/main/docs/getting-started.md`;
export const readmeURL = `${repoURL}/blob/main/README.md`;

export function pathFor(basePath, route) {
  return `${basePath.endsWith('/') ? basePath : `${basePath}/`}${route.replace(/^\//, '')}`;
}

export function SharedHeader({basePath, activeRoute}) {
  return (
    <header className="landing-header">
      <a className="landing-brand" href={pathFor(basePath, '/')}>Astryft</a>
      <nav className="landing-nav" aria-label="Primary">
        <a href={gettingStartedURL}>Getting started</a>
        <a href={readmeURL}>README</a>
        <a aria-current={activeRoute === '/compare' ? 'page' : undefined} href={pathFor(basePath, '/compare')}>Compare</a>
      </nav>
    </header>
  );
}
