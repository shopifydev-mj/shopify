import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { ROOT } from './site-layout.mjs';

const port = Number(process.argv[2] || 4173);
const prefix = '/shopify/';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf'
};

function notFound(request, response) {
  response.writeHead(404, { 'Content-Type': types['.html'] });
  if (request.method === 'HEAD') return response.end();
  createReadStream(join(ROOT, '404.html'))
    .on('error', () => response.end('Page not found'))
    .pipe(response);
}

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    if (url.pathname === '/shopify') {
      response.writeHead(302, { Location: prefix }).end();
      return;
    }
    const route = decodeURIComponent(url.pathname.slice(url.pathname.startsWith(prefix) ? prefix.length : 1));
    if (!/^[\w./-]*$/.test(route) || route.split('/').some(segment => segment.startsWith('.'))) {
      return notFound(request, response);
    }
    const type = types[extname(route)];
    const path = join(ROOT, type ? route : join(route, 'index.html'));
    if (!(await stat(path)).isFile()) {
      return notFound(request, response);
    }
    if (!type && !url.pathname.endsWith('/')) {
      response.writeHead(301, { Location: url.pathname + '/' + url.search }).end();
      return;
    }
    response.writeHead(200, { 'Content-Type': type || types['.html'] });
    if (request.method === 'HEAD') response.end();
    else createReadStream(path).pipe(response);
  } catch {
    notFound(request, response);
  }
}).listen(port, '127.0.0.1', () => console.log(`Portfolio preview: http://127.0.0.1:${port}/`));
