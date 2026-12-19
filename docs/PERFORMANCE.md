# NEXORA – Performance notes (Phase 11)

Rule we followed: **measure first, change the biggest thing, measure again.**

## 1. What was in the bundle (measured with `npm run analyze`)

Main entry chunk before Phase 11, sizes before minification:

| Package          | Size   |
| ---------------- | ------ |
| react-dom        | 524 KB |
| react-router     | 209 KB |
| @reduxjs/toolkit | 139 KB |
| axios            | 120 KB |
| tailwind-merge   | 59 KB  |
| our own code     | 57 KB  |

Conclusion: rewriting our components would barely move the number. The libraries are the bulk.

## 2. What we changed

1. **Vendor chunks** (`vite.config.js` → `build.rolldownOptions.output.codeSplitting.groups`):
   `react-vendor`, `state-vendor`, `http-vendor`. Their file names contain a content hash, so they
   stay cached in the browser until the library itself is upgraded.
2. **Lazy app shell** (`routes/router.jsx`): `AppLayout` (sidebar, header, global search,
   notifications) is loaded with `React.lazy`, so the login page doesn't download it.
3. **Already in place from earlier phases**: every page is a lazy chunk; MSW is removed from the
   production build by `import.meta.env.DEV` dead-code elimination; fonts are split by language
   subset; images use `loading="lazy"` and fixed sizes (no layout shift).

## 3. Results (gzip, production build)

| Measurement                                          | Before       | After              |
| ---------------------------------------------------- | ------------ | ------------------ |
| Entry file                                           | 166.2 KB     | 7.7 KB             |
| First visit to `/login`                              | 207.8 KB     | 204.6 KB           |
| First visit to `/dashboard`                          | 172.9 KB     | 177.4 KB           |
| **Re-download after a 1-line change in the sidebar** | **253.8 KB** | **62.8 KB (−75%)** |

Honest reading: the **first** visit is about the same (the same libraries must download, now in
several files that load in parallel). The win is for **returning users after every deploy**.
Some small shared chunks still get new hashes after an unrelated change because a chunk's hash
includes the hashes of the chunks it imports (a known bundler effect).

## 4. What we deliberately did NOT do

- **No blanket `React.memo` / `useMemo` / `useCallback`.** They cost memory and comparisons on
  every render and only help when a render is measurably slow. We used them where there is a
  clear reason: stable context values (Toast, Theme), the 10,000-row archive filter, and
  `useCallback` for functions passed to effects or memoized children.
- **State colocation instead of memo.** Typing in a search box re-renders only the search box:
  `SearchInput` and `GlobalSearch` keep the text in local state and only report the debounced value.
- **No React Compiler yet.** It can memoize automatically; worth trying once the team agrees,
  measuring before and after.

## 5. How to profile it yourself (do this before an interview)

1. Install the **React Developer Tools** browser extension.
2. `npm run dev`, open **Profiler** → ⚙ → enable "Highlight updates when components render".
3. Record while typing in the Customers search, then check which components rendered and why
   ("Why did this render?" setting).
4. Production check: `npm run build && npm run preview`, then Chrome DevTools → **Lighthouse**
   → Performance. Look at **LCP** (< 2.5 s), **INP** (< 200 ms) and **CLS** (< 0.1).
5. Bundle check: `npm run analyze` prints what each entry/vendor chunk contains.

## 6. Interview answers this phase gives you

- _"How do you reduce bundle size?"_ Measure with an analyzer, lazy-load routes and heavy
  features, split vendors for caching, remove dev-only code, then measure again.
- _"Does code splitting always make the first load faster?"_ No: see the table above. It mainly
  helps caching and pages you don't visit. Say what you measured.
- _"When would you use React.memo?"_ When the Profiler shows a component re-rendering often with
  the same props and that render is expensive, and the props can be kept stable.
