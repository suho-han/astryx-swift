import React, {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-neutral/theme.css';
import '@astryxdesign/theme-stone/theme.css';
import '@astryxdesign/theme-gothic/theme.css';
import '@astryxdesign/theme-matcha/theme.css';
import '@astryxdesign/theme-y2k/theme.css';
import '@astryxdesign/theme-butter/theme.css';
import '@astryxdesign/theme-chocolate/theme.css';
import './styles.css';
import './landing.css';
import './compare.css';
import {CompareViewer} from './compare.jsx';
import {LandingPage} from './landing.jsx';

function normalizeBasePath(path) {
  if (!path || path === './') {
    return '/';
  }
  const prefixed = path.startsWith('/') ? path : `/${path}`;
  return prefixed.endsWith('/') ? prefixed : `${prefixed}/`;
}

function routePathFromLocation(pathname, basePath) {
  const trimmedBase = basePath.endsWith('/') ? basePath.slice(0, -1) : basePath;
  if (trimmedBase && pathname === trimmedBase) {
    return '/';
  }
  if (basePath !== '/' && pathname.startsWith(basePath)) {
    return `/${pathname.slice(basePath.length)}`.replace(/\/+$/, '') || '/';
  }
  return pathname.replace(/\/+$/, '') || '/';
}

function pathFor(basePath, route) {
  return `${basePath.endsWith('/') ? basePath : `${basePath}/`}${route.replace(/^\//, '')}`;
}

export function App() {
  const basePath = normalizeBasePath(import.meta.env.BASE_URL);
  const [routePath, setRoutePath] = useState(() => routePathFromLocation(window.location.pathname, basePath));

  useEffect(() => {
    function syncRoute() {
      setRoutePath(routePathFromLocation(window.location.pathname, basePath));
    }

    function handleDocumentClick(event) {
      const link = event.target.closest?.('a[href]');
      if (!link || link.target || link.origin !== window.location.origin) {
        return;
      }
      if (link.getAttribute('href')?.startsWith('#')) {
        return;
      }
      const nextRoute = routePathFromLocation(link.pathname, basePath);
      if (nextRoute !== '/' && nextRoute !== '/compare') {
        return;
      }
      event.preventDefault();
      window.history.pushState({}, '', link.href);
      syncRoute();
    }

    window.addEventListener('popstate', syncRoute);
    document.addEventListener('click', handleDocumentClick);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      document.removeEventListener('click', handleDocumentClick);
    };
  }, [basePath]);

  useEffect(() => {
    document.body.dataset.astryftRoute = routePath === '/compare' ? 'compare' : 'landing';
    return () => {
      delete document.body.dataset.astryftRoute;
    };
  }, [routePath]);

  return routePath === '/compare' ? <CompareViewer basePath={basePath} /> : <LandingPage basePath={basePath} />;
}

createRoot(document.getElementById('root')).render(<App />);
