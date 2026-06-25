# Chore Wheel

A small app for rotating household chores. Define rooms and people, group
rooms into combinations and give each person their own rotation of
combinations, and each week everyone gets emailed their assignments with a
one-click "mark as done" link. Anyone who hasn't clicked it gets automatic
reminder emails until they do (or until the next week's round starts).

## How it works

- Each **person** has their own ordered list of **combinations** — a
  combination is just a bundle of rooms (e.g. a 2-room bundle, a 4-room
  bundle). For ISO week number `W`, that person's active combination is
  `combinations[W % combinations.length]`, and they're responsible for
  every room in it that week. Each person's list rotates independently, so
  one person can be on a "2 rooms a week" track while another is on a
  "4 rooms a week" track.
- Once a week (on the day set in **Settings**), the app creates that week's
  assignments and emails each person their full task list.
- Each task's email button links to `/api/complete/<token>`, which marks
  just that one assignment done. No login needed to use the link.
- Anything still pending gets re-emailed every N days (also set in
  Settings) until it's marked done or the week ends.
- The admin UI (`/`, `/people`, `/rooms`, `/combinations`, `/settings`) is
  behind a single shared password, since it lists real names/emails and can
  reconfigure things.

## One-time setup

You need four things before this can send real email and run on a
schedule. Copy `.env.example` to `.env.local` and fill these in:

1. **A Postgres database.** Easiest options: a free [Neon](https://neon.tech)
   database, or the Postgres tab on your Vercel project once it exists.
   Put the connection string in `DATABASE_URL`.
2. **A Gmail App Password.** Turn on 2-Step Verification on the Google
   account you want to send from, then create an App Password at
   `myaccount.google.com/apppasswords`. Put the Gmail address in
   `GMAIL_USER` and the 16-character app password in `GMAIL_APP_PASSWORD`.
3. **An admin password.** Anything you like, in `ADMIN_PASSWORD`. This both
   gates the admin UI and signs session cookies.
4. **A cron secret.** Any random string (e.g. `openssl rand -hex 32`), in
   `CRON_SECRET`. Once this is also set as an env var on the Vercel
   project, Vercel automatically sends it as a bearer token on cron
   requests, which is how `/api/cron/daily` checks the request is really
   from Vercel Cron and not the public internet.

Then:

```bash
npm install
npx prisma migrate dev   # applies the schema to DATABASE_URL
npm run dev
```

Visit `http://localhost:3000`, log in with `ADMIN_PASSWORD`, and add some
people and rooms, then set up each person's combinations on the
Combinations page.

## Deploying to Vercel

1. Push this repo to GitHub and import it into Vercel.
2. Add all the env vars from `.env.example` to the Vercel project
   (Settings → Environment Variables). Set `APP_BASE_URL` to your actual
   production URL (e.g. `https://chore-wheel.vercel.app`) so the links in
   emails point to the right place.
3. Run `npx prisma migrate deploy` against the production `DATABASE_URL`
   once (locally, with that URL in your shell) to create the schema there.
4. Deploy. `vercel.json` already defines a daily cron job hitting
   `/api/cron/daily` at 13:00 UTC — adjust the schedule there if you want a
   different time of day. The *day of the week* assignments go out on is
   controlled separately, from the Settings page in the app.

## Testing without waiting for cron

The dashboard (`/`) has "Create this week's assignments now" and "Send due
reminders now" buttons that run the exact same logic the cron job does, so
you can test the full email flow on demand.
