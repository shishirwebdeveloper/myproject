## Repo Overview

- **Service purpose:** Small Express microservice that manages "health goals" (CRUD).
- **Runtime:** Node.js (CommonJS). Entry point is `app.js` which exports the Express `app` and only calls `app.listen` when run directly (supports test imports).
- **Key folders:** `src/routes/`, `src/controllers/`, `src/store/`, `src/validators/`, `src/middlewares/`.

## Architecture & Data Flow (short)

- HTTP requests hit routes in `src/routes/*` which call controller functions in `src/controllers/*`.
- Controllers validate input using `src/validators/healthGoalValidator.js` (Joi schemas) and call the store API in `src/store/inMemoryStore.js` to persist data.
- The in-memory store persists to disk at `data.json` (root) using synchronous `fs` calls. Tests clear the store with `store.clear()` to avoid cross-test pollution (`tests/healthGoals.test.js`).
- Errors bubble to the central error handler `src/middlewares/errorHandler.js` which logs and returns a 500 payload.

## Developer workflows & commands

- Start (production-like): `npm start`
- Start in dev (auto-reload): `npm run dev`
- Run tests: `npm test` (Jest configured with `--runInBand`). Example with coverage used by CI: `npm test -- --coverage`.
- Build Docker image: `docker build -t healthgoal .` and run: `docker run -p 3000:3000 healthgoal`.

## Important project-specific conventions

- CommonJS modules (`require` / `module.exports`) everywhere — follow this style for new files.
- Route → Controller → Store: Add new endpoints by creating a route under `src/routes/` and implementing controller logic in `src/controllers/`.
- Validation: Use the existing Joi pattern with two schemas (`createSchema` / `updateSchema`) in `src/validators/*`. Return the same JSON shape used today for validation errors: `{ message: 'Validation error', details: [...] }`.
- Persistence: `src/store/inMemoryStore.js` keeps state in-memory and writes synchronously to `data.json`. Tests rely on `store.clear()` to reset state; use that in test setup/teardown.
- App exports: `app.js` exports the express app to allow supertest imports in tests. Do not change this pattern unless updating tests accordingly.

## Testing patterns & tips

- Tests use `supertest` against the exported `app` (see `tests/healthGoals.test.js`). Keep tests isolated by calling `store.clear()` in `beforeEach`.
- Jest runs `--runInBand` to avoid issues with the file-backed in-memory store. If you add parallel tests that touch `data.json`, ensure isolation or a different persistence strategy.

## Where to look when changing behavior

- Request handling and routes: `src/routes/healthGoals.js` and `src/controllers/healthGoalsController.js`.
- Validation rules: `src/validators/healthGoalValidator.js` (adjust Joi rules here).
- Persistence and persistence-related bugs: `src/store/inMemoryStore.js` and `data.json`.
- Error handling: `src/middlewares/errorHandler.js`.
- App lifecycle: `app.js` (note `require.main === module` guard used for tests).

## Examples (copy-paste friendly)

- Add a route: update `src/routes/healthGoals.js`, add handler in `src/controllers/healthGoalsController.js`.
- Validate payload (create):
  - `const { error, value } = createSchema.validate(req.body, { abortEarly: false });`
  - If `error`, `return res.status(400).json({ message: 'Validation error', details: error.details.map(d => d.message) });`

## CI / Automation notes

- CI already expects tests and coverage (`.github/workflows/ci.yml` exists). Keep `npm test -- --coverage` passing.
- Dockerfile present — image name used locally in the project is `healthgoal` in developer docs and CI snippets.

## Quick checklist for PRs

- Keep CommonJS style and small diffs.
- If a change touches persistence, update tests to avoid global state leakage (`store.clear()` or use a temp file).
- Preserve the exported `app` pattern to keep tests working.

If anything here is unclear or you'd like more detail (example PR templates, expanded CI notes, or contributor rules), tell me which area to expand and I'll iterate.
