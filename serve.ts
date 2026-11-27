// serve.ts — a tiny static file server for play-testing Gravy Run locally.
// Run: deno run --allow-net --allow-read serve.ts
// Then open http://localhost:8000/ in a browser.

const PORT = 8000;
const ROOT = new URL('./game/', import.meta.url);

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
};

Deno.serve({ port: PORT }, async (req) => {
  const url = new URL(req.url);
  let path = decodeURIComponent(url.pathname);
  if (path === '/') path = '/index.html';
  if (path.includes('..')) return new Response('Not found', { status: 404 });
  try {
    const file = await Deno.readFile(new URL(`.${path}`, ROOT));
    const ext = path.slice(path.lastIndexOf('.'));
    return new Response(file, {
      headers: { 'content-type': MIME[ext] ?? 'application/octet-stream' },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
});

console.log(`Gravy Run dev server: http://localhost:${PORT}/`);
