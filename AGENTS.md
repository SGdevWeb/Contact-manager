# AGENTS.md

Express 5 + MySQL contact-form / client-management API. CommonJS (`require`/`module.exports`), no build step, no test/lint/format tooling.

## Commands
- Run: `npm run dev` (just `node server.js`)
- No tests, linter, or formatter configured.

## Local prerequisites (server won't start without them)
- MySQL running locally. Uses `127.0.0.1` root creds from `.env`.
- Init schema: `mysql -u root -p < schema.sql` (password in `.env`). **Destructive** — drops & recreates `contact_manager`.
- `.env` (git-ignored) holds all config. There is no `.env.example`; copy values from an existing local `.env`. Required vars: `PORT`, `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `SESSION_SECRET`, `EMAIL_USER`, `EMAIL_PASS`, `ALLOWED_ORIGINS`, `HCAPTCHA_SECRET`.
- `views/` HTML served statically; app must be running to reach `/login`, `/admin`, `/admin/clients`.

## Structure / wiring
- `server.js` — entrypoint, mounts everything. Sessions via `express-mysql-session` persist in the `sessions` table, so auth survives restarts.
- Routing: `routes/` → thin routers → `controllers/`. `middleware/auth.js` (`requireAdmin`) guards admin routes. `/api/contact` is public (client-authed, see below).
- Controllers use the shared `db` pool (`db.js`, `mysql2/promise`), always `db.execute` with `?` placeholders.
- `public/` — static frontend assets (JS/CSS/images). `views/` — server-served HTML pages.
- `mailer/` — Nodemailer helpers (`sendApiKey.js`, `sendContactMail.js`).

## Gotchas
- **Session secret and DB creds are committed in `.env`** (despite being git-ignored, the file is tracked). Never add new secrets to tracked files.
- `ALLOWED_ORIGINS` is a comma-separated string split in `server.js`; CORS is closed to everything else. Requests without an `Origin` header are allowed.
- Contact-form auth: `clientId` in the URL path (`/api/contact/:clientId`) + API key sent as `Authorization: Bearer <key>`. Both must match a `clients` row or the request is rejected 401.
- Contact form also requires `HCAPTCHA_SECRET` in `.env` for hCaptcha verification.
- `GET /api/clients` returns the full `clients` rows including `apiKey` — treat as admin-only data.
- Creating a client triggers a real Nodemailer send (OVH SMTP via `EMAIL_*`) — requires working email creds.
- Codebase is written in **French** (comments, JSON error messages, view content, CLI output). Match this in UI strings and comments.

## Admin provisioning
- `node createAdmin.js <username> <password>` (requires DB + `.env`)
- or interactive `./createAdmin.sh`
