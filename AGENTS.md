# AGENTS.md

Express 5 + MySQL contact-form / client-management API. CommonJS (`require`/`module.exports`), no build step, no test/lint/format tooling.

## Commands
- Run: `npm run dev` (just `node server.js`)
- No tests, linter, or formatter configured.

## Local prerequisites (server won't start without them)
- MySQL running locally. Uses `127.0.0.1` root creds from `.env`.
- Init schema: `mysql -u root -p < schema.sql` (password in `.env`). **Destructive** — drops & recreates `contact_manager`.
- `.env` (git-ignored) holds all config: `PORT`, `DB_*`, `SESSION_SECRET`, `EMAIL_*`, `ALLOWED_ORIGINS`. There is no `.env.example`; copy values from an existing local `.env`.
- `views/` HTML served statically; app must be running to reach `/login`, `/admin`, `/admin/clients`.

## Structure / wiring
- `server.js` — entrypoint, mounts everything. Sessions via `express-mysql-session` persist in the `sessions` table, so auth survives restarts.
- Routing: `routes/` → thin routers → `controllers/`. `middleware/auth.js` (`requireAdmin`) guards `/api/clients`. `/api/contact` is public (client-authed, see below).
- Controllers use the shared `db` pool (`db.js`, `mysql2/promise`), always `db.execute` with `?` placeholders.

## Gotchas
- **Session secret and DB creds are hardcoded in the committed example `.env`** — never add new secrets to tracked files.
- `ALLOWED_ORIGINS` is a comma-separated string split in `server.js:20`; CORS is closed to everything else. Requests without an `Origin` header are allowed.
- Contact-form auth: `clientId` in the URL path (`/api/contact/:clientId`) + API key sent as `Authorization: Bearer <key>`. Both must match a `clients` row or the request is rejected 401.
- `GET /api/clients` returns the full `clients` rows including `apiKey` — treat as admin-only data.
- Creating a client triggers a real Nodemailer send (OVH SMTP via `EMAIL_*`) — requires working email creds.
- Codebase is written in **French** (comments, JSON error messages, view content, CLI output). Match this in UI strings and comments.

## Admin provisioning
- `node createAdmin.js <username> <password>` (requires DB + `.env`)
- or interactive `./createAdmin.sh`
