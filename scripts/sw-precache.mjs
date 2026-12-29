/**
 * Runs after `ng build`: writes the list of built files into sw.js so the app
 * works offline from the first visit (the old app was a single file, so it did too).
 * The cache name includes a hash of the list, so each deploy replaces the old cache.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const dir = 'dist/daftari/browser';
const skip = /(^|\/)(sw\.js|robots\.txt|sitemap\.xml|og\.jpg|assetlinks\.json|\.well-known\/.*|index\.html|3rdpartylicenses\.txt|prerendered-routes\.json)$/;

const files = [];
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else files.push('/' + relative(dir, p).replace(/\\/g, '/'));
  }
})(dir);

const list = ['/', ...files.filter((f) => !skip.test(f)).sort()];
const hash = createHash('sha1');
for (const f of list.slice(1)) hash.update(f).update(readFileSync(join(dir, f)));
const version = 'daftari-ng-' + hash.digest('hex').slice(0, 10);

const swPath = join(dir, 'sw.js');
const sw = readFileSync(swPath, 'utf8')
  .replace(/const V='[^']*'/, `const V='${version}'`)
  .replace(/SHELL=\[[^\]]*\]/, 'SHELL=' + JSON.stringify(list));
writeFileSync(swPath, sw);
console.log(`sw.js: ${list.length} files, cache ${version}`);
