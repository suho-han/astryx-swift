import path from 'node:path';
import {createBrowserHarness, evaluate, waitForFunction} from './lib/browser-harness.mjs';

const viewerRoot = path.resolve(new URL('..', import.meta.url).pathname);
const distRoot = path.join(viewerRoot, 'dist');

const harness = await createBrowserHarness({root: distRoot});
try {
  await waitForFunction(harness.page, () => Boolean(document.querySelector('.viewer-shell')), {label: 'viewer shell'});

  const result = await evaluate(harness.page, () => {
    const fatal = document.querySelector('.fatal');
    const headerSelectCount = document.querySelectorAll('.viewer-header select').length;
    const controlsCount = document.querySelectorAll('.controls').length;
    const swiftPane = document.querySelector('.swift-surface');
    const reactPane = document.querySelector('.render-surface:not(.swift-surface)');
    const exampleListbox = document.querySelector('.example-options[role="listbox"]');
    const selectedOption = document.querySelector('.example-option[aria-selected="true"]');
    const previews = [...document.querySelectorAll('.example-preview, .example-preview-placeholder')];
    return {
      fatalText: fatal?.textContent ?? '',
      headerSelectCount,
      controlsCount,
      hasSwiftPane: Boolean(swiftPane),
      hasReactPaneChild: Boolean(reactPane?.children.length),
      hasListbox: Boolean(exampleListbox),
      hasSelectedOption: Boolean(selectedOption),
      previewCount: previews.length,
    };
  });

  const errors = [];
  if (result.fatalText) {
    errors.push(`fatal state rendered: ${result.fatalText}`);
  }
  if (result.headerSelectCount !== 0) {
    errors.push(`viewer header rendered ${result.headerSelectCount} select element(s)`);
  }
  if (result.controlsCount !== 0) {
    errors.push(`legacy .controls block rendered ${result.controlsCount} time(s)`);
  }
  if (!result.hasSwiftPane) {
    errors.push('Swift snapshot pane did not render');
  }
  if (!result.hasReactPaneChild) {
    errors.push('React pane did not render content');
  }
  if (!result.hasListbox) {
    errors.push('Sidebar example listbox did not render');
  }
  if (!result.hasSelectedOption) {
    errors.push('Sidebar example listbox has no selected option');
  }
  if (result.previewCount === 0) {
    errors.push('Sidebar preview slots did not render');
  }

  if (errors.length > 0) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  } else {
    console.log('Landing validation passed.');
  }
} finally {
  await harness.close();
}
