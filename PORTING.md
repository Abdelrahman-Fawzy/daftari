# Porting guide: old app → Angular

The goal is a **one-to-one copy** of the old app (`legacy/index.html`): same screens,
same texts, same features, same saved data, same look. Only the code structure changes.

- Old code, split by section: `legacy/js/*.js` (the whole file is `legacy/index.html`).
- Old CSS is already the global stylesheet (`src/styles.css`). **Do not write CSS**;
  reuse the old classes. Components have no `styles`.
- The old app can be opened at http://localhost:4317 (same data format) to compare.

## 1. Folder layout of a feature

```
src/app/features/<name>/
  domain/        models + rules. Plain TypeScript, no Angular, no storage. Pure functions.
  data/          @Injectable services that read/write through core services.
  ui/            components (cards, rows, forms). Small and focused.
  <name>.page.ts the routed page: only puts the ui components together.
  <name>.api.ts  what OTHER features may use (re-exports from domain/data). Keep it small.
```

Rule of thumb: if it can run without a browser, it goes in `domain/`.

## 2. The DOM must stay the same as the old HTML

The old CSS uses selectors like `.grid>.card`, `.pr .pc>button:first-child`, `.mhead + .grid`.
An extra wrapper element breaks them. So:

- A card that sits in a `.grid` is a component **on the `<section>` itself**:
  ```ts
  @Component({ selector: 'section[appPrayerDayCard]', host: { class: 'card' }, template: `...` })
  ```
  used as `<section appPrayerDayCard></section>`. Same for rows: `div[appTaskRow]`, etc.
- Pages and other wrapper components use `host: { style: 'display:contents' }`.
- Copy the old template strings into Angular templates **with the same tags, classes,
  ids, attributes, inline styles and Arabic text**. Only replace the JS parts:
  `${...}` → `{{ }}`/`@if`/`@for`, `data-a="x"` → `(click)="x()"`, etc.
  Keep `aria-*`, `title`, `role` and inline `style` exactly.

## 3. Old globals → new services

| Old | New |
|---|---|
| `get(k)`, `list('t-')`, `M.keys()` | `StorageService.get/list/keys` (`core/storage`) |
| `put(k,v)` / `M.set`+`flush` | `StorageService.put(k, v)` / `putMany` |
| `del(k,label)` (delete + undo toast) | `storage.remove(k)` then `toast.show('اتمسح: '+label, () => storage.put(k, old))` |
| `dayDoc(k)` | `DayRecordRepository.get(k)` (read-only) |
| `dd(k)` … `put('d-'+k, x)` | `DayRecordRepository.update(k, d => { ...change d... })` |
| `cfg()`, `saveCfg(ch)` | `SettingsService.settings()`, `SettingsService.update(ch)` |
| `MALE()` | `SettingsService.isMale()` |
| `secOn(id)`, `isNew()` | `SettingsService.isSectionOn(id)`, `SettingsService.isNew()` |
| `day`, `key(day)`, `month` | `CalendarService.day()`, `.dayKey()`, `.month()` (`core/state`) |
| `mhead('title')` | `<div appMonthHead title="..."></div>` (`shared/components/month-head`) |
| `toast(msg, true)` + `undo=` | `ToastService.show(msg, undoFn)` |
| `ar`, `arf`, `pc`, `uid` | `arNum`, `arNum1`, `percent`, `uid` (`core/utils/number.utils`) |
| `key`, `parse`, `add`, `mkey`, `fmtD`, `fmtM`, `fT`, `monthDays`, `isFut`, `rng('week'|'month'|'year')`, `WDN`, `WDO`, `hijF` | `core/utils/date.utils` (names in its comments) |
| `ico('x')` | `<svg appIcon="x"></svg>` (`shared/components/icon`) |
| `esc(text)` | normal `{{ }}` binding (Angular escapes) |
| `render()` | nothing: templates update by themselves from signals/computed |
| `data-f` forms + `POPF` popups | `<app-sheet title="...">` opened by `<button appAdd="...">` in the card title; add + edit share one form with `sheetState()`; rows end with `<app-row-actions>` |
| `VT(view, todayCard)` (daily cards on top of a page) | page starts with `<div class="grid gtop"> ...today card... </div>` |
| `PCITY`, `pTimes`, `pNext`, `fMin`, `inTxt`, `PTC()` | `features/prayer/domain/prayer-times.ts`, `PrayerLocationService` |
| `QSN/QSNA`, `QSP`, `QJP`, `QAY`, `QL`, `QN`, `QSE` | `shared/data/quran.data.ts` |

## 4. Rules

1. **Same data.** Same storage keys, same field names, same value shapes. Never touch `localStorage`
   directly (except things the old app also kept outside "daftari-v1", e.g. `daftari-sync`).
2. **Text the user typed** (titles, names, notes) goes inside an element with `data-u`:
   `<span data-u>{{ t.title }}</span>`. The feminine-wording layer skips it.
   All other text is written in the masculine form, as in the old code; it is changed automatically.
3. **Signals.** Read state with `computed()`; repositories read `StorageService` so they update by themselves.
   Component-local UI state (open/closed, selected tab) = `signal()` in the component
   (old module-level `let x=...` UI variables).
4. **Forms.** Prefer a plain `<form (submit)="save($event)">` reading `new FormData(form)` like the old
   `data-f` handlers, or `FormsModule` when two-way binding is clearer. Keep the old field names.
5. **Own folder only.** Write only inside your feature folder(s). Do not edit `core/`, `shared/`, `layout/`,
   `app.*`, `styles.css`, or another feature. If you need something there, put it in your own folder
   and mention it in your report.
6. **Other features' data.** If you need data owned by another section (e.g. tasks linked to goals),
   use its `<name>.api.ts` if it exists; otherwise read its storage records through a small read-only
   function in your own `data/` folder with a `// TODO(api): use <feature>.api.ts` comment.
7. **Keep names findable.** When a function is a port of an old one, say so in a short comment:
   `/** Old: hDoneD */`.
8. **Readable over clever.** Small functions, clear names, short comments that explain *why*.
   No NgModules, no RxJS unless needed, standalone components, `inject()`.

## 5. Checking your work

Compile with template type-checking (safe to run while others work, it writes outside the project):

```bash
npx ngc -p tsconfig.app.json --outDir "%TEMP%/ngc-<your-feature>"
```

Fix every error in your own folder. Ignore errors in other features' folders (they are being ported).
Do not run `ng build` or `ng serve`.

## Keep it easy (screens and sizes)
- **Dividers:** a long page is cut in `src/app/layout/page-tabs/page-tabs.service.ts` (`PAGE_TABS`). The first divider is what the user does today.
- **Rows stay quiet:** title, one grey line, and `<app-row-actions>` (⋮). Edit, delete and other choices live in its menu.
- **Text sizes:** 13, 14, 16, 18 and big numbers only (`--fs-*`).
- **Quick log** on the home page (`home/ui/quick-log.component.ts`) is for things written many times a day.

## The look
- `src/styles.css` = layout, `src/theme.css` = colors, cards, shadows, buttons and motion (loaded last). Change the look in `theme.css`.
- `--acc` is gold for text, `--goldfill` for bars and charts, `--gold` for marks on green.
- Header: `layout/app-bar` (sections, wide screens), `layout/page-header` (green header of a section, all screens), bottom bar in `app.html` (phones). The score ring is `shared/components/score-ring`.
