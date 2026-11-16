import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import sirv from 'sirv';

const { values } = parseArgs({ options: {
  host: { type: 'string', default: '127.0.0.1' },
  port: { type: 'string', default: '4321' },
  dir: { type: 'string', default: process.env.IPT_PREVIEW_DIR ?? 'dist' },
} });
const port = Number(values.port);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Use a valid local preview port.');
if (values.host !== '127.0.0.1') throw new Error('The local preview binds to 127.0.0.1.');

const directory = resolve(values.dir);
const notFound = readFileSync(resolve(directory, '404.html'));
const headers = readFileSync(resolve(directory, '_headers'), 'utf8').split(/\r?\n/).flatMap((line) => {
  const match = /^\s+([\w-]+):\s*(.+)$/.exec(line);
  return match ? [[match[1], match[2]]] : [];
});
const serve = sirv(directory, { dev: true, etag: true, dotfiles: false });

createServer((request, response) => {
  for (const [name, value] of headers) response.setHeader(name, value);
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const missing = () => response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
    .end(request.method === 'HEAD' ? undefined : notFound);
  let decoded;
  try { decoded = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname); }
  catch { missing(); return; }
  if (decoded === '/_headers' || decoded === '/_redirects') { missing(); return; }
  serve(request, response, missing);
}).listen(port, values.host, () => {
  console.log(`Local preview at http://${values.host}:${port}/`);
});
