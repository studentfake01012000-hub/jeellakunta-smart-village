# Incremental React + TypeScript migration

## Production safety
The existing root `index.html`, service worker, manifest, visual identity, and Supabase workflows are deliberately preserved in this first migration commit. This branch is not yet ready to replace the live static site.

## Target structure
- `src/components`: reusable UI components
- `src/pages`: public, resident, ward, and President pages
- `src/layouts`: public and authenticated layouts
- `src/services`: typed Supabase access
- `src/security`: validation and security helpers
- `src/translations`: complete English, Telugu, and Hindi dictionaries
- `src/types`: domain and role types
- `supabase/migrations`: reviewed, versioned SQL migrations
- `tests`: unit, integration, and end-to-end tests

## Migration order
1. Add tooling and baseline tests without changing production entry points.
2. Extract typed Supabase client and authentication/session services.
3. Extract translations and shared UI components.
4. Migrate public pages, then resident, ward, and President dashboards.
5. Add automated unit/integration/E2E tests and security headers.
6. Switch Render build/publish configuration only after parity and security tests pass.

## Required environment variables
Use `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for browser-safe configuration only. Never use a service-role key in Vite variables.
