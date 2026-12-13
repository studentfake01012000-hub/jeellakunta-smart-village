# Secure village administration handover

## Current database facts (audited 2026-12-13)

- The profile role constraint currently allows only `resident`, `ward_member`, and `president`.
- The private village settings row has `setup_complete = false`, `president_activated_at = null`, and `activation_hash = null`.
- All eight ward rows exist and have no assigned member.
- There are currently no profile rows.
- The existing `claim_first_president(text)` RPC accepts a one-time token only when its SHA-256 digest matches `private.village_settings.activation_hash`; it refuses activation if a President profile already exists.
- Existing `create_ward_invite(integer)` and `redeem_ward_invite(text)` RPCs support one-time ward invitations.
- Existing complaint and feedback tables have RLS policies. Complaint evidence is stored in a private `complaint-evidence` bucket.

## Required production design

1. Introduce a permanent System Owner identity separate from the elected President.
2. Store President terms with start/end dates, status, predecessor, successor and an immutable handover audit event.
3. Permit only the System Owner to activate or replace the current President. President login must not depend on a public village email address.
4. End the previous President's administrative authority at the handover boundary; retain their historical term and audit trail.
5. Keep Ward Member access limited to the assigned ward. Revoke old ward assignments and invitations during handover where required.
6. Keep resident registration closed until the active President completes all eight ward assignments and setup.
7. Issue short-lived, single-use invitation tokens; store only hashes and never log or publish raw tokens.
8. Keep all privileged mutations in narrowly scoped database functions with explicit grants. Do not put a Supabase service-role key in browser code.

## Bootstrap blocker

The audited activation hash is currently null. Therefore the existing President activation token flow cannot succeed until a trusted System Owner bootstrap process provisions a fresh hash through a secure administrative channel. Do not invent or reuse an activation code in source control, chat, public HTML, or a browser bundle.

## Migration safety

This file is a design record, not an applied database migration. Do not deploy the new admin model until schema changes, RLS policies, function grants, term-transition tests and recovery procedures have been reviewed and tested against a staging database.
