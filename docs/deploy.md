# Putting Continuum online

A free setup for a personal, non-commercial portfolio project: Vercel (Hobby)
and Neon (Free). If it ever earns money, this setup and TMDB's free use no
longer apply.

## Once

1. Neon: create a project near the region Vercel will use. Copy both addresses:
   the **pooled** one and the **direct** one.
2. Create the tables (below), using the direct address.
3. Merge the work into `master`, then import the repository into Vercel. Skip
   its database integrations.
4. In Vercel's environment variables, enter these yourself. Never commit them,
   and don't import your local `.env`.

| Name                                       | Value                                                                                                    |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                             | Neon's pooled address                                                                                    |
| `BETTER_AUTH_SECRET`                       | A new one: `openssl rand -base64 32`                                                                     |
| `BETTER_AUTH_URL`                          | The site's address exactly as listed under Domains, with no slash at the end. Redeploy after changing it |
| `TMDB_ACCESS_TOKEN`                        | Your TMDB token                                                                                          |
| `CRON_SECRET`                              | A new one: `openssl rand -base64 32`                                                                     |
| `CONTACT_EMAIL`                            | Optional: replaces the support address on Privacy and Terms. Not your personal address                   |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional                                                                                                 |

For Google sign-in, register `<site address>/api/auth/callback/google` as a
redirect address.

## Each release with a database change

Apply migrations before the new code goes live, from your computer. This asks
for Neon's direct address (not the pooled one) without showing it or saving it
in your history. In bash:

```
(read -rsp "Direct address: " DIRECT_URL && echo && export DIRECT_URL && npm run db:deploy)
```

In zsh, begin with `read -rs "DIRECT_URL?Direct address: "` instead.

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
