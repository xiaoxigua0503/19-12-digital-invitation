import http from 'node:http';
import { handleRsvp } from './rsvp-proxy.mjs';
import { configureLocalRuntime } from './local-runtime.mjs';
import { watch } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// The served source never depends on which terminal directory launches Node.
export const PROJECT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CLIENT_PATH = '/__dev/live-reload.js';
const INJECTION = `\n<script src="${CLIENT_PATH}" data-hue-dev-reload></script>\n`;
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf'
};

export async function createDevServer({ root = PROJECT_ROOT, port = 4186, host = '127.0.0.1', runtime = null } = {}) {
  root = resolve(root);
  const index = resolve(root, 'index.html');
  await stat(index);
  const clients = new Set();
  const pending = new Set();
  const startedAt = new Date().toISOString();
  let debounce;
  const changed = path => {
    const name = String(path || '').replaceAll('\\', '/');
    if (name !== 'index.html' && !name.startsWith('secret-pathways-assets/') && !name.startsWith('assets/')) return;
    if (name.split('/').some(part => part.startsWith('.') || part.endsWith('~')) || /\.(swp|tmp)$/.test(name)) return;
    pending.add(name);
    clearTimeout(debounce);
    debounce = setTimeout(() => {
      const message = `event: change\ndata: ${JSON.stringify({ files: [...pending] })}\n\n`;
      pending.clear();
      for (const client of clients) client.write(message);
    }, 200);
  };
  const watcher = watch(root, { recursive: true }, (_, filename) => changed(filename));
  watcher.on('error', error => console.error('[live reload]', error.message));
  const heartbeat = setInterval(() => {
    for (const client of clients) client.write(': keepalive\n\n');
  }, 15000);
  heartbeat.unref();

  const server = http.createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('X-Hue-Dev-Pid', String(process.pid));
    res.setHeader('X-Hue-Source-Root', encodeURI(root));
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      if (path === '/api/rsvp') {
        const origin = `http://${req.headers.host}`;
        const request = new Request(new URL(req.url, origin), { method: req.method, headers: req.headers, ...(req.method === 'POST' ? { body: req, duplex: 'half' } : {}) });
        const reply = await handleRsvp(request, process.env);
        res.writeHead(reply.status, Object.fromEntries(reply.headers));
        res.end(Buffer.from(await reply.arrayBuffer()));
        return;
      }
      if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405); res.end(); return; }
      if (path === '/__dev/status') {
        const source = await readFile(index);
        res.setHeader('Content-Type', MIME['.json']);
        res.end(JSON.stringify({
          pid: process.pid, command: [process.execPath, ...process.execArgv, ...process.argv.slice(1)],
          cwd: process.cwd(), root, index, startedAt,
          rsvpRuntime: runtime, address: server.address(), liveReload: true, cache: 'no-store',
          indexSha256: createHash('sha256').update(source).digest('hex')
        }, null, 2));
        return;
      }
      if (path === '/__dev/events') {
        res.writeHead(200, { 'Content-Type': 'text/event-stream', Connection: 'keep-alive' });
        res.write(`event: ready\ndata: ${JSON.stringify({ root, index })}\n\n`);
        clients.add(res);
        req.on('close', () => clients.delete(res));
        return;
      }
      let sourceFile;
      if (path === CLIENT_PATH) sourceFile = resolve(PROJECT_ROOT, 'scripts/live-reload.js');
      else {
        const parts = path.split('/');
        if (parts.some(part => part.startsWith('.'))) { res.writeHead(403); res.end(); return; }
        sourceFile = resolve(root, '.' + path);
        if (sourceFile !== root && !sourceFile.startsWith(root + sep)) { res.writeHead(403); res.end(); return; }
        if ((await stat(sourceFile)).isDirectory()) sourceFile = resolve(sourceFile, 'index.html');
      }
      let content = await readFile(sourceFile);
      const extension = extname(sourceFile).toLowerCase();
      if (extension === '.html') {
        const html = content.toString('utf8');
        // Dev-only injection: the on-disk HTML and production experience stay intact.
        content = Buffer.from(html.includes('</body>') ? html.replace('</body>', INJECTION + '</body>') : html + INJECTION);
      }
      res.setHeader('Content-Type', MIME[extension] || 'application/octet-stream');
      res.setHeader('X-Hue-Source-File', encodeURI(sourceFile));
      res.setHeader('Content-Length', content.length);
      res.end(req.method === 'HEAD' ? undefined : content);
    } catch (error) {
      res.writeHead(error.code === 'ENOENT' || error.code === 'ENOTDIR' ? 404 : 500, { 'Content-Type': MIME['.txt'] });
      res.end(error.code === 'ENOENT' || error.code === 'ENOTDIR' ? 'Not found' : 'Unable to read source file');
    }
  });
  try {
    await new Promise((accept, reject) => {
      server.once('error', reject);
      server.listen(port, host, accept);
    });
  } catch (error) {
    watcher.close(); clearInterval(heartbeat);
    throw error;
  }
  return {
    server, root, index, url: `http://${host}:${server.address().port}`,
    async close() {
      watcher.close(); clearTimeout(debounce); clearInterval(heartbeat);
      for (const client of clients) client.end();
      await new Promise(accept => server.close(accept));
    }
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const runtime = await configureLocalRuntime(PROJECT_ROOT);
    console.log('[rsvp-runtime]', JSON.stringify(runtime));
    const app = await createDevServer({ runtime });
    console.log(`Huế dev server: ${app.url}\nPID: ${process.pid}\nSource root: ${app.root}\nHTML: ${app.index}\nLive reload: enabled; cache: no-store\nInspect: ${app.url}/__dev/status`);
    for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, async () => { await app.close(); process.exit(0); });
  } catch (error) {
    console.error(error.code === 'EADDRINUSE' ? 'Port 4186 is already in use. Inspect that process before starting another server.' : error);
    process.exitCode = 1;
  }
}
