# NEXORA – Enterprise Management Platform

A production-style **React 19 + JavaScript** single-page app for managing customers, products,
orders and users. Built step by step as a learning and interview-preparation project.

> Demo data comes from [DummyJSON](https://dummyjson.com). Creating, editing and deleting work in
> the UI, but the demo API never saves them, so a reload brings the original data back.

**Demo login:** `emilys` / `emilyspass` (or click **Fill** on the login page).

## Features

| Area          | What it shows                                                                                                                                                                                 |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Auth          | Login with React Hook Form + Zod, Redux Toolkit auth slice, session restore, protected routes, return to the requested page, **single-flight token refresh**, roles and permissions, 403 page |
| Customers     | Debounced search, sorting, pagination, all kept in the URL; race-condition-safe `useFetch`; detail page with parallel requests                                                                |
| Products      | **RTK Query** with caching, reusable `DataTable`, multi-step form with image preview, **optimistic delete with rollback**, bulk actions, image carousel, star ratings                         |
| Orders        | **Infinite scroll** (IntersectionObserver), drag-and-drop status board, optimistic updates with `useReducer`, **virtualized 10,000-row list**                                                 |
| Users (admin) | Inline role editing, dynamic invite form (`useFieldArray`, conditional and cross-row validation)                                                                                              |
| Dashboard     | KPI cards with `Promise.allSettled` (each card fails on its own), bar charts, weather (Open-Meteo) and GitHub widgets                                                                         |
| Settings      | Accessible tabs, profile form, theme (light/dark/system), saved preferences (`useSyncExternalStore`), JWT expiry countdown, OTP input, FAQ accordion                                          |
| App shell     | Sidebar, header, global search autocomplete (combobox), notification polling, breadcrumbs, dark mode, toasts, modals (portals)                                                                |

## Tech stack

React 19 · Vite 8 · React Router 7 · Redux Toolkit 2 + RTK Query · Axios · React Hook Form · Zod 4 ·
Tailwind CSS 4 · Mock Service Worker 3 · Vitest 5 · React Testing Library · Playwright · Oxlint · Prettier

## Getting started

Requires Node.js 20.19+ or 22.12+ (see `.nvmrc`).

```bash
npm install
npm run dev          # http://localhost:5173
```

### Scripts

| Script                              | What it does                                                              |
| ----------------------------------- | ------------------------------------------------------------------------- |
| `npm run dev`                       | Dev server with Mock Service Worker scenarios                             |
| `npm run build` / `npm run preview` | Production build / serve it locally                                       |
| `npm run lint`                      | Oxlint (React hooks rules, keys, unused code)                             |
| `npm run format` / `format:check`   | Prettier write / check                                                    |
| `npm test` / `npm run test:run`     | Vitest in watch mode / once                                               |
| `npm run e2e`                       | Playwright end-to-end test (first run: `npx playwright install chromium`) |
| `npm run analyze`                   | Build and print what each bundle chunk contains                           |

### Environment variables

| Variable            | File               | Meaning                                |
| ------------------- | ------------------ | -------------------------------------- |
| `VITE_API_URL`      | `.env`             | API base URL (DummyJSON)               |
| `VITE_ENABLE_MOCKS` | `.env.development` | Turn on MSW scenarios in `npm run dev` |

Anything prefixed `VITE_` is compiled into the public JavaScript bundle: **never put secrets there**.
Put personal overrides in `.env.local` (git-ignored); see `.env.example`.

### Developer pages

- **UI kit** (`/ui-kit`): every UI primitive in one place.
- **API playground** (`/api-playground`): fire real and mocked requests (401/403/404/500, slow,
  empty, network error) and watch the token-refresh demo.
- **Role switcher** (user menu, dev only): view the app as Admin, Manager or User.

## Project structure

```
src/
  components/
    common/      page-level building blocks (PageHeader, EmptyState, ErrorState…)
    layout/      app shell (AppLayout, Sidebar, Header, GlobalSearch, NotificationBell…)
    ui/          reusable primitives (Button, Input, Modal, DataTable, Tabs, Toast…)
  features/      one folder per business area: auth, customers, products, orders, users,
                 dashboard, notifications, settings, theme
  hooks/         reusable hooks (useFetch, useDebounce, useListParams, useLocalStorage…)
  mocks/         Mock Service Worker handlers (development only)
  pages/         route components
  routes/        router config and route guards
  services/      Axios client, ApiError, token storage, RTK Query base API
  store/         Redux store
  test/          test setup, MSW test server, integration tests
  utils/         small pure helpers (cn, format, pagination, jwt)
```

## Testing

- **Unit and hook tests:** pagination, JWT decoding, permissions, schemas, `useDebounce`,
  `useFetch` (including the race condition), `useLocalStorage`.
- **Component tests:** Button, Pagination, Modal (focus trap, Escape, portal), Tabs, OTP input.
- **Integration tests:** the real routes, store and Axios client with a mocked network:
  login redirect flow, 403 for a User role, customers list/search/retry, token refresh.
- **E2E:** sign in → search customers → open a product → sign out, against the real API.

## Deployment

The app is a static SPA: `npm run build` produces `dist/`. Any host works as long as unknown paths
serve `index.html` (otherwise refreshing `/customers/5` gives a 404).

- **Vercel:** import the GitHub repo. `vercel.json` sets the SPA rewrite and cache headers.
- **Netlify:** import the repo. `netlify.toml` sets the build, SPA redirect and cache headers.
- **GitHub Pages:** `.github/workflows/deploy-pages.yml` deploys on every push to `main`
  (one-time setup: Settings → Pages → Source: **GitHub Actions**; free plans need a public repo).
  Pages serves a project site from `/nexora-react/`, so the workflow builds with
  `BASE_PATH=/nexora-react/` (Vite `base` + React Router `basename`) and copies `index.html` to
  `404.html`, because Pages has no SPA rewrites. The 404 trick works, but those deep-link responses
  carry a 404 status, which is fine for an app behind a login but not for SEO pages.
- **Caching:** files in `/assets` have content hashes and are cached for a year; `index.html` is
  never cached, so users always get the latest version after a deploy.

CI (`.github/workflows/ci.yml`) runs lint, format check, tests and a build on every pull request.

## Notes

- `docs/DEVELOPMENT-NOTES.md`: phase-by-phase log of what was built and why.
- `docs/PERFORMANCE.md`: measured bundle numbers and what was (and wasn't) optimised.
- `docs/INCIDENTS.md`: real bugs found during the build, written as postmortems, plus Git drills.
- Security: route guards and hidden buttons only control the UI. A real backend must check the
  token and permissions on every request. Tokens are kept in localStorage here **for the demo
  only**; production apps should prefer httpOnly cookies.
