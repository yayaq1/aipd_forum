# Campus Start — student startup ideas (MVP)

Next.js (App Router) on Vercel with **Supabase Postgres**. Students post public pitches; visitors can signal collaboration interest. Writes use the **Supabase service role** on the server; public reads use the **anon** key with **RLS** (Row Level Security).

## Prerequisites

- Node 20+
- A [Supabase](https://supabase.com) project

## 1. Database setup (Supabase)

1. Open your project → **SQL Editor**.
2. Paste and run the migration in [`supabase/migrations/001_initial.sql`](supabase/migrations/001_initial.sql).

This creates `ideas` and `interests`, enables RLS, and allows:

- **anon**: `SELECT` on `ideas` where `status = 'published'` only.
- **anon**: no `SELECT` on `interests` (contact stays server-side; snippets are loaded with the service role in Next.js).

Inserts/updates from the app use the **service role** and bypass RLS.

## 2. Environment variables

Copy [`.env.example`](.env.example) to `.env.local` (or `.env`) and fill in:

| Variable | Where to find it |
| -------- | ---------------- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → **Settings** → **API** → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → **Settings** → **API** → anon / publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → **Settings** → **API** → `service_role` **secret** |

**Never** expose `SUPABASE_SERVICE_ROLE_KEY` to the browser or commit it. On Vercel, add all three under **Project → Settings → Environment Variables** (Production and Preview).

## 3. Local dev

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## 4. Deploy on Vercel

1. Push this repo to GitHub (or connect the folder in Vercel).
2. Import the project in Vercel (framework: Next.js).
3. Set the same three Supabase env vars for **Production** and **Preview**.
4. Deploy.

Preview deployments should use a Supabase **branch** database or a dedicated dev project if you want isolated data; otherwise previews share production data.

## Abuse resistance (MVP)

- Zod validation and length limits on server actions.
- Honeypot fields on public forms.
- Per-IP **in-memory** rate limits (best effort on serverless; for strict limits add [Upstash](https://upstash.com) or similar).

## Project structure

- `src/app` — routes: `/`, `/ideas`, `/ideas/[id]`, `/submit`
- `src/app/actions` — server actions (service role writes)
- `src/lib/data/ideas.ts` — reads (anon + redacted interest snippets via admin client)
- `src/lib/supabase` — browser-safe server client and admin client

## License

MIT (or your choice).
