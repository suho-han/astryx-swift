import React, {Suspense, lazy, useEffect, useMemo, useState} from 'react';
import {createRoot} from 'react-dom/client';
import Landing from './landing.jsx';

const CompareApp = lazy(() => import('./compare.jsx'));
const DocsPage = lazy(() => import('./docs.jsx'));
const basePath = normalizeBasePath(import.meta.env.BASE_URL ?? '/');

function normalizeBasePath(value) {
  if (!value || value === './') return '/';
  const withLeadingSlash = value.startsWith('/') ? value : `/${value}`;
  return withLeadingSlash.endsWith('/') ? withLeadingSlash : `${withLeadingSlash}/`;
}

function routeFromLocation(pathname) {
  const baseWithoutTrailingSlash = basePath.endsWith('/') ? basePath.slice(0, -1) : basePath;
  if (baseWithoutTrailingSlash && pathname === baseWithoutTrailingSlash) return '/';
  if (basePath !== '/' && pathname.startsWith(basePath)) {
    return `/${pathname.slice(basePath.length)}`.replace(/\/+$/, '') || '/';
  }
  return pathname.replace(/\/+$/, '') || '/';
}

function AppRouter() {
  const [route, setRoute] = useState(() => routeFromLocation(window.location.pathname));

  useEffect(() => {
    const updateRoute = () => setRoute(routeFromLocation(window.location.pathname));
    const onDocumentClick = event => {
      const anchor = event.target.closest?.('a[href]');
      if (!anchor || anchor.target || anchor.origin !== window.location.origin) return;
      if (anchor.getAttribute('href')?.startsWith('#')) return;
      const nextRoute = routeFromLocation(anchor.pathname);
      if (nextRoute !== '/' && nextRoute !== '/compare' && nextRoute !== '/docs') return;
      event.preventDefault();
      window.history.pushState({}, '', anchor.href);
      updateRoute();
      window.dispatchEvent(new Event('hashchange'));
    };
    window.addEventListener('popstate', updateRoute);
    window.addEventListener('hashchange', updateRoute);
    document.addEventListener('click', onDocumentClick);
    return () => {
      window.removeEventListener('popstate', updateRoute);
      window.removeEventListener('hashchange', updateRoute);
      document.removeEventListener('click', onDocumentClick);
    };
  }, []);

  useEffect(() => {
    document.body.dataset.astryftRoute = route === '/compare' ? 'compare' : route === '/docs' ? 'docs' : 'landing';
    return () => { delete document.body.dataset.astryftRoute; };
  }, [route]);

  const screen = useMemo(() => {
    if (route === '/compare') {
      return (
        <Suspense fallback={<main className="route-loading" aria-busy="true">Loading comparison viewer…</main>}>
          <CompareApp basePath={basePath} />
        </Suspense>
      );
    }
    if (route === '/docs') {
      return (
        <Suspense fallback={<main className="route-loading" aria-busy="true">Loading package documentation…</main>}>
          <DocsPage basePath={basePath} />
        </Suspense>
      );
    }
    return <Landing basePath={basePath} />;
  }, [route]);

  return screen;
}

createRoot(document.getElementById('root')).render(<AppRouter />);
