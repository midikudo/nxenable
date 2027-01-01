# EXNABLE R1.4A — Search and optional lead analytics

No database migration, new dependency or production changes. Existing English
canonical pages, sitemap and robots stay intact. Thai is client-selected on
the same URL (not a separately indexable language route); do not publish hreflang
alternates until distinct localized URLs exist.

## Search Console owner setup
1. Create a Domain property for exnable.com (no protocol or www).
2. Copy the TXT verification record Google provides into Cloudflare DNS at @.
   Do not delete any existing verification, MX, A or CNAME record.
3. Verify and submit sitemap.xml. Inspect homepage and service pages.
4. Indexing is not guaranteed or immediate. Admin and API responses have
   X-Robots-Tag noindex/nofollow, admin has robots metadata, private shares
   remain noindex and protected by existing access checks. robots.txt
   disallows these paths; robots directives are not access controls.

## GA4 setup before enabling
1. Create EXNABLE GA4 property and Web stream for https://exnable.com.
   Timezone Asia/Bangkok, currency THB. Copy only the public G-... Measurement ID.
2. Disable all Enhanced Measurement in the Web stream to avoid automated
   pageviews, form interactions, unfiltered URL/click parameters and duplicates.
   Leave advertising signals/personalization off.
3. Set EXNABLE_GA4_ID in EXNABLE's cPanel runtime Environment Variables;
   blank/invalid disables GA and consent UI. Do not set a secret.
4. During browser QA: before consent and after decline, no Google tag request;
   Allow analytics loads tag only on exact public site paths. Test one pageview
   per navigation, contact_click on contact links, generate_lead only after
   successful accepted contact form. Do not send form values or query strings.
   External referrers are reduced to origin; campaign query attribution is not
   implemented in this phase. Existing lead intake and LINE notification are unchanged.
5. In GA4 Realtime/DebugView confirm events and mark generate_lead as a key event.
   Do not count contact_click as a lead. Verify decline, opt-out and private
   pages; use synthetic test contact and remove it from database after QA.
6. If a script is blocked by an ad blocker, contact still works. If localStorage
   is unavailable, choices may not persist. Browser event/consent QA requires
   a real property and live browser; automated helper tests do not prove delivery.

Official setup references:
https://support.google.com/webmasters/answer/34592
https://developers.google.com/analytics/devguides/collection/ga4/views
https://developers.google.com/tag-platform/security/guides/consent

## cPanel package upgrade from R1.3
Upload ZIP to home directory, check outer SHA256, extract to a fresh temporary
directory outside the document root, activate Node 24 and run install-r14a.sh
with the current app root. Set EXNABLE_GA4_ID in cPanel, Save, then Restart.
Run smoke-r14a.sh with site base URL and public measurement ID. With no ID
parameter the smoke script expects analytics disabled. Rollback-r14a.sh restores
the R1.3 startup only, keeping both runtimes, environment and database intact;
clear EXNABLE_GA4_ID if analytics must be disabled in future releases.
