/**
 * Runs after the build: makes a "deploy" folder you can drag onto Vercel as-is,
 * like the old app's folder: the built site + api/sync.js + vercel.json.
 */
import { cpSync, rmSync, writeFileSync } from 'node:fs';

rmSync('deploy', { recursive: true, force: true });
cpSync('dist/daftari/browser', 'deploy', { recursive: true });
cpSync('api', 'deploy/api', { recursive: true });
writeFileSync('deploy/vercel.json', JSON.stringify({
  rewrites: [{ source: '/.well-known/assetlinks.json', destination: '/assetlinks.json' }],
  headers: [
    { source: '/(.well-known/)?assetlinks.json', headers: [{ key: 'Content-Type', value: 'application/json' }] },
    { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
  ],
}, null, 2) + '\n');
console.log('deploy/ ready: drag it onto Vercel');
