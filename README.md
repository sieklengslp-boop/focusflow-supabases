# FocusFlow — Next.js + Supabase

A distraction-free Focus & Productivity web application built with **Next.js (App Router, TypeScript, Tailwind CSS)** and **Supabase (Auth + PostgreSQL with RLS)**.

## Routes
- `/` — Customizable focus timer (Pomodoro, Deep Work, Short/Long Break) with active task linking and Web Audio alert
- `/tasks` — Task CRUD (create, edit, complete, delete, estimate pomodoros)
- `/stats` — Daily/weekly focus minutes chart, total hours, current streak, and session history
- `/login` — Email/password login, signup, and guest preview mode

## 1. Local Setup
```bash
npm install
cp .env.example .env.local
```
Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` (or skip to test in Guest Preview Mode using `localStorage`).

```bash
npm run dev
```
Open http://localhost:3000.

## 2. Run Supabase Migrations
Using the Supabase SQL Editor:
1. Open your Supabase project -> **SQL Editor**.
2. Paste and run `supabase/migrations/20261226000001_initial_schema.sql`.

Or with the Supabase CLI:
```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

## 3. Regenerate TypeScript Database Types (Optional)
```bash
npx supabase gen types typescript --project-id <your-project-ref> > lib/supabase/types.ts
```

## 4. Validate Before Pushing
```bash
npm run lint
npx tsc --noEmit
npm run build
```

## 5. Deploy to Vercel via GitHub
1. Push this repo to GitHub (`git init`, `git add .`, `git commit -m "Initial FocusFlow"`, `git push`).
2. Import the GitHub repository in [Vercel](https://vercel.com/new).
3. Add environment variables in Vercel Project Settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
4. Deploy.
5. In Supabase Dashboard -> **Authentication -> URL Configuration**, add your Vercel production URL to **Site URL** and **Redirect URLs** (`https://<your-app>.vercel.app/auth/callback`).
