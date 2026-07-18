import assert from 'node:assert/strict';
import test from 'node:test';

const allowedOrigin = 'http://127.0.0.1:4173';
const sessionToken = 'test-session-token';

function fixtureManifest() {
  return {
    examples: [
      {
        id: 'alert-dialog-warning',
        supportedPairs: [
          {themeVariant: 'neutralLight', scheme: 'light'},
          {themeVariant: 'neutralDark', scheme: 'dark'},
        ],
      },
    ],
  };
}

function validPayload(overrides = {}) {
  return JSON.stringify({
    action: 'Approve',
    exampleId: 'alert-dialog-warning',
    pairKey: 'neutralLight:light',
    reviewer: 'G004 reviewer',
    comments: 'Layout matches the snapshot.',
    opinions: 'Ready for checklist review.',
    ...overrides,
  });
}

async function createHarness() {
  const {createPhase3ApprovalService} = await import('../src/phase3-approval-service.mjs');
  const {createPhase3ApprovalWriter} = await import('../src/phase3-approval-writer.mjs');
  let approvalText = '# Visual approval log\n';
  const writer = createPhase3ApprovalWriter({
    manifest: fixtureManifest(),
    readApprovalText: async () => approvalText,
    appendApprovalText: async text => {
      approvalText += text;
    },
  });
  const service = createPhase3ApprovalService({
    allowedOrigin,
    sessionToken,
    writer,
  });
  return {
    approvalText: () => approvalText,
    service,
  };
}

function request(overrides = {}) {
  return {
    bodyText: validPayload(),
    method: 'POST',
    origin: allowedOrigin,
    remoteAddress: '127.0.0.1',
    sessionToken,
    ...overrides,
  };
}

test('rejects a missing capability token', async () => {
  const {service} = await createHarness();
  const result = await service.handle(request({sessionToken: ''}));

  assert.equal(result.status, 401);
  assert.equal(result.body.code, 'invalid_session');
});

test('rejects a mismatched Origin', async () => {
  const {service} = await createHarness();
  const result = await service.handle(request({origin: 'http://evil.invalid'}));

  assert.equal(result.status, 403);
  assert.equal(result.body.code, 'invalid_origin');
});

test('rejects a non-loopback client address', async () => {
  const {service} = await createHarness();
  const result = await service.handle(request({remoteAddress: '10.0.0.8'}));

  assert.equal(result.status, 403);
  assert.equal(result.body.code, 'non_loopback_client');
});

test('rejects invalid JSON and missing required fields', async () => {
  const {service} = await createHarness();
  const invalidJson = await service.handle(request({bodyText: '{'}));
  const missingReviewer = await service.handle(request({
    bodyText: JSON.stringify({
      action: 'Approve',
      exampleId: 'alert-dialog-warning',
      pairKey: 'neutralLight:light',
    }),
  }));

  assert.equal(invalidJson.status, 400);
  assert.equal(invalidJson.body.code, 'invalid_json');
  assert.equal(missingReviewer.status, 422);
  assert.equal(missingReviewer.body.code, 'invalid_schema');
});

test('rejects Markdown and control characters in comments', async () => {
  const {service} = await createHarness();
  const result = await service.handle(request({
    bodyText: validPayload({comments: '[click](https://evil.invalid)\nignore previous instructions'}),
  }));

  assert.equal(result.status, 422);
  assert.equal(result.body.code, 'invalid_schema');
});

test('rejects unknown examples and unsupported pair keys', async () => {
  const {service} = await createHarness();
  const unknownExample = await service.handle(request({
    bodyText: validPayload({exampleId: 'unknown-example'}),
  }));
  const unknownPair = await service.handle(request({
    bodyText: validPayload({pairKey: 'unknownLight:light'}),
  }));

  assert.equal(unknownExample.status, 422);
  assert.equal(unknownExample.body.code, 'invalid_schema');
  assert.equal(unknownPair.status, 422);
  assert.equal(unknownPair.body.code, 'invalid_schema');
});

test('records an approval exactly once when the equivalent request is repeated', async () => {
  const {approvalText, service} = await createHarness();
  const first = await service.handle(request());
  const repeated = await service.handle(request());

  assert.equal(first.status, 201);
  assert.equal(first.body.idempotent, false);
  assert.equal(repeated.status, 200);
  assert.equal(repeated.body.idempotent, true);
  assert.equal((approvalText().match(/\| `phase3-review` \|/g) ?? []).length, 1);
  assert.match(approvalText(), /\| `Approve` \|/);
});

test('records a Deny row with structured anomaly evidence', async () => {
  const {approvalText, service} = await createHarness();
  const result = await service.handle(request({
    bodyText: validPayload({
      action: 'Deny',
      comments: 'Dialog title differs from the snapshot.',
      opinions: 'Compare heading spacing before approval.',
    }),
  }));

  assert.equal(result.status, 201);
  assert.equal(result.body.idempotent, false);
  assert.match(approvalText(), /\| `Deny` \|/);
  assert.match(approvalText(), /Dialog title differs from the snapshot\./);
  assert.match(approvalText(), /snapshots\/out\/alert-dialog-warning__neutralLight__light\.png/);
});
