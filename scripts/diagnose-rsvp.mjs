// Safe connectivity probe: no name/email/secret is submitted, so doPost rejects before Sheet/MailApp access.
import { configureLocalRuntime } from './local-runtime.mjs';
import { fileURLToPath } from 'node:url';
import { lookup } from 'node:dns/promises';
const runtime = await configureLocalRuntime(fileURLToPath(new URL('../', import.meta.url)));
console.log(JSON.stringify({ check: 'runtime', ...runtime }));
if (!runtime.endpointValid) { console.error('Configure a valid APPS_SCRIPT_URL in the project .env'); process.exitCode = 1; }
else {
  for (const host of ['script.google.com', 'script.googleusercontent.com']) {
    try { console.log(JSON.stringify({ check: 'dns', host, addresses: await lookup(host, { all: true }) })); }
    catch (error) { console.log(JSON.stringify({ check: 'dns', host, failed: true, temporary: error.code === 'EAI_AGAIN' })); }
  }
  const requestId = 'diagnostic-' + crypto.randomUUID();
  let url = process.env.APPS_SCRIPT_URL, method = 'POST';
  for (let hop = 0; hop < 5; hop++) {
    const host = new URL(url).hostname;
    if (!['script.google.com', 'script.googleusercontent.com'].includes(host)) { console.log(JSON.stringify({ check: 'redirect', loginRequired: host === 'accounts.google.com', unexpectedHost: host !== 'accounts.google.com' })); process.exitCode = 1; break; }
    const started = Date.now();
    try {
      const response = await fetch(url, { method, redirect: 'manual', signal: AbortSignal.timeout(25000), ...(method === 'POST' ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ language: 'vi', requestId }) } : {}) });
      const next = response.headers.get('location');
      console.log(JSON.stringify({ check: 'upstream', hop, host, status: response.status, elapsedMs: Date.now() - started, redirected: !!next }));
      const text = await response.text();
      if (next && hop === 4) { console.error(JSON.stringify({ check: 'redirect', limitExceeded: true })); process.exitCode = 1; break; }
      if (next) { url = new URL(next, url).href; if ([301, 302, 303].includes(response.status)) method = 'GET'; continue; }
      let result; try { result = JSON.parse(text); } catch {}
      const rejectedSafely = response.ok && result?.ok === false && result?.code === 'invalid_request' && result?.requestId === requestId;
      console.log(JSON.stringify({ check: 'result', invalidRequestConfirmed: rejectedSafely, loginDetected: /accounts\.google\.com|ServiceLogin|Sign in.*Google/i.test(text), noRegistrationDataSubmitted: true }));
      if (!rejectedSafely) process.exitCode = 1;
      break;
    } catch (error) {
      const known = ['ECONNRESET', 'ECONNREFUSED', 'UND_ERR_CONNECT_TIMEOUT', 'ENOTFOUND', 'EAI_AGAIN', 'ETIMEDOUT', 'UNABLE_TO_VERIFY_LEAF_SIGNATURE'];
      console.error(JSON.stringify({ check: 'connection', host, elapsedMs: Date.now() - started, timeout: error.name === 'TimeoutError', networkCode: known.includes(error.cause?.code) ? error.cause.code : 'unknown' }));
      process.exitCode = 1; break;
    }
  }
}
