# دفتري اليومي · نسخة Angular

The Daftari app rebuilt in Angular 21 (standalone components + signals, zoneless, no NgModules).
It is a one-to-one copy of the old single-file app (`legacy/index.html`): same screens, texts, features,
design (the old CSS is the global stylesheet) and the same saved data, so users keep their history and
devices keep syncing with each other.

## Run

```bash
npm install
npx ng serve --port 4321   # http://localhost:4321
npm run build              # dist/daftari/browser (+ offline file list in sw.js)
```

> `.npmrc` has `legacy-peer-deps=true` because npm 10.9 fails on the test packages otherwise.
> Angular 21 is used because Angular 22 needs Node ≥ 22.22.

## Deploy (Vercel)

Easiest (same as before): `npm run build`, then drag the **`deploy`** folder onto the Vercel project.
It holds the built site, `api/sync.js` and its own `vercel.json`.

Or connect the project folder itself (git / `vercel --prod`): the root `vercel.json` sets
build `npm run build`, output `dist/daftari/browser`, the `/.well-known/assetlinks.json` rewrite
for the Android app, and `api/sync.js` (the sync function, same as before; it needs the same
`KV_REST_API_URL` / `KV_REST_API_TOKEN` environment variables as the old project).

URLs stay compatible: old links like `#prayer` are turned into `#/prayer` on startup.

## Structure

```
src/app/
├── core/        services every feature needs, no screens
│   ├── storage/      StorageService: the ONLY code that touches localStorage ("daftari-v1")
│   ├── day/          DayRecordRepository: one record per day ("d-2026-12-17")
│   ├── settings/     user settings (sections, male/female, habits list…)
│   ├── state/        CalendarService: the selected day and month
│   ├── sync/         sync between devices (end-to-end encrypted)
│   ├── theme/ ui/ text/ utils/   theme, toast, feminine wording, date & number helpers
├── shared/      reusable pieces: icon, sheet (popup), month header, directives, Quran data
├── layout/      the frame: navigation, day dial, section bar, reset box
├── app.ts/html  header, tabs, bottom bar, toast — same markup as the old app
└── features/    one folder per section
    └── <name>/
        ├── domain/        types + rules, plain TypeScript (no Angular)
        ├── data/          services that read/write through core
        ├── ui/            small components (one card = one component)
        ├── <name>.page.ts the routed page, only puts the cards together
        └── <name>.api.ts  what other sections may use
```

Sections: home, prayer, qiyam, jannah, quran, habits, tasks, goals, money, study, reading, weight,
ramadan, guide, stats, onboarding, sync. The day percentage lives in
`features/stats/data/day-score.service.ts`.

See **PORTING.md** for the conventions (keeping the old DOM/classes, where each old function went).
