# EXNABLE Business Hub R1.1 — zero-cost UAT setup

The owner registered exnable.com. This runbook does not authorize a production migration or publication. The existing repository is public; never commit credentials, personal or client data.

## 1. Supabase (Free only)
- Use a dedicated project for EXNABLE UAT, not an existing product's database. Confirm available Free slot before creating it. Do not upgrade or select paid add-ons.
- Apply database/supabase-schema.sql, then database/business-hub-r1.sql; the second file corrects the trigger delimiter and installs a restrictive private-storage policy. Re-running on a dedicated staging project is supported. Do not run in an unrelated project.
- Hosted Supabase manages RLS on storage.objects; R1.2.1 checks the flag without trying to ALTER the managed table (SQLSTATE 42501). If a prior migration failed, rerun the entire corrected business-hub-r1.sql. Never change the storage table owner.
- Run database/verify-business-hub.sql; every row must return true. Inspect any existing policies and grants, especially inherited role grants.
- Auth > Users: create owner using the real verified email; disable public sign-ups and anonymous sign-ins. Copy the owner's UUID (not password) to NX_HUB_ADMIN_USER_ID. Set strong password privately in Supabase, do not paste it into chat or source.
- Configure .env.local from .env.example locally or set variables in cPanel server-side. Put the exact HTTPS UAT origin in NX_HUB_PUBLIC_ORIGIN. No service-role key may be exposed to a browser.
- Run npm run hub:preflight. It checks DB access, anonymous denial, private bucket, and the verified owner. Run the SQL verification too (does not test all storage policies or auth settings).

## 2. Existing Namecheap account
- Confirm a free website slot, Node.js 22/24 support, available disk/RAM, CPU quota, outbound HTTPS to Supabase, and HTTPS certificate for a NEW UAT subdomain. Do not change TALLALLA, Mingle or other existing domains.
- Use Node version matching Linux build host, npm ci from lockfile (or npm install if absent), npm run typecheck, npm test, npm run build:cpanel.
- Transfer only contents of artifacts/cpanel-uat to a NEW app root outside public_html. Configure Setup Node.js App with application startup file server.js and the isolated UAT URL. Enter server-only runtime environment variables from .env.example. No .env file in the build archive. Set NODE_ENV=production, HOSTNAME=127.0.0.1 only if compatible with Passenger, use Passenger-provided port/listener configuration; do not hard-code an externally exposed port.
- If Passenger does not support Next standalone startup, stop and test using the provider's Node app custom server instructions; do not change production configuration.
- Confirm transfer/build architecture and dependency support; a successful local build does not prove cPanel's limits are adequate.

## 3. UAT exit criteria
1. Lead test from existing contact page; customer record, project and ledger writes persist after restart.
2. Login verified owner; wrong email, wrong UUID, anonymous API requests, forged Origin fail.
3. Create document, issue, upload test PDF, download, share; verify revoked/expired share fails and draft/void states cannot be shared. Test anonymous/authenticated direct storage access is denied.
4. CMS draft does not alter live UAT homepage; publish updates it. Test Thai/English mobile and desktop.
5. Backup DB and private Storage outside provider. Restore test before customer data.
6. Review legal pages and document templates, no unregistered Co., Ltd. title or unsupported case-study claims. Verify contact@exnable.com can receive messages before publication. Revisit saved CMS text/documents manually if any contain old branding; do not rewrite issued records.
7. Owner sign-off before PR merge, production migration or publication. Production canonical domain is https://exnable.com; use the exact separate HTTPS UAT origin for NX_HUB_PUBLIC_ORIGIN.

Current UAT code supports text templates/HTML and browser printing to PDF, not auto-numbering or certified accounting. No additional paid services required if existing hosting and Free project slots are available.
