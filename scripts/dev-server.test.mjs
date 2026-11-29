import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { createDevServer, PROJECT_ROOT } from './dev-server.mjs';

test('serves the actual source with dev-only injection and cache disabled', async t => {
  const app = await createDevServer({ port: 0 });
  t.after(() => app.close());
  const response = await fetch(app.url);
  assert.match(response.headers.get('cache-control'), /no-store/);
  assert.equal(decodeURI(response.headers.get('x-hue-source-file')), join(PROJECT_ROOT, 'index.html'));
  const html = await response.text();
  const disk = await readFile(app.index, 'utf8');
  assert.equal(html.replace('\n<script src="/__dev/live-reload.js" data-hue-dev-reload></script>\n', ''), disk);
  const status = await (await fetch(app.url + '/__dev/status')).json();
  assert.equal(status.root, PROJECT_ROOT);
  assert.equal(status.indexSha256, createHash('sha256').update(disk).digest('hex'));
  const client = await fetch(app.url + '/__dev/live-reload.js');
  assert.match(client.headers.get('content-type'), /javascript/);
  assert.match(await client.text(), /EventSource/);
});

test('saving HTML or the i18n dictionary emits reload events and serves fresh bytes', async t => {
  const root = await mkdtemp(join(tmpdir(), 'hue-dev-test-'));
  await writeFile(join(root, 'index.html'), '<body>Original</body>');
  const app = await createDevServer({ root, port: 0 });
  const abort = new AbortController();
  t.after(async () => { abort.abort(); await app.close(); await rm(root, { recursive: true, force: true }); });
  const response = await fetch(app.url + '/__dev/events', { signal: abort.signal });
  assert.match(response.headers.get('content-type'), /text\/event-stream/);
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let received = '';
  async function until(text) {
    const deadline = AbortSignal.timeout(5000);
    while (!received.includes(text)) {
      const result = await Promise.race([
        reader.read(),
        new Promise((_, reject) => deadline.addEventListener('abort', () => reject(Error('Reload event timed out')), { once: true }))
      ]);
      assert.equal(result.done, false);
      received += decoder.decode(result.value);
    }
  }
  await until('event: ready');
  await writeFile(join(root, 'index.html'), '<body>Huế vừa lưu</body>');
  await until('"files":["index.html"]');
  assert.match(await (await fetch(app.url)).text(), /Huế vừa lưu/);
  received = '';
  await mkdir(join(root, 'secret-pathways-assets'));
  await writeFile(join(root, 'secret-pathways-assets/i18n.js'), 'const copy = "Bản dịch mới";');
  await until('secret-pathways-assets/i18n.js');
  assert.equal(await (await fetch(app.url + '/secret-pathways-assets/i18n.js')).text(), 'const copy = "Bản dịch mới";');
  await reader.cancel();
});
