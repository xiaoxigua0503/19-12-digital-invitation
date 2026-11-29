import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
import { handleRsvp } from './rsvp-proxy.mjs';
const source = await readFile(new URL('../apps-script/Code.gs', import.meta.url), 'utf8');
function mockGoogle({ failMail = false, testMode = 'false' } = {}) {
  const rows = [], calls = [], formats = []; let locked = false, denied = false;
  const properties = { SHEET_ID: 'test-sheet', EVENT_NAME: 'Chạm Việt', EVENT_DATETIME: '29 November 2026, 5 PM ICT', EVENT_VENUE: 'Huế', ORGANIZER_CONTACT: 'team@example.test', RSVP_PROXY_SECRET: 'a'.repeat(48), EMAIL_TEST_MODE: testMode };
  const sheet = {
    getLastRow: () => rows.length, setFrozenRows() {},
    getRange(row, col, height, width) { return {
      setNumberFormat(format) { formats.push(format); return this; },
      setValues(values) { assert.ok(locked); values.forEach((values, i) => { rows[row - 1 + i] ||= []; values.forEach((v, j) => rows[row - 1 + i][col - 1 + j] = v); }); return this; },
      setRichTextValues(values) { return this.setValues(values.map(r => r.map(v => v.text))); },
      getValues: () => Array.from({ length: height }, (_, i) => Array.from({ length: width }, (_, j) => rows[row - 1 + i]?.[col - 1 + j] ?? ''))
    }; }
  };
  const context = vm.createContext({
    PropertiesService: { getScriptProperties: () => ({ getProperties: () => properties }) },
    SpreadsheetApp: { openById: () => ({ getSheetByName: () => sheet }), flush() {}, newRichTextValue() { return { setText(text) { this.text = text; return this; }, build() { return { text: this.text }; } }; } },
    LockService: { getScriptLock: () => ({ tryLock() { if (locked || denied) return false; locked = true; return true; }, waitLock() { assert.equal(locked, false); locked = true; }, releaseLock() { locked = false; } }) },
    ContentService: { createTextOutput: text => ({ setMimeType: () => JSON.parse(text) }), MimeType: { JSON: 'json' } },
    MailApp: { sendEmail(message) { assert.ok(locked); calls.push(message); if (failMail) throw Error('Mock quota failure'); }, getRemainingDailyQuota: () => 100 }
  });
  vm.runInContext(source, context);
  const payload = { fullName: '<Guest & Friend>', email: ' GUEST@EXAMPLE.TEST ', wechat: '=IMPORTXML("bad")', phone: '+84 912 345 678', question: 'PRIVATE QUESTION', language: 'vi', requestId: 'request-00000000000001', proxySecret: properties.RSVP_PROXY_SECRET };
  return { context, rows, calls, formats, payload, post: data => context.doPost({ postData: { contents: JSON.stringify(data) } }), deny: () => { denied = true; }, recover: () => { failMail = false; } };
}
test('append only, normalize email, preserve literal input, escape mail, retry idempotently', () => {
  const m = mockGoogle();
  const result = m.post(m.payload);
  assert.equal(result.saved, true); assert.equal(result.emailStatus, 'sent');
  assert.equal(m.rows.length, 2); assert.equal(m.rows[1][2], m.payload.wechat); assert.equal(m.rows[1][3], m.payload.phone); assert.equal(m.rows[1][4], 'guest@example.test');
  assert.ok(m.formats.every(v => v === '@'));
  assert.match(m.calls[0].htmlBody, /&lt;Guest &amp; Friend&gt;/);
  assert.doesNotMatch(m.calls[0].htmlBody + m.calls[0].body, /PRIVATE QUESTION/);
  assert.match(m.calls[0].body, /Dear .*Thank you/s);
  assert.equal(m.post(m.payload).saved, true); assert.equal(m.calls.length, 1); assert.equal(m.rows.length, 2);
  assert.equal(m.post({ ...m.payload, requestId: 'request-00000000000002', email: 'guest@example.test' }).code, 'already_registered');
  assert.equal(m.rows.length, 2); assert.equal(m.calls.length, 1);
  assert.equal(m.post({ ...m.payload, fullName: 'Changed' }).code, 'request_conflict');
  const old = JSON.stringify(m.rows[1]);
  assert.equal(m.post({ ...m.payload, email: 'another@example.test', requestId: 'request-00000000000003' }).saved, true);
  assert.equal(m.rows.length, 3); assert.equal(JSON.stringify(m.rows[1]), old);
});
test('mail failure still acknowledges save; manual retry handles failed only', () => {
  const m = mockGoogle({ failMail: true });
  assert.equal(m.post(m.payload).emailStatus, 'failed'); assert.equal(m.rows[1][8], 'failed');
  assert.equal(m.post(m.payload).saved, true); assert.equal(m.calls.length, 1);
  m.recover(); m.context.retryFailedEmails(); assert.equal(m.rows[1][8], 'sent'); assert.ok(m.rows[1][9]);
  m.context.retryFailedEmails(); assert.equal(m.calls.length, 2); assert.equal(m.rows.length, 2);
});
test('test mode never invokes sendEmail; lock, invalid data, secret and wrong headers block writes', () => {
  const m = mockGoogle({ testMode: 'true' });
  assert.equal(m.post(m.payload).emailStatus, 'test'); assert.equal(m.calls.length, 0);
  for (const email of ['invalid', 'a,b@example.test', 'a;other@example.test', 'a@b..test', 'a@b.test\nBcc: other@example.test']) assert.equal(m.post({ ...m.payload, email }).code, 'invalid_request');
  assert.equal(m.post({ ...m.payload, proxySecret: 'wrong' }).code, 'invalid_request');
  m.rows[0][0] = 'Wrong'; assert.equal(m.post({ ...m.payload, requestId: 'request-00000000000002' }).code, 'server_error'); assert.equal(m.rows.length, 2);
  m.deny(); assert.equal(m.post(m.payload).code, 'busy');
});
test('proxy follows redirect, withholds secrets, rejects unconfirmed/HTML/timeout and foreign origins', async () => {
  const env = { APPS_SCRIPT_URL: 'https://script.google.com/macros/s/testdeployment/exec', RSVP_PROXY_SECRET: 'server-secret' };
  const payload = { fullName: 'Test', email: 'test@example.test', language: 'vi', requestId: 'request-00000000000001', url: 'https://evil.test' };
  const request = (origin = 'https://site.test') => new Request('https://site.test/api/rsvp', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify(payload) });
  let called = 0;
  const upstream = async (url, options) => { called++; assert.equal(url, env.APPS_SCRIPT_URL); assert.equal(options.redirect, 'follow'); const body = JSON.parse(options.body); assert.equal(body.proxySecret, env.RSVP_PROXY_SECRET); assert.equal(body.url, undefined); return Response.json({ ok: true, saved: true, code: 'registered', emailStatus: 'failed', requestId: payload.requestId, secret: 'do not forward' }); };
  const response = await handleRsvp(request(), env, upstream); assert.equal(response.status, 200);
  const result = await response.json(); assert.equal(result.saved, true); assert.equal(result.secret, undefined);
  assert.equal((await handleRsvp(request('https://evil.test'), env, upstream)).status, 403); assert.equal(called, 1);
  assert.equal((await handleRsvp(request(), {}, upstream)).status, 503);
  for (const mock of [async () => new Response('<html>Google sign in</html>'), async () => Response.json({ ok: true, code: 'registered', requestId: payload.requestId }), async () => { throw Error('Timeout'); }]) {
    const failed = await handleRsvp(request(), env, mock); assert.equal(failed.status, 502); assert.equal((await failed.json()).code, 'unconfirmed');
  }
});

test('proxy diagnostics preserve useful network codes without leaking credentials, URL tokens or guest data', async () => {
  const secret = 'NEVER_LOG_THIS_SECRET';
  const guest = 'private-guest@example.test';
  const endpoint = 'https://script.google.com/macros/s/privateDeploymentToken/exec';
  const logs = [];
  const logger = { error: (...args) => logs.push(args.join(' ')) };
  const env = { APPS_SCRIPT_URL: endpoint, RSVP_PROXY_SECRET: secret };
  const request = () => new Request('https://site.test/api/rsvp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ requestId: 'diagnostic-redaction-0001', email: guest, question: 'PRIVATE QUESTION' }) });
  const cause = Object.assign(new Error(`${secret} ${endpoint} ${guest}`), { code: 'ECONNRESET' });
  const failed = await handleRsvp(request(), env, async () => { throw new TypeError('fetch failed: ' + secret, { cause }); }, logger);
  assert.equal(failed.status, 502);
  let metadata = JSON.parse(logs.at(-1).slice('[rsvp-proxy] '.length));
  assert.deepEqual(metadata.networkCodes, ['ECONNRESET']); assert.equal(metadata.stage, 'connect');
  const login = new Response(`<html>Sign in to Google accounts.google.com ${secret} ${guest}</html>`, { headers: { 'Content-Type': 'text/html' } });
  Object.defineProperty(login, 'url', { value: `https://accounts.google.com/ServiceLogin?token=${secret}` });
  await handleRsvp(request(), env, async () => login, logger);
  metadata = JSON.parse(logs.at(-1).slice('[rsvp-proxy] '.length));
  assert.equal(metadata.reason, 'login_required'); assert.equal(metadata.responseHost, 'accounts.google.com');
  for (const sensitive of [secret, guest, 'PRIVATE QUESTION', 'privateDeploymentToken', 'ServiceLogin?']) assert.ok(!logs.join('\n').includes(sensitive));
});

test('read-only config inspection reports property names only and never touches Sheets or MailApp', () => {
  const good = { SHEET_ID: 'sheet', EVENT_NAME: 'event', EVENT_DATETIME: 'time', EVENT_VENUE: 'venue', ORGANIZER_CONTACT: 'contact', RSVP_PROXY_SECRET: 'private-secret-do-not-print-123456789', EMAIL_TEST_MODE: 'true' };
  const required = ['SHEET_ID', 'EVENT_NAME', 'EVENT_DATETIME', 'EVENT_VENUE', 'ORGANIZER_CONTACT', 'RSVP_PROXY_SECRET'];
  const cases = [good, ...required.map(key => ({ ...good, [key]: ' ' })), ...['', 'TRUE', "'true'", ' true ', 'False', 'false ', true, false].map(value => ({ ...good, EMAIL_TEST_MODE: value })), { ...good, RSVP_PROXY_SECRET: 'too-short' }, { ...good, EMAIL_TEST_MODE: 'false' }];
  for (const properties of cases) {
    const logs = [];
    const context = vm.createContext({ PropertiesService: { getScriptProperties: () => ({ getProperties: () => properties }) }, console: { log: value => logs.push(value) } });
    // Neither SpreadsheetApp, LockService nor MailApp is provided: any attempt to use them fails.
    vm.runInContext(source, context);
    const report = context.inspectRsvpConfig();
    let configValid = true; try { context.config_(); } catch { configValid = false; }
    assert.equal(report.valid, configValid);
    for (const value of [good.RSVP_PROXY_SECRET, 'too-short', 'contact', 'venue']) assert.ok(!logs.join('').includes(value));
    assert.equal(logs.length, 1);
  }
});
test('valid-shaped diagnostics without proxySecret reach config but cannot access Sheet or MailApp', () => {
  for (const invalidConfig of [false, true]) {
    const m = mockGoogle();
    if (invalidConfig) m.context.PropertiesService.getScriptProperties().getProperties().EMAIL_TEST_MODE = 'TRUE';
    const payload = { ...m.payload }; delete payload.proxySecret;
    const result = m.post(payload);
    assert.equal(result.code, invalidConfig ? 'not_open' : 'invalid_request');
    assert.equal(m.rows.length, 0); assert.equal(m.calls.length, 0);
  }
});
