# Froventa Website and Operations CMS v19 — backend migration in progress

The project keeps its plain HTML/CSS/vanilla JavaScript architecture. Customer accounts, cart, checkout requests, preorders and forms use Supabase. CMS catalogue, preorder offers, inventory, purchase records, settings and media are being connected to database functions. The CMS must not be considered fully live until each migration is deployed and the unfinished sections below have server workflows.

## Run locally

From this project folder, start a static web server (for example, `python -m http.server 8000`) and open `/public-website/` or `/admin-cms/` at `http://localhost:8000`. No build step or package installation is required.

## Data and integration status

- Shopper and CMS business records must be persisted in Supabase; the source contains no `localStorage`, `sessionStorage` or IndexedDB data paths.
- The public Supabase publishable key remains a placeholder in each frontend and must be configured before live use. Never place a secret/service-role key in browser code.
- Database migrations are source files; deploy them through the configured Supabase GitHub workflow and confirm each run in its logs.
- Start with a clean database. No sample shopper, order, inventory or payment records should be imported.
- A browser cookie is used for the Supabase Auth session in the static frontends. Shopper and operational records are stored in the database. A server-managed HttpOnly session requires a server-side authentication proxy.

## Folder map

- `public-website/` — customer-facing website. Open `index.html`.
- `admin-cms/` — administration workspace. Open `index.html`.
- `public-website/assets/css/` — public website stylesheets.
- `public-website/assets/js/` — public website scripts.
- `public-website/assets/config/` — public configuration files.
- `public-website/assets/` — official Froventa logo and image assets.
- `admin-cms/assets/css/` — CMS stylesheets.
- `admin-cms/assets/js/` — CMS application script.
- `backend/supabase/migrations/` — reviewed starting point for the future Supabase schema.
- `backend/README.md` — agreed Supabase + permanent offline SQLite architecture and migration boundaries.
- `docs/` — see individual application documentation.

## Current backend status
- The Business Plan Development decisions are recorded as architecture requirements: Supabase runs live operations; an offline SQLite application keeps the permanent history.
- Added an initial Supabase/Postgres schema migration for accounts, products, variants, preorders/offers, unified orders, payments, fulfilment, inventory movements/reservations and monthly archive batches.
- Customer row-level access and published catalogue reads are included. Privileged writes remain server-side work.
- Customer account, cart, immediate-order request, preorder and form flows use Supabase code paths. CMS product/catalogue, inventory/purchase, preorder review/offer, settings and media paths also use Supabase functions/storage.
- CMS payments, order status/fulfilment, pickup locations, Academy management, Supplies/Equipment, staff invitations/permissions, order assignments, and website publishing still need server-side workflows. These areas must not be used to record live business changes.
- Monthly archive eligibility is based on completion month and a six-month retention window. Offline import, reconciliation, verification and a separate backup must succeed before permanent online cleanup.

## Workspace notes

- No WhatsApp destination is preconfigured; enter Froventa’s business number in General Settings before using checkout.
- CMS General Settings saves contact details and notification preferences in the database.
- Product variants are configured per product in Products & Catalogue. Variant names and measurements are editable; stock remains managed in Inventory & Purchases.
- Each product variant now has an administrator-controlled **Allow pre-order** switch in the CMS.
- The six agreed order statuses are documented in General Settings. No sample customer, transaction, stock or product records are seeded.

## Customer account tracking
- The account dashboard combines immediate checkout order records and customer preorder requests under the account email/customer ID.
- Customer order and preorder views are account scoped. Immediate checkout submits a request for staff review; it is not accepted until confirmed in the live order workflow.
- Preorder offers reserve only currently available stock for 24 hours; acceptance and stock deduction are database controlled.
- Staff payment verification, immediate-request conversion, fulfilment events and complete customer status timelines remain unfinished.

## Historical version notes

Sections below describe earlier local-preview increments and are retained as project history. They do not describe the current integration or permission model. Use the current backend status above and `backend/README.md` for the active implementation and deployment boundaries.


## v14 — Local CMS/public-site preview connection
- The public website now reads published Creamery products, variants, variant prices, descriptions and uploaded product images from the CMS browser-local key `froventaCreameryProducts_v2`.
- The public website reads the CMS WhatsApp number and notification preferences from `froventaGeneralSettings_v1`; the WhatsApp number overrides the preview fallback.
- Both frontends must be served from the same browser origin (same scheme, host and port) for localStorage sharing. Opening the files separately with different `file://` contexts, different ports, browsers or devices will not share data.
- The checkout call-to-action is split into a primary “Complete Order” label, a secondary “Continue to WhatsApp” line and a separate arrow to improve mobile readability.
- This is still a local browser preview. It does not provide cross-device sync, secure authentication, live stock checks, order persistence, transactional email or Supabase connectivity.
- Only CMS products marked Published and with an uploaded image are shown in the public Creamery catalogue. No sample product catalogue is seeded; the storefront is empty until approved records are added.


### Customer account preview (v15)
The public website now includes customer account creation, email-code verification simulation, sign-in, profile editing, communication preferences, password changes, and a local order-history view. This is a browser-only prototype. Verification codes are displayed on screen and are not emailed; customer records are stored in localStorage and are not suitable for production. Live email OTP, password recovery, secure server-side authentication, customer data privacy controls, and database-backed order history must be implemented with the Supabase authentication/backend phase.

## v16 customer preorder preview
The customer product page now offers preorder requests only for CMS-managed variants with an explicit preorder flag and a zero available balance in the local inventory snapshot. Customers must be signed in. Requests appear in the customer's account dashboard with a `Submitted` status. This is a local browser preview; requests are not yet routed to the CMS staff queue, and there is no live reservation or stock deduction.

### v17 — Customer preorder staff workflow
- Customer-submitted website preorder requests are imported into the CMS Orders & Preorders queue and labelled as website-origin requests.
- Staff can review each request using the existing item-level approval/reduction/rejection/substitution interface.
- Issued offers and staff decisions are reflected in the customer's local account dashboard. Offer acceptance remains a customer action; the existing preview flow reserves available inventory for 24 hours and deducts it only after customer acceptance.
- This workflow requires both frontends to be served from the same origin and browser profile. It is not a live or secure staff queue. The local offer workflow cannot reserve future/unreceived stock; an offer can only be issued against available inventory.
