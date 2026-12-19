# NEXORA – Incidents and Git drills (Phase 13)

Every incident below **really happened while building NEXORA**. Each one is written as a short
postmortem: what users would see, the root cause, the fix, and how we stop it happening again.
These make strong answers to "Tell me about a bug you fixed."

---

## Incident 1 – Stale search results (race condition)

- **Symptom:** type "jo" then "joh" quickly; for a moment the list shows "jo" results.
- **Root cause:** `useFetch` ignored a cancelled request only when it _failed_. A fetcher that
  doesn't honour the AbortSignal can still _succeed_ after it was replaced, and its old data
  overwrote the newer result.
- **How we found it:** a unit test that resolves two requests in the wrong order
  (`src/hooks/useFetch.test.js`).
- **Fix:** check `controller.signal.aborted` on the success path too.
- **Prevention:** the test now guards it; debounce alone never fixes races, it only reduces them.

## Incident 2 – Dev-only code shipped to production (409 KB)

- **Symptom:** the production build emitted a 409 KB chunk containing Mock Service Worker.
- **Root cause:** `if (!env.isDev)` – the bundler can't evaluate a value read through an object,
  so it kept the dynamic `import('./mocks/browser')`.
- **Fix:** use `import.meta.env.DEV` directly; Vite replaces it with `false` and removes the branch.
- **Prevention:** a build check: `grep -l setupWorker dist/assets/*.js` must find nothing.

## Incident 3 – Wrong totals after creating a product

- **Symptom:** after adding a product, the "beauty" category said 1 more product than it had.
- **Root cause:** the optimistic cache update added +1 to _every_ cached list, including filtered ones
  the new product doesn't belong to. Deleting a row that was on another page didn't decrease the total.
- **Fix:** unfiltered lists always change; filtered lists only change if the row was in them.
- **Prevention:** test with several cached queries (different filters and pages) after each mutation.

## Incident 4 – Pagination bar jumping in width

- **Symptom:** clicking through pages, the pagination bar changed width (4 buttons, then 7).
- **Root cause:** the ellipsis logic dropped numbers near the edges instead of keeping a fixed slot count.
- **Fix:** always return 7 slots (`src/utils/pagination.js`).
- **Prevention:** a test asserts every page of a 20-page range returns exactly 7 items.

## Incident 5 – Every API test failed with "Network error"

- **Symptom:** all Axios tests failed in jsdom even though MSW handlers existed.
- **Root cause:** CORS. jsdom behaves like a browser: requests with `Authorization` or JSON
  `Content-Type` to another origin send an `OPTIONS` preflight, and real responses need
  `Access-Control-Allow-Origin`. Our mocked responses had neither.
- **Fix:** run the jsdom "page" on the API's own origin (`environmentOptions.jsdom.url`).
- **Lesson:** "It works in Postman but not in the browser" is almost always CORS. Postman isn't a browser.

## Incident 6 – Blank white page when mocks can't start

- **Symptom:** in a browser that blocks service workers, `npm run dev` showed an empty page.
- **Root cause:** `main.jsx` rendered the app only after `worker.start()` resolved. When MSW failed to
  register, the promise rejected and React never rendered.
- **How we found it:** clicking through the real app in a real browser (all automated checks passed).
- **Fix:** wrap mock startup in `try/catch` and render anyway, with a console warning.
- **Lesson:** dev-only tooling must never be able to break the app. Automated tests don't replace
  opening the app.

## Incident 7 – Orders feed stuck on skeletons in development (StrictMode)

- **Symptom:** the Orders page showed loading skeletons forever under `npm run dev`.
- **Root cause:** StrictMode mounts, unmounts and mounts again. The unmount aborted the first request,
  but an `inFlightRef = true` flag was only reset later in that request's `finally`. The second mount
  saw "busy" and loaded nothing; the aborted request was (correctly) ignored.
- **Fix:** decide "is a request running?" from the request's own AbortController
  (`controller.signal.aborted`) instead of a separate flag, and only clear the ref if it still points
  at that request.
- **Prevention:** `useInfiniteOrders.test.jsx` renders the hook inside `<StrictMode>`; it fails on the
  old code and passes on the new.
- **Interview line:** "StrictMode's double mount isn't a nuisance to switch off; it found a real bug:
  state that didn't survive an unmount/remount."

## Incident 8 – Flaky test blocked the GitHub Pages deploy

- **Symptom:** the first GitHub Pages deploy failed. The same test had also failed once on `main`
  earlier, while every PR check passed and it passed 3 times in a row locally.
- **Root cause:** "lists customers with pagination" is the first test in its file. It renders the whole
  app, whose layout and pages are lazy-loaded. On a cold GitHub runner the first render took longer
  than Testing Library's default 1-second wait, and the failure snapshot still showed "Loading app…".
- **Fix:** `configure({ asyncUtilTimeout: 5000 })` in the test setup and a 15 s `testTimeout`.
  Not a sleep: queries still return as soon as the element appears.
- **Lessons:** "passes on my machine" is not proof; read the failure snapshot (it showed the
  loading state); a deploy that runs the tests first and refuses to ship on a red test did its job.

---

## Production debugging checklist

1. **Reproduce** with the same user, role, data, browser and URL (filters are in the URL here).
2. **Network tab:** status code, request headers (is `Authorization` there?), response body, timing.
3. **Console:** errors, React warnings. Production builds have source maps only if enabled.
4. **When did it start?** Compare with recent deploys; `git log`, `git bisect` to find the commit.
5. **Write a failing test**, fix, watch it pass, deploy, monitor.
6. **Postmortem:** symptom, root cause, fix, prevention. Blame the process, not the person.

---

## Git drills (do these in a scratch clone, not your real repo)

```bash
git clone https://github.com/sadhashivamp/nexora-react.git nexora-drills && cd nexora-drills
```

### Drill 1 – Merge conflict

```bash
git checkout -b drill/title-a
# change the <title> in index.html to "NEXORA A", then:
git commit -am "chore: title A"
git checkout main && git checkout -b drill/title-b
# change the same line to "NEXORA B", then:
git commit -am "chore: title B"
git merge drill/title-a            # CONFLICT
# open index.html, keep the right lines, delete the <<<<<<< ======= >>>>>>> markers
git add index.html && git commit   # finish the merge
```

### Drill 2 – Rebase instead of merge

```bash
git checkout drill/title-a
git rebase main                    # replay your commits on top of main
# fix conflicts the same way, then:
git add . && git rebase --continue
```

Rule: never rebase a branch other people have already pulled.

### Drill 3 – Cherry-pick a hotfix

```bash
git log --oneline main             # copy the hash of the fix you need
git checkout -b release/1.0 <older-commit>
git cherry-pick <fix-hash>         # copies just that commit
```

### Drill 4 – Undo safely

```bash
git revert <hash>                  # new commit that undoes <hash>; safe on shared branches
git reset --soft HEAD~1            # undo the last LOCAL commit, keep the changes staged
git reset --hard origin/main       # throw local commits away (destructive, local only)
```

### Drill 5 – Conflict in package-lock.json

Don't hand-edit it. Resolve `package.json` first, then:

```bash
git checkout --theirs package-lock.json && npm install && git add package-lock.json
```

### Drill 6 – Requirement changes mid-sprint (no commands)

Clarify what changed and why, estimate the impact, agree with the lead/PO what moves out of
the sprint, update the ticket's acceptance criteria, then code. Don't silently grow the scope.
