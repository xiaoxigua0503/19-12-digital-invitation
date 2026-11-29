import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { parseEnv } from 'node:util';
import { resolve } from 'node:path';

export async function configureLocalRuntime(root) {
  const envFile = resolve(root, '.env');
  let file = null;
  try {
    file = parseEnv(await readFile(envFile, 'utf8'));
    process.loadEnvFile(envFile); // Explicit inherited environment retains precedence.
  } catch (error) {
    if (error.code !== 'ENOENT') throw new Error('Unable to load project .env; check its syntax and permissions');
  }
  const configured = !!(process.env.https_proxy || process.env.HTTPS_PROXY || process.env.http_proxy || process.env.HTTP_PROXY);
  const enabled = configured && process.env.NODE_USE_ENV_PROXY !== '0';
  if (enabled) {
    if (typeof http.setGlobalProxyFromEnv !== 'function') throw new Error('Environment proxy support requires Node >=24.14; upgrade Node before starting this server');
    // Node fetch does not automatically honor HTTP(S)_PROXY. Initialize once before any requests.
    // NO_PROXY/no_proxy is honored by the built-in dispatcher; TLS verification stays enabled.
    try { http.setGlobalProxyFromEnv(process.env); }
    catch (_) { throw new Error('Unable to configure environment proxy; check HTTP(S)_PROXY syntax'); }
  }
  if (configured && !enabled && typeof http.setGlobalProxyFromEnv === 'function') http.setGlobalProxyFromEnv({});
  return {
    envFile: file ? envFile : null,
    endpointConfigured: !!process.env.APPS_SCRIPT_URL,
    endpointValid: /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(process.env.APPS_SCRIPT_URL || ''),
    secretConfigured: !!process.env.RSVP_PROXY_SECRET,
    endpointMatchesEnvFile: file ? process.env.APPS_SCRIPT_URL === file.APPS_SCRIPT_URL : null,
    secretMatchesEnvFile: file ? process.env.RSVP_PROXY_SECRET === file.RSVP_PROXY_SECRET : null,
    proxyMode: enabled ? 'environment' : 'direct',
    httpsProxyConfigured: !!(process.env.https_proxy || process.env.HTTPS_PROXY),
    noProxyConfigured: !!(process.env.no_proxy || process.env.NO_PROXY)
  };
}
