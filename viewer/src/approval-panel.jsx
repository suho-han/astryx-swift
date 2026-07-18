import React, {useEffect, useState} from 'react';

function reviewConfig() {
  const config = window.__PHASE3_REVIEW__;
  if (!config || typeof config !== 'object') {
    return null;
  }
  if (typeof config.changedPath !== 'string' || typeof config.sessionToken !== 'string' || typeof config.writePath !== 'string') {
    return null;
  }
  return config;
}

function responseMessage(response, body) {
  if (response.ok && body.idempotent) {
    return {kind: 'accepted', text: 'Equivalent approval already recorded.'};
  }
  if (response.ok) {
    return {kind: 'accepted', text: `${body.action} recorded.`};
  }
  return {kind: 'rejected', text: `Writer rejected this request: ${body.code ?? 'unknown_error'}.`};
}

export function ApprovalPanel({exampleId, onReviewRecorded, pairKey, reviewState}) {
  const config = reviewConfig();
  const [reviewer, setReviewer] = useState('Phase 3 visual review');
  const [note, setNote] = useState('');
  const [status, setStatus] = useState(config ? {kind: 'idle', text: ''} : {kind: 'unavailable', text: 'Local writer unavailable.'});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const canApprove = Boolean(config) && reviewer.trim().length >= 2 && !isSubmitting;
  const canDeny = canApprove && note.trim().length > 0;

  useEffect(() => {
    setStatus(config ? {kind: 'idle', text: ''} : {kind: 'unavailable', text: 'Local writer unavailable.'});
  }, [config?.changedPath, config?.sessionToken, config?.writePath, exampleId, pairKey]);

  async function submit(action) {
    if (!config) {
      return;
    }

    const payload = {
      action,
      exampleId,
      pairKey,
      reviewer: reviewer.trim(),
    };
    if (note.trim()) {
      payload.comments = note.trim();
    }
    if (action === 'Approve') {
      payload.opinions = 'Visual pass.';
    }

    setIsSubmitting(true);
    setStatus({kind: 'submitting', text: 'Recording review...'});
    try {
      const response = await fetch(config.writePath, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-phase3-session': config.sessionToken,
        },
        body: JSON.stringify(payload),
      });
      const body = await response.json();
      if (response.ok) {
        onReviewRecorded?.(body.action);
      }
      setStatus(responseMessage(response, body));
    } catch {
      setStatus({kind: 'rejected', text: 'Writer request failed.'});
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="approval-panel" aria-labelledby="approval-heading">
      <div className="approval-heading-row">
        <h2 id="approval-heading">Phase 3 review</h2>
        {reviewState ? <span className="approval-badge">✓ {reviewState}</span> : null}
        <span className="approval-path"><code>{config?.changedPath ?? 'docs/checklists/approval.md'}</code></span>
      </div>
      <div className="approval-fields">
        <label className="approval-field">
          Reviewer
          <input value={reviewer} onChange={event => setReviewer(event.target.value)} maxLength={64} autoComplete="name" disabled={!config || isSubmitting} />
        </label>
        <label className="approval-field">
          Note
          <input value={note} onChange={event => setNote(event.target.value)} maxLength={280} placeholder="Required only for Deny" disabled={!config || isSubmitting} />
        </label>
      </div>
      <div className="approval-actions">
        <button type="button" onClick={() => submit('Approve')} disabled={!canApprove}>Approve</button>
        <button type="button" className="deny-action" onClick={() => submit('Deny')} disabled={!canDeny}>Deny</button>
        <p className="approval-status" data-state={status.kind} aria-live="polite">{status.text}</p>
      </div>
    </section>
  );
}
