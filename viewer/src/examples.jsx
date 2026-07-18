import React from 'react';
import {Badge, Button, Card, Heading, Link, Stack, TextInput} from '@astryxdesign/core';
import {
  AlertDialogWarningExample,
  BannerInfoExample,
  BreadcrumbsProjectExample,
  CollapsibleDetailsExample,
  EmptyStateInboxExample,
  KbdShortcutExample,
  ListActivityExample,
  PaginationMiddleExample,
  PopoverHelpExample,
  ProgressBarUploadExample,
  RadioListPlanExample,
  SelectorRegionExample,
  SkeletonCardExample,
  SliderVolumeExample,
  SpinnerLoadingExample,
  SwitchNotificationsExample,
  TabListSettingsExample,
  TableInvoicesExample,
  TextAreaCommentExample,
  ToastSuccessExample,
  TooltipSaveExample,
} from './phase3-examples.jsx';

export function ButtonPrimaryExample() {
  return <Button label="Continue" variant="primary" />;
}

export function BadgeWarningExample() {
  return <Badge label="Degraded" variant="warning" />;
}

export function TextInputErrorExample() {
  return (
    <TextInput
      type="email"
      label="Email"
      value="not-an-email"
      status={{type: 'error', message: 'Email must include @'}}
      isRequired
      placeholder="you@example.com"
    />
  );
}

export function LoginCardBasicExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Sign in</Heading>
          <p>Use your account to continue.</p>
        </Stack>
        <Stack gap={3}>
          <TextInput type="email" label="Email" value="user@example.com" placeholder="you@example.com" />
          <TextInput type="password" label="Password" value="" placeholder="Password" />
        </Stack>
        <Button label="Sign in" variant="primary" size="lg" />
        <Link href="https://example.com/reset" isStandalone>
          Forgot password?
        </Link>
      </Stack>
    </Card>
  );
}

export function TemplateLoginCardExample() {
  return <LoginCardBasicExample />;
}

export function TemplateDashboardExample() {
  const rows = [
    ['Northwind', 'Active', 'Ava'],
    ['Atlas', 'Review', 'Mina'],
    ['Orion', 'Draft', 'Kai'],
  ];

  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Dashboard</Heading>
          <p>Operational overview</p>
        </Stack>
        <div className="template-metric-grid">
          <Badge label="Revenue $42k" variant="green" />
          <Badge label="Tasks 128" variant="blue" />
          <Badge label="Health 98%" variant="success" />
        </div>
        <div className="template-table" role="table" aria-label="Dashboard preview">
          {rows.map(row => (
            <div className="template-table-row" role="row" key={row[0]}>
              {row.map(cell => (
                <span role="cell" key={cell}>{cell}</span>
              ))}
            </div>
          ))}
        </div>
      </Stack>
    </Card>
  );
}

export function TemplateAIChatExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>AI Chat</Heading>
          <p>Assistant conversation workspace</p>
        </Stack>
        <Stack gap={3}>
          <div className="template-chat-system">Workspace synced</div>
          <div className="template-chat-user">Summarize the latest changes</div>
          <div className="template-chat-assistant">
            Three files changed and all checks passed.
            <Badge label="inspect: complete" variant="neutral" />
          </div>
        </Stack>
        <TextInput label="Message" value="Ask about this workspace" placeholder="Message" />
        <Button label="Send" variant="primary" />
      </Stack>
    </Card>
  );
}

export function TemplateFileExplorerExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>File Explorer</Heading>
          <p>Tree, preview, and action toolbar</p>
        </Stack>
        <div className="template-toolbar">
          <Button label="New" variant="ghost" />
          <Button label="Rename" variant="ghost" />
          <Button label="Share" variant="ghost" />
        </div>
        <div className="template-tree">
          <div>▾ Sources</div>
          <div className="template-tree-child">Templates</div>
          <div>Tests</div>
        </div>
      </Stack>
    </Card>
  );
}

export function TemplateProductGalleryExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Product Gallery</Heading>
          <p>Commerce product grid</p>
        </Stack>
        <div className="template-gallery">
          {['Shoes', 'Bag', 'Watch'].map(item => (
            <div className="template-thumbnail" key={item}>{item}</div>
          ))}
        </div>
      </Stack>
    </Card>
  );
}

export function TemplateSettingsSidebarExample() {
  return (
    <div className="template-shell">
      <aside className="template-side-nav">
        <strong>Navigation</strong>
        <span>Profile</span>
        <span>Security</span>
        <span>Billing</span>
      </aside>
      <Card maxWidth={300}>
        <Stack gap={3}>
          <Heading level={2}>Settings</Heading>
          <TextInput label="Display name" value="Astryft" />
          <TextInput type="email" label="Email" value="user@example.com" />
          <Button label="Save changes" variant="primary" />
        </Stack>
      </Card>
    </div>
  );
}

export function TemplateShellSideNavExample() {
  return (
    <div className="template-shell">
      <aside className="template-side-nav">
        <strong>Navigation</strong>
        <span>Dashboard</span>
        <span>Reports</span>
      </aside>
      <Card maxWidth={300}>
        <Stack gap={3}>
          <Heading level={2}>Table</Heading>
          <TemplateTableMarkup />
        </Stack>
      </Card>
    </div>
  );
}

export function TemplateTableExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Table</Heading>
          <p>Standalone data table</p>
        </Stack>
        <TemplateTableMarkup />
      </Stack>
    </Card>
  );
}

function TemplateTableMarkup() {
  const rows = [
    ['Northwind', 'Active', 'Ava'],
    ['Atlas', 'Review', 'Mina'],
    ['Orion', 'Draft', 'Kai'],
  ];

  return (
    <div className="template-table" role="table" aria-label="Table preview">
      {rows.map(row => (
        <div className="template-table-row" role="row" key={row[0]}>
          {row.map(cell => (
            <span role="cell" key={cell}>{cell}</span>
          ))}
        </div>
      ))}
    </div>
  );
}

export function TemplateDocumentationExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Documentation</Heading>
          <p>Documentation index and table of contents</p>
        </Stack>
        <div className="template-outline">
          <span>Introduction</span>
          <span>Components</span>
          <span>Templates</span>
        </div>
        <p className="template-muted">Start with the overview, then compose pages from SwiftUI primitives.</p>
      </Stack>
    </Card>
  );
}

export function TemplateEditorExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Editor</Heading>
          <p>Page editor with preview controls</p>
        </Stack>
        <TextInput label="Title" value="Draft announcement" />
        <div className="template-editor-body">Write the launch note...</div>
        <div className="template-toolbar">
          <Button label="Preview" variant="ghost" />
          <Button label="Publish" variant="ghost" />
        </div>
      </Stack>
    </Card>
  );
}

export function TemplatePaymentFormExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Payment</Heading>
          <p>Secure checkout details</p>
        </Stack>
        <TextInput label="Card number" value="4242 4242 4242 4242" />
        <div className="template-two-column">
          <TextInput label="Expires" value="12/30" />
          <TextInput label="CVC" value="123" />
        </div>
        <Badge label="$128.00" variant="green" />
        <Button label="Pay" variant="primary" />
      </Stack>
    </Card>
  );
}

export function TemplateProductDetailExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Product Detail</Heading>
          <p>Commerce detail layout</p>
        </Stack>
        <div className="template-thumbnail template-thumbnail-wide">Product</div>
        <div className="template-metadata">
          <span>Price</span><strong>$128</strong>
          <span>Stock</span><strong>In stock</strong>
        </div>
        <Button label="Add to cart" variant="primary" />
      </Stack>
    </Card>
  );
}

export function TemplateLoginSplitExample() {
  return (
    <div className="template-split">
      <Card maxWidth={220}>
        <Stack gap={3}>
          <Heading level={2}>Welcome back</Heading>
          <p>Manage your workspace</p>
          <Badge label="Secure" variant="green" />
        </Stack>
      </Card>
      <LoginCardBasicExample />
    </div>
  );
}

export function TemplateLoginSSOExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Login SSO</Heading>
          <p>Single sign-on options</p>
        </Stack>
        {['GitHub', 'Google', 'Okta'].map(provider => (
          <Button key={provider} label={`Continue with ${provider}`} variant="secondary" />
        ))}
      </Stack>
    </Card>
  );
}

export function TemplateIncidentConsoleExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Incident Console</Heading>
          <p>Incident response overview</p>
        </Stack>
        <div className="template-warning">
          <strong>Elevated latency</strong>
          <span>Checkout requests are above threshold.</span>
        </div>
        <div className="template-progress"><span /></div>
        <TemplateTableMarkup />
      </Stack>
    </Card>
  );
}

export function TemplateShellTopNavExample() {
  return (
    <div className="template-top-shell">
      <nav className="template-top-nav">
        <strong>Shell Top Nav</strong>
        <span>Dashboard</span>
        <span>Reports</span>
      </nav>
      <Card maxWidth={340}>
        <Stack gap={3}>
          <Heading level={2}>Content</Heading>
          <p>Top navigation shell</p>
        </Stack>
      </Card>
    </div>
  );
}

export function TemplateAIChatLandingExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Badge label="AI workspace" variant="blue" />
          <Heading level={2}>AI Chat Landing</Heading>
          <p>Launch an assistant session with starter prompts.</p>
        </Stack>
        <div className="template-prompt-grid">
          <span>Draft a release note</span>
          <span>Explain this diff</span>
          <span>Summarize incidents</span>
        </div>
        <Button label="Start chatting" variant="primary" />
      </Stack>
    </Card>
  );
}

export function TemplateCenteredHeroExample() {
  return (
    <Card maxWidth={460}>
      <Stack gap={4}>
        <div className="template-centered">
          <Badge label="Launch" variant="green" />
          <Heading level={2}>Centered Hero</Heading>
          <p>Build interfaces with Astryx primitives.</p>
        </div>
        <div className="template-toolbar template-centered-actions">
          <Button label="Get started" variant="primary" />
          <Button label="View docs" variant="secondary" />
        </div>
      </Stack>
    </Card>
  );
}

export function TemplateClassicGalleryExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Classic Gallery</Heading>
          <p>Editorial image collection</p>
        </Stack>
        <div className="template-gallery template-gallery-classic">
          {['Cover', 'Detail', 'Archive', 'Feature'].map(item => (
            <div className="template-thumbnail" key={item}>{item}</div>
          ))}
        </div>
      </Stack>
    </Card>
  );
}

export function TemplateContactFormExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Contact Form</Heading>
          <p>Collect message details.</p>
        </Stack>
        <TextInput label="Name" value="Ava" />
        <TextInput type="email" label="Email" value="ava@example.com" />
        <div className="template-editor-body">How can we help?</div>
        <Button label="Send message" variant="primary" />
      </Stack>
    </Card>
  );
}

export function TemplateDocumentationDesignExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Design Docs</Heading>
          <p>Principles, layout, and visual language.</p>
        </Stack>
        <div className="template-outline">
          <span>Principles</span>
          <span>Typography</span>
          <span>Motion</span>
        </div>
      </Stack>
    </Card>
  );
}

export function TemplateDocumentationTechnicalExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Technical Docs</Heading>
          <p>Install, configure, and ship.</p>
        </Stack>
        <div className="template-code-list">
          <code>npm install @astryxdesign/core</code>
          <code>import {'{'}Button{'}'} from '@astryxdesign/core'</code>
        </div>
      </Stack>
    </Card>
  );
}

export function TemplateGalleryHeroExample() {
  return (
    <Card maxWidth={460}>
      <Stack gap={4}>
        <div className="template-gallery-hero">
          <div className="template-thumbnail template-thumbnail-wide">Featured</div>
          <div>
            <Heading level={2}>Gallery Hero</Heading>
            <p>Feature a collection with supporting thumbnails.</p>
          </div>
        </div>
        <div className="template-gallery">
          {['01', '02', '03'].map(item => (
            <div className="template-thumbnail" key={item}>{item}</div>
          ))}
        </div>
      </Stack>
    </Card>
  );
}

export function TemplateTableGroupedExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Grouped Table</Heading>
          <p>Rows grouped by workflow stage</p>
        </Stack>
        <div className="template-grouped-table">
          <strong>Ready</strong>
          <TemplateTableMarkup />
          <strong>Review</strong>
          <div className="template-table-row" role="row">
            <span role="cell">Nova</span>
            <span role="cell">Blocked</span>
            <span role="cell">Ira</span>
          </div>
        </div>
      </Stack>
    </Card>
  );
}

export function TemplateLoginExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Login</Heading>
          <p>Standard account access flow.</p>
        </Stack>
        <TextInput type="email" label="Email" value="user@example.com" />
        <TextInput type="password" label="Password" value="" placeholder="Password" />
        <Button label="Continue" variant="primary" />
      </Stack>
    </Card>
  );
}

export function TemplateLibraryExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Library</Heading>
          <p>Saved content and collections.</p>
        </Stack>
        <div className="template-card-grid">
          {['Patterns', 'Assets', 'Guides', 'Examples'].map(item => (
            <div className="template-mini-card" key={item}>{item}</div>
          ))}
        </div>
      </Stack>
    </Card>
  );
}

export function TemplateIDEExample() {
  return (
    <Card maxWidth={460}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>IDE</Heading>
          <p>Workspace with files and editor.</p>
        </Stack>
        <div className="template-ide-grid">
          <div className="template-tree">
            <div>▾ app</div>
            <div className="template-tree-child">main.swift</div>
            <div>Package.swift</div>
          </div>
          <div className="template-code-list">
            <code>struct ContentView: View {'{'}</code>
            <code>  var body: some View {'{'} Text("Hello") {'}'}</code>
            <code>{'}'}</code>
          </div>
        </div>
      </Stack>
    </Card>
  );
}

export function TemplateKanbanBoardExample() {
  return (
    <Card maxWidth={460}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Kanban Board</Heading>
          <p>Cards organized by status.</p>
        </Stack>
        <div className="template-kanban">
          {['Todo', 'Doing', 'Done'].map(column => (
            <div className="template-mini-card" key={column}>
              <strong>{column}</strong>
              <span>Design task</span>
            </div>
          ))}
        </div>
      </Stack>
    </Card>
  );
}

export function TemplateTablePageChartExample() {
  return (
    <Card maxWidth={460}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Table Page Chart</Heading>
          <p>Analytics above tabular data.</p>
        </Stack>
        <div className="template-bars">
          <span style={{height: '36%'}} />
          <span style={{height: '68%'}} />
          <span style={{height: '52%'}} />
          <span style={{height: '84%'}} />
        </div>
        <TemplateTableMarkup />
      </Stack>
    </Card>
  );
}

export function TemplateMessagingShellExample() {
  return (
    <div className="template-shell">
      <aside className="template-side-nav">
        <strong>Messages</strong>
        <span>Ava</span>
        <span>Mina</span>
        <span>Kai</span>
      </aside>
      <Card maxWidth={300}>
        <Stack gap={3}>
          <Heading level={2}>Messaging</Heading>
          <div className="template-chat-user">Can you review this?</div>
          <div className="template-chat-assistant">Approved with one note.</div>
        </Stack>
      </Card>
    </div>
  );
}

export function TemplateMixedGalleryExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Mixed Gallery</Heading>
          <p>Mixed aspect media grid.</p>
        </Stack>
        <div className="template-mixed-gallery">
          <div className="template-thumbnail template-thumbnail-wide">Wide</div>
          <div className="template-thumbnail">Square</div>
          <div className="template-thumbnail">Detail</div>
        </div>
      </Stack>
    </Card>
  );
}

export function TemplateDetailPageExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Detail Page</Heading>
          <p>Record summary and metadata.</p>
        </Stack>
        <div className="template-metadata">
          <span>Status</span><strong>Active</strong>
          <span>Owner</span><strong>Ava</strong>
          <span>Updated</span><strong>Today</strong>
        </div>
        <Button label="Open record" variant="primary" />
      </Stack>
    </Card>
  );
}

export function TemplateTablePageHeatmapStatusExample() {
  return (
    <Card maxWidth={460}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Status Heatmap</Heading>
          <p>Operational state by region.</p>
        </Stack>
        <div className="template-heatmap">
          {['ok', 'warn', 'ok', 'bad', 'ok', 'warn', 'ok', 'ok'].map((state, index) => (
            <span className={`template-heatmap-cell template-heatmap-${state}`} key={`${state}-${index}`} />
          ))}
        </div>
        <TemplateTableMarkup />
      </Stack>
    </Card>
  );
}

export function TemplateDashboardPortfolioExample() {
  return (
    <Card maxWidth={460}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Portfolio Dashboard</Heading>
          <p>Portfolio allocation overview.</p>
        </Stack>
        <div className="template-metric-grid">
          <Badge label="Equity 48%" variant="blue" />
          <Badge label="Cash 12%" variant="neutral" />
          <Badge label="Yield 6.2%" variant="green" />
        </div>
        <TemplateTableMarkup />
      </Stack>
    </Card>
  );
}

export function TemplateTablePageExample() {
  return (
    <Card maxWidth={460}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Table Page</Heading>
          <p>Filters, actions, and data rows.</p>
        </Stack>
        <div className="template-toolbar">
          <Button label="Filter" variant="ghost" />
          <Button label="Export" variant="ghost" />
        </div>
        <TemplateTableMarkup />
      </Stack>
    </Card>
  );
}

export function TemplateSettingsDialogExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Settings Dialog</Heading>
          <p>Modal settings controls.</p>
        </Stack>
        <TextInput label="Workspace" value="Astryft" />
        <div className="template-toolbar">
          <Button label="Cancel" variant="ghost" />
          <Button label="Save" variant="primary" />
        </div>
      </Stack>
    </Card>
  );
}

export function TemplateSettingsFormExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Settings Form</Heading>
          <p>Profile and account preferences.</p>
        </Stack>
        <TextInput label="Display name" value="Astryft" />
        <TextInput type="email" label="Email" value="user@example.com" />
        <Button label="Save settings" variant="primary" />
      </Stack>
    </Card>
  );
}

export function TemplateShellNavExample() {
  return (
    <div className="template-top-shell">
      <nav className="template-top-nav">
        <strong>Shell Nav</strong>
        <span>Home</span>
        <span>Library</span>
        <span>Settings</span>
      </nav>
      <Card maxWidth={340}>
        <Stack gap={3}>
          <Heading level={2}>Workspace</Heading>
          <p>Navigation shell content.</p>
        </Stack>
      </Card>
    </div>
  );
}

export function TemplateTablePageShoeStoreHeatmapExample() {
  return (
    <Card maxWidth={460}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Shoe Store Heatmap</Heading>
          <p>Inventory by size and model.</p>
        </Stack>
        <div className="template-heatmap">
          {['warn', 'ok', 'ok', 'bad', 'warn', 'ok', 'ok', 'warn'].map((state, index) => (
            <span className={`template-heatmap-cell template-heatmap-${state}`} key={`${state}-${index}`} />
          ))}
        </div>
        <TemplateTableMarkup />
      </Stack>
    </Card>
  );
}

export function TemplateSideGalleryExample() {
  return (
    <div className="template-shell">
      <aside className="template-side-nav">
        <strong>Gallery</strong>
        <span>Featured</span>
        <span>Archive</span>
      </aside>
      <Card maxWidth={300}>
        <Stack gap={3}>
          <Heading level={2}>Side Gallery</Heading>
          <div className="template-gallery">
            <div className="template-thumbnail">A</div>
            <div className="template-thumbnail">B</div>
            <div className="template-thumbnail">C</div>
          </div>
        </Stack>
      </Card>
    </div>
  );
}

export function TemplateThemeShowcaseExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Theme Showcase</Heading>
          <p>Token surfaces across components.</p>
        </Stack>
        <div className="template-metric-grid">
          <Badge label="Primary" variant="blue" />
          <Badge label="Success" variant="success" />
          <Badge label="Warning" variant="warning" />
        </div>
        <Button label="Preview theme" variant="primary" />
      </Stack>
    </Card>
  );
}

export function TemplateFormTwoColumnExample() {
  return (
    <Card maxWidth={460}>
      <Stack gap={4}>
        <Stack gap={1}>
          <Heading level={2}>Two-column Form</Heading>
          <p>Paired fields for structured input.</p>
        </Stack>
        <div className="template-two-column">
          <TextInput label="First name" value="Ava" />
          <TextInput label="Last name" value="Stone" />
        </div>
        <TextInput type="email" label="Email" value="ava@example.com" />
        <Button label="Submit" variant="primary" />
      </Stack>
    </Card>
  );
}
export function ComponentAppShellExample() {
  return (
    <div className="component-shell">
      <nav className="template-top-nav">
        <strong>AppShell</strong>
        <span>Overview</span>
        <span>Reports</span>
      </nav>
      <div className="template-shell">
        <aside className="template-side-nav">
          <strong>Menu</strong>
          <span>Home</span>
          <span>Activity</span>
        </aside>
        <Card maxWidth={300}>
          <Stack gap={3}>
            <Heading level={2}>Workspace</Heading>
            <p>Primary app content region.</p>
          </Stack>
        </Card>
      </div>
    </div>
  );
}

export function ComponentAvatarExample() {
  return (
    <div className="component-avatar-row" aria-label="Avatar preview">
      <div className="component-avatar">AS</div>
      <div>
        <strong>Ava Stone</strong>
        <p>Online collaborator</p>
      </div>
    </div>
  );
}

export function ComponentCardExample() {
  return (
    <Card maxWidth={360}>
      <Stack gap={3}>
        <Badge label="Card" variant="neutral" />
        <Heading level={2}>Project summary</Heading>
        <p>Snapshot coverage and behavior transcripts are ready.</p>
      </Stack>
    </Card>
  );
}

export function ComponentCheckboxInputExample() {
  return (
    <fieldset className="fixture-fieldset">
      <legend>Checklist</legend>
      <label><input type="checkbox" defaultChecked readOnly /> Include visual QA</label>
      <p className="template-muted">Required promotion evidence.</p>
    </fieldset>
  );
}

export function ComponentCommandPaletteExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={3}>
        <TextInput label="Search commands" value="theme" placeholder="Search commands" />
        <div className="template-outline">
          <span>Open theme switcher <kbd>⌘K</kbd></span>
          <span>Capture current fixture <kbd>⌘⇧P</kbd></span>
        </div>
      </Stack>
    </Card>
  );
}

export function ComponentDropdownMenuExample() {
  return (
    <Card maxWidth={260}>
      <Stack gap={3}>
        <Button label="Actions" variant="secondary" />
        <div className="template-outline">
          <span>Rename</span>
          <span>Duplicate</span>
          <span className="template-muted">Archive</span>
        </div>
      </Stack>
    </Card>
  );
}

export function ComponentInputGroupExample() {
  return (
    <label className="fixture-field">
      Repository
      <div className="component-input-group">
        <span>https://</span>
        <input value="astryx" readOnly />
        <span>.swift</span>
      </div>
    </label>
  );
}

export function ComponentChatMessageListExample() {
  return (
    <Card maxWidth={420}>
      <Stack gap={3}>
        <div className="template-chat-system">Workspace synced</div>
        <div className="template-chat-user">Summarize the QA state</div>
        <div className="template-chat-assistant">Templates are implemented and component promotion is in progress.</div>
      </Stack>
    </Card>
  );
}

export function ComponentCodeBlockExample() {
  return (
    <pre className="component-code-block"><code>{`swift test --filter AstryftPhase3ContractTests
npm run site-inventory:validate`}</code></pre>
  );
}

export function ComponentAspectRatioExample() {
  return (
    <div className="component-aspect-ratio">
      <span>16:9 preview</span>
    </div>
  );
}

export function ComponentAvatarGroupExample() {
  return (
    <div className="component-avatar-stack" aria-label="Avatar group preview">
      <div className="component-avatar component-avatar-small">AS</div>
      <div className="component-avatar component-avatar-small">MK</div>
      <div className="component-avatar component-avatar-small">JL</div>
      <div className="component-avatar component-avatar-small component-avatar-overflow">+2</div>
    </div>
  );
}

export function ComponentAvatarGroupOverflowExample() {
  return <div className="component-avatar component-avatar-overflow">+4</div>;
}

export function ComponentAvatarStatusDotExample() {
  return (
    <div className="component-status-row">
      <span className="component-status-dot" />
      <span>Online</span>
    </div>
  );
}

export function ComponentBlockquoteExample() {
  return (
    <blockquote className="component-blockquote">
      <p>Design tokens keep every product surface coherent.</p>
      <cite>— Astryx system note</cite>
    </blockquote>
  );
}

export function ComponentButtonGroupExample() {
  return (
    <div className="component-button-group" role="group" aria-label="View mode">
      <Button label="Day" variant="secondary" />
      <Button label="Week" variant="primary" />
      <Button label="Month" variant="secondary" />
    </div>
  );
}

export function ComponentIconButtonExample() {
  return <button className="component-icon-button" aria-label="Save snapshot">⌘</button>;
}

export function ComponentToggleButtonExample() {
  return <button className="component-toggle-button" aria-pressed="true">Pinned</button>;
}

export function ComponentToggleButtonGroupExample() {
  return (
    <div className="component-button-group" role="group" aria-label="Density">
      <button className="component-toggle-button">Compact</button>
      <button className="component-toggle-button" aria-pressed="true">Comfortable</button>
      <button className="component-toggle-button">Expanded</button>
    </div>
  );
}

export function ComponentClickableCardExample() {
  return (
    <button className="component-card-button" aria-label="Open release card">
      <strong>Release card</strong>
      <span>Open component evidence</span>
    </button>
  );
}

export function ComponentSelectableCardExample() {
  return (
    <button className="component-card-button component-card-selected" aria-pressed="true" aria-label="Select team plan">
      <strong>Team plan</strong>
      <span>Selected workspace coverage</span>
    </button>
  );
}

export function ComponentCarouselExample() {
  return (
    <div className="component-carousel" aria-label="Carousel preview">
      <button aria-label="Previous item">‹</button>
      <div className="component-carousel-panel">Theme fixture</div>
      <button aria-label="Next item">›</button>
    </div>
  );
}

export function ComponentCitationExample() {
  return (
    <div className="component-citation">
      <strong>Astryx Snapshot Contract</strong>
      <span>Phase 7 evidence ledger</span>
      <small>Generated fixture coverage</small>
    </div>
  );
}

export function ComponentCodeInlineExample() {
  return <code className="component-inline-code">componentRouteCounts.byCoverage</code>;
}

export function ComponentCalendarExample() {
  return <div className="component-date-chip">July 2026</div>;
}

export function ComponentCheckboxListExample() {
  return (
    <fieldset className="fixture-fieldset component-list-control">
      <legend>Evidence checklist</legend>
      <label><input type="checkbox" defaultChecked readOnly /> Visual QA</label>
      <label><input type="checkbox" readOnly /> Behavior transcript</label>
      <label><input type="checkbox" defaultChecked readOnly /> Inventory row</label>
    </fieldset>
  );
}

export function ComponentCheckboxListItemExample() {
  return <label className="component-list-row"><input type="checkbox" defaultChecked readOnly /> Visual QA</label>;
}

export function ComponentDateInputExample() {
  return <TextInput label="Release date" value="Jul 15, 2026" placeholder="Select date" />;
}

export function ComponentDateRangeInputExample() {
  return (
    <label className="fixture-field">
      Sprint range
      <div className="component-input-group component-date-range">
        <input value="Jul 01, 2026" readOnly />
        <span>→</span>
        <input value="Jul 15, 2026" readOnly />
      </div>
    </label>
  );
}

export function ComponentDateTimeInputExample() {
  return <TextInput label="Review window" value="Jul 15, 2026, 9:30 PM" placeholder="Select date and time" />;
}

export function ComponentInputGroupTextExample() {
  return <span className="component-input-affix">https://</span>;
}

export function ComponentFileInputExample() {
  return (
    <label className="fixture-field">
      Upload
      <div className="component-input-group component-file-input">
        <span>evidence.json</span>
        <button>Choose file</button>
      </div>
    </label>
  );
}

export function ComponentNumberInputExample() {
  return <TextInput type="number" label="Routes promoted" value="47" placeholder="0" />;
}

export function ComponentRadioListItemExample() {
  return <label className="component-list-row"><input type="radio" defaultChecked readOnly /> Component batch</label>;
}

export function ComponentResizeHandleExample() {
  return <div className="component-resize-handle" role="separator" aria-label="Resize" />;
}

export function ComponentSegmentedControlExample() {
  return (
    <div className="component-segmented" role="tablist" aria-label="Density">
      <button>Compact</button>
      <button aria-selected="true">Comfortable</button>
      <button>Expanded</button>
    </div>
  );
}

export function ComponentSegmentedControlItemExample() {
  return <button className="component-segmented-item" aria-selected="true">Comfortable</button>;
}

export function ComponentMultiSelectorExample() {
  return <TextInput label="Teams" value="Design, QA" placeholder="Choose" />;
}

export function ComponentTimeInputExample() {
  return <TextInput label="Checkpoint time" value="9:30 PM" placeholder="Select time" />;
}

export function ComponentBreadcrumbItemExample() {
  return <nav className="component-breadcrumb" aria-label="Breadcrumb"><span>Astryft</span><span>/</span><strong>Snapshots</strong></nav>;
}

export function ComponentCommandPaletteEmptyExample() {
  return <div className="component-empty-box">No commands found</div>;
}

export function ComponentCommandPaletteInputExample() {
  return <TextInput label="Search commands" value="theme" placeholder="Search commands" />;
}

export function ComponentCommandPaletteItemExample() {
  return <div className="component-menu-row"><span>Open theme switcher</span><kbd>⌘K</kbd></div>;
}

export function ComponentCommandPaletteListExample() {
  return <div className="component-menu-list"><strong>Commands</strong><span>Open theme switcher</span><span>Capture current fixture</span></div>;
}

export function ComponentCommandPaletteGroupExample() {
  return <div className="component-menu-list"><strong>Commands</strong><span>Open theme switcher</span></div>;
}

export function ComponentCommandPaletteFooterExample() {
  return <div className="component-toolbar"><button>Run</button><button>Close</button></div>;
}

export function ComponentContextMenuItemExample() {
  return <div className="component-menu-row"><span>Copy link</span></div>;
}

export function ComponentDropdownMenuItemExample() {
  return <div className="component-menu-row" aria-selected="true"><span>Rename</span></div>;
}

export function ComponentDialogHeaderExample() {
  return <div className="component-dialog-header"><strong>Confirm promotion</strong><span>Evidence is ready.</span><button aria-label="Close">×</button></div>;
}

export function ComponentDividerExample() {
  return <div className="component-divider"><span /> <strong>Evidence</strong> <span /></div>;
}

export function ComponentFieldStatusExample() {
  return <div className="component-field-status">Evidence passed.</div>;
}

export function ComponentFieldLabelExample() {
  return <label className="component-field-label">Repository <span>· Required</span></label>;
}

export function ComponentFieldExample() {
  return <label className="fixture-field">Repository<TextInput label="Repository" value="astryx-swift" placeholder="repo" /></label>;
}

export function ComponentHeadingExample() {
  return <Heading level={2}>Component evidence</Heading>;
}

export function ComponentIconExample() {
  return <span className="component-icon-glyph" aria-label="Icon">◆</span>;
}

export function ComponentItemExample() {
  return <div className="component-item-row"><div><strong>Snapshot row</strong><span>Visual QA passed</span></div><Badge label="OK" variant="success" /></div>;
}

export function ComponentCenterExample() {
  return <div className="component-center-box"><span>Centered</span></div>;
}

export function ComponentFormLayoutExample() {
  return <div className="component-two-grid"><TextInput label="First" value="Ava" /><TextInput label="Last" value="Stone" /></div>;
}

export function ComponentGridExample() {
  return <div className="component-two-grid"><span>A</span><span>B</span><span>C</span><span>D</span></div>;
}

export function ComponentGridSpanExample() {
  return <div className="component-two-grid"><span className="component-span-two">Full width row</span><span>A</span><span>B</span></div>;
}

export function ComponentHStackExample() {
  return <div className="component-hstack"><Badge label="One" variant="neutral" /><Badge label="Two" variant="warning" /><Badge label="Three" variant="success" /></div>;
}

export function ComponentVStackExample() {
  return <div className="component-vstack"><Badge label="One" variant="neutral" /><Badge label="Two" variant="warning" /><Badge label="Three" variant="success" /></div>;
}

export function ComponentSectionExample() {
  return <section className="component-section-box"><strong>Section</strong><span>Muted evidence group</span></section>;
}

export function ComponentStackItemExample() {
  return <div className="component-stack-item">Growing stack item</div>;
}

export function ComponentLinkExample() {
  return <a className="component-link" href="https://example.com">Open evidence</a>;
}

export function ComponentListItemExample() {
  return <div className="component-list-item"><strong>Build completed</strong><span>Snapshot generator finished.</span></div>;
}

export function ComponentMarkdownExample() {
  return <div className="component-markdown"><h2>Release notes</h2><p>Token aliases are ready.</p><p>• Visual QA passed</p></div>;
}

export function ComponentMetadataListExample() {
  return <dl className="component-metadata"><dt>Status</dt><dd>Passed</dd><dt>Routes</dt><dd>87</dd></dl>;
}

export function ComponentMetadataListItemExample() {
  return <div className="component-metadata-row"><span>Status</span><strong>Passed</strong></div>;
}

export function ComponentMoreMenuExample() {
  return <div className="component-menu-list"><strong>More</strong><span>Rename</span><span>Archive</span></div>;
}

export function ComponentMobileNavExample() {
  return <nav className="component-mobile-nav"><strong>Menu</strong><span>Overview</span><span>Components</span></nav>;
}

export function ComponentMobileNavToggleExample() {
  return <button className="component-icon-button" aria-label="Menu">☰</button>;
}

export function ComponentNavHeadingMenuExample() {
  return <div className="component-menu-row"><strong>Products</strong><span>Components</span></div>;
}

export function ComponentNavIconExample() {
  return <span className="component-icon-glyph" aria-label="Home">⌂</span>;
}

export function ComponentSideNavExample() {
  return <nav className="component-side-nav"><strong>Components</strong><span className="selected">Inputs</span><span>Navigation</span></nav>;
}

export function ComponentSideNavCollapseButtonExample() {
  return <button className="component-icon-button" aria-label="Collapse navigation">⇤</button>;
}

export function ComponentSideNavHeadingExample() {
  return <strong className="component-nav-heading">Components</strong>;
}

export function ComponentSideNavItemExample() {
  return <span className="component-nav-item selected">Inputs</span>;
}

export function ComponentSideNavSectionExample() {
  return <div className="component-side-nav"><strong>Components</strong><span>Inputs</span><span>Navigation</span></div>;
}

export function ComponentTopNavExample() {
  return <nav className="component-top-nav"><strong>Astryft</strong><span className="selected">Components</span><span>Docs</span></nav>;
}

export function ComponentTopNavHeadingExample() {
  return <strong className="component-nav-heading">Astryft</strong>;
}

export function ComponentTopNavItemExample() {
  return <span className="component-nav-item selected">Components</span>;
}

export function ComponentTopNavMegaMenuExample() {
  return <div className="component-mega-menu"><strong>Components</strong><span>Inputs and navigation primitives</span><strong>Templates</strong><span>Application layouts</span></div>;
}

export function ComponentTopNavMegaMenuFeaturedCardExample() {
  return <div className="component-feature-card"><strong>Featured</strong><span>Snapshot parity batch</span></div>;
}

export function ComponentTopNavMegaMenuItemExample() {
  return <div className="component-list-item"><strong>Components</strong><span>Inputs and navigation primitives</span></div>;
}

export function ComponentTopNavMenuExample() {
  return <div className="component-menu-row"><strong>Resources</strong><span>Docs</span></div>;
}

export function ComponentOutlineExample() {
  return <div className="component-outline-list"><strong>Overview</strong><span>Components</span><span>Templates</span></div>;
}

export function ComponentOverflowListExample() {
  return <div className="component-hstack"><Badge label="Design" variant="neutral" /><Badge label="QA" variant="neutral" /><Badge label="+2" variant="neutral" /></div>;
}

export function ComponentThumbnailExample() {
  return <div className="component-thumbnail-box">Preview</div>;
}

export function ComponentTimestampExample() {
  return <time className="component-date-chip">Jul 16, 2026</time>;
}

export function ComponentStatusDotExample() {
  return <span className="component-status-row"><span className="component-status-dot" />Passed</span>;
}

export function ComponentTabExample() {
  return <span className="component-nav-item selected">Overview</span>;
}

export function ComponentTabMenuExample() {
  return <div className="component-segmented"><button aria-selected="true">Overview</button><button>Details</button><button>QA</button></div>;
}

export function ComponentTextExample() {
  return <p className="component-text-line">Supporting text for the evidence row.</p>;
}

export function ComponentToolbarExample() {
  return <div className="component-toolbar"><button>Run</button><button>Export</button><button>Close</button></div>;
}

export function ComponentChatMessageMetadataExample() {
  return <div className="component-chat-meta"><strong>Astryx</strong><time>Jul 16, 2026</time></div>;
}

export function ComponentChatToolCallsExample() {
  return <div className="component-chat-tools"><span>search: running</span><span>snapshot: passed</span></div>;
}

export function ComponentChatTokenizedTextExample() {
  return <p className="component-chat-text">Promote <mark>@component</mark> evidence.</p>;
}

export function ComponentChatMessageBubbleExample() {
  return <div className="component-chat-bubble assistant">Visual QA evidence is ready.</div>;
}

export function ComponentChatSystemMessageExample() {
  return <div className="component-chat-system">System checkpoint saved.</div>;
}

export function ComponentChatMessageExample() {
  return <div className="component-chat-message"><div className="component-chat-bubble user">Proceed with partial parts.</div><div className="component-chat-meta"><strong>User</strong><time>9:30 PM</time></div></div>;
}

export function ComponentChatComposerInputExample() {
  return <textarea className="component-chat-input" aria-label="Message" value="Ship the next batch" readOnly />;
}

export function ComponentChatComposerTokenElementExample() {
  return <span className="component-token">@snapshot</span>;
}

export function ComponentChatSendButtonExample() {
  return <button className="component-chat-send">Send</button>;
}

export function ComponentChatDictationButtonExample() {
  return <button className="component-icon-button" aria-label="Start dictation">Mic</button>;
}

export function ComponentChatComposerExample() {
  return <div className="component-chat-composer"><div><span className="component-token">@snapshot</span><span className="component-token">@visual</span></div><textarea aria-label="Message" value="Promote renderables" readOnly /><button>Send</button></div>;
}

export function ComponentChatComposerDrawerExample() {
  return <div className="component-drawer"><strong>Composer drawer</strong><span>Attach context and citations.</span></div>;
}

export function ComponentChatLayoutScrollButtonExample() {
  return <button className="component-icon-button" aria-label="Scroll">↓</button>;
}

export function ComponentChatLayoutExample() {
  return <div className="component-chat-layout"><div className="component-chat-bubble assistant">Evidence batch rendered.</div><div className="component-chat-bubble user">Proceed.</div><div className="component-chat-composer"><textarea aria-label="Message" value="Next batch" readOnly /><button>Send</button></div></div>;
}

export function ComponentCollapsibleGroupExample() {
  return <div className="component-collapsible-group"><details open><summary>Visual evidence</summary><p>All theme pairs passed.</p></details><details><summary>Behavior evidence</summary><p>Fixture transcript captured.</p></details></div>;
}

export function ComponentContextMenuExample() {
  return <div className="component-menu-list"><strong>Actions</strong><span>Copy link</span><span className="selected">Promote</span><span>Archive</span></div>;
}

export function ComponentDialogExample() {
  return <div className="component-dialog-card"><strong>Confirm promotion</strong><p>Renderables have visual and behavior evidence.</p><div><button>Cancel</button><button>Promote</button></div></div>;
}

export function ComponentHoverCardExample() {
  return <div className="component-hover-card"><strong>Evidence</strong><span>React-vs-Swift visual QA passed.</span></div>;
}

export function ComponentLayoutExample() {
  return <div className="component-layout"><header>Header</header><main>Content region</main><aside>Panel</aside><footer>Footer</footer></div>;
}

export function ComponentLayoutHeaderExample() {
  return <header className="component-layout-region">Header region</header>;
}

export function ComponentLayoutContentExample() {
  return <main className="component-layout-region">Primary content region</main>;
}

export function ComponentLayoutPanelExample() {
  return <aside className="component-layout-panel">Inspector panel</aside>;
}

export function ComponentLayoutFooterExample() {
  return <footer className="component-layout-region">Footer region</footer>;
}

export function ComponentLightboxExample() {
  return <div className="component-lightbox"><div className="component-thumbnail-box">Preview</div></div>;
}

export function ComponentOverlayExample() {
  return <div className="component-overlay"><div className="component-dialog-card"><strong>Overlay content</strong><p>Dimmed surface evidence.</p></div></div>;
}

export function ComponentPowerSearchExample() {
  return <div className="component-power-search"><input aria-label="Search" value="theme" readOnly /><div><span>Status: passed</span><span>Type: component</span></div></div>;
}

export function ComponentSelectorOptionExample() {
  return <div className="component-selector-option" aria-selected="true"><strong>Neutral light</strong><span>Default baseline</span></div>;
}

export function ComponentTableCellExample() {
  return <div className="component-table-cell">118 implemented</div>;
}

export function ComponentTableHeaderCellExample() {
  return <div className="component-table-header">Coverage ↓</div>;
}

export function ComponentTableRowExample() {
  return <div className="component-table-row"><span>Layout</span><span>Implemented</span><span>Passed</span></div>;
}

export function ComponentTokenExample() {
  return <span className="component-token">visual-qa</span>;
}

export function ComponentTokenizerExample() {
  return <div className="component-tokenizer"><span className="component-token">visual</span><span className="component-token">behavior</span><input aria-label="Token input" value="parity" readOnly /></div>;
}

export function ComponentTreeListExample() {
  return <div className="component-tree-list"><strong>Components</strong><span>Layout</span><span className="child">Panel</span><span>Chat</span></div>;
}

export function ComponentBaseTypeaheadExample() {
  return <div className="component-typeahead"><input aria-label="Search" value="lay" readOnly /><span>Layout</span><span>LayoutPanel</span></div>;
}

export function ComponentTypeaheadExample() {
  return <label className="component-typeahead-label">Component<div className="component-typeahead"><input aria-label="Component" value="type" readOnly /><span>Typeahead</span><span>TypeaheadItem</span></div></label>;
}

export function ComponentTypeaheadItemExample() {
  return <div className="component-typeahead-item">TypeaheadItem</div>;
}

export function ComponentVisuallyHiddenExample() {
  return <div className="component-visually-hidden-demo"><span className="component-visible-label">Visible label</span><span className="component-sr-only">Screen reader evidence</span></div>;
}

export const reactExamples = {
  'button-primary': ButtonPrimaryExample,
  'badge-warning': BadgeWarningExample,
  'text-input-error': TextInputErrorExample,
  'login-card-basic': LoginCardBasicExample,
  'alert-dialog-warning': AlertDialogWarningExample,
  'banner-info': BannerInfoExample,
  'breadcrumbs-project': BreadcrumbsProjectExample,
  'collapsible-details': CollapsibleDetailsExample,
  'empty-state-inbox': EmptyStateInboxExample,
  'kbd-shortcut': KbdShortcutExample,
  'list-activity': ListActivityExample,
  'pagination-middle': PaginationMiddleExample,
  'popover-help': PopoverHelpExample,
  'progress-bar-upload': ProgressBarUploadExample,
  'radio-list-plan': RadioListPlanExample,
  'selector-region': SelectorRegionExample,
  'skeleton-card': SkeletonCardExample,
  'slider-volume': SliderVolumeExample,
  'spinner-loading': SpinnerLoadingExample,
  'switch-notifications': SwitchNotificationsExample,
  'tab-list-settings': TabListSettingsExample,
  'table-invoices': TableInvoicesExample,
  'text-area-comment': TextAreaCommentExample,
  'toast-success': ToastSuccessExample,
  'tooltip-save': TooltipSaveExample,
  'component-app-shell': ComponentAppShellExample,
  'component-avatar': ComponentAvatarExample,
  'component-card': ComponentCardExample,
  'component-checkbox-input': ComponentCheckboxInputExample,
  'component-command-palette': ComponentCommandPaletteExample,
  'component-dropdown-menu': ComponentDropdownMenuExample,
  'component-input-group': ComponentInputGroupExample,
  'component-chat-message-list': ComponentChatMessageListExample,
  'component-code-block': ComponentCodeBlockExample,
  'component-aspect-ratio': ComponentAspectRatioExample,
  'component-code-inline': ComponentCodeInlineExample,
  'component-time-input': ComponentTimeInputExample,
  'component-stack-item': ComponentStackItemExample,
  'component-toolbar': ComponentToolbarExample,
  'component-text': ComponentTextExample,
  'component-tab-menu': ComponentTabMenuExample,
  'component-tab': ComponentTabExample,
  'component-status-dot': ComponentStatusDotExample,
  'component-timestamp': ComponentTimestampExample,
  'component-thumbnail': ComponentThumbnailExample,
  'component-overflow-list': ComponentOverflowListExample,
  'component-outline': ComponentOutlineExample,
  'component-top-nav-menu': ComponentTopNavMenuExample,
  'component-top-nav-mega-menu-item': ComponentTopNavMegaMenuItemExample,
  'component-top-nav-mega-menu-featured-card': ComponentTopNavMegaMenuFeaturedCardExample,
  'component-top-nav-mega-menu': ComponentTopNavMegaMenuExample,
  'component-top-nav-item': ComponentTopNavItemExample,
  'component-top-nav-heading': ComponentTopNavHeadingExample,
  'component-top-nav': ComponentTopNavExample,
  'component-side-nav-section': ComponentSideNavSectionExample,
  'component-side-nav-item': ComponentSideNavItemExample,
  'component-side-nav-heading': ComponentSideNavHeadingExample,
  'component-side-nav-collapse-button': ComponentSideNavCollapseButtonExample,
  'component-side-nav': ComponentSideNavExample,
  'component-nav-icon': ComponentNavIconExample,
  'component-nav-heading-menu': ComponentNavHeadingMenuExample,
  'component-mobile-nav-toggle': ComponentMobileNavToggleExample,
  'component-mobile-nav': ComponentMobileNavExample,
  'component-more-menu': ComponentMoreMenuExample,
  'component-metadata-list-item': ComponentMetadataListItemExample,
  'component-metadata-list': ComponentMetadataListExample,
  'component-markdown': ComponentMarkdownExample,
  'component-list-item': ComponentListItemExample,
  'component-link': ComponentLinkExample,
  'component-section': ComponentSectionExample,
  'component-vstack': ComponentVStackExample,
  'component-hstack': ComponentHStackExample,
  'component-grid-span': ComponentGridSpanExample,
  'component-grid': ComponentGridExample,
  'component-form-layout': ComponentFormLayoutExample,
  'component-center': ComponentCenterExample,
  'component-item': ComponentItemExample,
  'component-icon': ComponentIconExample,
  'component-heading': ComponentHeadingExample,
  'component-field': ComponentFieldExample,
  'component-field-label': ComponentFieldLabelExample,
  'component-field-status': ComponentFieldStatusExample,
  'component-divider': ComponentDividerExample,
  'component-dialog-header': ComponentDialogHeaderExample,
  'component-dropdown-menu-item': ComponentDropdownMenuItemExample,
  'component-context-menu-item': ComponentContextMenuItemExample,
  'component-command-palette-footer': ComponentCommandPaletteFooterExample,
  'component-command-palette-group': ComponentCommandPaletteGroupExample,
  'component-command-palette-list': ComponentCommandPaletteListExample,
  'component-command-palette-item': ComponentCommandPaletteItemExample,
  'component-command-palette-input': ComponentCommandPaletteInputExample,
  'component-command-palette-empty': ComponentCommandPaletteEmptyExample,
  'component-breadcrumb-item': ComponentBreadcrumbItemExample,
  'component-multi-selector': ComponentMultiSelectorExample,
  'component-segmented-control-item': ComponentSegmentedControlItemExample,
  'component-segmented-control': ComponentSegmentedControlExample,
  'component-resize-handle': ComponentResizeHandleExample,
  'component-radio-list-item': ComponentRadioListItemExample,
  'component-number-input': ComponentNumberInputExample,
  'component-file-input': ComponentFileInputExample,
  'component-input-group-text': ComponentInputGroupTextExample,
  'component-date-time-input': ComponentDateTimeInputExample,
  'component-date-range-input': ComponentDateRangeInputExample,
  'component-date-input': ComponentDateInputExample,
  'component-checkbox-list-item': ComponentCheckboxListItemExample,
  'component-checkbox-list': ComponentCheckboxListExample,
  'component-calendar': ComponentCalendarExample,
  'component-citation': ComponentCitationExample,
  'component-carousel': ComponentCarouselExample,
  'component-selectable-card': ComponentSelectableCardExample,
  'component-clickable-card': ComponentClickableCardExample,
  'component-toggle-button-group': ComponentToggleButtonGroupExample,
  'component-toggle-button': ComponentToggleButtonExample,
  'component-icon-button': ComponentIconButtonExample,
  'component-button-group': ComponentButtonGroupExample,
  'component-blockquote': ComponentBlockquoteExample,
  'component-avatar-status-dot': ComponentAvatarStatusDotExample,
  'component-avatar-group-overflow': ComponentAvatarGroupOverflowExample,
  'component-avatar-group': ComponentAvatarGroupExample,
  'component-visually-hidden': ComponentVisuallyHiddenExample,
  'component-typeahead-item': ComponentTypeaheadItemExample,
  'component-typeahead': ComponentTypeaheadExample,
  'component-base-typeahead': ComponentBaseTypeaheadExample,
  'component-tree-list': ComponentTreeListExample,
  'component-tokenizer': ComponentTokenizerExample,
  'component-token': ComponentTokenExample,
  'component-table-row': ComponentTableRowExample,
  'component-table-header-cell': ComponentTableHeaderCellExample,
  'component-table-cell': ComponentTableCellExample,
  'component-selector-option': ComponentSelectorOptionExample,
  'component-power-search': ComponentPowerSearchExample,
  'component-overlay': ComponentOverlayExample,
  'component-lightbox': ComponentLightboxExample,
  'component-layout-footer': ComponentLayoutFooterExample,
  'component-layout-panel': ComponentLayoutPanelExample,
  'component-layout-content': ComponentLayoutContentExample,
  'component-layout-header': ComponentLayoutHeaderExample,
  'component-layout': ComponentLayoutExample,
  'component-hover-card': ComponentHoverCardExample,
  'component-dialog': ComponentDialogExample,
  'component-context-menu': ComponentContextMenuExample,
  'component-collapsible-group': ComponentCollapsibleGroupExample,
  'component-chat-layout': ComponentChatLayoutExample,
  'component-chat-layout-scroll-button': ComponentChatLayoutScrollButtonExample,
  'component-chat-composer-drawer': ComponentChatComposerDrawerExample,
  'component-chat-composer': ComponentChatComposerExample,
  'component-chat-dictation-button': ComponentChatDictationButtonExample,
  'component-chat-send-button': ComponentChatSendButtonExample,
  'component-chat-composer-token-element': ComponentChatComposerTokenElementExample,
  'component-chat-composer-input': ComponentChatComposerInputExample,
  'component-chat-message': ComponentChatMessageExample,
  'component-chat-system-message': ComponentChatSystemMessageExample,
  'component-chat-message-bubble': ComponentChatMessageBubbleExample,
  'component-chat-tokenized-text': ComponentChatTokenizedTextExample,
  'component-chat-tool-calls': ComponentChatToolCallsExample,
  'component-chat-message-metadata': ComponentChatMessageMetadataExample,
  'template-login-card': TemplateLoginCardExample,
  'template-dashboard': TemplateDashboardExample,
  'template-ai-chat': TemplateAIChatExample,
  'template-file-explorer': TemplateFileExplorerExample,
  'template-product-gallery': TemplateProductGalleryExample,
  'template-settings-sidebar': TemplateSettingsSidebarExample,
  'template-shell-side-nav': TemplateShellSideNavExample,
  'template-table': TemplateTableExample,
  'template-documentation': TemplateDocumentationExample,
  'template-editor': TemplateEditorExample,
  'template-payment-form': TemplatePaymentFormExample,
  'template-product-detail': TemplateProductDetailExample,
  'template-login-split': TemplateLoginSplitExample,
  'template-login-sso': TemplateLoginSSOExample,
  'template-incident-console': TemplateIncidentConsoleExample,
  'template-shell-top-nav': TemplateShellTopNavExample,
  'template-ai-chat-landing': TemplateAIChatLandingExample,
  'template-centered-hero': TemplateCenteredHeroExample,
  'template-classic-gallery': TemplateClassicGalleryExample,
  'template-contact-form': TemplateContactFormExample,
  'template-documentation-design': TemplateDocumentationDesignExample,
  'template-documentation-technical': TemplateDocumentationTechnicalExample,
  'template-gallery-hero': TemplateGalleryHeroExample,
  'template-table-grouped': TemplateTableGroupedExample,
  'template-login': TemplateLoginExample,
  'template-library': TemplateLibraryExample,
  'template-ide': TemplateIDEExample,
  'template-kanban-board': TemplateKanbanBoardExample,
  'template-table-page-chart': TemplateTablePageChartExample,
  'template-messaging-shell': TemplateMessagingShellExample,
  'template-mixed-gallery': TemplateMixedGalleryExample,
  'template-detail-page': TemplateDetailPageExample,
  'template-table-page-heatmap-status': TemplateTablePageHeatmapStatusExample,
  'template-dashboard-portfolio': TemplateDashboardPortfolioExample,
  'template-table-page': TemplateTablePageExample,
  'template-settings-dialog': TemplateSettingsDialogExample,
  'template-settings-form': TemplateSettingsFormExample,
  'template-shell-nav': TemplateShellNavExample,
  'template-table-page-shoe-store-heatmap': TemplateTablePageShoeStoreHeatmapExample,
  'template-side-gallery': TemplateSideGalleryExample,
  'template-theme-showcase': TemplateThemeShowcaseExample,
  'template-form-two-column': TemplateFormTwoColumnExample,
};
