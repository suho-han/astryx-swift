import React, {Component, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@astryxdesign/theme-neutral/theme.css';
import '@astryxdesign/theme-stone/theme.css';
import '@astryxdesign/theme-gothic/theme.css';
import '@astryxdesign/theme-matcha/theme.css';
import '@astryxdesign/theme-y2k/theme.css';
import '@astryxdesign/theme-butter/theme.css';
import '@astryxdesign/theme-chocolate/theme.css';
import './landing.css';
import './styles.css';
import {activationAttributesForPair, examplesManifest, getDefaultPair, snapshotFileName, themeForPair, themePairs, validateViewerManifest} from './manifest.js';
import {reactExamples} from './examples.jsx';

const gettingStartedURL = 'https://github.com/suho-han/astryx-swift/blob/main/docs/getting-started.md';
const readmeURL = 'https://github.com/suho-han/astryx-swift/blob/main/README.md';

function withBase(basePath, targetPath) {
  const normalizedBase = basePath.endsWith('/') ? basePath : `${basePath}/`;
  return `${normalizedBase}${targetPath.replace(/^\//, '')}`;
}

const snapshotUrls = import.meta.glob('../../snapshots/out/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
});

const focusableSelector = [
  'a[href]',
  'button',
  'input',
  'select',
  'textarea',
  '[tabindex]',
  '[contenteditable="true"]',
].join(',');

function snapshotUrlFor(fileName) {
  const match = Object.entries(snapshotUrls).find(([path]) => path.endsWith(`/${fileName}`));
  return match?.[1];
}

function pairKey(pair) {
  return pair ? `${pair.themeVariant}:${pair.scheme}` : '';
}

function pairFromThemePair(pair) {
  return {themeVariant: pair.theme ?? pair.themeID, scheme: pair.renderingScheme};
}

function isSupportedPair(example, pair) {
  return Boolean(example?.supportedPairs?.some(supported => pairKey(supported) === pairKey(pair)));
}

export default function CompareApp({basePath = '/'} = {}) {
  const validation = validateViewerManifest();
  const examples = examplesManifest.examples ?? [];
  const pairOptions = useMemo(() => (themePairs.pairs ?? []).map(pairFromThemePair), []);
  const [selectedExampleID, setSelectedExampleID] = useState(examples[0]?.id ?? '');
  const [selectedPairKey, setSelectedPairKey] = useState(pairKey(pairOptions[0]));

  const selectedExample = examples.find(example => example.id === selectedExampleID) ?? examples[0] ?? {id: '', supportedPairs: []};
  const activePair = useMemo(() => {
    const requested = pairOptions.find(pair => pairKey(pair) === selectedPairKey) ?? getDefaultPair(selectedExample);
    return isSupportedPair(selectedExample, requested) ? requested : getDefaultPair(selectedExample);
  }, [pairOptions, selectedExample, selectedPairKey]);

  if (!validation.ok) {
    return (
      <CompareFrame basePath={basePath}>
        <main id="compare-main" className="landing-main compare-main" aria-labelledby="compare-title">
          <section className="fatal" role="alert">
            <h1 id="compare-title">Manifest validation failed</h1>
            <ul>{validation.errors.map(error => <li key={error}>{error}</li>)}</ul>
          </section>
        </main>
      </CompareFrame>
    );
  }

  const ReactExample = reactExamples[selectedExample.id];
  const fileName = snapshotFileName(selectedExample, activePair);
  const swiftSnapshotURL = snapshotUrlFor(fileName);
  const activeTheme = themeForPair(activePair);
  const activationAttributes = activationAttributesForPair(activePair);

  return (
    <CompareFrame basePath={basePath}>
      <main id="compare-main" className="landing-main compare-main viewer-shell">
        <section className="viewer-header" aria-labelledby="compare-title">
          <p className="eyebrow">Astryft Phase 3</p>
          <h1 id="compare-title">React original vs Swift snapshot</h1>
          <p>One validated manifest drives the live React pane and generated Swift PNG lookup.</p>
        </section>

        <section className="viewer-layout" aria-label="Comparison workspace">
          <aside className="viewer-sidebar" aria-label="Viewer selection sidebar">
            <ThemePairPicker
              activePair={activePair}
              pairOptions={pairOptions}
              selectedExample={selectedExample}
              onSelectPair={setSelectedPairKey}
            />
            <ExamplePicker
              activePair={activePair}
              examples={examples}
              selectedExampleID={selectedExample.id}
              onSelectExample={setSelectedExampleID}
            />
          </aside>

          <div className="viewer-content">
            <section className="meta-grid" aria-label="Example metadata">
              <span>Component: <strong>{selectedExample.component}</strong></span>
              <span>Category: <strong>{selectedExample.category}</strong></span>
              <span>Variants: <strong>{selectedExample.variantTags.join(', ') || 'none'}</strong></span>
              <span>States: <strong>{selectedExample.stateTags.join(', ') || 'none'}</strong></span>
              <span>Snapshot: <strong>{fileName}</strong></span>
              <span>Theme: <strong>{activeTheme?.id ?? 'unknown'}</strong></span>
            </section>

            <section className="comparison-grid">
              <article className="pane">
                <div className="pane-title">React original live render</div>
                <div className="render-surface" {...activationAttributes}>
                  {ReactExample ? <ReactExample /> : <MissingExample id={selectedExample.id} />}
                </div>
              </article>

              <article className="pane">
                <div className="pane-title">Swift ImageRenderer snapshot</div>
                <div className="render-surface swift-surface" data-scheme={activePair.scheme}>
                  {swiftSnapshotURL ? (
                    <img src={swiftSnapshotURL} alt={`${selectedExample.id} Swift snapshot for ${pairKey(activePair)}`} />
                  ) : (
                    <MissingSnapshot fileName={fileName} />
                  )}
                </div>
              </article>
            </section>
          </div>
        </section>
      </main>
    </CompareFrame>
  );
}

function CompareFrame({basePath, children}) {
  const homeHref = withBase(basePath, '/');
  const compareHref = withBase(basePath, '/compare');

  return (
    <div className="landing-page compare-page">
      <a className="landing-skip-link" href="#compare-main">Skip to main content</a>
      <header className="landing-header">
        <a className="landing-brand" href={homeHref}>Astryft</a>
        <nav className="landing-nav" aria-label="Primary">
          <a href={gettingStartedURL}>Getting started</a>
          <a href={readmeURL}>README</a>
          <a href={compareHref} aria-current="page">Compare</a>
        </nav>
      </header>

      {children}

      <footer className="landing-footer compare-footer">
        <p>Comparison viewer uses generated Swift snapshots and live React fixtures from the same manifest contract.</p>
      </footer>
    </div>
  );
}

function ThemePairPicker({activePair, pairOptions, selectedExample, onSelectPair}) {
  return (
    <section className="sidebar-section" aria-labelledby="theme-pair-heading">
      <div className="sidebar-section-header">
        <h2 id="theme-pair-heading">Theme pair</h2>
        <p>Choose the rendered theme used by the panes and previews.</p>
      </div>
      <div className="theme-pair-options" role="radiogroup" aria-label="Theme pair">
        {pairOptions.map(pair => {
          const key = pairKey(pair);
          const supported = isSupportedPair(selectedExample, pair);
          const selected = pairKey(activePair) === key;
          return (
            <button
              type="button"
              className="theme-pair-option"
              key={key}
              role="radio"
              aria-checked={selected}
              disabled={!supported}
              onClick={() => onSelectPair(key)}
            >
              <span>{pair.themeVariant}</span>
              <span>{pair.scheme}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function ExamplePicker({activePair, examples, selectedExampleID, onSelectExample}) {
  const [filter, setFilter] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef(null);
  const optionRefs = useRef(new Map());
  const normalizedFilter = filter.trim().toLowerCase();
  const filteredExamples = useMemo(() => {
    if (!normalizedFilter) {
      return examples;
    }
    return examples.filter(example => [
      example.id,
      example.component,
      example.category,
      ...(example.variantTags ?? []),
      ...(example.stateTags ?? []),
    ].join(' ').toLowerCase().includes(normalizedFilter));
  }, [examples, normalizedFilter]);

  useEffect(() => {
    if (filteredExamples.length === 0) {
      setActiveIndex(0);
      return;
    }
    const selectedIndex = filteredExamples.findIndex(example => example.id === selectedExampleID);
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
  }, [filteredExamples, selectedExampleID]);

  const focusOption = useCallback(index => {
    const example = filteredExamples[index];
    if (!example) {
      return;
    }
    optionRefs.current.get(example.id)?.focus();
  }, [filteredExamples]);

  const moveFocus = useCallback(index => {
    if (filteredExamples.length === 0) {
      return;
    }
    const nextIndex = Math.max(0, Math.min(index, filteredExamples.length - 1));
    setActiveIndex(nextIndex);
    requestAnimationFrame(() => focusOption(nextIndex));
  }, [filteredExamples.length, focusOption]);

  const handleOptionKeyDown = (event, index, example) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        moveFocus(index + 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        moveFocus(index - 1);
        break;
      case 'Home':
        event.preventDefault();
        moveFocus(0);
        break;
      case 'End':
        event.preventDefault();
        moveFocus(filteredExamples.length - 1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        onSelectExample(example.id);
        break;
      default:
        break;
    }
  };

  return (
    <section className="sidebar-section example-picker" aria-labelledby="example-picker-heading">
      <div className="sidebar-section-header">
        <h2 id="example-picker-heading">Examples</h2>
        <p>Filter and select from live React previews.</p>
      </div>
      <label className="filter-field">
        <span>Filter examples</span>
        <input
          type="search"
          value={filter}
          onChange={event => setFilter(event.target.value)}
          placeholder="Component, id, tag…"
          aria-controls="example-options"
        />
      </label>
      <div
        id="example-options"
        ref={listRef}
        className="example-options"
        role="listbox"
        aria-label="Example previews"
      >
        {filteredExamples.length > 0 ? filteredExamples.map((example, index) => {
          const selected = example.id === selectedExampleID;
          const active = index === activeIndex;
          return (
            <div
              key={example.id}
              id={`example-option-${example.id}`}
              ref={node => {
                if (node) {
                  optionRefs.current.set(example.id, node);
                } else {
                  optionRefs.current.delete(example.id);
                }
              }}
              className="example-option"
              role="option"
              aria-selected={selected}
              tabIndex={active ? 0 : -1}
              onClick={() => onSelectExample(example.id)}
              onFocus={() => setActiveIndex(index)}
              onKeyDown={event => handleOptionKeyDown(event, index, example)}
            >
              <div className="example-option-copy">
                <span className="example-id">{example.id}</span>
                <span className="example-component">{example.component}</span>
              </div>
              <LazyExamplePreview example={example} activePair={activePair} scrollRootRef={listRef} />
            </div>
          );
        }) : (
          <div className="example-empty" role="status">No examples match “{filter}”.</div>
        )}
      </div>
    </section>
  );
}

function LazyExamplePreview({example, activePair, scrollRootRef}) {
  const slotRef = useRef(null);
  const previewRef = useRef(null);
  const [hasIntersected, setHasIntersected] = useState(false);
  const Example = reactExamples[example.id];
  const activationAttributes = activationAttributesForPair(activePair);

  useEffect(() => {
    if (hasIntersected) {
      return undefined;
    }
    const slot = slotRef.current;
    if (!slot || typeof IntersectionObserver === 'undefined') {
      setHasIntersected(true);
      return undefined;
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setHasIntersected(true);
        observer.disconnect();
      }
    }, {
      root: scrollRootRef.current,
      rootMargin: '80px 0px',
      threshold: 0.01,
    });
    observer.observe(slot);
    return () => observer.disconnect();
  }, [hasIntersected, scrollRootRef]);

  useEffect(() => {
    if (!hasIntersected || !previewRef.current) {
      return;
    }
    previewRef.current.setAttribute('inert', '');
    previewRef.current.querySelectorAll(focusableSelector).forEach(element => {
      element.setAttribute('tabindex', '-1');
      element.setAttribute('data-preview-focus-isolated', 'true');
    });
  }, [hasIntersected, activePair, Example]);

  return (
    <div ref={slotRef} className="example-preview-slot">
      {hasIntersected ? (
        <div
          ref={previewRef}
          className="example-preview"
          data-preview-mounted="true"
          data-scheme={activePair.scheme}
          aria-hidden="true"
          inert={true}
          {...activationAttributes}
        >
          <PreviewErrorBoundary exampleID={example.id}>
            {Example ? <Example /> : <MissingExample id={example.id} />}
          </PreviewErrorBoundary>
        </div>
      ) : (
        <div className="example-preview-placeholder" aria-hidden="true" />
      )}
    </div>
  );
}

class PreviewErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {error: null};
  }

  static getDerivedStateFromError(error) {
    return {error};
  }

  render() {
    if (this.state.error) {
      return <div className="preview-error">Preview unavailable for {this.props.exampleID}.</div>;
    }
    return this.props.children;
  }
}

function MissingExample({id}) {
  return <div className="missing">No React example registered for {id}.</div>;
}

function MissingSnapshot({fileName}) {
  return <div className="missing">Missing generated Swift snapshot: {fileName}</div>;
}
