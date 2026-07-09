import React, {useMemo, useState} from 'react';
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
import {activationAttributesForPair, examplesManifest, getDefaultPair, snapshotFileName, themeForPair, themePairs, validateViewerManifest} from './manifest.js';
import {reactExamples} from './examples.jsx';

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

function App() {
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
    <main className="viewer-shell">
      <header className="viewer-header">
        <div>
          <p className="eyebrow">Astryft Phase 1</p>
          <h1>React original vs Swift snapshot</h1>
          <p>One validated manifest drives the live React pane and generated Swift PNG lookup.</p>
        </div>
        <div className="controls" aria-label="Viewer controls">
          <label>
            Example
            <select value={selectedExample.id} onChange={event => setSelectedExampleID(event.target.value)}>
              {examples.map(example => <option key={example.id} value={example.id}>{example.id}</option>)}
            </select>
          </label>
          <label>
            Theme pair
            <select value={pairKey(activePair)} onChange={event => setSelectedPairKey(event.target.value)}>
              {pairOptions.map(pair => (
                <option key={pairKey(pair)} value={pairKey(pair)} disabled={!selectedExample.supportedPairs.some(supported => pairKey(supported) === pairKey(pair))}>
                  {pair.themeVariant} / {pair.scheme}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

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
    </main>
  );
}

function MissingExample({id}) {
  return <div className="missing">No React example registered for {id}.</div>;
}

function MissingSnapshot({fileName}) {
  return <div className="missing">Missing generated Swift snapshot: {fileName}</div>;
}

createRoot(document.getElementById('root')).render(<App />);
