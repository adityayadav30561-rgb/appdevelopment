// Renders the app icon, Android adaptive icon, splash mark, favicon and web-app icons from one SVG mark.
import fs from 'node:fs';
import sharp from 'sharp';

const star = (cx, cy, r, inner = 0.42) => {
  const pts = [];
  for (let k = 0; k < 10; k++) {
    const a = ((-90 + k * 36) * Math.PI) / 180;
    const rr = k % 2 ? r * inner : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
};
// Faceted: lit left halves, shaded right halves.
const facets = (cx, cy, r, inner = 0.42) => {
  let out = '';
  for (let k = 0; k < 5; k++) {
    const a = -90 + k * 72;
    const p = (deg, rad) => [cx + rad * Math.cos((deg * Math.PI) / 180), cy + rad * Math.sin((deg * Math.PI) / 180)];
    const [ox, oy] = p(a, r), [lx, ly] = p(a - 36, r * inner), [rx, ry] = p(a + 36, r * inner);
    out += `<polygon points="${cx},${cy} ${lx},${ly} ${ox},${oy}" fill="#F6DD86"/><polygon points="${cx},${cy} ${ox},${oy} ${rx},${ry}" fill="#C29530"/>`;
  }
  return out + `<polygon points="${star(cx, cy, r, inner)}" fill="none" stroke="#6B4C10" stroke-width="4" stroke-linejoin="round"/>`;
};

const mark = (s = 1, dy = 0) => `
  <g transform="translate(512 ${512 + dy}) scale(${s}) translate(-512 -512)">
    <polygon points="268,372 512,742 756,372 664,372 512,604 360,372" fill="url(#brass)" stroke="#6B4C10" stroke-width="6" stroke-linejoin="round"/>
    <polygon points="512,742 756,372 664,372 512,604" fill="#000" opacity="0.18"/>
    <polygon points="300,382 512,704 724,382" fill="none" stroke="#FCEFB8" stroke-width="5" opacity="0.6" stroke-linejoin="round"/>
    ${facets(512, 262, 88)}
  </g>`;

const defs = `<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B4A2A"/><stop offset="1" stop-color="#1A2112"/></linearGradient>
  <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6DD86"/><stop offset="0.5" stop-color="#D7AE45"/><stop offset="1" stop-color="#A27A22"/></linearGradient>
  <pattern id="tw" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="14" stroke="#000" stroke-opacity="0.12" stroke-width="5"/></pattern>
</defs>`;

const full = (rounded) => `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${defs}
  <rect width="1024" height="1024" rx="${rounded ? 224 : 0}" fill="url(#bg)"/><rect width="1024" height="1024" rx="${rounded ? 224 : 0}" fill="url(#tw)"/>
  ${mark(1, 10)}</svg>`;
const fg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${defs}${mark(0.62, 10)}</svg>`;

fs.mkdirSync('assets', { recursive: true });
fs.mkdirSync('public/icons', { recursive: true });
const png = (svg, size, file) => sharp(Buffer.from(svg)).resize(size, size).png().toFile(file);
await png(full(false), 1024, 'assets/icon.png');
await png(fg, 1024, 'assets/adaptive-icon.png');
await png(fg, 1024, 'assets/splash-icon.png');
await png(full(true), 48, 'assets/favicon.png');
await png(full(false), 180, 'public/icons/apple-touch-icon.png');
await png(full(true), 192, 'public/icons/icon-192.png');
await png(full(true), 512, 'public/icons/icon-512.png');
await png(full(false), 512, 'public/icons/maskable-512.png');
console.log('icons written');
