// Makes the exported web build behave like an installed app: home-screen metadata,
// full-screen launch, no pinch-zoom or rubber-band scrolling, and the right status-bar colours.
// Expo's "single" web output uses a fixed HTML template, so this runs after `expo export -p web`.
import fs from 'node:fs';
import path from 'node:path';

const file = path.resolve('dist/index.html');
let html = fs.readFileSync(file, 'utf8');

const head = `
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, maximum-scale=1, user-scalable=no" />
    <meta name="description" content="Study CAPF courses, duel other aspirants live and rank up from Constable to Director General." />
    <link rel="manifest" href="/manifest.json" />
    <meta name="theme-color" content="#232C19" />
    <meta name="application-name" content="Vardi" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="Vardi" />
    <meta name="format-detection" content="telephone=no" />
    <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
    <link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192.png" />
    <style>
      html,body{background:#1D2416;overscroll-behavior:none;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;-webkit-text-size-adjust:100%}
      body{position:fixed;inset:0;overflow:hidden}
      *{-webkit-user-select:none;user-select:none}
      input,textarea{-webkit-user-select:text;user-select:text}
    </style>
`;

html = html.replace(/<meta name="viewport"[^>]*\/?>\s*/, '');
// Expo's template adds its own theme-color; keep only ours.
html = html.replace(/<meta name="theme-color"[^>]*\/?>\s*/g, '');
html = html.replace(/<title>[^<]*<\/title>/, '<title>Vardi</title>');
html = html.replace('</head>', `${head}</head>`);
fs.writeFileSync(file, html);
console.log('Added installable-app metadata to dist/index.html');

// Service worker: list the built app files so the installed app opens offline. Chrome also needs
// a worker with a fetch handler to install the link as a real app rather than a shortcut.
const dist = path.resolve('dist');
const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
const files = walk(dist)
  .map((full) => `/${path.relative(dist, full).split(path.sep).join('/')}`)
  .filter((url) => url !== '/sw.js' && !url.endsWith('.map') && !url.endsWith('metadata.json'))
  .filter((url) => !url.startsWith('/pdfs/') && !url.startsWith('/icons/') && url !== '/manifest.json')
  .filter((url) => !url.includes('/vector-icons/'));
const precache = ['/', ...files].map((url) => encodeURI(url));
const version = process.env.EXPO_PUBLIC_BUILD_TIME || String(Date.now());
const swFile = path.join(dist, 'sw.js');
const template = fs.readFileSync(swFile, 'utf8');
if (!template.includes("'__VERSION__'") || !template.includes('const PRECACHE = [];')) {
  console.error('dist/sw.js has no placeholders: run `expo export -p web` again before this script.');
  process.exit(1);
}
fs.writeFileSync(
  swFile,
  template
    .replace("const VERSION = '__VERSION__';", `const VERSION = ${JSON.stringify(version)};`)
    .replace('const PRECACHE = [];', `const PRECACHE = ${JSON.stringify(precache)};`),
);
console.log(`Service worker precaches ${precache.length} files, version ${version}`);
