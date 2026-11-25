// A probe: open the game in headless Chrome with the console shown, so a script error is visible.
import { spawn } from 'node:child_process';
import { createReadStream, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const gameDir = join(root, 'game');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };

const server = createServer((request, response) => {
  const url = new URL(request.url ?? '/', 'http://127.0.0.1');
  const file = join(gameDir, normalize(url.pathname === '/' ? '/index.html' : url.pathname));
  if (!existsSync(file)) {
    response.writeHead(404).end('not found');
    return;
  }
  response.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(response);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const args = [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--enable-logging=stderr',
  '--v=0',
  '--window-size=1280,800',
  '--virtual-time-budget=3000',
  `--screenshot=/tmp/probe-game.png`,
  `http://127.0.0.1:${port}/index.html?shot=1&seed=7`,
];
const child = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args, { stdio: 'inherit' });
await new Promise((r) => child.on('exit', r));
server.close();
