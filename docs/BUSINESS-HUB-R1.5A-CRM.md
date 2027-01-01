# EXNABLE R1.5A — Dashboard and CRM candidate

R1.4A production remains untouched. No additional hosting or dependency.
- Dashboard has six-month PAID income/expense chart, recorded totals, stage counts, due follow-ups and quick actions. Dashboard totals cover the loaded set (500 hub records and 500 leads maximum, not all-time accounting if truncated). Thailand calendar dates. No fabricated data.
- Pipeline with keyboard-operable status selectors and list/filter modes, not drag-and-drop. Lead detail contains persisted manual contact notes and calendar-day follow-up (no email/push reminder, no time-of-day). Latest 100 notes are displayed.
- Convert a lead to a new customer or link a selected existing customer. This is a single database transaction with lead row lock; retries return the existing customer. LOST/SPAM cannot be converted; converted leads are marked WON, follow-up cleared, and stage locked in R1.5A. A different lead may be linked manually to the same customer; separate leads can still create separate customers. No email-based automatic merging.
- Existing document, finance, landing, analytics paths are retained.

## UAT gate
1. Back up and use a separate Supabase UAT project with the existing R1.4A schema. Apply database/business-hub-r1.5a-crm.sql and run verify-business-hub-r1.5a.sql (all true); run test-business-hub-r1.5a.sql, expect EXNABLE_R15A_CRM_DB_PASS. The test rolls back its synthetic records. No production data/billing.
2. Run candidate with UAT credentials and origin. Check status move, notes, follow-up due, reload persistence, convert new and existing, repeat conversion once, verify customer record and WON state, check mobile.
3. Retest R1.4A features (website, contact, GA4 consent, docs, private links, finance). Check HTTP smoke (20 assertions). API unit tests are not live Supabase integration tests.
4. Only with explicit production sign-off: apply additive migration to backed-up production, verify, install via guarded cPanel script from R1.4A with --crm-migration-verified after DB verification; restart EXNABLE.COM only. The existing app cannot use R1.5A until the migration is applied. Rollback switches startup to R1.4A, keeps new CRM data and database schema. Avoid dropping CRM schema/data.
