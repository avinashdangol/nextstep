# NEXTSTEP – AI Career & Education Guidance Platform

**Find Your Direction. Build Your Future.**

A free, open guidance platform for students, graduates and career changers. Live at **https://avinashdangol.github.io/nextstep/**.

## What works today (no backend needed)

| Feature | Where | Storage |
| --- | --- | --- |
| Landing page and navigation | `/` | – |
| Adaptive career assessment (A / B / both / neither / I don't know yet), save and resume, back button, keyboard shortcuts | `/assessment/` | Device |
| Career report: interest profile, strengths, gaps, explained recommendations, careers that may not suit you | `/report/` | Device |
| 13 career profiles with skills, difficulty, progression, international notes and AI impact | `/careers/` | Static |
| Careers in the AI Era | `/ai-era/` | Static |
| Master's Finder with 13 filters, 9 programmes checked against official pages (with sources and last-checked dates) | `/masters/` | Static or database |
| Study abroad & immigration explorer for 8 countries with official links and disclaimers | `/study-abroad/` | Static |
| 6-month learning roadmap with weekly tasks, progress tracking, free resources, project, skills checklist and a focus check before switching | `/roadmap/` | Device |
| Dashboard: profile, results, recommendations, shortlist, saved universities and careers, roadmap progress | `/dashboard/` | Device |

## Turns on once Supabase is connected

| Feature | Notes |
| --- | --- |
| Accounts (email and password) and cross-device sync | Supabase Auth; device data is merged into the account at sign-in |
| AI career advisor | Supabase Edge Function `advisor` calls OpenAI server-side. Requires sign-in, has a 40 messages/day limit, and shares profile/results only when the user opts in |
| Admin dashboard | Role-based (`users.role = 'admin'`) with activity counts, add/edit/delete programmes, add universities and review feedback |
| Feedback form | Dashboard → stored in `feedback`, reviewed by admins |

Until then the site clearly says these features aren't enabled; no button pretends to work.

## Architecture

- **Next.js 15 (App Router) + TypeScript + Tailwind CSS**, exported as static HTML for GitHub Pages (`output: "export"`).
- **Supabase** (PostgreSQL, Auth, Edge Functions) used directly from the browser with the public anon key. **Row Level Security** protects every table: personal data is owner-only, reference data is public-read and admin-write, and a trigger stops users from promoting themselves to admin.
- **OpenAI** is called only from `supabase/functions/advisor`. The API key is a Supabase secret and never appears in the website bundle.
- The recommendation engine (`src/lib/engine.ts`) is a transparent, rules-based scorer with unit tests.

```
src/lib/data/        careers, questions, countries, programmes, resources (reviewed content)
src/lib/engine.ts    adaptive questioning + scoring + report
src/lib/store.ts     device storage + Supabase sync
supabase/migrations  schema + RLS
supabase/seed.sql    generated from src/lib/data (npm run seed:sql)
supabase/functions   advisor edge function
```

## Local development

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # engine and data tests
npm run typecheck
npm run build      # static site in ./out
```

## Connecting Supabase (optional, about 15 minutes)

1. Create a free project at supabase.com.
2. In the SQL editor, run `supabase/migrations/0001_init.sql`, then `supabase/seed.sql`.
3. Authentication → URL configuration: set Site URL to `https://avinashdangol.github.io/nextstep/` and add it as a redirect URL.
4. In this GitHub repo: Settings → Secrets and variables → Actions → **Variables**: add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Project settings → API). Re-run the deploy workflow.
5. Deploy the advisor:
   ```bash
   supabase functions deploy advisor
   supabase secrets set OPENAI_API_KEY=sk-... OPENAI_MODEL=gpt-4o-mini ALLOWED_ORIGIN=https://avinashdangol.github.io
   ```
6. Make yourself an admin after signing up once: `update public.users set role = 'admin' where email = 'you@example.com';` (run in the SQL editor).

## Content and accuracy policy

- Programme and immigration details come from official university and government pages. Each shows its sources and last-checked date. Fields that the official page doesn't state are shown as "Not stated", never guessed.
- No guarantees about salary, employment, admission, visas or residency. No fabricated statistics or testimonials. No "AI-proof" labels.
- To update country guides, careers or resources, edit `src/lib/data/*` and push. The workflow tests, builds and redeploys.

## Roadmap ideas

- Expand verified programmes (Sweden and the Netherlands currently have none in the seed set).
- Admin-editable country guides served from the database.
- PDF export of the career report.
