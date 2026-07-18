import {timingSafeEqual} from 'node:crypto';

function isLoopbackAddress(address) {
  return address === '::1' || address === '::ffff:127.0.0.1' || /^127(?:\.\d{1,3}){3}$/.test(address ?? '');
}

function hasExactSession(candidate, expected) {
  if (typeof candidate !== 'string' || candidate.length !== expected.length) {
    return false;
  }
  return timingSafeEqual(Buffer.from(candidate), Buffer.from(expected));
}

function responseForWrite(result, changedPath) {
  switch (result.kind) {
    case 'invalid_json':
      return {status: 400, body: {code: 'invalid_json', ok: false}};
    case 'invalid_schema':
      return {status: 422, body: {code: 'invalid_schema', ok: false}};
    case 'written':
      return {
        status: result.idempotent ? 200 : 201,
        body: {
          action: result.record.action,
          changedPath,
          idempotent: result.idempotent,
          ok: true,
        },
      };
    default:
      return {status: 500, body: {code: 'writer_failure', ok: false}};
  }
}

function unauthorizedResponse(request, allowedOrigin, sessionToken) {
  if (!isLoopbackAddress(request.remoteAddress)) {
    return {status: 403, body: {code: 'non_loopback_client', ok: false}};
  }
  if (request.origin !== allowedOrigin) {
    return {status: 403, body: {code: 'invalid_origin', ok: false}};
  }
  if (!hasExactSession(request.sessionToken, sessionToken)) {
    return {status: 401, body: {code: 'invalid_session', ok: false}};
  }
  return null;
}

export function createPhase3ApprovalService({allowedOrigin, changedPath = 'docs/checklists/approval.md', sessionToken, writer}) {
  let pendingWrite = Promise.resolve();

  function handleOne(request) {
    if (request.method !== 'POST') {
      return Promise.resolve({status: 405, body: {code: 'method_not_allowed', ok: false}});
    }

    const rejected = unauthorizedResponse(request, allowedOrigin, sessionToken);
    if (rejected) {
      return Promise.resolve(rejected);
    }

    return writer.write(request.bodyText).then(result => responseForWrite(result, changedPath));
  }

  return {
    handle(request) {
      const next = pendingWrite.then(() => handleOne(request));
      pendingWrite = next.catch(() => undefined);
      return next;
    },
  };
}
