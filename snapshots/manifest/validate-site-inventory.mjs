import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(new URL('../..', import.meta.url).pathname);
const inventoryPath = path.join(root, 'snapshots/manifest/site-inventory.json');
const packagePath = path.join(root, 'package.json');
const themeContractPath = path.join(root, 'snapshots/manifest/theme-parity-contract.json');
const themesRegistryPath = path.join(root, 'snapshots/tokens/themes.json');
const themePairsPath = path.join(root, 'snapshots/manifest/theme-pairs.json');
const docsContractPath = path.join(root, 'snapshots/manifest/docs-parity-contract.json');
const componentContractPath = path.join(root, 'snapshots/manifest/component-parity-contract.json');
const templateContractPath = path.join(root, 'snapshots/manifest/template-parity-contract.json');
const componentPromotionEvidencePath = path.join(root, 'snapshots/manifest/component-promotion-evidence.json');
const templateBehaviorContractPath = path.join(root, 'snapshots/manifest/template-behavior-contract.json');
const templateBehaviorEvidencePath = path.join(root, 'snapshots/manifest/template-behavior-evidence.json');

const expectedSource = {
  canonicalBaseUrl: 'https://astryx.atmeta.com',
  sitemapUrl: 'https://astryx.atmeta.com/sitemap.xml',
  retrievalDate: '2026-07-18',
  pinnedPackageVersion: '0.1.3',
};

const expectedSitemapSnapshot = {
  path: 'snapshots/manifest/astryx-sitemap.xml',
  byteLength: 35833,
  sha256: 'c90b2e41ce73c967748bee98b4b760d845839c6ff381aabadefc25bce72f9355',
  locCount: 274,
  routeCounts: {
    docs: 21,
    components: 198,
    templates: 42,
    themes: 1,
  },
};

const expectedBaseline = {
  examples: 25,
  themePairs: 14,
  rows: 350,
  reportPath: 'artifacts/visual-qa/latest/report.json',
};

const expectedBaselineSnapshot = {
  byteLength: 279935,
  sha256: 'fa3029acbc9bb48e915958ed4dff36472bf423eb9f94ad21ccef7a0733a1019e',
};

const expectedCounts = {
  docs: 21,
  components: 198,
  templates: 42,
  themes: 1,
};

const expectedTemplateReconciliation = {
  templatesPageUrl: 'https://astryx.atmeta.com/templates',
  retrievalDate: '2026-07-14',
  sitemapTemplateRoutes: 42,
  liveTemplateRouteLinks: 0,
  liveTemplateCardHeadings: 34,
  liveOpenInPlaygroundControls: 32,
  categoryTabs: ['All', 'Table', 'Form', 'Settings', 'Login', 'Tools', 'Content', 'AI Chat', 'Gallery', 'Shell'],
};

const expectedTemplatePageSnapshot = {
  path: 'snapshots/manifest/astryx-templates-page.json',
  byteLength: 1367,
  sha256: 'd1bb5c8e64991afd33b0c3f3d991880b7c065077467496a4833e6467543d8697',
};

const expectedTemplateCardHeadings = [
  'Grouped Table',
  'Searchable Table',
  'Checkout Form',
  'Contact Form',
  'Two-column Form',
  'Basic information',
  'Change password',
  'Advanced settings',
  'Settings Form',
  'Settings Panels',
  'Login Card',
  'Login Split',
  'Login SSO',
  'File Explorer',
  'IDE',
  'Kanban Board',
  'Page Editor',
  'Card Grid',
  'Documentation Catalog',
  'Documentation Design',
  'Documentation Technical',
  'Order Detail',
  'Product Detail',
  'AI Chat Conversation',
  'AI Chat Landing',
  'Centered Hero',
  'Classic Gallery',
  'Gallery Hero',
  'Mixed Gallery',
  'Product Gallery',
  'Side Gallery',
  'Shell Nav',
  'Side Nav',
  'Top Nav',
];

const expectedInventoryOwnerBatch = 'G002-phase0-inventory';
const expectedThemeOwnerBatch = 'Phase1-theme-contract';
const expectedDocsOwnerBatch = 'Phase2-docs-parity';
const expectedComponentContractOwnerBatch = 'Phase3A-component-decomposition';
const expectedTemplateContractOwnerBatch = 'Phase5-template-visual-coverage';
const expectedPinnedPackages = [
  '@astryxdesign/core',
  '@astryxdesign/theme-butter',
  '@astryxdesign/theme-chocolate',
  '@astryxdesign/theme-gothic',
  '@astryxdesign/theme-matcha',
  '@astryxdesign/theme-neutral',
  '@astryxdesign/theme-stone',
  '@astryxdesign/theme-y2k',
];
const expectedThemeIds = ['neutral', 'stone', 'gothic', 'matcha', 'y2k', 'butter', 'chocolate'];
const swiftMappingExceptions = new Map([
  ['/templates/ai-chat', 'AIChatTemplate'],
  ['/templates/ai-chat-landing', 'AIChatLandingTemplate'],
  ['/templates/dashboard', 'DashboardTemplate'],
  ['/templates/login', 'LoginTemplate'],
  ['/templates/library', 'LibraryTemplate'],
  ['/templates/centered-hero', 'CenteredHeroTemplate'],
  ['/templates/payment-form', 'PaymentFormTemplate'],
  ['/templates/classic-gallery', 'ClassicGalleryTemplate'],
  ['/templates/contact-form', 'ContactFormTemplate'],
  ['/templates/documentation', 'DocumentationTemplate'],
  ['/templates/documentation-design', 'DocumentationDesignTemplate'],
  ['/templates/documentation-technical', 'DocumentationTechnicalTemplate'],
  ['/templates/file-explorer', 'FileExplorerTemplate'],
  ['/templates/gallery-hero', 'GalleryHeroTemplate'],
  ['/templates/table-grouped', 'TableGroupedTemplate'],
  ['/templates/ide', 'IDETemplate'],
  ['/templates/incident-console', 'IncidentConsoleTemplate'],
  ['/templates/kanban-board', 'KanbanBoardTemplate'],
  ['/templates/login-card', 'LoginCard'],
  ['/templates/login-split', 'LoginSplitTemplate'],
  ['/templates/login-sso', 'LoginSSOTemplate'],
  ['/templates/table-page-chart', 'TablePageChartTemplate'],
  ['/templates/messaging-shell', 'MessagingShellTemplate'],
  ['/templates/mixed-gallery', 'MixedGalleryTemplate'],
  ['/templates/detail-page', 'DetailPageTemplate'],
  ['/templates/table-page-heatmap-status', 'TablePageHeatmapStatusTemplate'],
  ['/templates/editor', 'EditorTemplate'],
  ['/templates/dashboard-portfolio', 'DashboardPortfolioTemplate'],
  ['/templates/product-detail', 'ProductDetailTemplate'],
  ['/templates/product-gallery', 'ProductGalleryTemplate'],
  ['/templates/table-page', 'TablePageTemplate'],
  ['/templates/settings-dialog', 'SettingsDialogTemplate'],
  ['/templates/settings', 'SettingsForm'],
  ['/templates/settings-sidebar', 'SettingsSidebarTemplate'],
  ['/templates/shell-nav', 'ShellNavTemplate'],
  ['/templates/table-page-shoe-store-heatmap', 'TablePageShoeStoreHeatmapTemplate'],
  ['/templates/side-gallery', 'SideGalleryTemplate'],
  ['/templates/shell-side-nav', 'ShellSideNavTemplate'],
  ['/templates/table', 'TableTemplate'],
  ['/templates/theme-showcase', 'ThemeShowcaseTemplate'],
  ['/templates/shell-top-nav', 'ShellTopNavTemplate'],
  ['/templates/form-two-column', 'TwoColumnForm'],
  ['/themes', 'Theme/ThemeVariant'],
]);

const coverageStates = new Set(['implemented', 'partial', 'missing', 'nonApplicable', 'deferred']);
const renderabilityStates = new Set(['renderable', 'behaviorOnly', 'docsOnly', 'nonRenderable']);
const routeKinds = new Set(['doc', 'component', 'hook', 'provider', 'utility', 'template', 'theme']);
const utilityRoutes = new Set(['/components/MediaTheme', '/components/SyntaxTheme', '/components/Theme']);
const providerRoutes = new Set(['/components/LayerProvider', '/components/LinkProvider']);
const visualComponentEvidenceTypes = new Set(['fixture-interaction-transcript', 'noninteractive-static-render-attestation']);
const nonVisualComponentEvidenceTypes = new Set(['swift-api-behavior-attestation', 'non-renderable-api-attestation']);

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function fail(message) {
  throw new Error(`Site inventory validation failed: ${message}`);
}

function assertString(value, pathLabel) {
  if (typeof value !== 'string' || value.length === 0) {
    fail(`${pathLabel} must be a non-empty string`);
  }
}

function assertStringArray(value, pathLabel) {
  if (!Array.isArray(value) || value.length === 0) {
    fail(`${pathLabel} must be a non-empty array`);
  }
  for (const [index, item] of value.entries()) {
    if (typeof item !== 'string' || item.length === 0) {
      fail(`${pathLabel}[${index}] must be a non-empty string`);
    }
  }
}

function assertExactArray(actual, expected, pathLabel) {
  if (!Array.isArray(actual)) {
    fail(`${pathLabel} must be an array`);
  }
  if (actual.length !== expected.length) {
    fail(`${pathLabel} length must be ${expected.length}, found ${actual.length}`);
  }
  for (const [index, expectedValue] of expected.entries()) {
    if (actual[index] !== expectedValue) {
      fail(`${pathLabel}[${index}] must be ${JSON.stringify(expectedValue)}`);
    }
  }
}

function assertExactObject(actual, expected, pathLabel) {
  if (actual == null || typeof actual !== 'object' || Array.isArray(actual)) {
    fail(`${pathLabel} must be an object`);
  }
  for (const [key, value] of Object.entries(expected)) {
    if (actual[key] !== value) {
      fail(`${pathLabel}.${key} must be ${JSON.stringify(value)}`);
    }
  }
}

function assertFileSnapshot(relativePath, expected, pathLabel) {
  assertString(relativePath, `${pathLabel}.path`);
  const filePath = path.join(root, relativePath);
  if (!fs.existsSync(filePath)) {
    fail(`${pathLabel}.path does not exist: ${relativePath}`);
  }
  const bytes = fs.readFileSync(filePath);
  if (bytes.length !== expected.byteLength) {
    fail(`${pathLabel}.byteLength must be ${expected.byteLength}, found ${bytes.length}`);
  }
  const actualHash = sha256(bytes);
  if (actualHash !== expected.sha256) {
    fail(`${pathLabel}.sha256 must be ${expected.sha256}, found ${actualHash}`);
  }
  return bytes;
}
function assertRelativeFileExists(relativePath, pathLabel) {
  assertString(relativePath, pathLabel);
  const filePath = path.join(root, relativePath);
  if (!fs.existsSync(filePath)) {
    fail(`${pathLabel} does not exist: ${relativePath}`);
  }
  return filePath;
}

function assertGeneratedTokenFile(relativePath, pathLabel) {
  const filePath = assertRelativeFileExists(relativePath, pathLabel);
  const generatedTokens = readJson(filePath);
  for (const scheme of ['light', 'dark']) {
    const tokenSet = generatedTokens[scheme];
    if (tokenSet == null || typeof tokenSet !== 'object' || Array.isArray(tokenSet)) {
      fail(`${pathLabel}.${scheme} must be an object`);
    }
    if (tokenSet.all == null || typeof tokenSet.all !== 'object' || Array.isArray(tokenSet.all)) {
      fail(`${pathLabel}.${scheme}.all must be an object`);
    }
    if (Object.keys(tokenSet.all).length === 0) {
      fail(`${pathLabel}.${scheme}.all must contain generated token values`);
    }
  }
}

function expectedPackageName(themeId) {
  return `@astryxdesign/theme-${themeId}`;
}

function expectedVariant(themeId, scheme) {
  return `${themeId}${scheme === 'light' ? 'Light' : 'Dark'}`;
}

function validateThemeInventoryClaim(themeRow) {
  if (!themeRow) {
    fail('/themes inventory row is required for the theme parity contract');
  }
  if (themeRow.coverageState !== 'implemented') {
    fail('/themes.coverageState must be implemented once the built-in theme parity contract validates');
  }
  if (!themeRow.evidence.includes('Theme parity contract: snapshots/manifest/theme-parity-contract.json')) {
    fail('/themes.evidence must cite the theme parity contract');
  }
  if (!themeRow.evidence.some(item => /built-in registry\/token\/rendering-pair contract only/i.test(item))) {
    fail('/themes.evidence must scope parity verification to the built-in registry/token/rendering-pair contract only');
  }
  if (!/built-in theme registry\/token\/rendering-pair contract only/i.test(themeRow.notes)) {
    fail('/themes.notes must scope implemented parity to the built-in theme registry/token/rendering-pair contract only');
  }
  if (!/does not claim public-site custom theme\/provider\/gallery parity/i.test(themeRow.notes)) {
    fail('/themes.notes must explicitly avoid claiming public-site custom theme/provider/gallery parity');
  }
  if (themeRow.ownerBatch !== expectedThemeOwnerBatch) {
    fail(`/themes.ownerBatch must be ${expectedThemeOwnerBatch}`);
  }
}

function validateThemeParityContract(packageJson, inventory) {
  const contract = readJson(themeContractPath);
  const themesRegistry = readJson(themesRegistryPath);
  const themePairs = readJson(themePairsPath);

  if (contract.schemaVersion !== 1) {
    fail('theme parity contract schemaVersion must be 1');
  }
  assertExactObject(contract.publicRoute, {
    route: '/themes',
    sourceUrl: 'https://astryx.atmeta.com/themes',
    swiftMapping: 'Theme/ThemeVariant',
  }, 'themeParity.publicRoute');
  assertExactObject(contract.packageScope, {
    scope: 'built-in Astryx theme packages only',
    version: expectedSource.pinnedPackageVersion,
    sourceRegistry: 'snapshots/tokens/themes.json',
    packagePins: 'package.json devDependencies',
    tokenFiles: 'snapshots/tokens/generated-values.<theme-id>.json',
  }, 'themeParity.packageScope');

  if (themesRegistry.schemaVersion !== 1) {
    fail('snapshots/tokens/themes.json schemaVersion must be 1');
  }
  if (themePairs.schemaVersion !== 1) {
    fail('snapshots/manifest/theme-pairs.json schemaVersion must be 1');
  }
  if (!Array.isArray(contract.builtInThemes) || contract.builtInThemes.length !== expectedThemeIds.length) {
    fail(`themeParity.builtInThemes must contain ${expectedThemeIds.length} themes`);
  }
  if (!Array.isArray(themesRegistry.themes) || themesRegistry.themes.length !== expectedThemeIds.length) {
    fail(`snapshots/tokens/themes.json must contain ${expectedThemeIds.length} themes`);
  }

  const registryById = new Map(themesRegistry.themes.map(theme => [theme.id, theme]));
  const contractById = new Map(contract.builtInThemes.map(theme => [theme.id, theme]));
  for (const [index, themeId] of expectedThemeIds.entries()) {
    const registryTheme = themesRegistry.themes[index];
    const contractTheme = contract.builtInThemes[index];
    if (registryTheme?.id !== themeId || contractTheme?.id !== themeId) {
      fail(`theme ${index} must be ${themeId} in both registry and contract`);
    }
    if (registryById.get(themeId) !== registryTheme || contractById.get(themeId) !== contractTheme) {
      fail(`theme ${themeId} must be unique in registry and contract`);
    }
    const packageName = expectedPackageName(themeId);
    if (registryTheme.packageName !== packageName || contractTheme.packageName !== packageName) {
      fail(`theme ${themeId} packageName must be ${packageName}`);
    }
    if (packageJson?.devDependencies?.[packageName] !== expectedSource.pinnedPackageVersion) {
      fail(`package.json devDependencies.${packageName} must be pinned to ${expectedSource.pinnedPackageVersion}`);
    }
    if (registryTheme.version !== expectedSource.pinnedPackageVersion || contractTheme.version !== expectedSource.pinnedPackageVersion) {
      fail(`theme ${themeId} version must be ${expectedSource.pinnedPackageVersion}`);
    }
    if (contractTheme.displayName !== registryTheme.displayName) {
      fail(`theme ${themeId} displayName must match snapshots/tokens/themes.json`);
    }
    if (contractTheme.importPath !== registryTheme.cssImportPath) {
      fail(`theme ${themeId} importPath must match snapshots/tokens/themes.json cssImportPath`);
    }
    if (contractTheme.swiftEnumPrefix !== registryTheme.swiftEnumPrefix) {
      fail(`theme ${themeId} swiftEnumPrefix must match snapshots/tokens/themes.json`);
    }
    if (contractTheme.lightVariant !== registryTheme.lightVariant || contractTheme.darkVariant !== registryTheme.darkVariant) {
      fail(`theme ${themeId} light/dark variants must match snapshots/tokens/themes.json`);
    }
    if (contractTheme.generatedTokenFile !== `snapshots/tokens/generated-values.${themeId}.json`) {
      fail(`theme ${themeId} generatedTokenFile must point at generated-values.${themeId}.json`);
    }
    assertGeneratedTokenFile(contractTheme.generatedTokenFile, `generated token file for ${themeId}`);
    assertFileSnapshot(contractTheme.generatedTokenFile, contractTheme.generatedTokenSnapshot, `generated token snapshot for ${themeId}`);
    if (contractTheme.tokenSnapshotFile !== `snapshots/tokens/tokens.${themeId}.json`) {
      fail(`theme ${themeId} tokenSnapshotFile must point at tokens.${themeId}.json`);
    }
    assertFileSnapshot(contractTheme.tokenSnapshotFile, contractTheme.tokenSnapshot, `token snapshot for ${themeId}`);
  }

  if (!Array.isArray(contract.validRenderingPairs) || contract.validRenderingPairs.length !== expectedThemeIds.length * 2) {
    fail('themeParity.validRenderingPairs must contain 14 pairs');
  }
  if (!Array.isArray(themePairs.pairs) || themePairs.pairs.length !== expectedThemeIds.length * 2) {
    fail('snapshots/manifest/theme-pairs.json must contain 14 pairs');
  }
  const pairIds = new Set();
  for (const [themeIndex, themeId] of expectedThemeIds.entries()) {
    const registryTheme = registryById.get(themeId);
    for (const [schemeIndex, scheme] of ['light', 'dark'].entries()) {
      const pairIndex = themeIndex * 2 + schemeIndex;
      const expectedId = `${themeId}-${scheme}`;
      const expectedTheme = expectedVariant(themeId, scheme);
      const contractPair = contract.validRenderingPairs[pairIndex];
      const manifestPair = themePairs.pairs[pairIndex];
      if (pairIds.has(contractPair?.id)) {
        fail(`duplicate theme parity pair ${contractPair.id}`);
      }
      pairIds.add(contractPair?.id);
      assertExactObject(contractPair, {
        id: expectedId,
        themeId,
        renderingScheme: scheme,
        theme: expectedTheme,
        snapshotSuffix: expectedTheme,
      }, `themeParity.validRenderingPairs[${pairIndex}]`);
      assertExactObject(manifestPair, {
        id: expectedId,
        renderingScheme: scheme,
        snapshotSuffix: expectedTheme,
        theme: expectedTheme,
      }, `theme-pairs.pairs[${pairIndex}]`);
      if (registryTheme.snapshotSuffix[scheme] !== expectedTheme) {
        fail(`theme ${themeId} ${scheme} snapshotSuffix must be ${expectedTheme}`);
      }
    }
  }

  if (!/future work; not claimed by this contract/i.test(contract.futureWork?.customThemeProviderParity ?? '')) {
    fail('themeParity.futureWork.customThemeProviderParity must be future work and not claimed');
  }
  if (!/future work; not claimed by this contract/i.test(contract.futureWork?.publicThemesGalleryParity ?? '')) {
    fail('themeParity.futureWork.publicThemesGalleryParity must be future work and not claimed');
  }
  if (!/future work; not claimed by this contract/i.test(contract.futureWork?.publicSiteProviderDocumentationParity ?? '')) {
    fail('themeParity.futureWork.publicSiteProviderDocumentationParity must be future work and not claimed');
  }
  if (!/does not claim public-site custom theme, provider, or gallery parity/i.test(contract.claimBoundary ?? '')) {
    fail('themeParity.claimBoundary must exclude public-site custom theme, provider, and gallery parity');
  }

  validateThemeInventoryClaim(inventory.routes.find(row => row.route === '/themes'));
}

function bucketForRoute(route) {
  if (/^\/docs\/[^/]+$/.test(route)) return 'docs';
  if (/^\/components\/[^/]+$/.test(route)) return 'components';
  if (/^\/templates\/[^/]+$/.test(route)) return 'templates';
  if (route === '/themes') return 'themes';
  fail(`${route} has an invalid route prefix`);
}

function expectedKindForRoute(route) {
  if (route.startsWith('/docs/')) return 'doc';
  if (route.startsWith('/templates/')) return 'template';
  if (route === '/themes') return 'theme';
  if (providerRoutes.has(route)) return 'provider';
  if (utilityRoutes.has(route)) return 'utility';
  if (/^\/components\/use[A-Z]/.test(route)) return 'hook';
  return 'component';
}

function validateKindRenderability(row) {
  if (row.kind === 'doc' && row.renderability !== 'docsOnly') {
    fail(`${row.route}.renderability must be docsOnly for docs routes`);
  }
  if (row.kind === 'hook' && row.renderability !== 'behaviorOnly') {
    fail(`${row.route}.renderability must be behaviorOnly for hook routes`);
  }
  if (row.kind === 'provider' && row.renderability !== 'behaviorOnly') {
    fail(`${row.route}.renderability must be behaviorOnly for provider routes`);
  }
  if (row.kind === 'utility' && !['behaviorOnly', 'nonRenderable'].includes(row.renderability)) {
    fail(`${row.route}.renderability must be behaviorOnly or nonRenderable for utility routes`);
  }
  if (row.kind === 'theme' && row.renderability !== 'docsOnly') {
    fail(`${row.route}.renderability must be docsOnly for theme route`);
  }
  if (row.kind === 'component' && row.renderability !== 'renderable') {
    fail(`${row.route}.renderability must be renderable for component routes`);
  }
  if (row.kind === 'template' && row.renderability !== 'renderable') {
    fail(`${row.route}.renderability must be renderable for template routes`);
  }
}

function expectedSwiftMapping(row) {
  if (row.kind === 'doc') return `docs/${row.route.split('/').pop()}.md`;
  return swiftMappingExceptions.get(row.route) ?? row.route.split('/').pop();
}

function validateCoverageState(row) {
  const notesText = row.notes.trim();

  if (row.coverageState === 'missing') {
    if (row.swiftMapping !== null) {
      fail(`${row.route}.swiftMapping must be null while coverageState is missing`);
    }
    if (row.evidence.some(item => item.startsWith('Swift public API:'))) {
      fail(`${row.route}.evidence must not include Swift public API evidence while coverageState is missing`);
    }
    if (!/no current swift public api mapping|no current swift template mapping|not implemented|locked for parity inventory/i.test(notesText)) {
      fail(`${row.route}.notes must explain the missing Swift mapping or Phase 0-only state`);
    }
    return;
  }

  if (row.coverageState === 'partial') {
    if (typeof row.swiftMapping !== 'string' || row.swiftMapping.length === 0) {
      fail(`${row.route}.swiftMapping must name the Swift API while coverageState is partial`);
    }
    const expectedMapping = expectedSwiftMapping(row);
    if (row.swiftMapping !== expectedMapping) {
      fail(`${row.route}.swiftMapping must be ${expectedMapping}`);
    }
    if (!row.evidence.includes(`Swift public API: ${row.swiftMapping}`)) {
      fail(`${row.route}.evidence must include exact Swift public API evidence for ${row.swiftMapping}`);
    }
    if (!/does not assert|not assert|partial|not implemented in Phase 0/i.test(notesText)) {
      fail(`${row.route}.notes must state that partial coverage is not full parity`);
    }
    return;
  }

  if (row.coverageState === 'implemented') {
    if (typeof row.swiftMapping !== 'string' || row.swiftMapping.length === 0) {
      fail(`${row.route}.swiftMapping must name the Swift API while coverageState is implemented`);
    }
    const expectedMapping = expectedSwiftMapping(row);
    if (row.swiftMapping !== expectedMapping) {
      fail(`${row.route}.swiftMapping must be ${expectedMapping}`);
    }
    if (row.kind === 'doc') {
      if (!row.evidence.includes(`Documentation: ${row.swiftMapping}`)) {
        fail(`${row.route}.evidence must include exact documentation evidence for ${row.swiftMapping}`);
      }
    } else if (!row.evidence.includes(`Swift public API: ${row.swiftMapping}`)) {
      fail(`${row.route}.evidence must include exact Swift public API evidence for ${row.swiftMapping}`);
    }
    if (!row.evidence.some(item => item.startsWith('Implementation evidence:'))) {
      fail(`${row.route}.evidence must include an Implementation evidence entry while coverageState is implemented`);
    }
    if (!row.evidence.some(item => item.startsWith('Parity verification:'))) {
      fail(`${row.route}.evidence must include a Parity verification entry while coverageState is implemented`);
    }
    if (row.kind === 'doc') {
      if (!/implemented a Swift-specific documentation mirror/i.test(notesText)) {
        fail(`${row.route}.notes must include the Swift-specific documentation mirror boundary`);
      }
    } else if (!/implemented parity|full parity evidence/i.test(notesText)) {
      fail(`${row.route}.notes must include implemented parity evidence while coverageState is implemented`);
    }
    return;
  }

  if (row.coverageState === 'deferred') {
    if (row.swiftMapping !== null) {
      fail(`${row.route}.swiftMapping must be null while coverageState is deferred`);
    }
    if (row.evidence.some(item => item.startsWith('Swift public API:'))) {
      fail(`${row.route}.evidence must not include Swift public API evidence while coverageState is deferred`);
    }
    if (!/Deferred rationale:/i.test(notesText)) {
      fail(`${row.route}.notes must include a Deferred rationale for deferred coverage`);
    }
    return;
  }

  if (row.coverageState === 'nonApplicable') {
    if (row.swiftMapping !== null) {
      fail(`${row.route}.swiftMapping must be null while coverageState is nonApplicable`);
    }
    if (row.evidence.some(item => item.startsWith('Swift public API:'))) {
      fail(`${row.route}.evidence must not include Swift public API evidence while coverageState is nonApplicable`);
    }
    if (!/Non-applicable rationale:/i.test(notesText)) {
      fail(`${row.route}.notes must include a Non-applicable rationale for nonApplicable coverage`);
    }
  }
}

function countSitemapLocs(sitemapText) {
  const locs = [...sitemapText.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
  return {
    locCount: locs.length,
    routeCounts: {
      docs: locs.filter(url => url.includes('/docs/')).length,
      components: locs.filter(url => url.includes('/components/')).length,
      templates: locs.filter(url => url.includes('/templates/')).length,
      themes: locs.filter(url => url.endsWith('/themes')).length,
    },
  };
}

function sitemapRouteSet(sitemapText) {
  return new Set(
    [...sitemapText.matchAll(/<loc>(.*?)<\/loc>/g)]
      .map(match => new URL(match[1]).pathname)
      .filter(route => (
        /^\/docs\/[^/]+$/.test(route)
        || /^\/components\/[^/]+$/.test(route)
        || /^\/templates\/[^/]+$/.test(route)
        || route === '/themes'
      )),
  );
}

function validatePackagePins(packageJson) {
  const script = packageJson?.scripts?.['site-inventory:validate'];
  if (script !== 'node snapshots/manifest/validate-site-inventory.mjs') {
    fail('package.json scripts.site-inventory:validate must run node snapshots/manifest/validate-site-inventory.mjs');
  }
  for (const packageName of expectedPinnedPackages) {
    if (packageJson?.devDependencies?.[packageName] !== expectedSource.pinnedPackageVersion) {
      fail(`package.json devDependencies.${packageName} must be pinned to ${expectedSource.pinnedPackageVersion}`);
    }
  }
}

const inventory = readJson(inventoryPath);
const packageJson = readJson(packagePath);
validatePackagePins(packageJson);

if (inventory.schemaVersion !== 1) {
  fail('schemaVersion must be 1');
}
assertExactObject(inventory.source, expectedSource, 'source');
assertExactObject(inventory.source.sitemapSnapshot, {
  path: expectedSitemapSnapshot.path,
  byteLength: expectedSitemapSnapshot.byteLength,
  sha256: expectedSitemapSnapshot.sha256,
  locCount: expectedSitemapSnapshot.locCount,
}, 'source.sitemapSnapshot');
assertExactObject(inventory.source.sitemapSnapshot.routeCounts, expectedSitemapSnapshot.routeCounts, 'source.sitemapSnapshot.routeCounts');
const sitemapBytes = assertFileSnapshot(inventory.source.sitemapSnapshot.path, expectedSitemapSnapshot, 'source.sitemapSnapshot');
const actualSitemapCounts = countSitemapLocs(sitemapBytes.toString('utf8'));
if (actualSitemapCounts.locCount !== expectedSitemapSnapshot.locCount) {
  fail(`source.sitemapSnapshot.locCount must be ${expectedSitemapSnapshot.locCount}, found ${actualSitemapCounts.locCount}`);
}
assertExactObject(actualSitemapCounts.routeCounts, expectedSitemapSnapshot.routeCounts, 'source.sitemapSnapshot.routeCounts');
const expectedRoutes = sitemapRouteSet(sitemapBytes.toString('utf8'));

assertExactObject(inventory.approvedVisualBaseline, expectedBaseline, 'approvedVisualBaseline');
assertExactObject(inventory.approvedVisualBaseline.reportSnapshot, expectedBaselineSnapshot, 'approvedVisualBaseline.reportSnapshot');
assertFileSnapshot(inventory.approvedVisualBaseline.reportPath, expectedBaselineSnapshot, 'approvedVisualBaseline.reportSnapshot');
assertExactObject(inventory.routeCounts, expectedCounts, 'routeCounts');

assertExactObject(inventory.templateReconciliation, {
  templatesPageUrl: expectedTemplateReconciliation.templatesPageUrl,
  retrievalDate: expectedTemplateReconciliation.retrievalDate,
  sitemapTemplateRoutes: expectedTemplateReconciliation.sitemapTemplateRoutes,
  liveTemplateRouteLinks: expectedTemplateReconciliation.liveTemplateRouteLinks,
  liveTemplateCardHeadings: expectedTemplateReconciliation.liveTemplateCardHeadings,
  liveOpenInPlaygroundControls: expectedTemplateReconciliation.liveOpenInPlaygroundControls,
}, 'templateReconciliation');
assertExactObject(inventory.templateReconciliation.pageSnapshot, expectedTemplatePageSnapshot, 'templateReconciliation.pageSnapshot');
assertFileSnapshot(inventory.templateReconciliation.pageSnapshot.path, expectedTemplatePageSnapshot, 'templateReconciliation.pageSnapshot');
const templatePageSnapshot = readJson(path.join(root, inventory.templateReconciliation.pageSnapshot.path));
assertExactObject(templatePageSnapshot, {
  schemaVersion: 1,
  templatesPageUrl: expectedTemplateReconciliation.templatesPageUrl,
  retrievalDate: expectedTemplateReconciliation.retrievalDate,
  title: 'Templates · Astryx',
  sitemapTemplateRoutes: expectedTemplateReconciliation.sitemapTemplateRoutes,
  liveTemplateRouteLinks: expectedTemplateReconciliation.liveTemplateRouteLinks,
  liveTemplateCardHeadings: expectedTemplateReconciliation.liveTemplateCardHeadings,
  liveOpenInPlaygroundControls: expectedTemplateReconciliation.liveOpenInPlaygroundControls,
}, 'templateReconciliation.pageSnapshot.content');
assertExactArray(templatePageSnapshot.categoryTabs, expectedTemplateReconciliation.categoryTabs, 'templateReconciliation.pageSnapshot.categoryTabs');
assertExactArray(templatePageSnapshot.observedCardHeadings, expectedTemplateCardHeadings, 'templateReconciliation.pageSnapshot.observedCardHeadings');
assertExactArray(inventory.templateReconciliation.categoryTabs, expectedTemplateReconciliation.categoryTabs, 'templateReconciliation.categoryTabs');
assertExactArray(inventory.templateReconciliation.observedCardHeadings, expectedTemplateCardHeadings, 'templateReconciliation.observedCardHeadings');
assertString(inventory.templateReconciliation.notes, 'templateReconciliation.notes');
if (!/42 canonical template routes/i.test(inventory.templateReconciliation.notes) || !/34 visible card headings/i.test(inventory.templateReconciliation.notes) || !/32 Open in Playground controls/i.test(inventory.templateReconciliation.notes)) {
  fail('templateReconciliation.notes must reconcile sitemap routes, visible cards, and playground controls');
}

function validateDocsParityContract(inventory) {
  const contract = readJson(docsContractPath);
  if (contract.schemaVersion !== 1) {
    fail('docs parity contract schemaVersion must be 1');
  }
  assertExactObject(contract, {
    schemaVersion: 1,
    scope: 'Swift-specific mirrors for the 21 public Astryx docs routes',
    source: 'snapshots/manifest/site-inventory.json docs routes from pinned sitemap',
    ownerBatch: expectedDocsOwnerBatch,
    claimBoundary: 'Implemented only as Swift/Astryft documentation mirrors. This does not claim React docs parity, component/template parity, or public-site behavior parity.',
  }, 'docsParity');
  const docRows = inventory.routes.filter(row => row.kind === 'doc');
  if (!Array.isArray(contract.routes) || contract.routes.length !== expectedCounts.docs) {
    fail(`docsParity.routes must contain ${expectedCounts.docs} docs routes`);
  }
  if (docRows.length !== expectedCounts.docs) {
    fail(`inventory must contain ${expectedCounts.docs} docs rows`);
  }
  const rowsByRoute = new Map(docRows.map(row => [row.route, row]));
  const seenDocRoutes = new Set();
  for (const entry of contract.routes) {
    assertExactObject(entry, {
      route: entry.route,
      sourceUrl: `${expectedSource.canonicalBaseUrl}${entry.route}`,
      filePath: `docs/${entry.route.split('/').pop()}.md`,
      swiftMapping: `docs/${entry.route.split('/').pop()}.md`,
      status: 'implemented-doc-mirror',
    }, `docsParity.routes[${entry.route}]`);
    if (seenDocRoutes.has(entry.route)) {
      fail(`duplicate docs parity route ${entry.route}`);
    }
    seenDocRoutes.add(entry.route);
    const row = rowsByRoute.get(entry.route);
    if (!row) {
      fail(`docs parity route ${entry.route} is missing from inventory`);
    }
    if (row.coverageState !== 'implemented' || row.ownerBatch !== expectedDocsOwnerBatch || row.swiftMapping !== entry.swiftMapping) {
      fail(`${entry.route} inventory row must be implemented, owned by ${expectedDocsOwnerBatch}, and mapped to ${entry.swiftMapping}`);
    }
    if (!row.evidence.includes('Docs parity contract: snapshots/manifest/docs-parity-contract.json')) {
      fail(`${entry.route}.evidence must cite the docs parity contract`);
    }
    const filePath = assertRelativeFileExists(entry.filePath, `docs parity file for ${entry.route}`);
    const content = fs.readFileSync(filePath, 'utf8');
    if (!content.includes(`# `) || !content.includes(entry.sourceUrl)) {
      fail(`${entry.filePath} must include a title and exact source URL`);
    }
    if (!/Swift\/Astryft scope|Swift-specific|Swift scope|SwiftUI/i.test(content)) {
      fail(`${entry.filePath} must describe Swift/Astryft scope`);
    }
    const docsBoundaryMarker = 'This Swift-specific mirror does not claim React docs parity, component parity, template parity, behavior parity, or full public-site parity.';
    if (!/^## Boundar/im.test(content) || !content.includes(docsBoundaryMarker)) {
      fail(`${entry.filePath} must include the standard docs parity boundary marker`);
    }
  }
}
function validateComponentParityContract(inventory) {
  const contract = readJson(componentContractPath);
  if (contract.schemaVersion !== 1) {
    fail('component parity contract schemaVersion must be 1');
  }
  assertExactObject(contract, {
    schemaVersion: 1,
    scope: 'Phase 3A decomposition contract for all 198 public Astryx /components routes',
    source: 'snapshots/manifest/site-inventory.json component routes from pinned sitemap',
    ownerBatch: expectedComponentContractOwnerBatch,
    claimBoundary: 'Component decomposition plus implemented parity for the approved-baseline and focused component promotion batches. This does not claim full component parity for routes that remain partial, template parity, or public-site closeout.',
  }, 'componentParity');

  const componentRows = inventory.routes.filter(row => row.route.startsWith('/components/'));
  if (componentRows.length !== expectedCounts.components) {
    fail(`inventory must contain ${expectedCounts.components} component bucket rows`);
  }
  const expectedKindCounts = {component: 155, hook: 38, provider: 2, utility: 3};
  const expectedCoverageCounts = contract.componentRouteCounts?.byCoverage;
  const actualKindCounts = componentRows.reduce((counts, row) => {
    counts[row.kind] = (counts[row.kind] ?? 0) + 1;
    return counts;
  }, {});
  const actualCoverageCounts = componentRows.reduce((counts, row) => {
    counts[row.coverageState] = (counts[row.coverageState] ?? 0) + 1;
    return counts;
  }, {});
  if (expectedCoverageCounts == null || typeof expectedCoverageCounts !== 'object' || Array.isArray(expectedCoverageCounts)) {
    fail('componentParity.componentRouteCounts.byCoverage must be an object');
  }
  const expectedMappedSwiftApis = componentRows.filter(row => typeof row.swiftMapping === 'string').length;
  const implementedRows = componentRows.filter(row => row.coverageState === 'implemented');
  const expectedVisualPromoted = implementedRows.filter(row => row.renderability === 'renderable').length;
  const expectedSwiftApiBehavior = implementedRows.filter(row => row.renderability === 'behaviorOnly').length;
  const expectedNonRenderableApi = implementedRows.filter(row => row.renderability === 'nonRenderable').length;
  const expectedPromotionStatus = (expectedCoverageCounts.partial ?? 0) === 0 ? 'all-components-passed' : 'partial-batch-passed';
  assertExactObject(actualKindCounts, expectedKindCounts, 'componentParity.actualKindCounts');
  assertExactObject(actualCoverageCounts, expectedCoverageCounts, 'componentParity.actualCoverageCounts');
  assertExactObject(contract.componentRouteCounts, {
    total: expectedCounts.components,
    currentlyMappedSwiftApis: expectedMappedSwiftApis,
    currentlyVisualQaExamples: expectedVisualPromoted,
  }, 'componentParity.componentRouteCounts');
  assertExactObject(contract.componentRouteCounts.byKind, expectedKindCounts, 'componentParity.componentRouteCounts.byKind');
  assertExactObject(contract.componentRouteCounts.byCoverage, expectedCoverageCounts, 'componentParity.componentRouteCounts.byCoverage');
  assertExactObject(contract.acceptedVisualBaseline, {
    reportPath: expectedBaseline.reportPath,
    examples: expectedBaseline.examples,
    themePairs: expectedBaseline.themePairs,
    rows: expectedBaseline.rows,
  }, 'componentParity.acceptedVisualBaseline');

  for (const [key, value] of Object.entries(contract.evidenceRequirements ?? {})) {
    assertStringArray(value, `componentParity.evidenceRequirements.${key}`);
  }
  for (const key of ['renderableComponent', 'behaviorOnlyHookProviderUtility', 'closeout']) {
    if (!Array.isArray(contract.evidenceRequirements?.[key])) {
      fail(`componentParity.evidenceRequirements.${key} must exist`);
    }
  }

  const componentPromotionEvidence = readJson(componentPromotionEvidencePath);
  assertExactObject(componentPromotionEvidence, {
    schemaVersion: 1,
    scope: 'Promotion evidence for approved-baseline and focused-batch public Astryx /components routes',
    ownerBatch: 'Phase7-component-promotion-gates',
  }, 'componentPromotionEvidence');
  if (![
    'Only component routes with passing React-vs-Swift visual evidence and browser-executed fixture behavior evidence are promotable; remaining component routes stay partial.',
    'Renderable component routes require passing React-vs-Swift visual evidence and browser-executed fixture behavior evidence; behavior-only and non-renderable component routes require deterministic Swift API/behavior evidence and no visual attestation.',
  ].includes(componentPromotionEvidence.claimBoundary)) {
    fail('componentPromotionEvidence.claimBoundary must describe visual and non-visual promotion boundaries');
  }
  assertExactObject(componentPromotionEvidence.generatedFrom, {
    examplesPath: 'snapshots/manifest/examples.json',
    inventoryPath: 'snapshots/manifest/site-inventory.json',
  }, 'componentPromotionEvidence.generatedFrom');
  if (expectedVisualPromoted > 0) {
    if (componentPromotionEvidence.generatedFrom.fixture !== 'viewer/dist/fixture.html') {
      fail('componentPromotionEvidence.generatedFrom.fixture must be viewer/dist/fixture.html while renderable visual evidence is present');
    }
    assertString(componentPromotionEvidence.generatedFrom.chromePath, 'componentPromotionEvidence.generatedFrom.chromePath');
  } else if (componentPromotionEvidence.generatedFrom.fixture !== null || componentPromotionEvidence.generatedFrom.chromePath !== null) {
    fail('componentPromotionEvidence.generatedFrom fixture and chromePath must be null when no renderable visual evidence is generated');
  }
  assertExactArray(componentPromotionEvidence.generatedFrom.visualReportPaths, [expectedBaseline.reportPath, 'artifacts/visual-qa/component-batch/report.json'], 'componentPromotionEvidence.generatedFrom.visualReportPaths');
  if (componentPromotionEvidence.generatedFrom.visualReportSha256 == null || typeof componentPromotionEvidence.generatedFrom.visualReportSha256 !== 'object' || Array.isArray(componentPromotionEvidence.generatedFrom.visualReportSha256)) {
    fail('componentPromotionEvidence.generatedFrom.visualReportSha256 must be an object');
  }
  for (const reportPath of componentPromotionEvidence.generatedFrom.visualReportPaths) {
    assertString(componentPromotionEvidence.generatedFrom.visualReportSha256[reportPath], `componentPromotionEvidence.generatedFrom.visualReportSha256[${reportPath}]`);
  }
  const componentVisualReportsByPath = new Map();
  for (const reportPath of componentPromotionEvidence.generatedFrom.visualReportPaths) {
    const reportFilePath = assertRelativeFileExists(reportPath, `componentPromotionEvidence.generatedFrom.visualReportPaths[${reportPath}]`);
    const reportBytes = fs.readFileSync(reportFilePath);
    const expectedHash = componentPromotionEvidence.generatedFrom.visualReportSha256[reportPath];
    if (sha256(reportBytes) !== expectedHash) {
      fail(`componentPromotionEvidence.generatedFrom.visualReportSha256[${reportPath}] must match current report bytes`);
    }
    const report = JSON.parse(reportBytes.toString('utf8'));
    if (!Array.isArray(report.results)) {
      fail(`${reportPath}.results must be an array`);
    }
    componentVisualReportsByPath.set(reportPath, report);
  }
  const evidenceSummarySwiftApiBehavior = componentPromotionEvidence.summary.swiftApiBehavior ?? 0;
  const evidenceSummaryNonRenderableApi = componentPromotionEvidence.summary.nonRenderableApi ?? 0;
  assertExactObject(componentPromotionEvidence.summary, {
    total: expectedCoverageCounts.implemented ?? 0,
    passed: expectedCoverageCounts.implemented ?? 0,
    interactive: contract.promotionEvidence?.passedInteractive,
    staticNoninteractive: contract.promotionEvidence?.passedStaticNoninteractive,
    swiftApiBehavior: contract.promotionEvidence?.passedSwiftApiBehavior,
    nonRenderableApi: contract.promotionEvidence?.passedNonRenderableApi,
  }, 'componentPromotionEvidence.summary');
  if (evidenceSummarySwiftApiBehavior !== expectedSwiftApiBehavior) {
    fail(`componentPromotionEvidence.summary.swiftApiBehavior must be ${expectedSwiftApiBehavior}`);
  }
  if (evidenceSummaryNonRenderableApi !== expectedNonRenderableApi) {
    fail(`componentPromotionEvidence.summary.nonRenderableApi must be ${expectedNonRenderableApi}`);
  }
  assertExactObject(contract.promotionEvidence, {
    path: 'snapshots/manifest/component-promotion-evidence.json',
    status: expectedPromotionStatus,
    implementedRoutes: expectedCoverageCounts.implemented ?? 0,
    passedInteractive: componentPromotionEvidence.summary.interactive,
    passedStaticNoninteractive: componentPromotionEvidence.summary.staticNoninteractive,
    remainingPartialRoutes: expectedCoverageCounts.partial ?? 0,
    passedSwiftApiBehavior: componentPromotionEvidence.summary.swiftApiBehavior,
    passedNonRenderableApi: componentPromotionEvidence.summary.nonRenderableApi,
  }, 'componentParity.promotionEvidence');
  if ((contract.promotionEvidence.passedSwiftApiBehavior ?? 0) !== evidenceSummarySwiftApiBehavior) {
    fail('componentParity.promotionEvidence.passedSwiftApiBehavior must match component promotion evidence summary');
  }
  if ((contract.promotionEvidence.passedNonRenderableApi ?? 0) !== evidenceSummaryNonRenderableApi) {
    fail('componentParity.promotionEvidence.passedNonRenderableApi must match component promotion evidence summary');
  }
  if (!Array.isArray(componentPromotionEvidence.routes) || componentPromotionEvidence.routes.length !== (expectedCoverageCounts.implemented ?? 0)) {
    fail(`componentPromotionEvidence.routes must contain ${expectedCoverageCounts.implemented ?? 0} implemented entries`);
  }
  if (!Array.isArray(contract.implementedComponentEvidence) || contract.implementedComponentEvidence.length !== componentPromotionEvidence.routes.length) {
    fail('componentParity.implementedComponentEvidence must mirror promoted component evidence routes');
  }
  const promotionEvidenceByRoute = new Map(componentPromotionEvidence.routes.map(entry => [entry.route, entry]));
  const contractImplementedByRoute = new Map(contract.implementedComponentEvidence.map(entry => [entry.route, entry]));

  const partialRows = componentRows.filter(row => row.coverageState === 'partial');
  if (!Array.isArray(contract.currentSwiftApiMappings) || contract.currentSwiftApiMappings.length !== partialRows.length) {
    fail(`componentParity.currentSwiftApiMappings must contain ${partialRows.length} entries`);
  }
  const rowsByRoute = new Map(componentRows.map(row => [row.route, row]));
  const mappedByRoute = new Map(contract.currentSwiftApiMappings.map(entry => [entry.route, entry]));
  for (const row of partialRows) {
    const entry = mappedByRoute.get(row.route);
    if (!entry) {
      fail(`componentParity.currentSwiftApiMappings missing ${row.route}`);
    }
    assertExactObject(entry, {
      route: row.route,
      swiftMapping: row.swiftMapping,
      renderability: row.renderability,
    }, `componentParity.currentSwiftApiMappings[${row.route}]`);
  }

  if (implementedRows.length !== (expectedCoverageCounts.implemented ?? 0)) {
    fail('component implemented row count must match componentParity.componentRouteCounts.byCoverage.implemented');
  }
  for (const row of implementedRows) {
    const evidence = promotionEvidenceByRoute.get(row.route);
    const contractEntry = contractImplementedByRoute.get(row.route);
    if (!evidence || !contractEntry) {
      fail(`component promotion evidence missing ${row.route}`);
    }
    assertExactObject(evidence, {
      route: row.route,
      swiftMapping: row.swiftMapping,
      renderability: row.renderability,
      status: 'passed',
    }, `componentPromotionEvidence.routes[${row.route}]`);
    const visualEvidenceTypes = new Set(['fixture-interaction-transcript', 'noninteractive-static-render-attestation']);
    const apiEvidenceTypes = new Set(['swift-api-behavior-attestation', 'non-renderable-api-attestation']);
    if (!visualEvidenceTypes.has(evidence.evidenceType) && !apiEvidenceTypes.has(evidence.evidenceType)) {
      fail(`${row.route} component promotion evidence type is invalid`);
    }
    if (visualEvidenceTypes.has(evidence.evidenceType)) {
      if (evidence.supportedPairs !== expectedBaseline.themePairs) {
        fail(`${row.route} visual component evidence must cover ${expectedBaseline.themePairs} theme pairs`);
      }
      if (!componentPromotionEvidence.generatedFrom.visualReportPaths.includes(evidence.visualReportPath)) {
        fail(`${row.route} component promotion visualReportPath must reference a known visual report`);
      }
      const visualReport = componentVisualReportsByPath.get(evidence.visualReportPath);
      const matchingVisualRows = visualReport.results.filter(result => result.id === evidence.visualExampleId && result.component === row.swiftMapping);
      if (matchingVisualRows.length !== expectedBaseline.themePairs) {
        fail(`${row.route} visual evidence must have ${expectedBaseline.themePairs} passing rows for ${evidence.visualExampleId}`);
      }
      for (const [index, result] of matchingVisualRows.entries()) {
        if (result.ok !== true) {
          fail(`${row.route} visual evidence row ${index} must be passing`);
        }
        assertExactObject(result.reactDimensions, {width: 1280, height: 960}, `${evidence.visualReportPath}.${evidence.visualExampleId}.${index}.reactDimensions`);
        assertExactObject(result.swiftDimensions, {width: 1280, height: 960}, `${evidence.visualReportPath}.${evidence.visualExampleId}.${index}.swiftDimensions`);
      }
      assertExactObject(contractEntry, {
        route: row.route,
        swiftMapping: row.swiftMapping,
        visualExampleId: evidence.visualExampleId,
        visualReportPath: evidence.visualReportPath,
        behaviorEvidenceRef: `snapshots/manifest/component-promotion-evidence.json#${row.route}`,
        evidenceType: evidence.evidenceType,
        status: 'implemented-component-parity-covered',
      }, `componentParity.implementedComponentEvidence[${row.route}]`);
      if (!Array.isArray(evidence.controlInventory)) {
        fail(`${row.route} component promotion evidence controlInventory must be an array`);
      }
      if (evidence.evidenceType === 'fixture-interaction-transcript') {
        if (evidence.controlInventory.length === 0 || evidence.transcript == null || evidence.transcript.status !== 'passed') {
          fail(`${row.route} component interaction evidence must include controls and a passed transcript`);
        }
        assertString(evidence.transcript.assertion, `componentPromotionEvidence.routes[${row.route}].transcript.assertion`);
      } else {
        if (evidence.controlInventory.length !== 0) {
          fail(`${row.route} noninteractive component evidence must have no controls`);
        }
        assertString(evidence.attestation, `componentPromotionEvidence.routes[${row.route}].attestation`);
      }
      if (!row.evidence.includes(`Static visual evidence: ${evidence.visualReportPath}#${evidence.visualExampleId}`)) {
        fail(`${row.route}.evidence must cite visual evidence for ${evidence.visualExampleId}`);
      }
    } else {
      if (!['behaviorOnly', 'nonRenderable'].includes(row.renderability)) {
        fail(`${row.route} API-only component evidence is only valid for behaviorOnly or nonRenderable rows`);
      }
      if (evidence.supportedPairs !== 0) {
        fail(`${row.route} API-only component evidence must have supportedPairs 0`);
      }
      if (evidence.visualReportPath != null || evidence.visualExampleId != null) {
        fail(`${row.route} API-only component evidence must not cite visual report fields`);
      }
      if (evidence.controlInventory != null || evidence.transcript != null) {
        fail(`${row.route} API-only component evidence must not include fixture controls or transcripts`);
      }
      if (evidence.evidenceType === 'swift-api-behavior-attestation' && row.renderability !== 'behaviorOnly') {
        fail(`${row.route} swift-api-behavior-attestation requires behaviorOnly renderability`);
      }
      if (evidence.evidenceType === 'non-renderable-api-attestation' && row.renderability !== 'nonRenderable') {
        fail(`${row.route} non-renderable-api-attestation requires nonRenderable renderability`);
      }
      assertString(evidence.attestation, `componentPromotionEvidence.routes[${row.route}].attestation`);
      assertExactObject(contractEntry, {
        route: row.route,
        swiftMapping: row.swiftMapping,
        behaviorEvidenceRef: `snapshots/manifest/component-promotion-evidence.json#${row.route}`,
        evidenceType: evidence.evidenceType,
        status: 'implemented-component-parity-covered',
      }, `componentParity.implementedComponentEvidence[${row.route}]`);
      assertString(evidence.apiEvidence?.swiftPublicApi, `componentPromotionEvidence.routes[${row.route}].apiEvidence.swiftPublicApi`);
      if (evidence.apiEvidence.swiftPublicApi !== `Swift public API: ${row.swiftMapping}`) {
        fail(`${row.route} API-only component evidence must cite exact Swift public API mapping`);
      }
      if (!Array.isArray(evidence.apiEvidence.sourceReferences) || evidence.apiEvidence.sourceReferences.length !== 1) {
        fail(`${row.route} API-only component evidence must include one source reference`);
      }
      const [sourceReference] = evidence.apiEvidence.sourceReferences;
      assertExactObject(sourceReference, {
        symbol: row.swiftMapping,
      }, `componentPromotionEvidence.routes[${row.route}].apiEvidence.sourceReferences[0]`);
      assertString(sourceReference.path, `componentPromotionEvidence.routes[${row.route}].apiEvidence.sourceReferences[0].path`);
      assertString(sourceReference.declarationKind, `componentPromotionEvidence.routes[${row.route}].apiEvidence.sourceReferences[0].declarationKind`);
      assertString(sourceReference.proofPattern, `componentPromotionEvidence.routes[${row.route}].apiEvidence.sourceReferences[0].proofPattern`);
      assertString(sourceReference.sourceSha256, `componentPromotionEvidence.routes[${row.route}].apiEvidence.sourceReferences[0].sourceSha256`);
      const sourceFilePath = assertRelativeFileExists(sourceReference.path, `componentPromotionEvidence.routes[${row.route}].apiEvidence.sourceReferences[0].path`);
      const sourceBytes = fs.readFileSync(sourceFilePath);
      if (sha256(sourceBytes) !== sourceReference.sourceSha256) {
        fail(`${row.route} API-only sourceSha256 must match current Swift source bytes`);
      }
      const declarationRegex = new RegExp(sourceReference.proofPattern);
      if (!declarationRegex.test(sourceBytes.toString('utf8'))) {
        fail(`${row.route} API-only source proofPattern must match current Swift source`);
      }
      if (!row.evidence.includes(`API source evidence: ${sourceReference.path}#${row.swiftMapping}`)) {
        fail(`${row.route}.evidence must cite exact API source evidence`);
      }
      if (!Array.isArray(evidence.apiEvidence.verificationCommands) || !evidence.apiEvidence.verificationCommands.includes('swift test --filter AstryftPhase3ContractTests')) {
        fail(`${row.route} API-only component evidence must include Swift contract verification command`);
      }
      if (!row.evidence.includes('Behavior/API verification: swift test --filter AstryftPhase3ContractTests')) {
        fail(`${row.route}.evidence must cite behavior/API verification command`);
      }
      if (!Array.isArray(evidence.apiEvidence.implementationEvidence) || evidence.apiEvidence.implementationEvidence.length === 0) {
        fail(`${row.route} API-only component evidence must include implementation evidence`);
      }
      if (!Array.isArray(evidence.apiEvidence.parityVerification) || evidence.apiEvidence.parityVerification.length === 0) {
        fail(`${row.route} API-only component evidence must include parity verification evidence`);
      }
    }
    if (!row.evidence.includes('Component promotion evidence: snapshots/manifest/component-promotion-evidence.json')) {
      fail(`${row.route}.evidence must cite component promotion evidence`);
    }
    if (!row.evidence.includes(`Behavior evidence: snapshots/manifest/component-promotion-evidence.json#${row.route}`)) {
      fail(`${row.route}.evidence must cite component behavior evidence`);
    }
  }

  if (!Array.isArray(contract.batches) || contract.batches.length !== 3) {
    fail('componentParity.batches must contain the three Phase 3 component batches');
  }
  const expectedBatchIds = [
    '3A-foundation-action-content-layout',
    '3B-forms-feedback-navigation-overlay',
    '3C-complex-behavior-provider-utility',
  ];
  const seenBatchRoutes = new Set();
  let batchRouteTotal = 0;
  for (const [index, batch] of contract.batches.entries()) {
    if (batch?.id !== expectedBatchIds[index]) {
      fail(`componentParity.batches[${index}].id must be ${expectedBatchIds[index]}`);
    }
    assertString(batch.title, `componentParity.batches[${index}].title`);
    assertString(batch.notes, `componentParity.batches[${index}].notes`);
    assertStringArray(batch.acceptanceGates, `componentParity.batches[${index}].acceptanceGates`);
    if (!Array.isArray(batch.routes) || batch.routes.length !== batch.routeCount) {
      fail(`componentParity.batches[${index}].routes length must equal routeCount`);
    }
    batchRouteTotal += batch.routes.length;
    for (const route of batch.routes) {
      if (!rowsByRoute.has(route)) {
        fail(`componentParity route ${route} is missing from inventory`);
      }
      if (seenBatchRoutes.has(route)) {
        fail(`componentParity route ${route} is assigned to multiple batches`);
      }
      seenBatchRoutes.add(route);
    }
  }
  if (batchRouteTotal !== expectedCounts.components || seenBatchRoutes.size !== expectedCounts.components) {
    fail(`componentParity.batches must assign exactly ${expectedCounts.components} unique component routes`);
  }
}

function validateTemplateParityContract(inventory) {
  const contract = readJson(templateContractPath);
  if (contract.schemaVersion !== 1) {
    fail('template parity contract schemaVersion must be 1');
  }
  assertExactObject(contract, {
    schemaVersion: 1,
    scope: 'Phase 5 static visual coverage contract for all 42 public Astryx /templates routes',
    source: 'snapshots/manifest/site-inventory.json template routes from pinned sitemap',
    ownerBatch: expectedTemplateContractOwnerBatch,
    claimBoundary: 'Implemented template route parity for Swift API mapping, focused static visual coverage, responsive visual coverage, and fixture-executed behavior gates. This does not claim arbitrary live-site JavaScript internals beyond the locked public template route contract.',
  }, 'templateParity');

  const templateRows = inventory.routes.filter(row => row.route.startsWith('/templates/'));
  if (templateRows.length !== expectedCounts.templates) {
    fail(`inventory must contain ${expectedCounts.templates} template bucket rows`);
  }
  const templateCoverageCounts = templateRows.reduce((counts, row) => {
    counts[row.coverageState] = (counts[row.coverageState] ?? 0) + 1;
    return counts;
  }, {});
  assertExactObject(contract.templateRouteCounts, {
    total: expectedCounts.templates,
    currentlyMappedSwiftApis: templateRows.filter(row => typeof row.swiftMapping === 'string').length,
    currentlyStaticVisualExamples: expectedCounts.templates,
  }, 'templateParity.templateRouteCounts');
  assertExactObject(contract.templateRouteCounts.byCoverage, templateCoverageCounts, 'templateParity.templateRouteCounts.byCoverage');

  for (const [key, value] of Object.entries(contract.evidenceRequirements ?? {})) {
    assertStringArray(value, `templateParity.evidenceRequirements.${key}`);
  }
  for (const key of ['staticVisualExample', 'promotionToImplemented']) {
    if (!Array.isArray(contract.evidenceRequirements?.[key])) {
      fail(`templateParity.evidenceRequirements.${key} must exist`);
    }
  }
  if (!contract.evidenceRequirements.promotionToImplemented.some(item => /responsive\/full-page render parameters/i.test(item))) {
    fail('templateParity.evidenceRequirements.promotionToImplemented must require responsive/full-page render parameters');
  }
  if (!contract.evidenceRequirements.promotionToImplemented.some(item => /behavior gates/i.test(item))) {
    fail('templateParity.evidenceRequirements.promotionToImplemented must require behavior gates');
  }

  const examplesManifest = readJson(path.join(root, 'snapshots/manifest/examples.json'));
  const categoryTemplateExamples = new Map(
    (examplesManifest.examples ?? [])
      .filter(example => example.category === 'templates')
      .map(example => [example.id, example]),
  );
  const templateExamples = new Map(
    [...categoryTemplateExamples.values()]
      .filter(example => example.id.startsWith('template-'))
      .map(example => [example.id, example]),
  );
  const rowsByRoute = new Map(templateRows.map(row => [row.route, row]));
  const seenRoutes = new Set();
  const seenExamples = new Set();

  const expectedResponsiveProfiles = [
    {
      id: 'template-mobile',
      renderParamsPath: 'snapshots/manifest/render-params.template-mobile.json',
      swiftSnapshotDir: 'snapshots/out-template-mobile',
      visualReportPath: 'artifacts/visual-qa/templates-responsive-mobile/report.json',
      expectedLogicalSize: {width: 390, height: 844},
      expectedPNG: {width: 780, height: 1688},
    },
    {
      id: 'template-desktop',
      renderParamsPath: 'snapshots/manifest/render-params.template-desktop.json',
      swiftSnapshotDir: 'snapshots/out-template-desktop',
      visualReportPath: 'artifacts/visual-qa/templates-responsive-desktop/report.json',
      expectedLogicalSize: {width: 1024, height: 768},
      expectedPNG: {width: 2048, height: 1536},
    },
  ];
  if (!Array.isArray(contract.responsiveProfiles) || contract.responsiveProfiles.length !== expectedResponsiveProfiles.length) {
    fail(`templateParity.responsiveProfiles must contain ${expectedResponsiveProfiles.length} profiles`);
  }
  const expectedResponsiveTotal = categoryTemplateExamples.size * expectedBaseline.themePairs;
  for (const [index, expectedProfile] of expectedResponsiveProfiles.entries()) {
    const profile = contract.responsiveProfiles[index];
    assertExactObject(profile, {
      id: expectedProfile.id,
      renderParamsPath: expectedProfile.renderParamsPath,
      swiftSnapshotDir: expectedProfile.swiftSnapshotDir,
      visualReportPath: expectedProfile.visualReportPath,
      status: 'captured',
    }, `templateParity.responsiveProfiles[${index}]`);
    assertExactObject(profile.expectedLogicalSize, expectedProfile.expectedLogicalSize, `templateParity.responsiveProfiles[${index}].expectedLogicalSize`);
    assertExactObject(profile.expectedPNG, expectedProfile.expectedPNG, `templateParity.responsiveProfiles[${index}].expectedPNG`);
    const responsiveParams = readJson(assertRelativeFileExists(profile.renderParamsPath, `templateParity.responsiveProfiles[${index}].renderParamsPath`));
    assertExactObject(responsiveParams.size, expectedProfile.expectedLogicalSize, `templateParity.responsiveProfiles[${index}].renderParams.size`);
    if (responsiveParams.scale !== 2 || responsiveParams.filenameContract !== '<id>__<themeVariant>__<scheme>.png') {
      fail(`templateParity.responsiveProfiles[${index}] render params must use scale 2 and the standard filename contract`);
    }
    assertRelativeFileExists(profile.swiftSnapshotDir, `templateParity.responsiveProfiles[${index}].swiftSnapshotDir`);
    const responsiveReport = readJson(assertRelativeFileExists(profile.visualReportPath, `templateParity.responsiveProfiles[${index}].visualReportPath`));
    assertExactObject(responsiveReport.summary, {
      total: expectedResponsiveTotal,
      ok: expectedResponsiveTotal,
      failed: 0,
    }, `templateParity.responsiveProfiles[${index}].report.summary`);
    assertExactObject(responsiveReport.expectedPNG, expectedProfile.expectedPNG, `templateParity.responsiveProfiles[${index}].report.expectedPNG`);
    if (!Array.isArray(responsiveReport.results) || responsiveReport.results.length !== expectedResponsiveTotal) {
      fail(`${profile.visualReportPath}.results must contain ${expectedResponsiveTotal} responsive template entries`);
    }
    const responsiveSeen = new Set();
    for (const result of responsiveReport.results) {
      if (!categoryTemplateExamples.has(result.id) || result.ok !== true) {
        fail(`${profile.visualReportPath} contains a failing or non-template result for ${result.id}`);
      }
      assertExactObject(result.reactDimensions, expectedProfile.expectedPNG, `${profile.visualReportPath}.${result.fileName}.reactDimensions`);
      assertExactObject(result.swiftDimensions, expectedProfile.expectedPNG, `${profile.visualReportPath}.${result.fileName}.swiftDimensions`);
      responsiveSeen.add(result.id);
    }
    for (const exampleId of templateExamples.keys()) {
      if (!responsiveSeen.has(exampleId)) {
        fail(`${profile.visualReportPath} is missing responsive evidence for ${exampleId}`);
      }
    }
  }

  assertExactObject(contract.behaviorContract, {
    path: 'snapshots/manifest/template-behavior-contract.json',
    evidencePath: 'snapshots/manifest/template-behavior-evidence.json',
    status: 'passed',
    passedInteractive: 19,
    passedStaticNoninteractive: 23,
    blockedInteractive: 0,
    promotionBlocker: 'none',
  }, 'templateParity.behaviorContract');
  const behaviorContract = readJson(templateBehaviorContractPath);
  assertExactObject(behaviorContract, {
    schemaVersion: 1,
    scope: 'Behavior gate definitions for all 42 public Astryx /templates routes',
    ownerBatch: 'Phase6-template-promotion-gates',
    claimBoundary: 'Defines route-level behavior gates only; no route may be promoted to implemented until its gate has passing executable evidence or a noninteractive attestation.',
  }, 'templateBehavior');
  if (behaviorContract.evidencePath !== 'snapshots/manifest/template-behavior-evidence.json') {
    fail('templateBehavior.evidencePath must point to template-behavior-evidence.json');
  }
  assertExactObject(behaviorContract.routeCounts, {
    total: expectedCounts.templates,
    interactive: behaviorContract.routeCounts.interactive,
    staticNoninteractive: behaviorContract.routeCounts.staticNoninteractive,
  }, 'templateBehavior.routeCounts');
  if (behaviorContract.routeCounts.interactive + behaviorContract.routeCounts.staticNoninteractive !== expectedCounts.templates) {
    fail('templateBehavior.routeCounts interactive + staticNoninteractive must equal template route count');
  }
  assertExactArray(behaviorContract.acceptedStatuses, ['defined-not-yet-passing', 'passed', 'not-applicable'], 'templateBehavior.acceptedStatuses');
  if (!Array.isArray(behaviorContract.routes) || behaviorContract.routes.length !== expectedCounts.templates) {
    fail(`templateBehavior.routes must contain ${expectedCounts.templates} entries`);
  }
  const behaviorEvidence = readJson(templateBehaviorEvidencePath);
  assertExactObject(behaviorEvidence, {
    schemaVersion: 1,
    scope: 'Executable behavior evidence ledger for all 42 public Astryx /templates routes',
    ownerBatch: 'Phase6-template-behavior-gates',
    claimBoundary: 'Interactive routes pass by browser-executed fixture interaction transcripts; static routes pass by no-control attestation plus visual evidence.',
  }, 'templateBehaviorEvidence');
  assertExactObject(behaviorEvidence.generatedFrom, {
    behaviorContractPath: 'snapshots/manifest/template-behavior-contract.json',
    parityContractPath: 'snapshots/manifest/template-parity-contract.json',
    reactExamplesPath: 'viewer/src/examples.jsx',
  }, 'templateBehaviorEvidence.generatedFrom');
  assertString(behaviorEvidence.generatedFrom.reactExamplesSha256, 'templateBehaviorEvidence.generatedFrom.reactExamplesSha256');
  assertExactObject(behaviorEvidence.summary, {
    total: expectedCounts.templates,
    passed: expectedCounts.templates,
    blocked: 0,
    staticNoninteractive: behaviorContract.routeCounts.staticNoninteractive,
    interactive: behaviorContract.routeCounts.interactive,
  }, 'templateBehaviorEvidence.summary');
  if (!Array.isArray(behaviorEvidence.routes) || behaviorEvidence.routes.length !== expectedCounts.templates) {
    fail(`templateBehaviorEvidence.routes must contain ${expectedCounts.templates} entries`);
  }
  const behaviorEvidenceByRoute = new Map(behaviorEvidence.routes.map(entry => [entry.route, entry]));

  const behaviorRoutes = new Set();
  let passedStaticNoninteractive = 0;
  let passedInteractive = 0;
  for (const entry of behaviorContract.routes) {
    const row = rowsByRoute.get(entry.route);
    if (!row) {
      fail(`templateBehavior route ${entry.route} is missing from inventory`);
    }
    if (entry.swiftMapping !== row.swiftMapping) {
      fail(`${entry.route} behavior gate must mirror Swift mapping`);
    }
    if (!['interactive-fixture-required', 'static-noninteractive'].includes(entry.behaviorSurface)) {
      fail(`${entry.route} behaviorSurface must be interactive-fixture-required or static-noninteractive`);
    }
    assertString(entry.requiredGate, `templateBehavior.routes[${entry.route}].requiredGate`);

    const evidence = behaviorEvidenceByRoute.get(entry.route);
    if (!evidence) {
      fail(`templateBehaviorEvidence.routes missing ${entry.route}`);
    }
    assertExactObject(evidence, {
      route: entry.route,
      visualExampleId: contract.routes.find(route => route.route === entry.route)?.visualExampleId,
      swiftMapping: entry.swiftMapping,
      behaviorSurface: entry.behaviorSurface,
    }, `templateBehaviorEvidence.routes[${entry.route}]`);
    if (!Array.isArray(evidence.evidenceRefs) || evidence.evidenceRefs.length !== 3) {
      fail(`${entry.route} behavior evidence must include focused, mobile, and desktop visual evidence refs`);
    }
    for (const evidenceRef of evidence.evidenceRefs) {
      assertRelativeFileExists(evidenceRef, `templateBehaviorEvidence.routes[${entry.route}].evidenceRefs`);
    }
    if (!Array.isArray(evidence.controlInventory)) {
      fail(`${entry.route} behavior evidence controlInventory must be an array`);
    }

    if (entry.behaviorSurface === 'static-noninteractive') {
      passedStaticNoninteractive += 1;
      if (entry.requiredGate !== 'noninteractive-static-render-attestation' || entry.currentStatus !== 'passed') {
        fail(`${entry.route} static noninteractive behavior gate must be passed by attestation`);
      }
      assertString(entry.evidenceRef, `templateBehavior.routes[${entry.route}].evidenceRef`);
      if (entry.evidenceRef !== `snapshots/manifest/template-behavior-evidence.json#${entry.route}`) {
        fail(`${entry.route} evidenceRef must point at its behavior evidence route`);
      }
      if (evidence.status !== 'passed' || evidence.evidenceType !== 'noninteractive-static-render-attestation' || evidence.controlInventory.length !== 0) {
        fail(`${entry.route} static noninteractive evidence must pass with no route-level controls`);
      }
      assertString(evidence.attestation, `templateBehaviorEvidence.routes[${entry.route}].attestation`);
    } else {
      passedInteractive += 1;
      if (entry.requiredGate !== 'fixture-interaction-transcript' || entry.currentStatus !== 'passed') {
        fail(`${entry.route} interactive behavior gate must be passed by fixture interaction transcript`);
      }
      assertString(entry.evidenceRef, `templateBehavior.routes[${entry.route}].evidenceRef`);
      if (entry.evidenceRef !== `snapshots/manifest/template-behavior-evidence.json#${entry.route}`) {
        fail(`${entry.route} evidenceRef must point at its behavior evidence route`);
      }
      if (evidence.status !== 'passed' || evidence.evidenceType !== 'fixture-interaction-transcript') {
        fail(`${entry.route} interactive evidence must pass with a fixture interaction transcript`);
      }
      if (evidence.controlInventory.length === 0 || evidence.transcript == null || evidence.transcript.status !== 'passed') {
        fail(`${entry.route} interactive evidence must include controls and a passed transcript`);
      }
      assertString(evidence.transcript.assertion, `templateBehaviorEvidence.routes[${entry.route}].transcript.assertion`);
    }
    behaviorRoutes.add(entry.route);
  }
  if (passedStaticNoninteractive !== contract.behaviorContract.passedStaticNoninteractive || passedInteractive !== contract.behaviorContract.passedInteractive || contract.behaviorContract.blockedInteractive !== 0) {
    fail('template behavior pass counts must match templateParity.behaviorContract');
  }
  for (const row of templateRows) {
    if (!behaviorRoutes.has(row.route)) {
      fail(`templateBehavior.routes missing ${row.route}`);
    }
  }

  if (!Array.isArray(contract.routes) || contract.routes.length !== expectedCounts.templates) {
    fail(`templateParity.routes must contain ${expectedCounts.templates} template routes`);
  }
  for (const entry of contract.routes) {
    assertExactObject(entry, {
      route: entry.route,
      sourceUrl: `${expectedSource.canonicalBaseUrl}${entry.route}`,
      swiftMapping: entry.swiftMapping,
      coverageState: entry.coverageState,
      visualExampleId: entry.visualExampleId,
      supportedPairs: expectedBaseline.themePairs,
      focusedVisualReportPath: `artifacts/visual-qa/focused-${entry.visualExampleId}/report.json`,
      status: 'implemented-template-parity-covered',
    }, `templateParity.routes[${entry.route}]`);

    if (seenRoutes.has(entry.route)) {
      fail(`duplicate template parity route ${entry.route}`);
    }
    seenRoutes.add(entry.route);
    if (seenExamples.has(entry.visualExampleId)) {
      fail(`duplicate template visual example ${entry.visualExampleId}`);
    }
    seenExamples.add(entry.visualExampleId);

    const row = rowsByRoute.get(entry.route);
    if (!row) {
      fail(`template parity route ${entry.route} is missing from inventory`);
    }
    if (row.sourceUrl !== entry.sourceUrl || row.swiftMapping !== entry.swiftMapping || row.coverageState !== entry.coverageState) {
      fail(`${entry.route} template parity entry must mirror inventory sourceUrl, swiftMapping, and coverageState`);
    }
    if (row.kind !== 'template' || row.renderability !== 'renderable') {
      fail(`${entry.route} template parity row must be renderable template inventory`);
    }

    const example = templateExamples.get(entry.visualExampleId);
    if (!example) {
      fail(`${entry.route} visual example ${entry.visualExampleId} is missing from examples.json`);
    }
    if (example.component !== entry.swiftMapping || example.category !== 'templates') {
      fail(`${entry.visualExampleId} must be a template example for ${entry.swiftMapping}`);
    }
    if (!Array.isArray(example.supportedPairs) || example.supportedPairs.length !== expectedBaseline.themePairs) {
      fail(`${entry.visualExampleId}.supportedPairs must cover ${expectedBaseline.themePairs} theme/rendering pairs`);
    }

    const reportPath = assertRelativeFileExists(entry.focusedVisualReportPath, `templateParity.routes[${entry.route}].focusedVisualReportPath`);
    const report = readJson(reportPath);
    assertExactObject(report.summary, {
      total: expectedBaseline.themePairs,
      ok: expectedBaseline.themePairs,
      failed: 0,
    }, `templateParity.routes[${entry.route}].report.summary`);
    assertExactObject(report.expectedPNG, {
      width: 1280,
      height: 960,
    }, `templateParity.routes[${entry.route}].report.expectedPNG`);
    if (!Array.isArray(report.results) || report.results.length !== expectedBaseline.themePairs) {
      fail(`${entry.focusedVisualReportPath}.results must contain ${expectedBaseline.themePairs} entries`);
    }
    for (const [index, result] of report.results.entries()) {
      if (result.id !== entry.visualExampleId || result.component !== entry.swiftMapping || result.ok !== true) {
        fail(`${entry.focusedVisualReportPath}.results[${index}] must pass for ${entry.visualExampleId}/${entry.swiftMapping}`);
      }
      assertExactObject(result.reactDimensions, {width: 1280, height: 960}, `${entry.focusedVisualReportPath}.results[${index}].reactDimensions`);
      assertExactObject(result.swiftDimensions, {width: 1280, height: 960}, `${entry.focusedVisualReportPath}.results[${index}].swiftDimensions`);
    }
  }

  for (const row of templateRows) {
    if (!seenRoutes.has(row.route)) {
      fail(`templateParity.routes missing ${row.route}`);
    }
  }
}

if (!Array.isArray(inventory.routes)) {
  fail('routes must be an array');
}

function expectedOwnerBatchForRoute(route) {
  if (route === '/themes') return expectedThemeOwnerBatch;
  if (route.startsWith('/docs/')) return expectedDocsOwnerBatch;
  return expectedInventoryOwnerBatch;
}
validateThemeParityContract(packageJson, inventory);
validateDocsParityContract(inventory);
validateComponentParityContract(inventory);
validateTemplateParityContract(inventory);

const counts = {docs: 0, components: 0, templates: 0, themes: 0};
const seenRoutes = new Set();

for (const [index, row] of inventory.routes.entries()) {
  const rowLabel = `routes[${index}]`;
  if (row == null || typeof row !== 'object' || Array.isArray(row)) {
    fail(`${rowLabel} must be an object`);
  }

  for (const key of [
    'route',
    'displayName',
    'kind',
    'sourceUrl',
    'swiftMapping',
    'coverageState',
    'ownerBatch',
    'renderability',
    'platforms',
    'evidence',
    'notes',
  ]) {
    if (!(key in row)) {
      fail(`${rowLabel} is missing ${key}`);
    }
  }

  assertString(row.route, `${rowLabel}.route`);
  if (seenRoutes.has(row.route)) {
    fail(`duplicate route ${row.route}`);
  }
  seenRoutes.add(row.route);
  if (!expectedRoutes.has(row.route)) {
    fail(`${row.route} must exist in the pinned sitemap snapshot`);
  }

  const bucket = bucketForRoute(row.route);
  counts[bucket] += 1;

  assertString(row.displayName, `${rowLabel}.displayName`);
  if (!routeKinds.has(row.kind)) {
    fail(`${row.route}.kind must be one of ${[...routeKinds].join(', ')}`);
  }
  const expectedKind = expectedKindForRoute(row.route);
  if (row.kind !== expectedKind) {
    fail(`${row.route}.kind must be ${expectedKind}`);
  }
  if (row.sourceUrl !== `${expectedSource.canonicalBaseUrl}${row.route}`) {
    fail(`${row.route}.sourceUrl must match canonical base URL plus route`);
  }
  if (!(typeof row.swiftMapping === 'string' && row.swiftMapping.length > 0) && row.swiftMapping !== null) {
    fail(`${row.route}.swiftMapping must be a non-empty string or null`);
  }
  if (!coverageStates.has(row.coverageState)) {
    fail(`${row.route}.coverageState must be one of ${[...coverageStates].join(', ')}`);
  }
  const expectedOwnerBatch = expectedOwnerBatchForRoute(row.route);
  if (row.ownerBatch !== expectedOwnerBatch) {
    fail(`${row.route}.ownerBatch must be ${expectedOwnerBatch}`);
  }
  if (!renderabilityStates.has(row.renderability)) {
    fail(`${row.route}.renderability must be one of ${[...renderabilityStates].join(', ')}`);
  }
  validateKindRenderability(row);
  assertStringArray(row.platforms, `${rowLabel}.platforms`);
  if (!row.platforms.includes('web') || !row.platforms.includes('swiftui')) {
    fail(`${row.route}.platforms must include web and swiftui`);
  }
  assertStringArray(row.evidence, `${rowLabel}.evidence`);
  if (!row.evidence.some(item => item.includes('https://astryx.atmeta.com/sitemap.xml retrieved 2026-07-18'))) {
    fail(`${row.route}.evidence must include the pinned sitemap retrieval evidence`);
  }
  if (typeof row.notes !== 'string') {
    fail(`${row.route}.notes must be a string`);
  }
  validateCoverageState(row);
}

for (const [key, expected] of Object.entries(expectedCounts)) {
  if (counts[key] !== expected) {
    fail(`${key} route count must be ${expected}, found ${counts[key]}`);
  }
}

for (const route of expectedRoutes) {
  if (!seenRoutes.has(route)) {
    fail(`missing pinned sitemap route ${route}`);
  }
}

console.log(`Site inventory validation passed: ${counts.docs} docs, ${counts.components} components, ${counts.templates} templates, ${counts.themes} themes.`);
