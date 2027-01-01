# EXNABLE R1.3A — A4 document and print preview

Scope: presentation and printing only. No database migration, policy changes,
new dependency, server-side browser, direct PDF generator, or production deploy
is required for this stage. Existing document snapshots are backward compatible.

- Professional print-friendly A4 layout, EXNABLE text mark, document number,
  Thai Buddhist calendar date, issuer/recipient cards, long text wrapping,
  and two-decimal THB amount. The existing business record is the source of truth.
- Draft and void have distinct labels; issued records do not have a draft label.
- The authenticated admin Print action opens a self-contained preview and requests
  the browser print dialog after fonts are ready; a visible Print/Save as PDF
  button is available if the browser declines automatic printing.
- HTML downloads and shared pages remain script-free. The share route retains
  its existing token, expiry, revocation, private-file authorization and CSP.
- Company identity configuration, structured line items, document numbering and
  direct PDF generation are deferred to later R1.3 phases.

## UAT (use synthetic documents only)

1. Open a DRAFT quotation with Thai text, amount 35000, date 2026-12-31.
   Confirm exactly one draft label, 35,000.00 baht, and 31 ธันวาคม 2569.
2. Print from the admin in Chrome and Safari; confirm the print dialog opens,
   or use the explicit preview button. Select A4, Save as PDF, disable browser
   headers/footers; verify the PDF is readable and no preview controls print.
3. Test a long multi-page body and narrow mobile display; no clipped text.
4. Download HTML and open offline; check the same layout, with no print script.
5. Test ISSUED and VOID states. Share only an ISSUED synthetic record with
   one PDF, open link in incognito, download attachment, revoke, recheck 404.
6. Confirm original public home, CRM, finance, landing CMS and unauthorized
   hub API still work; do not expose real customer information during UAT.
