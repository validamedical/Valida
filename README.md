# Valida Medical

Minimal Next.js 16 App Router project using Node.js 22 and npm.

## Local development

```sh
npm install
npm run dev
```

Open http://localhost:3000. Copy `.env.example` to `.env.local` and fill in your project values when Supabase is ready. The placeholder home page runs without credentials.

## Validation

```sh
npm run lint
npx tsc --noEmit
npm run build
```

## Database migrations

Add SQL files in `supabase/migrations` with names such as `20261210120000_description.sql`. Apply only with the owner's approval. SQL files must not contain their own transaction control statements; the runner manages the transaction.

```sh
npm run db:apply -- supabase/migrations/20261210120000_description.sql --dry-run
npm run db:apply -- supabase/migrations/20261210120000_description.sql
```

Both commands require `DATABASE_URL` in `.env.local`. Dry runs execute the SQL and roll back. The runner uses a five-second lock timeout.

## Deployment

Create a Supabase project, populate `.env.local`, create your GitHub repository and push, then import the repository into Vercel. Configure the same environment variables in Vercel. Keep `SUPABASE_SECRET_KEY` and `DATABASE_URL` server-only.
