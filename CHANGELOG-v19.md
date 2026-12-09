# Froventa Project v19 — Supabase database foundation

## Added
- Captured the agreed split between Froventa Online (live Supabase operations) and Froventa Offline (permanent SQLite historical database).
- Removed seeded example business records from the website and CMS. Product catalogues, customers, orders, stock, academy, and report lists now start empty; operator-entered records remain local to the browser.
- Connected the dashboard Create Order shortcut to the order creation workflow and removed incomplete Quick action text and redundant local-status labels.
- Removed the fixed delivery-fee estimate; delivery fees and order totals remain unconfirmed until route pricing is configured.
- Added repository ignore rules for credentials, local database files and generated build folders.
- Added the initial PostgreSQL schema for account profiles, catalogue, preorder requests and versioned offers, unified immediate/accepted-preorder orders, payments, status timelines, fulfilment, inventory movements/reservations and monthly archive batches.
- Enabled row-level security and scoped customer reads; published catalogue reads are public. Browser writes that affect orders, offers, money, stock, staff permissions or archives are not exposed.
- Documented the six-month, completion-month archive cycle and the required import verification, duplicate reconciliation, rollback/logging and independent backup before permanent online deletion.

## Boundaries
- No Supabase project URL or anon key was provided; no remote project was created or changed.
- The migration is a development starting point and is not applied or live. The website/CMS still use localStorage.
- Existing records already present in a browser's localStorage are preserved and are not cleared by this package.
- Trusted order/offer/payment/stock functions, staff management, archive jobs and the offline SQLite app/importer are future work.
- Supabase Free is for initial development only: its projects may pause after one week idle and it does not include automatic backups. See `backend/README.md` and the official pricing page for current limits.
