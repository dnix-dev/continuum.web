# Putting Continuum online

A free setup for a personal, non-commercial portfolio project: Vercel (Hobby)
and Neon (Free). If it ever earns money, this setup and TMDB's free use no
longer apply.

## Once

1. Neon: create a project near the region Vercel will use. Copy both addresses:
   the **pooled** one and the **direct** one.
2. Vercel: import the GitHub repository.
3. In Vercel's environment variables, enter these yourself. Never commit them.

| Name | Value |
|---|---|
| `DATABASE_URL` | Neon's pooled address |
| `DIRECT_URL` | Neon's direct address (migrations) |
| `BETTER_AUTH_SECRET` | A new one: `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | The site's address, such as `https://name.vercel.app` |
| `TMDB_ACCESS_TOKEN` | Your TMDB token |
| `CRON_SECRET` | A new one: `openssl rand -base64 32` |
| `CONTACT_EMAIL` | Shown on Privacy and Terms. Not your personal address |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional |

For Google sign-in, register `<site address>/api/auth/callback/google` as a
redirect address.

## Each release with a database change

Apply migrations before the new code goes live, from your computer with the
live direct address set for that command only:

```
DIRECT_URL='<direct address>' npm run db:deploy
```

Never run `db:migrate`, `db:admin` or the tests against the live database.

## After the first deploy

- Sign up, search, add, tick, upload a poster, delete the account.
- Try the demo.
- Vercel's Cron Jobs page: run `/api/cron/daily` once and expect a 200.
- Sign up six times quickly from one place: the sixth should be refused. Then
  repeat with a made-up `x-forwarded-for` header; it should still be refused.
- Open it on a phone.

## Known limits

- Search memory, the MangaUpdates queue and rate limits are per server. With
  several running they are weaker.
- No password reset or email verification.
- Neon's free plan keeps a short restore history.
