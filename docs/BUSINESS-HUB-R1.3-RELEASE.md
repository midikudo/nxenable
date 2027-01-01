# EXNABLE R1.3 Final — cPanel upgrade from R1.2.1

Scope: R1.3A print/A4, R1.3B company identity, R1.3C vector brand.
Runtime Linux x86_64, Node 24, Next standalone. Existing application root,
domain, cPanel environment, user UUID, private bucket and other apps unchanged.
Do not extract inside the public website document root.

## Deployment order

1. Retain R1.2.1 runtime and startup; arrange an appropriate database backup before
   changing a live system. Do not share credentials or customer data.
2. In the existing **exnable** Supabase project run only
   `database/business-hub-r1.3b-company.sql`. Additive migration; no existing
   table is dropped or rewritten. Run `verify-business-hub-r1.3b.sql`;
   both rows must be true. Existing `verify-business-hub.sql` can confirm the
   original seven checks. Do not rerun the initial schema migrations.
3. Upload the verified ZIP to the account home directory, extract to a fresh
   temporary directory outside the webroot. Activate the existing Node 24
   virtual environment. Run the package's `install-r13.sh` with the existing
   application root and `--migration-verified` only after step 2 passes.
   The script requires the original R1.2.1 shim and refuses collisions;
   validates the package manifest, stages the runtime, saves the prior
   startup, then switches server.js atomically. No npm install and no
   changes to cPanel environment, symlink, DNS or unrelated applications.
4. Restart EXNABLE.COM only using cPanel. Request the site to activate.
   Verify HTTP 200 home/admin, SVG/ICO, OG, API 401 absent session and
   invalid share 404, cross-origin JSON POST 403.
5. Sign in with the existing EXNABLE admin. Verify existing records, company
   settings, save/reload, new draft quotation with logo, A4 print/save PDF,
   issue/share/revoke, existing private attachment, finance and Landing CMS.
   Use clearly identified synthetic UAT records; do not publish test content.
6. If startup fails or functional regression appears, run the installed
   rollback-r13.sh with app root, then restart EXNABLE.COM only. Restores the
   prior startup file; retains both runtime directories and additive table.
   Rollback is not a database or record rollback. Do not edit R1.3 documents
   using R1.2.1 after rollback: older code does not preserve company snapshots.

## Limitations

The default logo is vector and automatically applies to documents without
a custom snapshot logo. Existing stored company details and custom logos are
not intentionally rewritten, but newly rendered legacy documents without a
custom logo show the new default branding. Browser print/PDF is not server-side
PDF generation. Existing list limit remains 500 records. Final authenticated
browser and database checks require the live owner session; local smoke does
not prove successful production migration or that the host supports every
runtime behavior. No live migration or deployment by this release preparation.
