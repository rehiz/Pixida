# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Pixida is a travel planner (bachelor thesis project): one route search fills a dashboard with flights, weather, sights and events, plus an AI assistant, translator, per-user calendar notes and destination reviews. Three independent npm projects, no root workspace: `client/`, `server/`, `pixida-video/`. Run npm commands inside each folder.

## Commands

```bash
# server/  (Node 18+, ES modules, needs server/.env — see .env.example)
npm run dev                                  # node --watch server.js, port 8000
npm test                                     # node:test over tests/*.test.js
node --test tests/auth.test.js               # one file
node --test --test-name-pattern="expired" tests/auth.test.js   # one test

# client/  (Vite + Vitest)
npm start                                    # Vite on :3000, proxies /api to :8000
npm test                                     # vitest run
npx vitest run src/components/FlightsPanel.test.js   # one file
npx vitest run -t "tripDays"                 # by test name
npm run build                                # outputs client/build, which Express serves

# pixida-video/  (Remotion promo video, separate from the app)
npm run dev | npm run render
```

CI (`.github/workflows/ci.yml`, Node 22) runs server `npm test`, then client `npm test` and `npm run build`. There is no linter.

`client/README.md` is a leftover Create React App readme; the client runs on Vite now.

## Architecture

**One origin in production.** Express (`server/app.js`) mounts each feature router under `/api/*`, then serves `client/build` and falls back to `index.html` for any non-`/api` path (React Router handles the rest). In dev, Vite on :3000 proxies `/api` to :8000. `server.js` only checks `JWT_SECRET` (≥32 chars, else exit), connects Mongo and listens; `app.js` is kept DB-free so tests can import it.

**Auth.** JWT in an HttpOnly cookie `pixida_token` — never in localStorage or headers. `middleware/auth.js` `protect` verifies it and also compares the token's `v` with `user.tokenVersion`, so logout and account deletion invalidate old tokens. Mutating `/api` requests labelled `sec-fetch-site: cross-site` are rejected (CSRF). On the client, `ProtectedRoute` calls `/api/users/me` and shares the user through context; `api.js` `request()` is the fetch wrapper for logged-in pages (redirects to `/` on 401 and turns errors into user-facing messages).

**API keys stay server-side.** Routes proxy SerpApi (flights), Ticketmaster (events), Groq (AI assistant), GeoNames (cities), Wikipedia/Wikidata/OpenTripMap (sights). The exceptions are Open-Meteo and MyMemory, which the browser calls directly because their free quota is per IP — they are whitelisted in Helmet's CSP `connectSrc` in `app.js`; any new browser-side external call needs a CSP entry there too.

**Rate limits** live in `middleware/limits.js` (in memory). Routes behind `protect` limit per user (`byUser`), public ones per IP.

**Input validation** uses the small helpers in `middleware/validate.js` (`isText`, `isDate`). The global error handler returns only a generic message; details go to the server log.

**Sights** (`routes/siteseeing.js`, `routes/openSights.js`): OpenTripMap if `OTM_KEY` is set, otherwise Wikipedia nearby ranked by page views, with a slower Wikidata query refreshing in the background. Cached 24h in memory and in `server/.cache/sights.json`; respects Wikimedia `429`/`Retry-After`.

**Client state.** `Home.js` starts weather, sights, events and flight requests in parallel; each section has its own loading state. Search state is kept with `useKept` (`src/useKept.js`), a module-level store that survives navigating away and back but not a refresh; `setupTests.js` calls `clearKept()` after each test. Floating tools (AI, chat, translate) are gathered in `components/WidgetDock.js`. Source files are `.js` with JSX (configured in `vite.config.js`), not `.jsx`.

## Tests

- **Server:** `tests/helpers.js` stubs `User.findById` with fixed users (`USERS.alice`, `bob`, `admin`), starts `app.js` on a random port and signs cookies via `request(path, { user })`. No MongoDB or API keys are needed; tests stub any other Mongoose model methods themselves, and stub `globalThis.fetch` when they hit an external API (see `sights.test.js`).
- **Client:** Vitest with jsdom and globals (`vi`, `expect`), Testing Library. Tests sit next to the component (`*.test.js`).

## pixida-video

A Remotion project for the promo video. `SPEC.md` holds the shot map and visual tokens taken from `client/src/css/Home.css`. `scripts/capture.mjs` captures screenshots from the running app (`PHONE=1` for the phone layout). The demo account files (`.capture-account.json`, `.demo-reviewers.json`, `*.cj`) are gitignored and must stay out of commits.
