import React from 'react';
import {Badge, Button, Card, Heading, Link, Stack, TextInput} from '@astryxdesign/core';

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

export const reactExamples = {
  'button-primary': ButtonPrimaryExample,
  'badge-warning': BadgeWarningExample,
  'text-input-error': TextInputErrorExample,
  'login-card-basic': LoginCardBasicExample,
};
