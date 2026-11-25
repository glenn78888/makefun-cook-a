// Takes the maker's screenshots of the game, with the Chrome that is installed on this machine.
//
//   node tools/shots.mjs
//
// Each shot is a real render: the page is opened with a ?shot=N query, the game's own code sets the
// kitchen into that state (a half-built dish on the prep plate, a finished dish on the pass) and draws
// it. Nothing is edited or composited afterwards.

import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const outDir = join(root, 'screenshots');
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

/** The shots: a name, the state the game is put into, and the size of the window. */
const SHOTS = [
  { name: '01-cover.png', shot: 1, size: [1280, 800] },
  { name: '02-assembly.png', shot: 2, size: [1280, 800] },
  { name: '03-serve.png', shot: 3, size: [1280, 800] },
];

if (!existsSync(chrome)) {
  console.error('no Chrome at', chrome);
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });

/** Runs Chrome headless and waits for it to finish writing the picture. */
function take({ name, shot, size }) {
  const target = join(outDir, name);
  const url = `file://${join(root, 'game', 'index.html')}?shot=${shot}&seed=7`;
  const args = [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    `--window-size=${size[0]},${size[1]}`,
    '--virtual-time-budget=2500',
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
  const bytes = statSync(join(outDir, shot.name)).size;
  console.log(`${shot.name} ${bytes} bytes`);
}
