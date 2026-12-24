import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const types = { '.txt':'text/plain; charset=utf-8', '.xml':'application/xml; charset=utf-8', '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.mjs':'text/javascript; charset=utf-8', '.png':'image/png', '.jpg':'image/jpeg', '.mp4':'video/mp4', '.woff2':'font/woff2' };
// Match the exact static Pages redirects emitted by the build.
const redirects = new Map((await readFile(path.join(root, '_redirects'), 'utf8'))
  .split(/\r?\n/).filter(line => line.trim() && !line.startsWith('#'))
  .map(line => { const [source, target, status] = line.trim().split(/\s+/); return [source, { target, status: Number(status) }]; }));
const server = createServer(async (request, response) => {
  let pathname, search = '';
  try { const url = new URL(request.url, 'http://localhost'); pathname = decodeURIComponent(url.pathname); search = url.search; }
  catch { pathname = '/'; }
  const redirect = redirects.get(pathname);
  if (redirect) {
    response.writeHead(redirect.status, { location: redirect.target + search }); response.end(); return;
  }
  let file = pathname === '/' ? path.join(root,'index.html') : path.resolve(root, `.${pathname}`);
  if (!file.startsWith(`${root}${path.sep}`) && file !== path.join(root,'index.html')) {
    response.writeHead(400); response.end('Bad request'); return;
  }
  if (pathname !== '/' && pathname.endsWith('/')) file = path.join(file, 'index.html');
  try {
    if (!(await stat(file)).isFile()) throw new Error('not a file');
    response.writeHead(200, { 'content-type':types[path.extname(file)] || 'application/octet-stream' });
    response.end(await readFile(file));
  } catch {
    response.writeHead(404, { 'content-type':'text/html; charset=utf-8' });
    response.end(await readFile(path.join(root, (['vi','es','pt','fr','de','ja','ko','zh-cn','hi'].includes(pathname.split('/')[1]) ? pathname.split('/')[1] + '/404.html' : '404.html'))));
  }
});
server.listen(Number(process.env.PORT || 4173), '127.0.0.1', () => console.log(`Preview: http://127.0.0.1:${server.address().port}`));
