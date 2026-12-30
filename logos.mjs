// Fetch a logo for every place that has a website but no logos/<host>.png yet. Run: node logos.mjs
// shortcut: these are site favicons from Google's favicon service (128px at best); drop a better PNG into logos/ to override one.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';

mkdirSync('logos', { recursive: true });
const hosts = new Set(JSON.parse(readFileSync('places.json')).map(p => (p.url || '').split('/')[2]).filter(Boolean));
let got = 0;
for (const host of hosts) {
  const file = `logos/${host}.png`;
  if (!/^[a-z0-9.-]+$/i.test(host) || existsSync(file)) continue;
  try {
    // -f: the service answers 404 (with a placeholder globe) for sites it has no icon for
    execFileSync('curl', ['-fsSL', '-m', '20', '-o', file, `https://www.google.com/s2/favicons?sz=128&domain=${host}`], { stdio: 'ignore' });
    got++;
  } catch { rmSync(file, { force: true }); console.log('no logo for', host); }
}
console.log(`fetched ${got}, ${hosts.size} sites in total`);
