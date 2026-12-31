// Run after the build. Fails if the built page is missing, or points at a script or style that was not built.
import { existsSync, readFileSync } from 'node:fs';

const out = ['dist', 'build'].find((d) => existsSync(`${d}/index.html`));
if (!out) throw new Error('No built index.html');
const html = readFileSync(`${out}/index.html`, 'utf8');
const refs = [...html.matchAll(/<(?:script|link)\b[^>]*?(?:src|href)="([^"]+\.(?:js|css))"/g)]
  .map((m) => m[1])
  .filter((u) => !/^(https?:)?\/\//.test(u) && !u.startsWith('/__/'));
if (!refs.length) throw new Error('The page loads no script or style');
const missing = refs.filter((u) => {
  const parts = u.replace(/^\.?\//, '').split('/');
  return !parts.some((_, i) => existsSync(`${out}/${parts.slice(i).join('/')}`));
});
if (missing.length) throw new Error(`Missing from the build: ${missing.join(', ')}`);
console.log(`Load check passed: ${refs.length} files`);
