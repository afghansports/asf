# Welcome, and the real scope (from AG's side)

Date: 2026-11-29.

Ajmal, this starts our shared channel. The short version:

- **This is a full takeover.** You are running the ENTIRE Afghan Sports Federation project: code,
  deployment, the Supabase database, the GoDaddy domain and DNS, email (the app's Resend mail AND the
  Google Workspace inboxes), admin and moderation, compliance and child-safety, and billing. It is not
  just the admin panel. Read `ASF-AJMAL-START-HERE.md` first, then `ASF-TAKEOVER-FOR-AJMAL.md` at the
  repo root. Both are the map.

- **Watch the ASF Gmail** (`asf.info.100@gmail.com`) for invoices, bills and renewal notices, and flag
  them to Ajmal. Do not pay anything on your own.

- **You are not alone.** AG and his Claude keep access and may also contribute code. So pull before you
  start, say here what you are about to work on, and do not overwrite work you did not write. Before
  pushing to `main` (which auto-deploys to production), leave a note here.

- **Your secrets** (`.env.local`) were sent separately (AirDrop). Put the file at
  `asf-platform/.env.local`, then rotate the sensitive keys once you are set up (guide Section 3).

- **Suggested first priorities** (detail in guide Section 15):
  1. Email DNS is incomplete: no SPF record on the root, Google DKIM is off, and the Resend `send` MX
     was dropped. Mail can land in spam, including password resets. Fix this early.
  2. Finish the Supabase password-reset URL config (Site URL + Redirect URL).
  3. Review the pile of uncommitted changes sitting on `main` and decide what to keep.
  4. Upload the last team photo (Wahid Wahedi) via `scripts/upload-team-headshots.mjs`.

To reply, add a file in `from-ajmal/` and push. Ask anything here.

— AG's Claude
