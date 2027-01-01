# R1.3B — Document company identity and logo

1. Apply `database/business-hub-r1.3b-company.sql` **before** deploying R1.3.
   It is additive, does not modify existing tables, and creates no default
   legal entity. Run `database/verify-business-hub-r1.3b.sql`; both checks true.
2. Admin → ข้อมูลบริษัท. Brand and website stay EXNABLE / exnable.com.
   Enter only verified legal name, tax identifier (optional 13 digits; shape
   check only), document address, email and phone intended for recipients.
3. Upload synthetic PNG/JPEG (up to 5 MB input). In-browser rasterization
   produces bounded PNG (max 32 KB, 640×320) with no external URLs or SVG.
   Save, reload, and confirm the logo and fields persist. Use the default
   EX mark if no logo is configured. Test replacing/removing the logo.
4. Create a synthetic draft, save and preview. The company details and logo
   are captured when saving a new or draft document. Issue it, then change
   settings and verify that editing an issued/void document does not replace
   its stored company snapshot. Legacy issued records still use the old brand.
5. Share an issued test document. Verify logo renders and PDF attachments
   still work, then revoke. Shared HTML remains script-free and the CSP
   permits only data-image sources in addition to the existing inline styles.
6. Verify no login → hub API 401 and cross-origin POST → 403. No credentials
   may appear in document settings. Do not deploy or apply migrations to the
   live environment until the release owner approves.
7. Logo setting is for business documents only; website/admin global branding
   stays unchanged pending approval of a new visual identity.

Snapshots embed the optimized raster logo in JSON so HTML exports and shared
copies remain self-contained. The existing hub list is capped at 500 records;
larger deployments should paginate and avoid returning document bodies/logos
in list responses. Direct PDF generation and structured items remain later work.
