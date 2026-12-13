# Security baseline

- The browser may contain only the Supabase project URL and publishable/anon key. Never commit service-role keys, database passwords, SMTP credentials, activation codes, or private tokens.
- PostgreSQL Row Level Security is the authorization boundary. UI role checks are not security controls.
- Validate and constrain all user input; escape untrusted text when rendering. Avoid unsafe HTML insertion.
- Uploads must be authenticated, size/type constrained, and stored in private buckets with narrowly scoped policies.
- Administrative accounts should use MFA and rate-limited authentication.
- Keep audit records for role changes, ward assignments, President term handovers, and moderation actions.
- Configure production security headers (CSP, HSTS, frame restrictions, MIME sniffing protection) at the hosting layer after testing the site's inline-script migration.
- Never deploy until typecheck, tests, production build, RLS review, and browser smoke tests pass.

This document is a baseline, not a certification or guarantee of security.
