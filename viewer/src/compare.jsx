import React, {useMemo, useState} from 'react';
import {reactExamples} from './examples.jsx';
import {activationAttributesForPair, examplesManifest, getDefaultPair, snapshotFileName, themeForPair, themePairs, validateViewerManifest} from './manifest.js';
import {SharedHeader} from './shared.jsx';

const snapshotUrls = import.meta.glob('../../snapshots/out/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
});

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

export function CompareViewer({basePath}) {
  const validation = validateViewerManifest();
  const examples = examplesManifest.examples ?? [];
  const pairOptions = (themePairs.pairs ?? []).map(pairFromThemePair);
  const [selectedExampleID, setSelectedExampleID] = useState(examples[0]?.id ?? '');
  const [selectedPairKey, setSelectedPairKey] = useState(pairKey(pairOptions[0]));
  const selectedExample = examples.find(example => example.id === selectedExampleID) ?? examples[0] ?? {id: '', supportedPairs: []};
  const activePair = useMemo(() => {
    const requested = pairOptions.find(pair => pairKey(pair) === selectedPairKey) ?? getDefaultPair(selectedExample);
    return selectedExample.supportedPairs.some(pair => pairKey(pair) === pairKey(requested)) ? requested : getDefaultPair(selectedExample);
  }, [pairOptions, selectedExample, selectedPairKey]);

  if (!validation.ok) {
    return (
      <main className="fatal">
        <h1>Manifest validation failed</h1>
        <ul>{validation.errors.map(error => <li key={error}>{error}</li>)}</ul>
      </main>
    );
  }

  const ReactExample = reactExamples[selectedExample.id];
  const fileName = snapshotFileName(selectedExample, activePair);
  const swiftSnapshotURL = snapshotUrlFor(fileName);
  const activeTheme = themeForPair(activePair);
  const activationAttributes = activationAttributesForPair(activePair);

  return (
    <div className="compare-page">
      <SharedHeader basePath={basePath} activeRoute="/compare" />
      <main className="viewer-shell">
        <header className="viewer-header">
          <p className="eyebrow">Astryft Phase 1</p>
          <h1>React original vs Swift snapshot</h1>
          <p>One validated manifest drives the live React pane and generated Swift PNG lookup.</p>
        </header>

        <div className="viewer-workspace">
          <aside className="review-sidebar" aria-label="Viewer controls">
            <section className="selection-panel" aria-label="Example and theme selection">
              <ExamplePicker examples={examples} selectedID={selectedExample.id} onSelect={setSelectedExampleID} />
              <ThemePairPicker activePairKey={pairKey(activePair)} example={selectedExample} pairOptions={pairOptions} onSelectPair={setSelectedPairKey} />
            </section>
            <MetadataGrid activeTheme={activeTheme} example={selectedExample} fileName={fileName} />
          </aside>

          <section className="comparison-grid" aria-label="Visual comparison">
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
      </main>
    </div>
  );
}

function ExamplePicker({examples, selectedID, onSelect}) {
  const [filter, setFilter] = useState('');
  const query = filter.trim().toLowerCase();
  const visibleExamples = examples.filter(example => `${example.id} ${example.component} ${example.category}`.toLowerCase().includes(query));

  return (
    <section className="selection-group" aria-labelledby="example-picker-heading">
      <div className="selection-heading">
        <h2 id="example-picker-heading">Example</h2>
        <input aria-label="Filter examples" className="selection-filter" value={filter} onChange={event => setFilter(event.target.value)} placeholder="Filter" />
      </div>
      <div className="example-options" aria-label="Examples">
        {visibleExamples.map(example => (
          <button aria-pressed={example.id === selectedID} className="choice-button example-choice" id={`example-option-${example.id}`} key={example.id} onClick={() => onSelect(example.id)} type="button">
            <span>{example.id}</span>
            <small>{example.component}</small>
          </button>
        ))}
      </div>
    </section>
  );
}

function ThemePairPicker({activePairKey, example, pairOptions, onSelectPair}) {
  const supportedPairs = new Set((example.supportedPairs ?? []).map(pairKey));
  return (
    <section className="selection-group" aria-labelledby="theme-pair-picker-heading">
      <div className="selection-heading">
        <h2 id="theme-pair-picker-heading">Theme pair</h2>
      </div>
      <div className="theme-options" aria-label="Theme pairs">
        {pairOptions.map(pair => {
          const optionKey = pairKey(pair);
          const isSupported = supportedPairs.has(optionKey);
          return (
            <button aria-pressed={activePairKey === optionKey} className="choice-button theme-choice" disabled={!isSupported} key={optionKey} onClick={() => onSelectPair(optionKey)} type="button">
              <span>{pair.themeVariant} / {pair.scheme}</span>
              <small>{isSupported ? 'Available for this example' : 'Not supported for this example'}</small>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function MetadataGrid({activeTheme, example, fileName}) {
  return (
    <section className="meta-grid" aria-label="Example metadata">
      <span>Component: <strong>{example.component}</strong></span>
      <span>Category: <strong>{example.category}</strong></span>
      <span>Variants: <strong>{example.variantTags.join(', ') || 'none'}</strong></span>
      <span>States: <strong>{example.stateTags.join(', ') || 'none'}</strong></span>
      <span>Snapshot: <strong>{fileName}</strong></span>
      <span>Theme: <strong>{activeTheme?.id ?? 'unknown'}</strong></span>
    </section>
  );
}

function MissingExample({id}) {
  return <div className="missing">No React example registered for {id}.</div>;
}

function MissingSnapshot({fileName}) {
  return <div className="missing">Missing generated Swift snapshot: {fileName}</div>;
}
