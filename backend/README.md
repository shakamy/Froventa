# Froventa database integration foundation

## Agreed architecture

- **Froventa Online (Supabase)** is the live operational system for customer accounts, products, inventory, preorders, orders, payments and fulfilment.
- **Froventa Offline (SQLite)** is the permanent historical business database and reporting system. It is not a disposable report export.
- Archive online records by the month they were completed. A month becomes eligible after six months; unfinished orders, unresolved payments and active preorders stay online.
- Synchronisation is one way: online to offline. The offline importer must validate permanent IDs, counts, totals, relationships and checksums; prevent duplicates; reconcile corrections; log every import; and roll back failed imports.
- Permanent online cleanup is permitted only after successful offline import and verification, plus a separate verified backup of the offline database. Later corrections/refunds are new entries linked to the original record.

## Migration in this increment

`supabase/migrations/202612090001_core.sql` is a first schema foundation for:

- Auth-linked customer profiles and separately held staff roles.
- Products, variants and inventory balances.
- Preorder requests, immutable offer versions and offer line snapshots.
- Orders that unify immediate orders and accepted preorder offers, plus order items and status events.
- Payments, fulfilment events, inventory movements and 24-hour reservation records.
- Monthly archive batches with import counts, checksum, verification, independent backup and cleanup timestamps.

Customer data has row-level security. Customer selectors are scoped to their own account. Published catalogue records are readable publicly. Stock, financial writes, staff-role changes, admin work and archive records are not available through browser policies. Changes that approve offers, reserve/deduct stock, confirm payments or create orders must be implemented as trusted server functions with transaction and authorization checks.

The migration deliberately does not create staff users, import preview data, or schedule archive/deletion jobs. It is not yet connected to a Supabase project and has not been applied remotely. The current site and CMS continue to use localStorage until a project URL and public anon key are configured and the frontend flows are migrated incrementally.

## Supabase setup when the project is ready

1. Create a development Supabase project and keep its credentials outside source history.
2. Apply the migration to development first and review the resulting policies/functions.
3. Create the first owner/staff role through a trusted administrative path; never expose a service-role key in either browser app.
4. Configure a custom SMTP provider before depending on real signup verification or password recovery.
5. Build transactional database functions and exercise them in development before enabling the website/CMS connection.
6. Keep preview behavior available until database-backed flows are verified.

## Free-tier planning

Supabase Free is suitable for initial development: the official pricing page currently lists $0, 500 MB database size and 50,000 monthly active users. Free projects pause after one week of inactivity and do not include automatic backups. Do not treat the free project as the sole live or historical copy. Recheck current limits before launch.

## Deliberately not included yet

- Browser-side wiring or any claim of live authentication/data sync.
- Atomic reservation/acceptance routines, payment verification operations, staff authorization UI or a secure archive-export/cleanup workflow.
- The offline SQLite application/importer. Its requirements are captured above so the online schema can retain the IDs and relationships that archive sync needs.
