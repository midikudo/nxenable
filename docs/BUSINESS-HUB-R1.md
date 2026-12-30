# EXNABLE Business Hub R1 — UAT candidate
Existing Next.js App Router and Supabase; no additional mandatory service or paid dependency. Source only; never commit customer data, passwords, or production credentials, especially because this repository is public.

## Setup
1. Apply existing database/supabase-schema.sql if not applied. Apply database/business-hub-r1.sql in a staging Supabase project first.
2. In Supabase Auth, create the owner's verified email/password user; disable public signups if not needed. Use a strong unique password and enable provider rate limits.
3. Set server-only environment variables in .env.local / staging deployment:
   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (existing), SUPABASE_ANON_KEY, NX_HUB_ADMIN_EMAIL.
4. Run npm install, npm run typecheck, npm test, npm run build, npm run dev. Open /admin.
5. Use existing contact endpoint to submit a test lead; admin sees it in Leads. Confirm anon/authenticated clients cannot query lead/hub tables.
6. Verify login/logout/unauthorized requests, origin rejection, record save/reload, lead status, document creation/issue, download HTML, Print → Save as PDF in browser, share expiry/revocation, void revocation and CMS draft/publish.
7. Review other public website pages for unregistered-company language and unapproved case studies before go-live. R1.2 removes the unregistered legal suffix from the public contact page and README too.

## Scope
- Owner-only CRM (email allowlist and Supabase Auth token in secure HTTP-only cookie), lead status and manual conversion, customer/project/ledger CRUD-lite (status/archive, no delete).
- Text-based document templates: quotes, contracts, invoices, receipts, company profile, handover and NDA. Owner enters legal issuer name and document details. Drafts can be downloaded locally; only ISSUED records can be shared. Links are bearer credentials valid 7 days, stored hashed, with explicit revoke-all and no indexing. Share snapshots do not include internal CRM notes. Existing links show the issued snapshot, not later edits; revoke before reissue. Do not send links containing sensitive information over public channels.
- Download standalone HTML and print to PDF using browser; PDF attachments (3 MB each) uploaded to private Supabase Storage; authenticated download and immutable attachment references in issued shares. Verify no existing broad Storage policies grant access to the private bucket. No automatic tax invoices, signature workflow or signed PDF in R1. Templates need legal/accounting review before use.
- Landing CMS: edit bilingual hero headline/description/CTA and show/hide seven existing sections with explicit draft/publish; draft leaves existing publication intact. Other pages/card content remain code-managed.
- List limit 500 per collection in R1; no multi-user roles, activity audit, paging, attachment deletion, document numbering engine or automated invoicing yet. Ledger is a simple business tracker, not certified accounting.
- Do not deploy production without owner approval and UAT. Production data never belongs in Git.
