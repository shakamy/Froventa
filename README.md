# Froventa Website and Operations CMS v19

Froventa's customer website and operations CMS use plain HTML, CSS and vanilla JavaScript. The Supabase migration is a reviewed starting point; it has not been applied and the frontends are not connected to a live database.

## Run locally

From this project folder, start a static web server (for example, `python -m http.server 8000`) and open `/public-website/` or `/admin-cms/` at `http://localhost:8000`. Use the same browser and origin for both applications when testing shared browser storage. No build step or package installation is required.

## Data and integration status

- Website, CMS and account data are stored in the current browser with `localStorage`; they are not synchronized to other browsers or devices.
- No Supabase project credentials are included. The migration under `backend/supabase/migrations/` is not live and must be reviewed and applied deliberately in a configured project.
- Do not enter real customer, payment or staff credentials into this local build.
- No seeded product, customer, order or inventory records are included. The storefront starts empty until approved records are added.

## Folder map

- `public-website/` — customer-facing website. Open `index.html`.
- `admin-cms/` — administration workspace. Open `index.html`.
- `public-website/assets/css/` — public website stylesheets.
- `public-website/assets/js/` — public website scripts.
- `public-website/assets/config/` — local configuration fallback.
- `public-website/assets/` — official Froventa logo and image assets.
- `admin-cms/assets/css/` — CMS stylesheets.
- `admin-cms/assets/js/` — CMS application script.
- `backend/supabase/migrations/` — reviewed starting point for the future Supabase schema.
- `backend/README.md` — agreed Supabase + permanent offline SQLite architecture and migration boundaries.
- `docs/` — see individual application documentation.

## v19 database integration foundation
- The Business Plan Development decisions are recorded as architecture requirements: Supabase runs live operations; an offline SQLite application keeps the permanent history.
- Added an initial Supabase/Postgres schema migration for accounts, products, variants, preorders/offers, unified orders, payments, fulfilment, inventory movements/reservations and monthly archive batches.
- Customer row-level access and published catalogue reads are included. Privileged writes remain server-side work.
- This package is not connected to Supabase. The website and CMS still use localStorage. Do not treat the migration as applied or live.
- Monthly archive eligibility is based on completion month and a six-month retention window. Offline import, reconciliation, verification and a separate backup must succeed before permanent online cleanup.

## Local workspace settings

- No WhatsApp destination is preconfigured; enter Froventa’s business number in General Settings before using checkout.
- CMS General Settings stores explicitly entered contact details and notification preferences in that browser's local storage.
- Product variants are configured per product in Products & Catalogue. Variant names and measurements are editable; stock remains managed in Inventory & Purchases.
- Each product variant now has an administrator-controlled **Allow pre-order** switch in the CMS.
- The six agreed order statuses are documented in General Settings. No sample customer, transaction, stock or product records are seeded.

## v18 customer order tracking
- The account dashboard combines immediate checkout order records and customer preorder requests under the account email/customer ID.
- Immediate order cards show reference, items, quantities, line totals, subtotal, estimated delivery fee, total, fulfilment choice/address, and the locally recorded status timeline.
- Preorder cards show request details, offer amount/items when available, offer revision history, payment state, and request/status timeline.
- Immediate checkout records are created only when the customer prepares the WhatsApp order message. Their initial status is **Message prepared**; this is not confirmation that Froventa received or accepted the order.
- Tracking records remain in same-browser localStorage. The CMS does not currently publish immediate-order status, payment verification, or pickup/delivery progress into the customer account.

## Important boundary

The CMS and public website do not yet share settings or data automatically because Supabase/API integration has not been connected. General Settings and variant configuration save in the CMS browser. Live authentication, server-side stock validation/reservations, pre-order customer eligibility, order persistence, transactional email, staff messages, permissions and CMS-to-website publishing require backend integration.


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
