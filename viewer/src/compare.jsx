import React, {Component, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {useFillIds} from '@lobehub/icons/es/hooks/useFillId.js';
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
import {AttributionNotice, SharedHeader} from './shared.jsx';
import {activationAttributesForPair, examplesManifest, getDefaultPair, snapshotFileName, themeForPair, themePairs, validateViewerManifest} from './manifest.js';
import {reactExamples} from './examples.jsx';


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
        <section className="landing-hero compare-hero" aria-labelledby="compare-title">
          <p className="landing-kicker">Astryft Phase 3</p>
          <h1 id="compare-title">Compare React and Swift output.</h1>
          <p className="landing-summary">One validated manifest drives the live React pane and generated Swift PNG lookup.</p>
        </section>

        <section className="viewer-layout" aria-label="Comparison workspace">
          <div className="viewer-controls" aria-label="Viewer controls">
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
          </div>

          <section className="comparison-grid" aria-label="React and Swift comparison">
            <article className="pane">
              <PaneTitle label="Astryx" icons={<><TypeScriptLogo /><ReactLogo /></>} />
              <div className="render-surface react-render-surface" {...activationAttributes}>
                <ExamplePageComponent
                  Example={ReactExample}
                  activePair={activePair}
                  exampleID={selectedExample.id}
                  density="full"
                />
              </div>
            </article>

            <article className="pane">
              <PaneTitle label="Astryft" icons={<SwiftLogo />} />
              <div className="render-surface swift-surface" data-scheme={activePair.scheme}>
                {swiftSnapshotURL ? (
                  <img src={swiftSnapshotURL} alt={`${selectedExample.id} Swift snapshot for ${pairKey(activePair)}`} />
                ) : (
                  <MissingSnapshot fileName={fileName} />
                )}
              </div>
            </article>
          </section>

          <section className="metadata-panel" aria-labelledby="metadata-heading">
            <div className="sidebar-section-header">
              <h2 id="metadata-heading">Metadata</h2>
              <p>Contract details for the selected example and rendered theme.</p>
            </div>
            <div className="meta-grid" aria-label="Example metadata">
              <span>Component: <strong>{selectedExample.component}</strong></span>
              <span>Category: <strong>{selectedExample.category}</strong></span>
              <span>Variants: <strong>{selectedExample.variantTags.join(', ') || 'none'}</strong></span>
              <span>States: <strong>{selectedExample.stateTags.join(', ') || 'none'}</strong></span>
              <span>Snapshot: <strong>{fileName}</strong></span>
              <span>Theme: <strong>{activeTheme?.id ?? 'unknown'}</strong></span>
            </div>
          </section>
        </section>
      </main>
    </CompareFrame>
  );
}

function CompareFrame({basePath, children}) {

  return (
    <div className="landing-page compare-page">
      <a className="landing-skip-link" href="#compare-main">Skip to main content</a>
      <SharedHeader basePath={basePath} activeRoute="/compare" />

      {children}

      <footer className="landing-footer compare-footer">
        <p>Comparison viewer uses generated Swift snapshots and live React fixtures from the same manifest contract.</p>
        <AttributionNotice />
      </footer>
    </div>
  );
}

function PaneTitle({label, icons}) {
  return (
    <div className="pane-title">
      <span>{label}</span>
      <span className="pane-title-icons" aria-hidden="true">{icons}</span>
    </div>
  );
}

function TypeScriptLogo({size = 22}) {
  return (
    <svg className="brand-logo brand-logo-typescript" width={size} height={size} viewBox="0 0 24 24" role="img" aria-label="TypeScript">
      <rect width="24" height="24" rx="5" fill="#3178c6" />
      <path fill="#fff" d="M13.22 10.28h-2.56v7.15H8.94v-7.15H6.38V8.86h6.84v1.42Zm.65 6.2v-1.72c.48.4 1.08.7 1.8.9.4.12.8.18 1.2.18.38 0 .68-.06.9-.2.22-.14.33-.33.33-.58a.65.65 0 0 0-.15-.44 1.4 1.4 0 0 0-.43-.34c-.18-.1-.38-.2-.62-.28l-.78-.3a3.98 3.98 0 0 1-1.57-.99 2.1 2.1 0 0 1-.52-1.45c0-.8.3-1.42.9-1.85.6-.44 1.4-.66 2.4-.66.98 0 1.7.11 2.18.34v1.6a3.76 3.76 0 0 0-2.08-.6c-.34 0-.62.06-.85.18-.22.12-.34.3-.34.53 0 .25.12.45.36.6.24.16.66.35 1.25.56.42.15.78.31 1.08.49.31.17.57.37.77.59.21.22.36.47.47.75.1.27.15.59.15.95 0 .86-.3 1.5-.92 1.9-.6.41-1.43.62-2.48.62-.34 0-.69-.03-1.05-.09-.35-.05-.69-.14-1-.25-.32-.11-.58-.25-.77-.41Z" />
    </svg>
  );
}

function ReactLogo({size = 22}) {
  const [orbitA, orbitB, orbitC] = useFillIds('react-logo', 3);
  return (
    <svg className="brand-logo brand-logo-react" width={size} height={size} viewBox="0 0 24 24" role="img" aria-label="React">
      <defs>
        <linearGradient id={orbitA.id} x1="2" x2="22" y1="12" y2="12"><stop stopColor="#61dafb" /><stop offset="1" stopColor="#2f9fd7" /></linearGradient>
        <linearGradient id={orbitB.id} x1="4" x2="20" y1="4" y2="20"><stop stopColor="#61dafb" /><stop offset="1" stopColor="#2f9fd7" /></linearGradient>
        <linearGradient id={orbitC.id} x1="4" x2="20" y1="20" y2="4"><stop stopColor="#61dafb" /><stop offset="1" stopColor="#2f9fd7" /></linearGradient>
      </defs>
      <ellipse cx="12" cy="12" rx="9.4" ry="3.7" fill="none" stroke={orbitA.fill} strokeWidth="1.45" />
      <ellipse cx="12" cy="12" rx="9.4" ry="3.7" fill="none" stroke={orbitB.fill} strokeWidth="1.45" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="9.4" ry="3.7" fill="none" stroke={orbitC.fill} strokeWidth="1.45" transform="rotate(120 12 12)" />
      <circle cx="12" cy="12" r="2.25" fill="#61dafb" />
    </svg>
  );
}

function SwiftLogo({size = 22}) {
  const [wing] = useFillIds('swift-logo', 1);
  return (
    <svg className="brand-logo brand-logo-swift" width={size} height={size} viewBox="0 0 24 24" role="img" aria-label="Swift">
      <defs>
        <linearGradient id={wing.id} x1="5" x2="20" y1="4" y2="20">
          <stop stopColor="#ff8a1f" />
          <stop offset="1" stopColor="#f05138" />
        </linearGradient>
      </defs>
      <rect width="24" height="24" rx="5" fill={wing.fill} />
      <path fill="#fff" d="M18.9 16.16c.48-1.55.16-3.38-.92-5.18a8.7 8.7 0 0 0-.71-.99c.12.58.14 1.14.06 1.68-.1.66-.34 1.29-.73 1.86.03.04.07.08.1.13-1.4-.8-3.34-1.23-5.08-1.1l-4.8-4.77 3.92 5.13-4.93-2.82 5.62 4.47c1.82 1.2 4.36 1.08 5.84-.18.06.04.12.09.18.14-.86.86-2.56 1.44-4.34 1.48-2.12.05-4.28-.6-5.95-1.73 1.36 2.18 3.66 3.83 6.2 3.83 1.52 0 2.64-.4 3.5-.97 1.03.45 1.89 1.21 2.4 2.07.24-.96.14-2.03-.36-3.05Z" />
    </svg>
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
        <p>Filter and select from in-page React component previews.</p>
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

function ExamplePageComponent({Example, activePair, exampleID, density}) {
  const activationAttributes = activationAttributesForPair(activePair);
  return (
    <div
      className={`example-page-component example-page-component-${density}`}
      data-scheme={activePair.scheme}
      {...activationAttributes}
    >
      <PreviewErrorBoundary exampleID={exampleID}>
        <div className="example-page-component-content">
          {Example ? <Example /> : <MissingExample id={exampleID} />}
        </div>
      </PreviewErrorBoundary>
    </div>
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
          <ExamplePageComponent
            Example={Example}
            activePair={activePair}
            exampleID={example.id}
            density="preview"
          />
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
