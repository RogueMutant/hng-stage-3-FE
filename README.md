# Habit Tracker PWA

Mobile-first habit tracker built with Next.js App Router, React, TypeScript, Tailwind CSS, localStorage persistence, Vitest, React Testing Library, and Playwright.

## Demo

![Habit Tracker dashboard on mobile](public/demo/dashboard-iphone-xr.png)

Watch the recorded usage flow: [Habit Tracker demo video](public/demo/habit-tracker-demo.webm)

## Setup

```bash
npm install
```

## Run

```bash
npm run dev
```

Open `http://localhost:3000`.

## Test

```bash
npm run test:unit
npm run test:integration
npm run test:e2e
npm test
```

`npm run test:unit` generates coverage for `src/lib` and enforces the configured 80% minimum line threshold.

## Local Persistence

The app uses deterministic browser localStorage only:

- `habit-tracker-users`: JSON array of `{ id, email, password, createdAt }`
- `habit-tracker-session`: active `{ userId, email }` session or no stored session after logout
- `habit-tracker-habits`: JSON array of `{ id, userId, name, description, frequency, createdAt, completions }`

Habits are filtered by the active session user, and completions are unique `YYYY-MM-DD` dates.

## PWA Support

`public/manifest.json` defines the installable app metadata and required 192px and 512px icons. `public/sw.js` is registered by `src/components/ServiceWorkerRegister.tsx`, caches the app shell after first load, and falls back to cached shell responses for offline navigations.

## Trade-offs and Limitations

Authentication is local and stores plain text passwords because this stage is front-end-focused and forbids external auth or a remote database. Only daily habits are supported. Data is private to the current browser profile and can be cleared by browser storage controls.

## Test Map

- `tests/unit/slug.test.ts`: verifies stable slug generation for habit card test IDs.
- `tests/unit/validators.test.ts`: verifies required habit-name validation behavior and messages.
- `tests/unit/streaks.test.ts`: verifies current streak calculation, duplicate removal, sorting, and broken streak handling.
- `tests/unit/habits.test.ts`: verifies immutable completion toggling and duplicate prevention.
- `tests/integration/auth-flow.test.tsx`: verifies signup, duplicate signup rejection, login, and invalid login behavior with localStorage.
- `tests/integration/habit-form.test.tsx`: verifies habit validation, create, edit, delete confirmation, completion, and streak UI updates.
- `tests/e2e/app.spec.ts`: verifies route redirects, auth flow, user-scoped habits, habit creation/completion, reload persistence, logout, and offline cached shell loading.
