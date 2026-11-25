// Compares two hand-ins, file by file, and says whether they are the same bytes.
//
//   node tools/compare.mjs out out2

import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

/** Every file under a directory, by path, with its digest. */
function digests(dir) {
  const out = new Map();
  const walk = (here) => {
    for (const name of readdirSync(here).sort()) {
      const path = join(here, name);
      if (statSync(path).isDirectory()) walk(path);
      else {
        const bytes = readFileSync(path);
        out.set(relative(dir, path), {
          bytes: bytes.length,
          sha256: createHash('sha256').update(bytes).digest('hex'),
        });
      }
    }
  };
  walk(dir);
  return out;
}

const a = digests(process.argv[2] ?? 'out');
const b = digests(process.argv[3] ?? 'out2');
const paths = [...new Set([...a.keys(), ...b.keys()])].sort();
let same = true;
for (const path of paths) {
  const left = a.get(path);
  const right = b.get(path);
  if (!left || !right || left.sha256 !== right.sha256) {
    same = false;
    console.log('DIFFERS', path, left?.sha256 ?? '-', right?.sha256 ?? '-');
  }
}
let total = 0;
for (const entry of a.values()) total += entry.bytes;
console.log(`${paths.length} files, ${total} bytes`);
console.log(same ? 'the two hand-ins are byte for byte the same' : 'THE TWO HAND-INS DIFFER');
process.exit(same ? 0 : 1);
