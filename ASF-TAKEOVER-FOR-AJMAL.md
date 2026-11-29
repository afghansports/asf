# ASF Platform — Takeover Guide for Ajmal (and his Claude)

Prepared 2026-11-29. This is the single document to hand the project to a new owner/developer.
It is **safe to share**: it contains no passwords and no secret key values. The actual secrets are
transferred separately and securely (see Section 3).

> For Ajmal's Claude: read this file top to bottom first. It is the map of the whole system:
> what it is, where every account lives, how to run it, how it deploys, how the database works,
> the known open issues, and the rules that must not be broken. The in-repo files `DEPLOYMENT.md`
> and `HANDOFF.md` have more depth on deploy steps and early build decisions.

---

## 0. One-paragraph orientation (plain English)

The Afghan Sports Federation (ASF) is a non-profit (founded 1998, Northern Virginia, USA) that runs
the Afghan Cup. This project is their website and community platform. It is a **Next.js** web app
(a modern website framework) hosted on **Vercel** (the company that runs the website servers), with
its database, logins, and file storage on **Supabase** (a hosted database service). The code lives
on **GitHub**. The domain name `afghansportsfederation.com` is registered at **GoDaddy**. Email
sending for the app goes through **Resend**, and staff inboxes now run on **Google**. The site is
live at https://afghansportsfederation.com and updates automatically whenever code is pushed to the
`main` branch on GitHub.

---

## 1. What the platform actually is

A full community + content platform, not just a brochure site. Built features include:

- **Public marketing site**: homepage, about/mission/history, ASF Team (board + volunteers),
  events, teams, gallery, news, sponsors, FAQ, contact, privacy/terms.
- **Accounts**: email/password sign-up, email verification, password reset, 3-step onboarding
  (location, sports, community), user profiles.
- **Community/social**: a feed/wall, reels (short videos), teams with rosters, events with a map,
  matches with scores, tournaments, messaging, polls, bookmarks, hashtags, follows, mentions,
  browser push notifications.
- **Moderation + safety**: reports, appeals, user strikes/suspensions, account recovery,
  maintenance mode, a GDPR/data-protection layer.
- **Admin CMS**: `/admin/*` pages let staff edit site content (hero, about, contact, FAQ, history,
  gallery, sponsors, team members) with per-language editing.
- **Internationalisation**: English, Dari, and Pashto, with right-to-left support and a translation
  layer (uses Azure Translator).
- **Sports data**: pulls external football data (Football-Data.org) into a "sports wall".

Scope note: Phase 1 is USA-focused. The long-term vision (wider geo hierarchy, Phase 2 features)
is described in the PRD reference docs at the `Documents/ASF/` level, not all built.

---

## 2. Accounts map — who/what/where (no secrets here)

| # | Service | What it is for | Where / identifier | Plan | Login identity (who holds it) |
|---|---------|----------------|--------------------|------|-------------------------------|
| 1 | **GoDaddy** | Domain registrar + DNS for `afghansportsfederation.com` | account at godaddy.com; nameservers `ns03/ns04.domaincontrol.com` | paid domain | owner's GoDaddy account |
| 2 | **Vercel** | Website hosting + auto-deploy + the live domain | team `afghansports`, project `asf-platform` | **Hobby** (free, single-user) | owner's Vercel account (via the Gmail below) |
| 3 | **Supabase** | Database + user logins + file storage | org `AfghanSportsFederation`, project ref **`uixvnlgtzjngdaacscfp`**, URL `https://uixvnlgtzjngdaacscfp.supabase.co` | check plan in dashboard | owner's Supabase account |
| 4 | **GitHub** | Source code | `https://github.com/afghansports/asf` (private) | — | `afghansports` account |
| 5 | **Resend** | Sends the app's transactional email (verify, reset, contact) | resend.com; domain verified; DKIM at `resend._domainkey` | — | account under the Gmail below |
| 6 | **Google Workspace** | Staff inboxes on the domain (e.g. info@...) | admin console `admin.google.com`; domain's main MX = `smtp.google.com` | check plan | **confirm who the Google admin is** |
| 7 | **Gmail `asf.info.100@gmail.com`** | The **hub**: recovery email for the accounts above + the app's super-admin login (`ADMIN_EMAILS`) | mail.google.com | free | owner |
| 8 | **Azure Translator** | Powers Dari/Pashto auto-translation | portal.azure.com | pay-as-you-go | owner's Azure account |
| 9 | **Football-Data.org** | External football fixtures/results for the sports wall | football-data.org | API key tier | owner's account |

**Scaffolded but NOT configured** (code is present, no keys set, so these features are off or on a
fallback): Sentry (error tracking), Plausible (analytics), Mux (video — reels fall back to Supabase
Storage), Cloudflare CDN, and the **CSAM child-safety scanner** (see Section 12 — this one matters).

> The `asf.info.100@gmail.com` Gmail is the most important single thing to hand over, because it is
> the password-reset path for most of the other accounts and it is the app's admin login. Decide
> deliberately whether to keep it (and add Ajmal to each service under his own email) or hand it
> over fully (change its password, move its recovery phone/email to Ajmal). See Section 4.

---

## 3. Secrets and passwords — how they are transferred (deliberately NOT in this file)

Two reasons they are not written here: (a) a document gets forwarded and copied, and one of these
keys (the Supabase service-role key) is the master key to the whole database; (b) the owner never
shared the account passwords with the assistant, so only the owner can hand those over.

**Where the secrets live:** there are only two copies.
1. `asf-platform/.env.local` on the owner's Mac (local development copy, git-ignored).
2. The **Vercel** project's Environment Variables (the production copy).

**The 17 settings in `.env.local`** (names + purpose; values transferred separately):

| Setting | Purpose | Sensitive? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | public |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase browser (publishable) key | public |
| `SUPABASE_SERVICE_ROLE_KEY` | **Master DB key** — full access, bypasses all security | **CRITICAL** |
| `NEXT_PUBLIC_APP_URL` | Base URL of the app | public |
| `NEXT_PUBLIC_APP_NAME` | "Afghan Sports Federation" | public |
| `ADMIN_EMAILS` | Emails auto-promoted to admin (`asf.info.100@gmail.com`) | low |
| `CRON_SECRET` | Password that protects the scheduled-job endpoints | sensitive |
| `RESEND_API_KEY` | Lets the app send email as the domain | sensitive |
| `EMAIL_FROM` | `noreply@afghansportsfederation.com` | low |
| `EMAIL_ADMIN` | Where contact-form mail is sent | low |
| `FOOTBALL_DATA_KEY` | Football-Data.org API key | sensitive |
| `AZURE_TRANSLATOR_KEY` | Azure Translator key (billable) | sensitive |
| `AZURE_TRANSLATOR_ENDPOINT` | Azure Translator endpoint | low |
| `AZURE_TRANSLATOR_REGION` | Azure Translator region | low |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Browser-push public key | public |
| `VAPID_PRIVATE_KEY` | Browser-push private key | sensitive |
| `VAPID_SUBJECT` | Contact mailto for push | low |

### Where each value comes from (Ajmal can self-serve once he is a member)

Because the plan is to add Ajmal as a member on each service (Section 4), he can read or regenerate
every value from the source instead of relying on a hand-copied list:

- **Supabase URL + anon (publishable) key + service-role key**: Supabase dashboard > Project Settings
  > API.
- **Resend API key**: resend.com > API Keys (create a fresh one).
- **Azure Translator key + endpoint + region**: portal.azure.com > the Translator resource > Keys and
  Endpoint.
- **Football-Data key**: football-data.org account (he can also get his own free key).
- **VAPID public/private keys**: copy the existing pair from the owner's `.env.local`/Vercel, or
  generate a new pair with `node -e "console.log(require('web-push').generateVAPIDKeys())"`.
- **CRON_SECRET**: any 32-character random string; it just has to match the value set in Vercel env.
- The remaining values (app URL/name, `ADMIN_EMAILS`, `EMAIL_FROM`/`EMAIL_ADMIN`, `VAPID_SUBJECT`) are
  plain config and are documented in `.env.local.example`.

Quickest single step: the owner sends the existing `.env.local` (it already holds all 17 values)
through a secure channel; then rotate the sensitive ones.

**Recommended secure transfer (do this instead of pasting keys anywhere):**
1. Owner sends Ajmal the actual `.env.local` file through a secure channel: a password manager's
   secure-share, an encrypted/expiring note (e.g. a one-time secret link), or in person. Not by
   plain email or chat.
2. Ajmal drops it into his copy of the repo at `asf-platform/.env.local`.
3. After the handover settles, **rotate the sensitive keys** so any copy that ever travelled is dead:
   regenerate the Supabase service-role key, the Resend API key, the Azure Translator key, the
   Football-Data key, and `CRON_SECRET`, then update both `.env.local` and the Vercel env vars.
   (Rotating = generating a fresh key and retiring the old one, like changing a lock.)

---

## 4. Secure handover checklist (what the owner does, per account)

Prefer "add Ajmal as a member with his own login" over "share my password" everywhere it is possible.
That way nothing leaks, and access can be removed later.

- [ ] **GitHub** — add Ajmal as a collaborator: repo Settings > Collaborators and teams > Add people
      (use his GitHub username), role Admin. For a full ownership move, later use Settings > General >
      Danger Zone > Transfer ownership (note: this changes the repo URL and the Vercel link).
- [ ] **Supabase** — Organization > Team > Invite member by Ajmal's email (role Owner or Admin). No
      password sharing needed.
- [ ] **Vercel** — the `afghansports` team is on the **Hobby** plan, which is single-user, so you
      cannot simply add a member. Two clean options: (a) Ajmal imports the GitHub repo into his own
      Vercel account, sets the env vars, then you move the domain to his project; or (b) upgrade to
      Pro and invite him, or transfer the project (Project Settings > Advanced > Transfer).
- [ ] **GoDaddy** — for a full takeover, transfer the domain to Ajmal's registrar account (needs an
      authorization/EPP code and can take a few days; a newly registered or recently transferred
      domain may be locked 60 days). For a lighter handover, grant Delegate Access (account.godaddy.com/access,
      "Products and Domains", not "Purchase") and remove it later.
- [ ] **Google Workspace** — add Ajmal as an administrator in admin.google.com, or hand over the
      super-admin account. First confirm which Google account currently administers the domain's email.
- [ ] **Resend** — invite Ajmal as a team member by email, or plan to recreate the API key under his
      account during key rotation.
- [ ] **Azure + Football-Data.org** — add Ajmal to the Azure subscription (Access control / IAM) or
      plan to move translation to his own Azure resource; for Football-Data, he can get his own free
      API key and swap `FOOTBALL_DATA_KEY`.
- [ ] **Gmail `asf.info.100@gmail.com`** — decide: KEEP (you stay the ultimate recovery owner; add
      Ajmal to each service under his own email) or HAND OVER (change its password, move its recovery
      phone + backup email to Ajmal, then give him the new password securely). This is the single
      biggest decision; see the note in Section 2.
- [ ] **Secrets** — send `.env.local` securely (Section 3), then rotate the sensitive keys.

---

## 5. Tech stack (locked — do not swap these out casually)

| Layer | Choice |
|---|---|
| Framework | Next.js 14 App Router (TypeScript) — not 15 |
| Database / Auth / Storage | Supabase (Postgres), `@supabase/ssr` + `@supabase/supabase-js`, new `sb_publishable_*` / `sb_secret_*` key format |
| Styling | Tailwind CSS v3 |
| UI components | shadcn (base-nova preset, uses `@base-ui/react`, NOT Radix) + Lucide icons |
| Animation | Framer Motion |
| Email | Resend (`resend` SDK); wrapper no-ops safely if the key is blank |
| Push | `web-push` (VAPID) |
| Video (optional) | Mux (`@mux/*`) — off unless Mux keys set; falls back to Supabase Storage |
| Error tracking | Sentry (`@sentry/nextjs`) — installed, DSN not set, so effectively off |

Full dependency list is in `package.json`. Node scripts in `scripts/` use `pg` for direct DB work.

---

## 6. Repo layout + run it locally

Repo root (the Next.js app): `/Users/ag/Documents/ASF/asf-platform/`
Top-level folders: `app/` (routes + API), `components/`, `lib/`, `supabase/` (migrations + seed),
`scripts/` (ops scripts), `compliance/` (DPIA, RoPA), `docs/specs/`, `public/`.

```bash
# IMPORTANT: always work from the app folder, NOT its parent (the parent has no package.json)
cd /Users/ag/Documents/ASF/asf-platform
npm install
# create .env.local from the owner's copy (Section 3), then:
npm run dev        # http://localhost:3000
npm run build      # production build check
npm run lint
```

`app/` uses Next.js route groups: `(marketing)` = public site, `(auth)` = login/signup/reset,
`admin/` = the CMS/admin panel, `api/` = server endpoints (admin, contact, cron, mux, newsletter,
push, teams, translate, username, me, debug). Auth/maintenance/suspension are enforced in the root
`middleware.ts`.

---

## 7. How deploys work

- **`main` branch = production.** Every push to `main` triggers Vercel to build and deploy to the
  live domain automatically. There is no separate "deploy" button to press.
- Pull requests get **preview deployments** (a temporary URL) so changes can be checked before merge.
- Build config is in `vercel.json` (framework next, `next build`). A few public env values are also
  pinned in `vercel.json`; the real secrets live in Vercel's Environment Variables UI.
- **Rule inherited from this project:** do not push to `main` casually. Work on a branch, open a PR,
  review the preview, then merge. Stage only the files you intend to ship (never a blind "add
  everything") because the working tree has historically carried unrelated half-finished changes
  (see Section 15).

---

## 8. Database + migrations

- The schema is built from **manual, numbered SQL files** in `supabase/migrations/` (`001_...` →
  `030_...`), plus a couple of `URGENT_FIX*.sql` patches and a `FULL_SCHEMA.sql` snapshot. They are
  written to be idempotent (safe to re-run).
- **How to apply them:** open the Supabase SQL editor
  (`https://supabase.com/dashboard/project/uixvnlgtzjngdaacscfp/sql/new`), paste each file in order,
  Run. The older `DEPLOYMENT.md` Section 2 lists the exact order and verification queries.
- **Important working method:** the Supabase MCP tool has been permission-denied in these sessions,
  so database and storage operations are done with **small Node scripts** in `scripts/` that use the
  `SUPABASE_SERVICE_ROLE_KEY` from `.env.local`. That is the established, working pattern — keep it.
- **Storage buckets** (public): avatars, team-logos, gallery, events, news, sponsors, management, reels.
- **Security:** Row Level Security (RLS) policies gate table access; the service-role key bypasses RLS
  and must only ever be used server-side (in API routes / scripts), never shipped to the browser.
- The team/board directory is the `management_team` table; the homepage is `app/(marketing)/page.tsx`
  with sections gated by `home.*` flags in config.

---

## 9. Operational scripts (`scripts/`)

| Script | What it does |
|---|---|
| `run-migrations.mjs` | Applies migration SQL files to the DB |
| `check-migrations.mjs` | Checks which migrations have run |
| `make-admin.mjs` | Promotes a user to admin |
| `set-admin-password.mjs` | Sets an admin account password |
| `upload-team-headshots.mjs` | Uploads team photos from `headshots-inbox/`, matched by first name (see Section 15) |
| `seed-all.mjs`, `seed-demo.mjs`, `seed-team-media.mjs`, `seed-tournaments-only.mjs`, `seed-reel-comments-only.mjs` | Seed demo/sample content |
| `backfill-wall.mjs` | Backfills the feed/wall |
| `probe.mjs`, `probe2.mjs`, `probe-current.mjs`, `probe-fails.mjs`, `verify.mjs` | Diagnostic/verification probes |

All of these expect `.env.local` present and are run with `node scripts/<name>.mjs` from the app folder.

---

## 10. Admin + day-to-day operations

- **First admin:** a user who signs up with an email listed in `ADMIN_EMAILS`
  (`asf.info.100@gmail.com`) is auto-promoted to admin by a database trigger; they then use `/admin`.
- **Admin panels** (`/admin/*`): CMS (hero, about, contact, FAQ, history), team-members, sponsors,
  gallery, events, moderation, reports, appeals, matches, settings.
- **Routine maintenance and disaster recovery** (forgot admin password, locked out, bad CMS edit,
  spam wave, stuck service worker) are documented in `DEPLOYMENT.md` Sections 16–17. Worth copying
  into the ops runbook.

---

## 11. Domain, DNS, email — CURRENT live state (verified 2026-11-29)

Nameservers are at GoDaddy (`ns03/ns04.domaincontrol.com`), so **DNS is edited in GoDaddy**.

**Records that keep the site + app email working (do not break):**

| Type | Host | Value | Why |
|---|---|---|---|
| A | @ | `216.198.79.1` | website (Vercel) |
| CNAME | www | `b08b61178fcafe09.vercel-dns-017.com` | website (Vercel) |
| TXT | _vercel | two `vc-domain-verify=...` | Vercel domain ownership |
| TXT | @ | `resend-domain-verification=56f970...` | Resend ownership |
| TXT | resend._domainkey | `p=...` (DKIM) | app email signature (Resend) |
| TXT | send | `v=spf1 include:amazonses.com ~all` | Resend return-path SPF |
| TXT | _dmarc | `v=DMARC1; p=none;` | DMARC (monitoring only) |

**Email now runs on Google** (changed since the earlier Zoho plan):

| Type | Host | Value | Meaning |
|---|---|---|---|
| MX | @ | `1 smtp.google.com` | staff inboxes delivered to Google Workspace |
| TXT | @ | `google-site-verification=C3WZ...` | Google domain verification |

- **SSL / HTTPS is RESOLVED** and the site is live. (The historical problem was the previous
  developer's Vercel account holding the domain; it was reclaimed via fresh `_vercel` TXT tokens.)
- **The old `DEPLOYMENT.md` DNS values are outdated** (it lists `76.76.21.21`, `cname.vercel-dns.com`,
  and a `mail.` subdomain). Trust the live table above, not that section.

**Email-authentication gaps to fix (see Section 15, these affect deliverability):** there is no SPF
on the root name, Google DKIM (`google._domainkey`) is not enabled, and the Resend `send` MX
(`feedback-smtp.us-east-1.amazonses.com`) is no longer present.

---

## 12. Compliance + child safety — READ THIS

This platform can hold data about young athletes and allows photo/video uploads, so safety is not
optional.

- `compliance/DPIA.md` (Data Protection Impact Assessment) and `compliance/RoPA.md` (Record of
  Processing Activities) exist — keep them current.
- Migration `012_safety_gdpr_messaging.sql` adds a GDPR/data-protection layer.
- **CSAM scanning is a known gap.** The code has a seam (`lib/safety/csam.ts`) for scanning uploaded
  images/video for child sexual abuse material, but it is **not configured and not enforced** (no
  `CSAM_PROVIDER*` keys set). `DPIA.md` flags this as risk R-1. Before opening public photo/video
  upload widely, a scanning provider must be wired in and enforced at the server-side upload point.

---

## 13. Recurring problems + quick fixes (inherited)

1. **Unstyled page in dev (CSS 404)** after editing `globals.css`/`tailwind.config.ts`: stop dev,
   delete `.next`, restart. `pkill -f "next dev"; find .next -type f -delete; npm run dev`, then hard
   reload (Cmd+Shift+R).
2. **shadcn `Button` has no `asChild`** (base-nova uses `@base-ui/react`, not Radix). Render triggers
   directly with classes; see `components/shared/country-picker.tsx`.
3. **Lucide icon names change between versions.** Check `node -e "console.log(!!require('lucide-react').IconName)"` before importing.
4. **TypeScript ES2015 target:** `for (const x of Set)` fails; use `Array.from(set).forEach(...)`.
5. **Wrong directory:** `npm` must run from `asf-platform/`, not its parent.

---

## 14. Architectural decisions to respect (do not silently undo)

Reference data (countries, states, sports) lives in `lib/data/*` TypeScript, not the DB. Brand colors
are `asf-*` Tailwind utilities. Server Components fetch data; Client Components only for interactivity.
The service-role Supabase client is used only in server code (`lib/supabase/server.ts`
`createServiceClient()`). The Resend wrapper no-ops gracefully when the key is blank. Every form has
loading/error/success states. A `handle_new_user` DB trigger auto-creates a profile and sets the
admin flag from `ADMIN_EMAILS`. Full list in `HANDOFF.md` ("Architectural decisions baked in").

---

## 15. Known open items / to-do (as of 2026-11-29)

1. **Email authentication is incomplete** (Section 11). Fix for good deliverability:
   - Add ONE root SPF TXT covering both senders: `v=spf1 include:_spf.google.com include:amazonses.com ~all`
     (only one `v=spf1` record is allowed on a name).
   - Turn on DKIM in Google Admin (Apps > Google Workspace > Gmail > Authenticate email) and add the
     `google._domainkey` TXT it generates.
   - Restore the Resend `send` MX (`feedback-smtp.us-east-1.amazonses.com`, priority 10) if Resend's
     custom return-path is wanted, or confirm Resend is healthy without it (DKIM still signs mail).
   - After changes, confirm with an external DNS lookup and a test send.
2. **Password reset final step** (owner's task in Supabase): Auth > URL Configuration must have
   Site URL `https://afghansportsfederation.com` and Redirect URL `https://afghansportsfederation.com/**`,
   then test request → email → `/auth/callback` → `/reset-password`.
3. **Uncommitted changes on `main`** in the working tree (never shipped, "not mine" per prior
   sessions): modified `app/api/cron/*` (auto-confirm, purge, sports-wall, sync-sports),
   `app/api/mux/webhook/route.ts`, `app/api/push/send/route.ts`, `components/layout/navbar.tsx`,
   `components/shared/logo.tsx`, `vercel.json`, `.env.local.example`, `DEPLOYMENT.md`, `HANDOFF.md`,
   `HANDOVER.md`; untracked `lib/security/cron.ts`, `scripts/upload-team-headshots.mjs`,
   `supabase/FULL_SCHEMA.sql`. Ajmal should review these, decide what to keep, and commit or discard
   deliberately (they look like a cron-security hardening pass plus the headshot uploader).
4. **Last team photo**: Wahid Wahedi. Drop `wahid.jpeg` into `headshots-inbox/` and run
   `node scripts/upload-team-headshots.mjs` (idempotent). The script matches files by first name;
   duplicate first names use a slug (e.g. `abdullah-azmi.jpeg`) added to the MANUAL map in the script.
5. **Optional integrations still off**: Sentry, Plausible, Mux, Cloudflare CDN — enable per
   `DEPLOYMENT.md` when traffic justifies.

---

## 16. Project-specific landmines (rules)

- **No emojis anywhere** — UI copy, code, content, commit messages. Firm owner rule.
- **No long dashes (em or en)** in copy — use commas, colons, parentheses.
- **`main` = production.** Push deliberately; branch + PR + preview first; stage only intended files.
- **Verify the live site from outside**, not the owner's own browser: the owner's home internet
  (Türk Telekom) blocks this domain, so a "site is down" report from the owner's machine is usually
  the ISP filter, not a real outage. Check via an external fetch (e.g. `api.microlink.io/?url=` or
  `r.jina.ai/https://...`) or a DNS lookup.
- **Chat-pasted images cannot be uploaded by scripts** — files must exist on disk (e.g. in
  `headshots-inbox/`) before an upload script can use them.
- **Keep the service-role key server-side only.** Never put it in client code or a shared document.

---

## 17. Starter prompt for Ajmal's Claude

> You are taking over the Afghan Sports Federation (ASF) platform. Read `ASF-TAKEOVER-FOR-AJMAL.md`
> at the repo root first — it is the full map (accounts, stack, deploy, database, open issues, rules).
> Then skim `DEPLOYMENT.md` (deploy runbook) and `HANDOFF.md` (early decisions + recurring fixes).
> The app is Next.js 14 + Supabase + Vercel; repo root is `asf-platform/`; `main` auto-deploys to
> production. Do not use emojis or long dashes. Work on a branch and open a PR; do not push to `main`
> without the owner's OK. Database work is done via Node scripts in `scripts/` using the service-role
> key in `.env.local` (Supabase MCP is blocked). First tasks are in Section 15 (email DNS fixes and
> the password-reset URL config). Show your plan before making large changes.

---

*End of takeover guide. This file contains no secrets; the actual keys and passwords are transferred
separately per Section 3.*
