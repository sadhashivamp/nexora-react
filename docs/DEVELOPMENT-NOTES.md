# NEXORA – Development notes

Status key: ✅ built and tested · 📖 explained in code comments / docs · 🎯 practise it yourself next

| Phase            | Tickets                        | PR / commit                                                              |
| ---------------- | ------------------------------ | ------------------------------------------------------------------------ |
| 0 Setup          | NEX-001 to 003                 | PRs #1 (setup commits), GitHub repo                                      |
| 1 Design system  | NEX-101 to 104                 | PRs #1–#4                                                                |
| 2 Routing        | NEX-201, 202 (203 in Phase 10) | PR #4                                                                    |
| 3 API foundation | NEX-301, 302                   | PR #5                                                                    |
| 4 Auth           | NEX-401 to 405                 | PRs #6, #7                                                               |
| 5 Customers      | NEX-501 to 506                 | PR #8                                                                    |
| 6–14             | NEX-601 to 1403                | One branch, one commit per phase: `feature/NEX-601-to-1403-complete-app` |

---

## Phase 6 – Products with RTK Query

**What:** products list, detail, create/edit, delete, bulk delete.
**Files:** `services/baseApi.js`, `services/axiosBaseQuery.js`, `features/products/*`,
`components/ui/DataTable.jsx`, `Stepper`, `StarRating`, `ImageCarousel`, `Select`, `Textarea`, `Checkbox`.
**Decisions:**

- One `createApi` + `injectEndpoints` per feature: one cache, features stay in their folders.
- `axiosBaseQuery` sends RTK Query through our Axios client, so it gets token refresh and `ApiError`.
- DummyJSON doesn't save writes, so mutations update the cache with `updateQueryData` instead of
  `invalidatesTags` (which would refetch and lose the change). With a real backend, use tags.
- Delete is optimistic with `patch.undo()` rollback; create/update are pessimistic.
- A custom `queryFn` handles "search inside a category", which the API can't do.
  **Interview:** RTK Query vs hand-written fetching; `isLoading` vs `isFetching`; tags; optimistic updates;
  reusable table API design; `createObjectURL` vs `FileReader`.

## Phase 7 – Orders

**What:** infinite-scroll feed, drag-and-drop status board, 10,000-row archive.
**Files:** `hooks/useIntersectionObserver.js`, `hooks/useVirtualList.js`, `features/orders/*`, `components/ui/Tabs.jsx`.
**Decisions:** `useReducer` for page loading + optimistic status changes; an in-flight **ref** (not state)
prevents double page loads; the open order is stored by **id** and derived, so the dialog shows fresh data;
hand-written windowing to understand what libraries like TanStack Virtual do.
**Interview:** infinite scroll; virtualization; useReducer vs useState; useRef uses; native drag and drop
accessibility (keyboard alternative in the dialog).

## Phase 8 – Users admin

**What:** role editing, invite form with dynamic rows.
**Decisions:** `useFieldArray` with `field.id` keys; Zod `superRefine` for conditional (Admin needs a reason)
and cross-row (unique email) rules; a confirm step before removing your own admin role.
**Interview:** why index keys break dynamic forms; conditional validation; business rules belong on the server too.

## Phase 9 – Dashboard

**What:** KPI cards, two bar charts, low stock, weather and GitHub widgets.
**Decisions:** `Promise.allSettled` so one failing API doesn't blank the page; `reduce` for grouping;
top-7 + "other" keeps charts readable; third-party APIs use `fetch` without our auth header.
**Interview:** all vs allSettled vs race vs any; parallel vs sequential await; fetch vs axios error handling.

## Phase 10 – Notifications and settings

**What:** theme context (light/dark/system), settings tabs, profile form, notification preferences,
JWT countdown, OTP input, FAQ accordion, notification polling, breadcrumbs, global search.
**Decisions:** `useSyncExternalStore` for localStorage and the OS theme; RTK Query `pollingInterval`
with `skipPollingIfUnfocused`; breadcrumbs from route `handle` + `useMatches`; WAI-ARIA combobox with
`aria-activedescendant`; `useInterval` with the latest-callback ref.
**Interview:** Context vs Redux; localStorage vs sessionStorage vs cookies; memory leaks from intervals;
polling vs WebSockets vs SSE; decoding a JWT is not verifying it.

## Phase 11 – Performance

See `docs/PERFORMANCE.md`. Re-download after a typical deploy: 253.8 KB → 62.8 KB.

## Phase 12 – Testing

53 tests in 17 files, stable across repeated runs. Found and fixed a real bug in `useFetch`.
**Interview:** unit vs integration vs E2E; RTL philosophy; getBy/queryBy/findBy; testing hooks with
`renderHook`; MSW vs mocking axios; CORS in jsdom.

## Phase 13–14 – Incidents, CI and deployment

See `docs/INCIDENTS.md`. CI in `.github/workflows/ci.yml`; `vercel.json` and `netlify.toml` for the
SPA fallback and cache headers; `.nvmrc` pins Node 22.

---

## 🎯 What to practise yourself (without AI)

1. Rebuild `useDebounce`, `useFetch` (with abort) and `getPageRange` from memory, then run their tests.
2. Write `Promise.all` and `Promise.allSettled` polyfills.
3. Rebuild the OTP input and the Tabs keyboard handling.
4. Add a new column to `DataTable` and a new permission to `permissions.js`.
5. Do the Git drills in `docs/INCIDENTS.md`.
6. Profile the Customers search with React DevTools (steps in `docs/PERFORMANCE.md`).
