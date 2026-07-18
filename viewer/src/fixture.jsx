import React, {useEffect} from 'react';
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
import {activationAttributesForPair, examplesManifest, snapshotFileName, validateViewerManifest} from './manifest.js';
import {reactExamples} from './examples.jsx';

const root = createRoot(document.getElementById('root'));
function reportFixtureStatus(payload) {
  const body = JSON.stringify({
    ...payload,
    runKey: new URLSearchParams(window.location.search).get('runKey') ?? '',
  });
  if (navigator.sendBeacon) {
    navigator.sendBeacon('/__visual-qa/report', new Blob([body], {type: 'application/json'}));
  }
  fetch('/__visual-qa/report', {
    body,
    headers: {'content-type': 'application/json'},
    keepalive: true,
    method: 'POST',
  }).catch(() => {});
}


function FixtureApp() {
  const request = readFixtureRequest(new URLSearchParams(window.location.search));
  const validation = validateFixtureRequest(request);

  if (!validation.ok) {
    return <FixtureFailure request={request} errors={validation.errors} />;
  }

  const {example, pair} = validation;
  const ReactExample = reactExamples[example.id];
  const activationAttributes = activationAttributesForPair(pair);
  const snapshot = snapshotFileName(example, pair);



  return (
    <main
      className="react-fixture-page"
      data-react-fixture-status="ok"
      data-example-id={example.id}
      data-theme-variant={pair.themeVariant}
      data-rendering-scheme={pair.scheme}
      data-snapshot-file={snapshot}
      {...activationAttributes}
    >
      <div className="react-fixture-viewport" {...activationAttributes}>
        <FixtureErrorBoundary exampleID={example.id} pair={pair}>
          <ReactExample />
          <FixtureRenderedReporter example={example} pair={pair} snapshot={snapshot} />
        </FixtureErrorBoundary>
      </div>
    </main>
  );
}

function FixtureRenderedReporter({example, pair, snapshot}) {
  useEffect(() => {
    reportFixtureStatus({
      exampleID: example.id,
      scheme: pair.scheme,
      snapshot,
      status: 'ok',
      themeVariant: pair.themeVariant,
    });
  }, [example.id, pair.scheme, pair.themeVariant, snapshot]);

  return null;
}

function readFixtureRequest(searchParams) {
  return {
    exampleID: searchParams.get('example') ?? '',
    themeVariant: searchParams.get('themeVariant') ?? '',
    scheme: searchParams.get('scheme') ?? '',
  };
}

function validateFixtureRequest(request) {
  const errors = [];
  const manifestValidation = validateViewerManifest();
  if (!manifestValidation.ok) {
    errors.push(...manifestValidation.errors);
  }

  const example = examplesManifest.examples?.find(candidate => candidate.id === request.exampleID);
  if (!example) {
    errors.push(`Unknown example: ${request.exampleID || '<missing>'}.`);
  }

  const pair = {themeVariant: request.themeVariant, scheme: request.scheme};
  if (!pair.themeVariant || !pair.scheme) {
    errors.push('Fixture URL must include themeVariant and scheme query parameters.');
  } else if (example && !example.supportedPairs.some(supported => supported.themeVariant === pair.themeVariant && supported.scheme === pair.scheme)) {
    errors.push(`${example.id} does not support ${pair.themeVariant}:${pair.scheme}.`);
  }

  if (example && !reactExamples[example.id]) {
    errors.push(`No React registration for ${example.id}.`);
  }

  return errors.length > 0 ? {ok: false, errors} : {ok: true, example, pair};
}

function FixtureFailure({request, errors}) {
  useEffect(() => {
    reportFixtureStatus({
      errors,
      exampleID: request.exampleID,
      scheme: request.scheme,
      status: 'error',
      themeVariant: request.themeVariant,
    });
  }, [errors, request.exampleID, request.scheme, request.themeVariant]);

  return (
    <main
      className="react-fixture-page react-fixture-failure"
      data-react-fixture-status="error"
      data-example-id={request.exampleID}
      data-theme-variant={request.themeVariant}
      data-rendering-scheme={request.scheme}
    >
      <section className="missing" role="alert">
        <h1>React fixture failed</h1>
        <ul>{errors.map(error => <li key={error}>{error}</li>)}</ul>
      </section>
    </main>
  );
}

class FixtureErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {error: null};
  }

  static getDerivedStateFromError(error) {
    return {error};
  }

  componentDidCatch(error) {
    console.error(error);
    reportFixtureStatus({
      error: error.message,
      exampleID: this.props.exampleID,
      scheme: this.props.pair.scheme,
      status: 'error',
      themeVariant: this.props.pair.themeVariant,
    });
  }

  render() {
    if (this.state.error) {
      const pair = `${this.props.pair.themeVariant}:${this.props.pair.scheme}`;
      return (
        <section
          className="missing"
          role="alert"
          data-react-fixture-status="error"
          data-example-id={this.props.exampleID}
          data-pair={pair}
        >
          <h1>React render failed</h1>
          <p>{this.props.exampleID} failed for {pair}.</p>
          <pre>{this.state.error.message}</pre>
        </section>
      );
    }

    return this.props.children;
  }
}

root.render(<FixtureApp />);
