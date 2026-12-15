// 15 Dec: Next 16 static export writes the link-prefetch files as  about/__next.about/__PAGE__.txt
// but the browser asks for  about/__next.about.__PAGE__.txt  (dots), so every page logged 404s in the console.
// After `next build`, copy each one to the dotted name as well. Pages worked before; this only removes the 404s.
import { readdirSync, statSync, copyFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
const OUT = 'out';
let n = 0;
const walk = d => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) { if (f.startsWith('__next.')) copyTree(d, p); else walk(p); } } };
function copyTree(parent, nextDir) {
  const files = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? files(p) : [p]; });
  for (const f of files(nextDir)) {
    const dotted = relative(parent, f).split(sep).join('.');
    copyFileSync(f, join(parent, dotted)); n++;
  }
}
walk(OUT);
console.log(`fix-prefetch: ${n} files copied to their dotted names`);
