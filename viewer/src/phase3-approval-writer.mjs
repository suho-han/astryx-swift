const PHASE3_HEADING = '## Phase 3 local review records';
const PHASE3_TABLE = [
  '| Record | Example ID | Pair | Action | Reviewer | Comments | Opinions | Structured evidence |',
  '| --- | --- | --- | --- | --- | --- | --- | --- |',
].join('\n');
const SAFE_REVIEWER = /^[A-Za-z0-9][A-Za-z0-9 ._-]{1,63}$/;
const SAFE_NOTE = /^[A-Za-z0-9][A-Za-z0-9 .,'!?;:()_-]{0,279}$/;
const ALLOWED_KEYS = new Set(['action', 'comments', 'exampleId', 'opinions', 'pairKey', 'reviewer']);

function invalidSchema() {
  return {kind: 'invalid_schema'};
}

function isSafeOptionalNote(value) {
  return value === undefined || (typeof value === 'string' && SAFE_NOTE.test(value));
}

function parseApproval(bodyText, examplesByID) {
  let value;
  try {
    value = JSON.parse(bodyText);
  } catch {
    return {kind: 'invalid_json'};
  }

  if (value === null || Array.isArray(value) || typeof value !== 'object') {
    return invalidSchema();
  }
  if (Object.keys(value).some(key => !ALLOWED_KEYS.has(key))) {
    return invalidSchema();
  }

  const {action, comments, exampleId, opinions, pairKey, reviewer} = value;
  if ((action !== 'Approve' && action !== 'Deny') || typeof exampleId !== 'string' || typeof pairKey !== 'string') {
    return invalidSchema();
  }
  if (typeof reviewer !== 'string' || !SAFE_REVIEWER.test(reviewer) || !isSafeOptionalNote(comments) || !isSafeOptionalNote(opinions)) {
    return invalidSchema();
  }

  const example = examplesByID.get(exampleId);
  if (!example || !example.pairKeys.has(pairKey)) {
    return invalidSchema();
  }
  if (action === 'Deny' && (typeof comments !== 'string' || comments.length === 0)) {
    return invalidSchema();
  }

  return {
    kind: 'valid',
    record: {
      action,
      comments: comments ?? '',
      exampleId,
      opinions: opinions ?? '',
      pairKey,
      reviewer,
    },
  };
}

function rowFor(record) {
  const [themeVariant, scheme] = record.pairKey.split(':');
  const snapshotPath = `snapshots/out/${record.exampleId}__${themeVariant}__${scheme}.png`;
  const evidence = record.action === 'Deny' ? `snapshot: \`${snapshotPath}\`` : 'static comparison accepted';
  return [
    '| `phase3-review`',
    `\`${record.exampleId}\``,
    `\`${record.pairKey}\``,
    `\`${record.action}\``,
    record.reviewer,
    record.comments || '-',
    record.opinions || '-',
    `${evidence} |`,
  ].join(' | ');
}

function appendTextFor(currentText, row) {
  if (currentText.includes(PHASE3_HEADING)) {
    return `\n${row}\n`;
  }
  return `\n\n${PHASE3_HEADING}\n\n${PHASE3_TABLE}\n${row}\n`;
}

function examplesByID(manifest) {
  const examples = new Map();
  for (const example of manifest.examples ?? []) {
    const pairKeys = new Set((example.supportedPairs ?? []).map(pair => `${pair.themeVariant}:${pair.scheme}`));
    examples.set(example.id, {pairKeys});
  }
  return examples;
}

export function createPhase3ApprovalWriter({manifest, readApprovalText, appendApprovalText}) {
  const knownExamples = examplesByID(manifest);

  return {
    async write(bodyText) {
      const parsed = parseApproval(bodyText, knownExamples);
      if (parsed.kind !== 'valid') {
        return parsed;
      }

      const row = rowFor(parsed.record);
      const currentText = await readApprovalText();
      if (currentText.includes(row)) {
        return {kind: 'written', idempotent: true, record: parsed.record};
      }

      await appendApprovalText(appendTextFor(currentText, row));
      return {kind: 'written', idempotent: false, record: parsed.record};
    },
  };
}
