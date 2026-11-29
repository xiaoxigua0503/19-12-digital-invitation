/** Copy this entire file into Apps Script. Configure Script Properties: see RSVP_SETUP.md. */
var RSVP_HEADERS = ['Timestamp', 'Full Name', 'WeChat ID', 'Phone', 'Email', 'Question', 'Language', 'Request ID', 'Email Status', 'Email Sent At'];

function config_() {
  var p = PropertiesService.getScriptProperties().getProperties();
  ['SHEET_ID', 'EVENT_NAME', 'EVENT_DATETIME', 'EVENT_VENUE', 'ORGANIZER_CONTACT', 'RSVP_PROXY_SECRET'].forEach(function (key) {
    if (!p[key] || !p[key].trim()) throw new Error('Missing Script Property: ' + key);
  });
  if (p.RSVP_PROXY_SECRET.length < 32) throw new Error('Use a secret of at least 32 characters');
  // Fail closed: sending real mail requires an explicit false value.
  if (p.EMAIL_TEST_MODE !== 'true' && p.EMAIL_TEST_MODE !== 'false') throw new Error('Set EMAIL_TEST_MODE to true or false');
  return p;
}
/** Run manually in the editor. Read-only: no Sheet access, MailApp calls or property writes. */
function inspectRsvpConfig() {
  var p = PropertiesService.getScriptProperties().getProperties();
  var missing = [];
  ['SHEET_ID', 'EVENT_NAME', 'EVENT_DATETIME', 'EVENT_VENUE', 'ORGANIZER_CONTACT', 'RSVP_PROXY_SECRET'].forEach(function (key) {
    if (!p[key] || !p[key].trim()) missing.push(key);
  });
  var secretAtLeast32 = typeof p.RSVP_PROXY_SECRET === 'string' && p.RSVP_PROXY_SECRET.length >= 32;
  var emailTestModeValid = p.EMAIL_TEST_MODE === 'true' || p.EMAIL_TEST_MODE === 'false';
  var invalid = [];
  if (!secretAtLeast32) invalid.push('RSVP_PROXY_SECRET: requires at least 32 characters');
  if (!emailTestModeValid) invalid.push('EMAIL_TEST_MODE: must be exactly true or false, without quotes or surrounding spaces');
  var report = { valid: missing.length === 0 && invalid.length === 0, missingProperties: missing, invalidProperties: invalid, checks: { secretAtLeast32Characters: secretAtLeast32, emailTestModeIsExactString: emailTestModeValid } };
  console.log(JSON.stringify(report)); // Property names/booleans only; never log p, values or secret length/hash.
  return report;
}

function sheet_(c) {
  var book = SpreadsheetApp.openById(c.SHEET_ID);
  var sheet = book.getSheetByName(c.SHEET_NAME || 'RSVP');
  if (!sheet) sheet = book.insertSheet(c.SHEET_NAME || 'RSVP');
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, RSVP_HEADERS.length).setValues([RSVP_HEADERS]);
    sheet.setFrozenRows(1);
  }
  var actual = sheet.getRange(1, 1, 1, RSVP_HEADERS.length).getValues()[0];
  if (actual.join('\t') !== RSVP_HEADERS.join('\t')) throw new Error('Unexpected headers; existing data was not changed');
  return sheet;
}
function json_(data) { return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON); }
function text_(value, maximum, required) {
  if (value === undefined || value === null) value = '';
  if (typeof value !== 'string') throw new Error('Invalid field');
  var text = value.trim();
  if ((required && !text) || text.length > maximum || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(text)) throw new Error('Invalid field');
  return text;
}
function input_(body) {
  var p = {
    fullName: text_(body.fullName, 120, true), wechat: text_(body.wechat, 100, false),
    phone: text_(body.phone, 40, false), email: text_(body.email, 254, true).toLowerCase(),
    question: text_(body.question, 2000, false), language: body.language, requestId: body.requestId
  };
  if (!/^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i.test(p.email) || !['vi', 'en', 'zh'].includes(p.language) || typeof p.requestId !== 'string' || !/^[a-zA-Z0-9-]{16,80}$/.test(p.requestId)) throw new Error('Invalid field');
  if (p.phone && (!/^\+?[0-9\s().-]+$/.test(p.phone) || (p.phone.match(/\d/g) || []).length < 4)) throw new Error('Invalid phone');
  return p;
}
// Rich text writes literal text, including = + - @, without formula interpretation.
function writeText_(range, values) {
  range.setNumberFormat('@').setRichTextValues(values.map(function (row) {
    return row.map(function (value) { return SpreadsheetApp.newRichTextValue().setText(String(value)).build(); });
  }));
}
function readText_(value) { return String(value); }
function escape_(value) { return String(value).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); }
function mail_(c, name, email) {
  if (c.EMAIL_TEST_MODE === 'true') return 'test'; // Never calls MailApp in test mode.
  var plain = 'Dear ' + name + ',\n\nThank you for registering for ' + c.EVENT_NAME + '. We are delighted that you will be joining us.\n\nDate and time: ' + c.EVENT_DATETIME + '\nVenue: ' + c.EVENT_VENUE + '\nOrganizer contact: ' + c.ORGANIZER_CONTACT + '\n\nWe look forward to welcoming you.\n\nWarm regards,\nThe organizing team';
  var html = '<div style="font-family:Georgia,serif;color:#302c29;line-height:1.7;max-width:600px;margin:auto;padding:28px"><p>Dear ' + escape_(name) + ',</p><p>Thank you for registering for <strong>' + escape_(c.EVENT_NAME) + '</strong>. We are delighted that you will be joining us.</p><p><strong>Date and time:</strong> ' + escape_(c.EVENT_DATETIME) + '<br><strong>Venue:</strong> ' + escape_(c.EVENT_VENUE) + '<br><strong>Organizer contact:</strong> ' + escape_(c.ORGANIZER_CONTACT) + '</p><p>We look forward to welcoming you.</p><p>Warm regards,<br>The organizing team</p></div>';
  var message = { to: email, subject: 'Your registration for ' + c.EVENT_NAME, body: plain, htmlBody: html, name: 'The organizing team' };
  if (c.MAIL_REPLY_TO) message.replyTo = c.MAIL_REPLY_TO;
  MailApp.sendEmail(message);
  return 'sent';
}
function deliver_(sheet, row, c, name, email) {
  var status = 'failed';
  try { status = mail_(c, name, email); } catch (_) { /* No private input in logs or response. */ }
  sheet.getRange(row, 9, 1, 2).setNumberFormat('@').setValues([[status, status === 'sent' ? new Date().toISOString() : '']]);
  SpreadsheetApp.flush();
  return status;
}
function doPost(e) {
  var body, c, p;
  try {
    if (!e || !e.postData || e.postData.contents.length > 16000) throw new Error('Invalid body');
    body = JSON.parse(e.postData.contents);
    p = input_(body);
  } catch (_) { return json_({ ok: false, code: 'invalid_request', requestId: body && body.requestId || '' }); }
  function result(data) { return json_(Object.assign({ requestId: p.requestId }, data)); }
  try { c = config_(); } catch (_) { return result({ ok: false, code: 'not_open' }); }
  if (body.proxySecret !== c.RSVP_PROXY_SECRET) return result({ ok: false, code: 'invalid_request' });
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return result({ ok: false, code: 'busy' });
  var saved = false;
  try {
    var sheet = sheet_(c), last = sheet.getLastRow();
    var rows = last > 1 ? sheet.getRange(2, 1, last - 1, 10).getValues() : [];
    // Request ID takes precedence over the email check, so a retry can acknowledge its prior save.
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i][7]) === p.requestId) {
        var same = [p.fullName, p.wechat, p.phone, p.email, p.question, p.language].every(function (v, j) { return readText_(rows[i][j + 1]) === v; });
        if (!same) return result({ ok: false, code: 'request_conflict' });
        return result({ ok: true, saved: true, code: 'registered', emailStatus: String(rows[i][8]) || 'pending' });
      }
    }
    for (var j = 0; j < rows.length; j++) {
      if (readText_(rows[j][4]).trim().toLowerCase() === p.email) return result({ ok: false, code: 'already_registered' });
    }
    var row = last + 1;
    // Only new rows receive submitted data. Existing submission fields are never overwritten.
    writeText_(sheet.getRange(row, 1, 1, 10), [[
      new Date().toISOString(), p.fullName, p.wechat, p.phone, p.email, p.question, p.language, p.requestId, 'pending', ''
    ]]);
    SpreadsheetApp.flush(); saved = true;
    var status = deliver_(sheet, row, c, p.fullName, p.email);
    return result({ ok: true, saved: true, code: 'registered', emailStatus: status });
  } catch (_) {
    // Even a status-write failure must not ask a successfully saved guest to register again.
    return result(saved ? { ok: true, saved: true, code: 'registered', emailStatus: 'pending' } : { ok: false, code: 'server_error' });
  } finally { lock.releaseLock(); }
}
function doGet() { return json_({ ok: false, code: 'method_not_allowed' }); }

/** Run once from the editor: verifies properties/headers and requests Sheets + Mail permissions. No email sent. */
function setupRsvp() {
  var c = config_(), lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { sheet_(c); SpreadsheetApp.flush(); MailApp.getRemainingDailyQuota(); }
  finally { lock.releaseLock(); }
}
/** Organizer action only. Skips sent, test and pending (pending requires manual delivery review). */
function retryFailedEmails() {
  var c = config_();
  if (c.EMAIL_TEST_MODE !== 'false') throw new Error('Retry requires EMAIL_TEST_MODE=false; use a separate test Sheet');
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var sheet = sheet_(c), last = sheet.getLastRow(), count = 0;
    var rows = last > 1 ? sheet.getRange(2, 1, last - 1, 10).getValues() : [];
    for (var i = 0; i < rows.length && count < 20; i++) {
      if (rows[i][8] !== 'failed') continue;
      // Mark before sending: a process interruption cannot cause the next manual run to resend blindly.
      sheet.getRange(i + 2, 9, 1, 2).setValues([['pending', '']]); SpreadsheetApp.flush();
      deliver_(sheet, i + 2, c, readText_(rows[i][1]), readText_(rows[i][4])); count++;
    }
    return { attempted: count };
  } finally { lock.releaseLock(); }
}
