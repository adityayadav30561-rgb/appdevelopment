// Builds the web app and publishes it to EAS Hosting on the mithford_again Expo account.
//   npm run deploy:preview   → a preview URL to review first
//   npm run deploy:web       → production: https://vardi.expo.app
// Needs `npx eas-cli login` (as mithford_again) or an EXPO_TOKEN for that account.
import { execSync } from 'node:child_process';
import fs from 'node:fs';

const prod = process.argv.includes('--prod');
const run = (cmd) => execSync(cmd, { stdio: 'inherit', env: { ...process.env, EXPO_PUBLIC_BUILD_TIME: new Date().toISOString() } });

// First deploy: link the project to the Expo account (writes extra.eas.projectId into app.json).
const app = JSON.parse(fs.readFileSync('app.json', 'utf8'));
if (!app.expo.extra?.eas?.projectId) run('npx --yes eas-cli@latest init --non-interactive --force');

run('npx expo export -p web --clear');
run('node scripts/postexport-web.mjs');
run(`npx --yes eas-cli@latest deploy ${prod ? '--prod ' : ''}--non-interactive`);
