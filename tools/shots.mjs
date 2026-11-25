// Takes the maker's screenshots of the game, with the Chrome that is installed on this machine.
//
//   node tools/shots.mjs
//
// The game is served over http://127.0.0.1 (a browser will not load ES modules from a file:// page), and
// each shot is a real render: the page is opened with a ?shot=N query, the game's own code sets the
// kitchen into that state (a half-built dish on the prep plate, a finished dish on the pass) and draws
// it. Nothing is edited or composited afterwards.

import { spawn } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const gameDir = join(root, 'game');
const outDir = join(root, 'screenshots');
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

/** The shots: a name, the state the game is put into, and the size of the window. */
const SHOTS = [
  { name: '01-cover.png', shot: 1, size: [1280, 800] },
  { name: '02-assembly.png', shot: 2, size: [1280, 800] },
  { name: '03-serve.png', shot: 3, size: [1280, 800] },
  { name: '04-results.png', shot: 4, size: [1280, 800] },
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

/** A tiny static server for game/, on a free port. */
const server = createServer((request, response) => {
  const url = new URL(request.url ?? '/', 'http://127.0.0.1');
  const pathname = decodeURIComponent(url.pathname);
  const file = join(gameDir, normalize(pathname === '/' ? '/index.html' : pathname));
  if (!file.startsWith(gameDir)) {
    response.writeHead(403).end('forbidden');
    return;
  }
  if (!existsSync(file)) {
    response.writeHead(404).end('not found');
    return;
  }
  response.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
  createReadStream(file).pipe(response);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;

if (!existsSync(chrome)) {
  console.error('no Chrome at', chrome);
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });

/** Runs Chrome headless and waits for it to finish writing the picture. */
function take({ name, shot, size }) {
  const target = join(outDir, name);
  const url = `http://127.0.0.1:${port}/index.html?shot=${shot}&seed=7`;
  const args = [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    `--window-size=${size[0]},${size[1]}`,
    '--virtual-time-budget=3000',
    `--screenshot=${target}`,
    url,
  ];
  return new Promise((resolve, reject) => {
    const child = spawn(chrome, args, { stdio: 'ignore' });
    child.on('error', reject);
    child.on('exit', (code) => {
      if (code !== 0) reject(new Error(`${name}: chrome exited with ${code}`));
      else resolve(target);
    });
  });
}

for (const shot of SHOTS) {
  await take(shot);
  console.log(`${shot.name} ${statSync(join(outDir, shot.name)).size} bytes`);
}

server.close();
