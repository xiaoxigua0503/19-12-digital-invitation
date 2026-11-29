import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run = promisify(execFile);
test('local boot loads anchored .env, enables Node proxy, reports matches without leaking values', async t => {
  const root = await mkdtemp(join(tmpdir(), 'hue-runtime-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const secret = 'fake-test-secret-never-print';
  await writeFile(join(root, '.env'), `APPS_SCRIPT_URL=https://script.google.com/macros/s/privateDeploymentToken/exec\nRSVP_PROXY_SECRET=${secret}\n`);
  const env = { ...process.env, HTTPS_PROXY: 'http://user:privateProxyPassword@127.0.0.1:9', https_proxy: 'http://user:privateProxyPassword@127.0.0.1:9' };
  delete env.APPS_SCRIPT_URL; delete env.RSVP_PROXY_SECRET; delete env.NODE_USE_ENV_PROXY;
  const code = `import {configureLocalRuntime} from ${JSON.stringify(new URL('./local-runtime.mjs', import.meta.url).href)}; console.log(JSON.stringify(await configureLocalRuntime(process.argv[1])));`;
  const { stdout } = await run(process.execPath, ['--input-type=module', '-e', code, root], { env });
  const report = JSON.parse(stdout);
  assert.equal(report.endpointMatchesEnvFile, true); assert.equal(report.secretMatchesEnvFile, true);
  assert.equal(report.proxyMode, 'environment'); assert.equal(report.endpointValid, true);
  for (const value of [secret, 'privateDeploymentToken', 'privateProxyPassword']) assert.ok(!stdout.includes(value));
  const mismatch = await run(process.execPath, ['--input-type=module', '-e', code, root], { env: { ...env, RSVP_PROXY_SECRET: 'inherited-value', NODE_USE_ENV_PROXY: '0' } });
  assert.equal(JSON.parse(mismatch.stdout).secretMatchesEnvFile, false); assert.equal(JSON.parse(mismatch.stdout).proxyMode, 'direct');
  await assert.rejects(run(process.execPath, ['--input-type=module', '-e', code, root], { env: { ...env, https_proxy: 'privateProxyPassword invalid proxy' } }), error => {
    assert.ok(!error.stderr.includes('privateProxyPassword'));
    assert.match(error.stderr, /Unable to configure environment proxy/);
    return true;
  });
});
