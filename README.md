
---

### Version 2: `focusflow-supabase/README.md` (Supabase + Static Frontend)

```markdown
# FocusFlow (Supabase Version)

A serverless personal productivity dashboard powered by **Supabase (PostgreSQL + Auth + Row Level Security)** and a static HTML/CSS/JS frontend. No separate Express backend is required.

## Project Structure

```text
focusflow-supabase/
├── supabase/
│   └── schema.sql      # Postgres tables (profiles, missions, notes) + RLS policies
└── frontend/
    ├── index.html      # Auth gate + app UI
    ├── styles.css      # Responsive styles
    └── app.js          # Supabase client, auth guard, StorageService, reminders

Ljv*FnYh%,-7%%S