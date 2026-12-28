# The Summit Church NJ

Website for The Summit Church, 720 Summit Avenue, Hackensack, NJ 07601.

## Run locally

```bash
npm install
ADMIN_EMAIL=admin@thesummitnj.org ADMIN_PASSWORD='choose-a-strong-password' npm run dev
```

Open http://localhost:3000. The public site does not require an account. Administrators sign in at `/admin/login`.

Local development stores data in `.pglite/` when `DATABASE_URL` is unset. Do not commit that folder.

## Deploy

`npm run build` builds the site and applies database migrations when `DATABASE_URL` is set. `npm start` serves it.

Required in production:

- `DATABASE_URL`: a Postgres connection string. Production refuses to start without it. `ALLOW_IN_MEMORY_DB=1` allows a temporary in-memory database for a throwaway preview only. `npm run build` works without a database.
- `SESSION_SECRET`: a random string of at least 32 characters (`openssl rand -hex 32`). Without it, the public site still works but administrator sign-in is disabled.
- `ADMIN_EMAIL` and `ADMIN_PASSWORD`: create the first administrator account.
- `SITE_URL`: the site's public address, such as `https://www.thesummitnj.org`. Used for canonical links, the sitemap, and social previews.

If `ADMIN_PASSWORD_RESET=1` is also set, the matching administrator password is updated on startup.

## Roles

- **Administrator**: everything, including accounts and backups.
- **Editor**: website content, events, galleries, media, ministries, and serve opportunities.
- **Care team**: prayer requests and volunteer submissions only.

## Backups

A content snapshot is saved automatically once a day, and the 14 most recent are kept. Administrators can download a full backup (including uploaded images) or restore one under **Backups** in the admin dashboard.

For off-site copies, schedule:

```bash
DATABASE_URL=... node scripts/backup.mjs export summit-backup.json
DATABASE_URL=... node scripts/backup.mjs restore summit-backup.json
```

Backups contain prayer and volunteer submissions, so store them privately. Administrator accounts are not included.

## Spam protection

Public forms use a hidden honeypot field, a minimum fill time, per-visitor and site-wide rate limits, and a link limit. To add Cloudflare Turnstile, set `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`.

## Optional notifications

Prayer and volunteer forms always save to the database. Email notice is sent only when these are set:

- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM`
- `NOTIFY_EMAIL`

## Giving, maps, and media

- Online giving links to the church Pushpay page: https://pushpay.com/g/thesummitchurch
- The map uses OpenStreetMap and does not require a maps API key.
- Videos link to and embed the church YouTube channel: https://www.youtube.com/@TheSummitChurchNJ
- Uploaded images and flyers are stored in the Postgres database, so they persist across restarts and deployments and are included in full backups.

## Preserving the audio archive

The audio sermons stream from FaithConnector's Amazon S3 storage (`faithconnector.s3.amazonaws.com/2924/downloads/`), which belongs to the old website's provider. Before that account is closed:

```bash
node scripts/export-audio.mjs download ./sermon-audio
```

This downloads about 24 GB and writes `manifest.json`. Rerunning it resumes and skips finished files. Upload the files to storage the church controls, then point the website at them:

```bash
DATABASE_URL=... node scripts/export-audio.mjs relink ./sermon-audio https://your-storage.example.com/sermons
```

## Content notes

Church text, ministries, published calendar events, and media were migrated from https://www.thesummitnj.org/. Items that need confirmation are listed under **Review notes** in the admin dashboard.
