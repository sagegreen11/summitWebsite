# The Summit Church NJ

Website for The Summit Church, 720 Summit Avenue, Hackensack, NJ 07601.

## Run locally

```bash
npm install
ADMIN_EMAIL=admin@thesummitnj.org ADMIN_PASSWORD='choose-a-strong-password' npm run dev
```

Open http://localhost:3000. The public site does not require an account. Administrators sign in at `/admin/login`.

Local development stores data in `.pglite/` when `DATABASE_URL` is unset. Do not commit that folder.

## Administrator access

Set these environment variables before the first start:

- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `SESSION_SECRET` (recommended outside local development)

If `ADMIN_PASSWORD_RESET=1` is also set, the matching administrator password is updated on startup.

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

## Content notes

Church text, ministries, published calendar events, and media were migrated from https://www.thesummitnj.org/. Year in Review starts with upload placeholders so administrators can add authentic photographs. Volunteer openings stay unpublished until the church confirms them.
