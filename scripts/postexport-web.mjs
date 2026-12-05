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
html = html.replace(/<title>[^<]*<\/title>/, '<title>Vardi</title>');
html = html.replace('</head>', `${head}</head>`);
fs.writeFileSync(file, html);
console.log('Added installable-app metadata to dist/index.html');
