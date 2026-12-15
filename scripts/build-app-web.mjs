// Copies the web app into www/ for the native (Capacitor) build.
// The website itself is served straight from the repository root by Vercel; this is only for the store apps.
import { cpSync, rmSync, mkdirSync } from 'node:fs';

rmSync('www', { recursive: true, force: true });
mkdirSync('www');
for (const f of ['index.html', 'privacy.html', 'manifest.webmanifest', 'img']) cpSync(f, 'www/' + f, { recursive: true });
console.log('www/ ready');
