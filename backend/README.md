# Froventa database integration foundation

## Agreed architecture

- **Froventa Online (Supabase)** is the live operational system for customer accounts, products, inventory, preorders, orders, payments and fulfilment.
- **Froventa Offline (SQLite)** is the permanent historical business database and reporting system. It is not a disposable report export.
- Archive online records by the month they were completed. A month becomes eligible after six months; unfinished orders, unresolved payments and active preorders stay online.
- Synchronisation is one way: online to offline. The offline importer must validate permanent IDs, counts, totals, relationships and checksums; prevent duplicates; reconcile corrections; log every import; and roll back failed imports.
- Permanent online cleanup is permitted only after successful offline import and verification, plus a separate verified backup of the offline database. Later corrections/refunds are new entries linked to the original record.

## Database integration in progress

`supabase/migrations/202612090001_core.sql` is a first schema foundation for:

- Auth-linked customer profiles and separately held staff roles.
- Products, variants and inventory balances.
- Preorder requests, immutable offer versions and offer line snapshots.
- Orders that unify immediate orders and accepted preorder offers, plus order items and status events.
- Payments, fulfilment events, inventory movements and 24-hour reservation records.
- Monthly archive batches with import counts, checksum, verification, independent backup and cleanup timestamps.

Customer data has row-level security. Customer selectors are scoped to their own account. Published catalogue records are readable publicly. Stock, financial writes, staff-role changes, admin work and archive records are not available through browser policies. Changes that approve offers, reserve/deduct stock, confirm payments or create orders must be implemented as trusted server functions with transaction and authorization checks.

The supplied Supabase workflow log confirmed that the core migration ran. The newer migrations in this folder are code changes only until their GitHub deployment logs confirm each one. They do not import preview records, create staff users, or schedule archive/deletion jobs.

The public-site code targets Supabase for customer authentication, profiles, account carts, immediate-order requests, preorder requests and customer-submitted forms. Offer tokens are hashed and reservation/acceptance are database controlled. CMS catalogue, inventory, purchases, preorder review, settings and media use authorized database functions and Supabase Storage. The migration remains incomplete: payment verification and order fulfilment, Academy, pickup locations, Supplies/Equipment, staff invitations, order assignments and website publishing still do not have server-side workflows. Do not use those sections for live business changes.

Migration `202612090010_cms_settings_media.sql` adds administrator-only CMS settings functions and a public media bucket with staff-managed file metadata. It must be deployed before those CMS settings/media screens work online. It does not make website drafts live; public publishing still requires an approved deployment path.

The local frontend configuration still contains a placeholder for the Supabase publishable key. Do not add a secret or service-role key to either static frontend. The CMS must remain locked until the public key is configured.

## Supabase setup

1. Keep schema changes in migrations under `backend/supabase/migrations/` and deploy them from GitHub with the `backend` working directory.
2. Check the Supabase deployment log after each schema commit. Do not also run the same migration manually in SQL Editor.
3. Create staff users through Supabase Auth and grant roles only through a trusted administrative path; never expose a service-role key in either browser app.
4. Configure Auth URLs, email confirmation, and custom SMTP before relying on sign-up verification, password recovery, or email invitations.
5. Keep financial, order and inventory writes behind role-checked database functions and transactions.
6. Do not import the old browser preview records; the approved start is clean.
7. Keep each incomplete CMS area disabled or clearly unavailable until its database path is connected.

## Free-tier planning
Supabase Free is suitable for initial development: the official pricing page currently lists $0, 500 MB database size and 50,000 monthly active users. Free projects pause after one week of inactivity and do not include automatic backups. Do not treat the free project as the sole live or historical copy. Recheck current limits before launch.

## Remaining backend work

- CMS payment verification, immediate-request conversion into orders, fulfilment transitions and transactional order status timelines.
- Academy and pickup locations; Supplies/Equipment catalogues, suppliers, sourcing orders and payment records; staff invitations and directory; order assignments; public website publishing.
- Automated expiry cleanup for stale reservations and a verified monthly archive/export/cleanup workflow.
- The offline SQLite application/importer. Its requirements are captured above so the online schema can retain the IDs and relationships that archive sync needs.

## CMS staff sign-in

- `supabase/migrations/202612090002_staff_login.sql` adds `public.current_staff_role()`. It returns only the signed-in user's role from the private staff-role table; anonymous callers cannot execute it.
- The CMS login uses Supabase email/password Auth and denies access unless that RPC returns an assigned role. The browser uses only the project's public publishable key; never place a secret/service-role key in the CMS.
- Set the public key in `admin-cms/assets/js/supabase-config.js`. The project URL is already filled in. On Cloudflare, the login stays locked until this is configured.
- To bootstrap the first owner, create and confirm the user in Supabase Authentication, copy its user UUID, then run this once in SQL Editor as project owner (replace the UUID in both places):

  ```sql
  insert into private.staff_roles (user_id, role, granted_by)
  values ('AUTH_USER_UUID', 'owner', 'AUTH_USER_UUID');
  ```

  Role grants must remain an administrative operation.
- The CMS Staff & Permissions directory is not yet connected to managed staff records. Role checks in database functions remain authoritative; the browser cannot grant roles or create Auth users. Use the approved administrative bootstrap process for staff identity and role assignment.
- Before using real signup, password reset, or email invitations, configure Auth's site URL/redirects for the live Froventa URLs, restore email confirmation, and configure a custom SMTP provider.
