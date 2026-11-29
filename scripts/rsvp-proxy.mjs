// Diagnostic metadata deliberately excludes request bodies, credentials, URLs, query strings and error messages.
const NETWORK_CODES = new Set(['ECONNRESET', 'ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', 'EAI_AGAIN', 'ENETUNREACH', 'EHOSTUNREACH', 'UND_ERR_CONNECT_TIMEOUT', 'UND_ERR_HEADERS_TIMEOUT', 'UND_ERR_BODY_TIMEOUT', 'UND_ERR_SOCKET', 'CERT_HAS_EXPIRED', 'DEPTH_ZERO_SELF_SIGNED_CERT', 'SELF_SIGNED_CERT_IN_CHAIN', 'UNABLE_TO_VERIFY_LEAF_SIGNATURE', 'UNABLE_TO_GET_ISSUER_CERT_LOCALLY', 'ERR_TLS_CERT_ALTNAME_INVALID']);
function networkCodes(error, depth = 0) {
  if (!error || depth > 5) return [];
  return [...new Set([...(NETWORK_CODES.has(error.code) ? [error.code] : []), ...networkCodes(error.cause, depth + 1), ...(Array.isArray(error.errors) ? error.errors.flatMap(e => networkCodes(e, depth + 1)) : [])])];
}
function safeHost(url) {
  try { const host = new URL(url).hostname; return ['script.google.com', 'script.googleusercontent.com', 'accounts.google.com'].includes(host) ? host : 'other'; }
  catch { return null; }
}

// Shared by the local Node server and Cloudflare Pages. Never trusts a client-supplied upstream URL.
export async function handleRsvp(request, env = {}, upstreamFetch = fetch, logger = console) {
  const reply = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
  if (request.method !== 'POST') return reply({ ok: false, code: 'method_not_allowed' }, 405);
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return reply({ ok: false, code: 'forbidden' }, 403);
  if (!env.APPS_SCRIPT_URL || !env.RSVP_PROXY_SECRET) return reply({ ok: false, code: 'not_open' }, 503);
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(env.APPS_SCRIPT_URL)) return reply({ ok: false, code: 'not_open' }, 503);
  const started = Date.now();
  const diagnostic = { event: 'rsvp_proxy_error', stage: 'request', reason: 'exception' };
  try {
    if (!request.headers.get('content-type')?.startsWith('application/json')) return reply({ ok: false, code: 'invalid_request' }, 400);
    if (Number(request.headers.get('content-length')) > 16000) return reply({ ok: false, code: 'invalid_request' }, 413);
    // Bound chunked bodies too, before allocating arbitrary input.
    const reader = request.body?.getReader();
    if (!reader) return reply({ ok: false, code: 'invalid_request' }, 400);
    const chunks = []; let length = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 16000) { await reader.cancel(); return reply({ ok: false, code: 'invalid_request' }, 413); }
      chunks.push(value);
    }
    const bytes = new Uint8Array(length); let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
    const body = JSON.parse(new TextDecoder().decode(bytes));
    const payload = Object.fromEntries(['fullName', 'wechat', 'phone', 'email', 'question', 'language', 'requestId'].map(key => [key, body[key]]));
    if (typeof payload.requestId !== 'string' || !/^[a-zA-Z0-9-]{16,80}$/.test(payload.requestId)) return reply({ ok: false, code: 'invalid_request' }, 400);
    diagnostic.stage = 'connect';
    const response = await upstreamFetch(env.APPS_SCRIPT_URL, {
      method: 'POST', redirect: 'follow', signal: AbortSignal.timeout(25000),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, proxySecret: env.RSVP_PROXY_SECRET })
    });
    diagnostic.stage = 'read_response';
    diagnostic.httpStatus = response.status;
    diagnostic.responseHost = safeHost(response.url);
    diagnostic.redirected = response.redirected === true;
    const contentType = response.headers.get('content-type') || '';
    diagnostic.contentType = /json/i.test(contentType) ? 'json' : /html/i.test(contentType) ? 'html' : 'other';
    const text = await response.text();
    diagnostic.loginDetected = diagnostic.responseHost === 'accounts.google.com' || /accounts\.google\.com|ServiceLogin|Sign in.*Google/i.test(text);
    if (!response.ok) { diagnostic.reason = 'upstream_http'; throw Error(); }
    diagnostic.stage = 'parse_response';
    let result;
    try { result = JSON.parse(text); } catch { diagnostic.reason = diagnostic.loginDetected ? 'login_required' : 'invalid_json'; throw Error(); }
    diagnostic.stage = 'validate_response';
    diagnostic.reason = 'invalid_response';
    // An HTML login page, opaque result or malformed reply can never become a success.
    const codes = ['registered', 'already_registered', 'invalid_request', 'request_conflict', 'busy', 'not_open', 'server_error'];
    if (!codes.includes(result.code) || result.requestId !== payload.requestId || typeof result.ok !== 'boolean') throw Error('Invalid upstream response');
    if (result.ok && (result.saved !== true || result.code !== 'registered' || !['sent', 'failed', 'pending', 'test'].includes(result.emailStatus))) throw Error('Unconfirmed save');
    return reply({ ok: result.ok, saved: result.saved === true, code: result.code, requestId: result.requestId, ...(result.ok ? { emailStatus: result.emailStatus } : {}) });
  } catch (error) {
    diagnostic.elapsedMs = Date.now() - started;
    diagnostic.errorType = ['TypeError', 'SyntaxError', 'TimeoutError', 'AbortError', 'Error'].includes(error?.name) ? error.name : 'Error';
    diagnostic.networkCodes = networkCodes(error);
    if (diagnostic.stage === 'connect') diagnostic.reason = diagnostic.errorType === 'TimeoutError' ? 'timeout' : 'network_error';
    // Never log error.message, error.stack, cause objects, Location or Google's body (these may contain secrets/PII).
    logger.error('[rsvp-proxy]', JSON.stringify(diagnostic));
    // The upstream may have committed before a timeout: reuse the same request ID on retry.
    return reply({ ok: false, code: 'unconfirmed' }, 502);
  }
}
