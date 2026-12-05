# Vardi: CAPF-inspired learning and duel app (client demo)

An Expo (React Native) app for CAPF Assistant Commandant aspirants. Users study free and paid
batches, practise MCQs, duel other aspirants live, keep a daily streak, earn medals and
rank up through 13 CAPF-pattern ranks from Constable to Director General.

One codebase runs as a **web link** (EAS Hosting, like `toyscartel.expo.app`) and as an
**Android APK** later.

## What's in the demo

| Area | Screens |
|---|---|
| Enlist | Onboarding, demo Google sign-in, enlistment form (name, target force: BSF, ITBP, CRPF, SSB or CISF, optional demo progress) |
| App tour | Guided walkthrough on the first visit to Base: spotlights each section and tab. Replay it from Service book › App tour |
| Base | Rank card with XP bar, quick duel, practice / challenge / ranked tiles, daily orders, continue learning, recent duels |
| Duel | Duel HQ, live matchmaking (radar), private rooms by 4-digit code, training opponent, live duel (60 s, 10 Q), result with XP breakdown and answer review |
| Ranks | Weekly and all-time leaderboard with podium, 13-rank ladder |
| Academy | Genesis Batch, Articulate Batch, Free Batch, Free Batch 2. Batch › subjects › Videos and PDFs tabs. A video shows key notes and, below them, that lecture's PDF. In-app PDF reader with download |
| Practice | Topic drills with instant explanations (80 checked questions in 4 topics) |
| Service book | Profile, stats, ribbon rack, medals (12), streak and streak shields, career path |
| Moments | Promotion ceremony, medal toasts, streak-broken sheet with shield |

Demo-only: the **Demo controls** card on the Service tab (+500 XP, miss 2 days,
trigger a promotion, sign out). Google sign-in is a demo account chooser: no Google account
is used. The checkout takes no money. Prices, lecture notes and PDFs are sample data, and
videos play a sample clip.

The syllabus (subjects, lectures, key notes) lives in `src/data/syllabus.json`.
`python3 scripts/make-pdfs.py` rebuilds the sample PDFs and their page previews in
`public/pdfs/` from it (needs reportlab and poppler).

Open `/design-kit` to see every insignia, medal and ribbon on one page.

## Does the duel work on the web link?

Yes. Duels need a live connection between two players. The app uses WebSockets, which
every phone browser supports, so the duel works the same on the web link and in the APK.

- **Matchmaking:** players announce themselves on a lobby channel. When two meet, one
  invites the other, both get the same question seed, and both start the same countdown.
- **During the duel:** each answer sends a live score update to the opponent. Leaving is
  noticed within about 12 s and counts as a forfeit.
- **No one online:** after 8 s the app offers a training opponent paced to your rank, so a
  demo with one phone still works.

For the demo it uses a free public MQTT broker (`broker.emqx.io`, with HiveMQ as backup).
That is fine for a client demo but not for launch: anyone could read the public channels,
and there is no server-side scoring. **For production** replace `src/duel/mqttLink.ts` with
Supabase Realtime or a small WebSocket server that also keeps the score. The protocol in
`src/duel/protocol.ts` stays the same.

Test it:

```bash
npm run test:duel
```

That runs the real protocol against a local broker: one fair pair forms from three
players, scores arrive live, leaving is detected, and room codes work. To try two
browsers offline, run `node scripts/local-broker.mjs` and start the app with
`EXPO_PUBLIC_DUEL_BROKER=ws://<your-ip>:18884`.

## Run

```bash
npm install
npm run web          # http://localhost:8081
npm start            # then scan the QR code with Expo Go on Android
```

## Deploy the web link (EAS Hosting, `mithford_again` account)

```bash
npx eas-cli login    # as mithford_again, once
npm run deploy:preview
npm run deploy:web   # production: https://vardi.expo.app
```

The first run links the project to the account with `eas init`. On a phone, open the link
and tap **Install**: Chrome installs it as a real app (in the app drawer, no Chrome badge),
because the site has a complete manifest (`public/manifest.json`, with `id` and `any` and
`maskable` icons) and a service worker with a fetch handler (`public/sw.js`, registered in
production only). The worker also caches the app so it opens offline.

## Android APK (later)

```bash
npm run build:apk    # EAS Build, "preview" profile, outputs an installable .apk
```

`eas.json` has `development`, `preview` (APK) and `production` (Play Store bundle) profiles.
Package name: `com.mithford.vardi`.

## How it's built

- Expo SDK 57, Expo Router, React Native Web. One JavaScript stack, so the web link gets
  the same slide-in pages and swipe-back as the app.
- Native feel on the web: the platform's own typeface for body text, haptics (vibration on
  Android browsers), no pinch-zoom or bounce, safe areas, phone-width frame on desktop,
  installable manifest (`scripts/postexport-web.mjs`).
- Type: Barlow Condensed for display and numbers; system UI font for body.
- Insignia (`src/components/Insignia.tsx`) follow the CAPF pattern in vector: red chevrons
  on sleeve patches (Sr Ct 2, HC 3), stars over the red-and-blue strip (ASI to Inspector),
  three stars for AC, the emblem with stars from DC to DIG, and the crossed sword and baton
  for IG and DG, on green gabled boards with the force's title (BSF, ITBP, CRPF, SSB or
  CISF) at the foot. The national emblem is traced to vector from the artwork the client
  supplied (`src/components/emblemPaths.ts`). **Before launch**, confirm the rights to that
  artwork and the use of the State Emblem: the State Emblem of India (Prohibition of
  Improper Use) Act, 2005 restricts it. The `Emblem` component is kept separate to swap out.
  Medals (`src/components/Medal.tsx`) are struck bronze, silver and gold on woven ribbons.
- State: Zustand, saved on the device (`src/store/game.ts`). XP, ranks, streaks, medals,
  daily orders and purchases.

```
src/app/            screens (file-based routes)
src/components/     UI kit, insignia, medals, game widgets
src/data/           ranks, questions, courses, medals, sample aspirants
src/duel/           protocol, MQTT link, match session and training opponent
src/store/          game state
scripts/            icons, web post-export, deploy, duel test, local broker
```

## Next for production

1. Accounts and a backend (e.g. Supabase): profiles, XP and purchases on the server.
2. A server-side duel: matchmaking and scoring on the server, so results can't be faked.
3. Payments: Razorpay on the web, Google Play Billing in the APK.
4. Video hosting for lectures (e.g. Mux or Bunny Stream) with access tied to purchase.
5. A question bank managed by the client's faculty, with an admin panel.
