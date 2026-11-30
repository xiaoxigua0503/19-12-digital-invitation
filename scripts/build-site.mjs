import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const target = resolve(root, 'dist');
await rm(target, { recursive: true, force: true });
await mkdir(target);
await cp(resolve(root, 'index.html'), resolve(target, 'index.html'));
await cp(resolve(root, 'robots.txt'), resolve(target, 'robots.txt'));
await cp(resolve(root, 'secret-pathways-assets'), resolve(target, 'secret-pathways-assets'), { recursive: true, filter: source => !source.endsWith('.hdr') });
try { await cp(resolve(root, 'assets'), resolve(target, 'assets'), { recursive: true }); } catch (e) { if (e.code !== 'ENOENT') throw e; }
await writeFile(resolve(target, '_routes.json'), JSON.stringify({ version: 1, include: ['/api/rsvp'], exclude: [] }));
await writeFile(resolve(target, '_headers'), '/secret-pathways-assets/site-config.js\n  Cache-Control: no-store\n');
console.log('Static site prepared in dist/. Apps Script code, guides, archives and secrets are excluded. Cloudflare Pages bundles functions/ separately.');
