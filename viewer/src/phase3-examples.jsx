import React from 'react';
import {
  AlertDialog,
  Banner,
  BreadcrumbItem,
  Breadcrumbs,
  Button,
  Card,
  Collapsible,
  EmptyState,
  Kbd,
  List,
  ListItem,
  Pagination,
  ProgressBar,
  Skeleton,
  Spinner,
  Switch,
  Tab,
  TabList,
  TextArea,
} from '@astryxdesign/core';

const noOp = () => {};

export function AlertDialogWarningExample() {
  return <AlertDialog isOpen isInline onOpenChange={noOp} title="Discard draft?" description="Unsaved invoice changes will be lost." actionLabel="Discard" onAction={noOp} />;
}

export function BannerInfoExample() {
  return <Banner status="info" title="Sync complete" description="All workspace changes are up to date." />;
}

export function BreadcrumbsProjectExample() {
  return (
    <Breadcrumbs>
      <BreadcrumbItem href="/projects">Projects</BreadcrumbItem>
      <BreadcrumbItem href="/projects/astryft">Astryft</BreadcrumbItem>
      <BreadcrumbItem isCurrent>Snapshots</BreadcrumbItem>
    </Breadcrumbs>
  );
}

export function CollapsibleDetailsExample() {
  return <Collapsible trigger="Release notes" defaultIsOpen>Token aliases and component fixtures are ready for review.</Collapsible>;
}

export function EmptyStateInboxExample() {
  return <EmptyState title="No messages" description="New alerts will appear here." actions={<Button label="Refresh" variant="primary" />} />;
}

export function KbdShortcutExample() {
  return <Kbd keys="mod+k" />;
}

export function ListActivityExample() {
  return (
    <List>
      <ListItem label="Build completed" description="Snapshot generator finished." />
      <ListItem label="Review requested" description="Phase 3 examples are ready." />
    </List>
  );
}

export function PaginationMiddleExample() {
  return <Pagination page={3} totalPages={8} onChange={noOp} />;
}

export function PopoverHelpExample() {
  return (
    <Card maxWidth={300}>
      <strong>Theme pairs</strong>
      <p>Each example renders in every valid pair.</p>
    </Card>
  );
}

export function ProgressBarUploadExample() {
  return <ProgressBar value={7} max={10} label="Uploading snapshots" hasValueLabel />;
}

export function RadioListPlanExample() {
  return (
    <fieldset className="fixture-fieldset">
      <legend>Plan</legend>
      <label><input type="radio" name="plan" readOnly /> Starter</label>
      <label><input type="radio" name="plan" defaultChecked readOnly /> Pro</label>
      <label><input type="radio" name="plan" readOnly /> Team</label>
    </fieldset>
  );
}

export function SelectorRegionExample() {
  return (
    <label className="fixture-field">
      Region
      <select value="nrt" onChange={noOp}>
        <option value="iad">US East</option>
        <option value="nrt">Tokyo</option>
        <option value="fra">Frankfurt</option>
      </select>
    </label>
  );
}

export function SkeletonCardExample() {
  return (
    <div className="fixture-skeleton" aria-label="Loading card">
      <Skeleton width="180px" height="14px" />
      <Skeleton width="180px" height="14px" />
      <Skeleton width="180px" height="14px" />
    </div>
  );
}

export function SliderVolumeExample() {
  return (
    <label className="fixture-field">
      Volume
      <input type="range" min="0" max="100" value="42" readOnly />
    </label>
  );
}

export function SpinnerLoadingExample() {
  return <Spinner label="Loading" />;
}

export function SwitchNotificationsExample() {
  return <Switch label="Email notifications" value={true} onChange={noOp} />;
}

export function TabListSettingsExample() {
  return (
    <TabList value="billing" onChange={noOp} aria-label="Settings">
      <Tab value="profile" label="Profile" />
      <Tab value="billing" label="Billing" />
      <Tab value="team" label="Team" />
    </TabList>
  );
}

export function TableInvoicesExample() {
  return (
    <table className="fixture-table">
      <thead><tr><th>Invoice</th><th>Status</th><th>Total</th></tr></thead>
      <tbody>
        <tr><td>Q1</td><td>Paid</td><td>$240</td></tr>
        <tr><td>Q2</td><td>Open</td><td>$320</td></tr>
      </tbody>
    </table>
  );
}

export function TextAreaCommentExample() {
  return <TextArea label="Comment" value="Looks ready for approval." rows={3} maxLength={120} onChange={noOp} />;
}

export function ToastSuccessExample() {
  return (
    <div className="fixture-toast-success" role="status">
      <span aria-hidden="true">✓</span>
      <div>
        <strong>Saved</strong>
        <p>Snapshot manifest updated.</p>
      </div>
    </div>
  );
}

export function TooltipSaveExample() {
  return <div className="fixture-tooltip" role="tooltip">Save changes</div>;
}
