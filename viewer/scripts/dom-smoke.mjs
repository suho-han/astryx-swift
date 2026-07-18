import path from 'node:path';
import {createBrowserHarness, evaluate, pressKey, waitForFunction} from './lib/browser-harness.mjs';

const viewerRoot = path.resolve(new URL('..', import.meta.url).pathname);
const distRoot = path.join(viewerRoot, 'dist');
const harness = await createBrowserHarness({root: distRoot, path: '/compare'});
const failures = [];

try {
  await waitForFunction(harness.page, () => Boolean(document.querySelector('.viewer-shell')), {label: 'viewer shell'});
  await waitForFunction(harness.page, () => document.querySelectorAll('.example-preview').length > 0, {label: 'initial lazy preview mount'});

  const initial = await evaluate(harness.page, collectState);
  assert(initial.headerSelectCount === 0, `expected zero header selects, found ${initial.headerSelectCount}`);
  assert(initial.controlsCount === 0, `expected no legacy .controls block, found ${initial.controlsCount}`);
  assert(initial.optionCount > 1, `expected multiple sidebar options, found ${initial.optionCount}`);
  assert(initial.optionCount === initial.previewSlotCount, 'each rendered option must expose a preview slot');
  assert(initial.mountedPreviewCount > 0, 'at least one preview should mount near the viewport');
  assert(initial.mountedPreviewCount < initial.optionCount, `lazy mounting failed: mounted ${initial.mountedPreviewCount} of ${initial.optionCount}`);
  assert(initial.singleRovingTabStop, 'roving tabindex must expose exactly one tab stop');
  assert(initial.previews.every(preview => preview.inert && preview.ariaHidden && preview.pointerEvents === 'none'), 'mounted previews must be inert, aria-hidden, and pointer-events:none');
  assert(initial.previews.every(preview => preview.overflow === 'hidden' && preview.height > 0), 'mounted previews must be fixed-height clipped surfaces');
  assert(initial.previews.every(preview => !preview.insideButton), 'preview subtree must not be nested inside a button');
  assert(initial.previews.every(preview => preview.focusLeakCount === 0), 'preview descendants must be removed from tab order');

  await evaluate(harness.page, () => document.querySelector('.example-option[tabindex="0"]')?.focus());
  await pressKey(harness.page, 'ArrowDown');
  await waitForFunction(harness.page, () => document.activeElement?.matches('.example-option') && document.activeElement?.tabIndex === 0, {label: 'arrow roving focus'});
  const focusedAfterArrow = await evaluate(harness.page, () => document.activeElement?.id);
  assert(focusedAfterArrow && focusedAfterArrow !== initial.activeOptionID, 'ArrowDown must move roving focus to another option');

  await pressKey(harness.page, 'Enter');
  await waitForFunction(harness.page, id => document.querySelector('.example-option[aria-selected="true"]')?.id === id, {label: 'keyboard selection'}, focusedAfterArrow);
  const selectedAfterEnter = await evaluate(harness.page, collectState);
  assert(selectedAfterEnter.selectedOptionID === focusedAfterArrow, 'Enter must select the focused example option');
  assert(selectedAfterEnter.snapshotText.includes(selectedAfterEnter.selectedExampleID), 'keyboard selection must update snapshot metadata');

  const themeCandidate = await evaluate(harness.page, () => {
    const current = document.querySelector('.theme-pair-option[aria-checked="true"]');
    const candidate = [...document.querySelectorAll('.theme-pair-option:not(:disabled)')]
      .find(option => option !== current && option.textContent.includes('dark'))
      ?? [...document.querySelectorAll('.theme-pair-option:not(:disabled)')].find(option => option !== current);
    candidate?.click();
    return candidate?.textContent ?? '';
  });
  assert(Boolean(themeCandidate), 'expected an enabled alternate theme-pair option');
  await waitForFunction(harness.page, text => document.querySelector('.theme-pair-option[aria-checked="true"]')?.textContent === text, {label: 'theme-pair selection'}, themeCandidate);
  const themed = await evaluate(harness.page, collectState);
  assert(themed.mainReactMedia === themed.previewMedia, 'theme activation attributes must propagate to sidebar previews');
  assert(themed.swiftScheme === themed.previewScheme, 'theme scheme must propagate to Swift pane and sidebar previews');

  await evaluate(harness.page, () => {
    const input = document.querySelector('.filter-field input');
    input.focus();
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, 'button-primary');
    input.dispatchEvent(new Event('input', {bubbles: true}));
  });
  await waitForFunction(harness.page, () => document.querySelectorAll('.example-option').length === 1, {label: 'filtered option unmount'});
  await waitForFunction(harness.page, () => [...document.querySelectorAll('.example-option')].filter(option => option.tabIndex === 0).length === 1, {label: 'filtered roving tab stop'});
  const filtered = await evaluate(harness.page, collectState);
  assert(filtered.optionCount === 1, `filter should leave one option, found ${filtered.optionCount}`);
  assert(filtered.singleRovingTabStop, 'filtered list must keep one roving tab stop');
  assert(filtered.focusedTagName === 'INPUT', 'filtering must keep focus in the filter input');

  if (failures.length > 0) {
    console.error(failures.join('\n'));
    process.exitCode = 1;
  } else {
    console.log('DOM smoke passed.');
  }
} finally {
  await harness.close();
}

function assert(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}

function collectState() {
  const options = [...document.querySelectorAll('.example-option')];
  const previews = [...document.querySelectorAll('.example-preview')].map(preview => {
    const styles = getComputedStyle(preview);
    const focusLeakCount = preview.querySelectorAll([
      'a[href]:not([tabindex="-1"])',
      'button:not([tabindex="-1"])',
      'input:not([tabindex="-1"])',
      'select:not([tabindex="-1"])',
      'textarea:not([tabindex="-1"])',
      '[tabindex]:not([tabindex="-1"])',
    ].join(',')).length;
    return {
      inert: preview.hasAttribute('inert'),
      ariaHidden: preview.getAttribute('aria-hidden') === 'true',
      pointerEvents: styles.pointerEvents,
      overflow: styles.overflow,
      height: preview.getBoundingClientRect().height,
      insideButton: Boolean(preview.closest('button')),
      focusLeakCount,
    };
  });
  const mountedPreview = document.querySelector('.example-preview');
  const mainReactSurface = document.querySelector('.render-surface:not(.swift-surface)');
  const selectedOption = document.querySelector('.example-option[aria-selected="true"]');
  const selectedExampleID = selectedOption?.id.replace('example-option-', '') ?? '';

  return {
    headerSelectCount: document.querySelectorAll('.viewer-header select').length,
    controlsCount: document.querySelectorAll('.controls').length,
    optionCount: options.length,
    previewSlotCount: document.querySelectorAll('.example-preview-slot').length,
    mountedPreviewCount: previews.length,
    activeOptionID: document.querySelector('.example-option[tabindex="0"]')?.id ?? '',
    selectedOptionID: selectedOption?.id ?? '',
    selectedExampleID,
    singleRovingTabStop: options.filter(option => option.tabIndex === 0).length === 1 && options.every(option => option.tabIndex === 0 || option.tabIndex === -1),
    previews,
    snapshotText: [...document.querySelectorAll('.meta-grid span')].map(node => node.textContent).join(' '),
    mainReactMedia: mainReactSurface?.getAttribute('data-astryx-media') ?? '',
    swiftScheme: document.querySelector('.swift-surface')?.getAttribute('data-scheme') ?? '',
    previewMedia: mountedPreview?.getAttribute('data-astryx-media') ?? '',
    previewScheme: mountedPreview?.getAttribute('data-scheme') ?? '',
    focusedTagName: document.activeElement?.tagName ?? '',
  };
}
