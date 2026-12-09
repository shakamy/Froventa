FROVENTA CMS — LOCAL PREVIEW v29

OPENING THE PREVIEW
1. Extract this ZIP into a new folder.
2. Open index.html in Chrome or Microsoft Edge.
3. No installation, database connection, internet access or hosting is required.

SUPPLIES & EQUIPMENT — SUPPLIER SELECTION UPDATE
- When creating or editing a listing, choose the exact supplier or suppliers using individual checkboxes.
- The form does not automatically select every supplier.
- Single-supplier listings require exactly one selected supplier.
- Multiple-supplier listings require at least two selected suppliers; choose only the suppliers that actually provide that item.
- The catalogue displays the selected supplier names.
- A sourcing order's supplier dropdown is restricted to active suppliers linked to the selected product.
- Older local sample records without a supplier selection are migrated to one selected supplier rather than linking every supplier automatically.

PRODUCTS & CATALOGUE — VARIANT MANAGEMENT
- Product records and variants are saved in browser local storage.
- Product ID is generated automatically and remains read-only.
- Each product can have multiple variants.
- Each variant has its own name, measurement, selling price, unit cost, SKU and availability.
- Editing a product reloads its saved variant rows instead of replacing them with a blank/default row.
- Product front images can be stored in this local preview (maximum 1.5 MB per image). A front image is required before publishing.
- Products and variants remain separate from Supplies and Equipment listings.

INVENTORY & PURCHASES — PURCHASE LIFECYCLE UPDATE
- Stock In transactions can be saved as Draft without changing stock.
- Drafts can be reopened and edited before receipt.
- Receiving a draft requires a separate confirmation that the goods have physically arrived.
- Only the Received action increases stock and creates purchase-received movement records.
- A draft can be Cancelled; cancellation does not change stock.
- Received purchases cannot be cancelled directly. If received goods must be removed from sellable stock, use a separately reasoned stock adjustment so the audit history remains visible.
- Purchase records, item details, statuses and timestamps are saved in local browser storage.

INVENTORY & PURCHASES — VARIANT CONNECTION
- Stock In product choices are populated from the saved Creamery & Café product variants.
- Newly created variants can be selected for Stock In without manually editing the HTML.
- A received Stock In creates or updates the corresponding variant stock balance.
- Current stock balances, reserved quantities, minimum stock thresholds and latest unit costs are saved in browser local storage.
- Purchase, adjustment and movement history rows are also retained locally in this preview.
- A Reservations tab lets staff create an order-linked stock reservation, excluding reserved quantities from available stock.
- A reservation can be converted into a stock deduction after customer acceptance, or released after decline/expiry. Both actions require confirmation and create movement-history entries.
- Reservation records, statuses and stock balances persist in local browser storage.
- This reservation workflow is a manual local demonstration; it is not yet automatically triggered by preorder offer issuance, acceptance, decline or expiry.
- Minimum stock thresholds are compared against available stock (on hand less reserved).
- Unit cost follows the latest purchase cost basis. A changed cost or selling price during Stock In asks whether to update the product master or use the value for this purchase only.
- Stock quantities are not created when a product or variant is first saved; they change through Stock In or an authorised adjustment.

TESTING PERFORMED
- JavaScript syntax check passed.
- Duplicate HTML ID check passed.
- Supplies and Equipment: individual supplier selection and saving tested.
- Sourcing-order supplier list tested to show only the suppliers linked to the selected product.
- Product and variant creation/edit tested; variants are retained in the local product record.
- New product variants appear in the Stock In selector.
- Browser interaction smoke tests completed with no JavaScript page errors.

IMPORTANT LIMITATIONS
- This remains a local frontend prototype. Data is saved in the same browser/device only; it is not shared and is not stored in Supabase.
- Browser storage can be cleared by the user or browser. Export/backup and cross-device sync are not included.
- The preview demonstrates the Draft, Received and Cancelled purchase lifecycle and a manual reservation/release/fulfilment workflow locally. Server-side atomic reservations, server-side audit, real user permissions and multi-user concurrency are not connected.
- The demo staff identity is not authenticated. Local records are not authoritative or tamper-proof.
- No live customer website, database, payment gateway, supplier payment, notification or hosting service is connected.
- Real role enforcement, RLS, secure database functions and backend audit trails will be implemented only during the approved backend phase.

OTHER INCLUDED WORKSPACES
- Dashboard
- Orders & Preorders and preorder review prototype
- Payments with Admin-only first-payment minimum setting and receipt confirmation
- Customers directory
- Academy applications and programme management
- Delivery & Pickup, pricing and pickup-location management
- Media Library
- Supplies and Equipment sourcing workspaces

The preview is not connected to a live customer website, production database or hosting service.


VERSION 28 — PRODUCTS & INVENTORY COMPLETION PASS
- Added an Inventory Reconciliation view with physical, reserved and available totals, exception flags, latest-cost valuation and CSV audit export.
- Added a negative-stock indicator and filter. Negative physical stock can only be created through an explicitly approved confirmed-preorder reservation that is subsequently fulfilled; ordinary adjustments cannot create negative stock.
- Added a structured local inventory audit ledger with movement type, quantity, previous/new balances, reference, unit cost, value change, timestamp and local demo actor.
- Purchase receipt movements retain their actual unit cost. Each purchase item keeps its historical cost; current stock valuation and future Stock In cost defaults use the latest received purchase cost without silently rewriting the product master price.
- This remains a browser-local prototype. Server-side atomicity, authenticated staff identity, RLS and durable audit enforcement require the later Supabase backend.


PRODUCTS & INVENTORY — VERSION 29
- Fulfilled reservations now support controlled stock restoration for cancelled orders.
- Restoration requires a reason and a second confirmation; it records a stock movement and updates balances.
- Reconciliation compares reserved quantities against the active reservation ledger and flags unapproved negative stock.
- A restored reservation is closed and cannot be restored twice.
- This remains a browser-local prototype. Order cancellation integration, authenticated operator identity and server-side atomic enforcement require the later backend phase.

INVENTORY RECONCILIATION & AUDIT UPDATE (v30)
- Reconciliation now compares active reserved quantities with the reservation records for each product variant.
- Physical stock movement checks compare sequential previous/new balances and the latest movement balance against the current stock snapshot.
- Movement quantity is checked against the physical balance change for purchase receipts, confirmed order deductions, stock adjustments and cancellation restorations.
- Latest received purchase cost is compared with the current variant stock cost where cost-history records exist.
- Purchase cost history is retained separately with purchase reference, supplier, product/variant, quantity, unit cost, line total and received timestamp.
- Inventory audit CSV now includes movement reasons, reservation IDs and the purchase cost history section.
- Stock adjustment reasons and cancellation restoration reasons are included in movement audit records.
- These checks run in the local browser preview. They are not tamper-proof and do not replace database transactions, authenticated staff identities, server-side audit logs or Supabase RLS.

PRODUCTS & INVENTORY — VERSION 31 COMPLETION PASS
- Added explicit opening-balance ledger entries for seeded stock so the movement chain has a documented starting point.
- Inventory audit entries now carry a monotonic sequence number in addition to timestamps, making same-timestamp movements reconcilable in their recorded order.
- Reconciliation now checks for undocumented opening balances, orphaned movements, missing purchase-receipt movements and missing purchase-cost history for received purchase lines.
- Purchase draft creation, receipt and cancellation are added to the inventory audit event log. Receiving a purchase stamps the receipt time before item cost history is written.
- Added a complete JSON backup export for balances, purchase records, reservations, movement/audit history, purchase-cost history and latest costs.
- Added validated JSON backup import with an explicit replace confirmation.
- Added a local inventory data deletion option with a clear irreversible-action warning.
- These tools operate only on this browser's local storage. They are not cloud backups and do not provide tamper-proof records.
- Local prototype still requires integration with the actual preorder offer/acceptance workflow and the later Supabase backend for atomic transactions, multi-user concurrency, authenticated permissions and authoritative audit trails.

VALIDATION FOR VERSION 31
- JavaScript syntax check passed with Node.js.
- Duplicate HTML ID check passed.
- Required controls for inventory backup, import and local data deletion are present.
- ZIP archive integrity check passed.
- Automated live browser interaction testing was not available in this build environment. Please test the Stock In, reservation, reconciliation and backup/restore flows in Chrome or Edge before relying on the local preview data.


FROVENTA CSS STANDARD (LOCKED)
- Mobile-first responsive design.
- rem for typography, spacing and component sizing.
- % and fluid sizing for responsive widths; avoid unnecessary 100vw overflow.
- clamp() for fluid typography; Grid and Flexbox for layouts.
- svh for mobile viewport-height sections where appropriate.
- px reserved mainly for borders and fine visual details.
- Use accessible contrast, focus states and keyboard navigation. Apply pragmatically.

Version 37 update — Orders & Preorders
- Added local operator assignment and reassignment controls.
- Added division eligibility checks and workload-balanced auto-assignment for unassigned sample orders.
- Added a sample customer change-request review workflow.
- Approved change requests pause an active offer and release its reservation while the operator reviews the requested changes.
- Added local offer-version history and revised-offer issuance using a fresh 24-hour acceptance window.
- This remains a browser-only prototype. Staff identities, division permissions, atomic assignment, secure customer links, background expiry and database enforcement require the approved backend phase.


Version 39 updates:
- Export actions use compact download-symbol buttons with accessible labels and tooltips.
- WhatsApp immediate-order creation no longer auto-navigates to a WhatsApp custom URL scheme that can fail in embedded Android browsers. It copies the prepared message and asks the operator to paste it into the customer's WhatsApp chat.

Version 40 change:
WhatsApp immediate-order creation now opens the customer's WhatsApp chat through the HTTPS wa.me link with the order message prefilled. The operator reviews and taps Send in WhatsApp. The prototype does not copy the message and does not send it automatically.

VERSION 43 — STAFF-CREATED PREORDERS & CUSTOMER INVITATION DEMO
- Added a Create preorder action for operators/admins to record a customer request received by phone, walk-in, WhatsApp conversation or another channel.
- Staff-created requests enter the Preorders queue as Awaiting review. They do not reserve or deduct stock at creation.
- Added a local offer-issue demonstration: staff enter the reviewed offer total, then the preview creates a unique invitation token with a 24-hour expiry and opens a WhatsApp or email draft for delivery.
- Added customer-offer.html. The customer follows the invitation, completes a simulated account/password step, then personally accepts or declines the offer. Staff do not accept on the customer's behalf.
- Acceptance updates the local preorder record. This demonstration does not yet perform inventory reservation/deduction for these dynamically created preorders.
- CRITICAL LIMITATION: This is a browser-only prototype. Invitation tokens, customer records and decisions are stored in localStorage and are not secure, server-verified, multi-device or suitable for real customer use. WhatsApp/email links only open a draft; they do not send automatically. Real account creation, secure token verification, single-use expiry, customer authentication, stock reservation and payment notifications require Supabase/backend implementation.

VALIDATION FOR VERSION 43
- Node.js JavaScript syntax check passed.
- HTML parser checks passed for the CMS and customer-offer page.
- Automated live browser interaction testing was not available. Test the new preorder capture, offer invitation and customer acceptance screens in the target browser before relying on preview data.


VERSION 44 UPDATE — STAFF PREORDER REVIEW INTEGRATION (LOCAL PREVIEW)
- Staff-created preorder rows now open the shared preorder review workspace for the selected order reference.
- Requested lines are matched against the local inventory records; unmatched items are visibly flagged and cannot be approved.
- Operators can approve, reduce or reject quantities in the review workspace. Stock is revalidated when the offer is issued.
- Issuing the offer creates 24-hour local reservations, stores the reviewed offer details and prepares an invitation message for WhatsApp or email.
- Customer accept/decline is recorded on the invitation page. When the CMS is reopened, it reconciles the response: acceptance deducts reserved stock and decline releases it.
- This remains a localStorage demonstration. Cross-device synchronisation, secure one-time tokens, real account creation, automated messaging, server-side stock transactions, and real-time response processing require the planned Supabase backend.
- No actual browser or Android interaction test was performed for this build.

VERSION 45 UPDATE — ORDERS & PREORDERS WORKFLOW HARDENING (LOCAL PREVIEW)
- Changed preorder review item listeners to delegated events so rows dynamically loaded for staff-created orders respond to quantity and decision changes.
- Offer totals now recalculate when substitution quantity or price is edited. A substitution is included in the proposed offer using the entered substitute name, quantity and price; it still must match an inventory variant before reservation can succeed.
- Customer acceptance/decline is reconciled when the operator returns to the CMS or the tab becomes visible, after the reservation ledger has loaded.
- Expired offers are checked on page load, tab focus and visibility return. Expired/declined reservations are released and the staff preorder status is updated.
- After customer acceptance is reconciled, the review panel displays the configured active payment accounts and reminds staff to verify actual receipt before marking payment verified.
- This is still a local browser preview. The customer and operator must use the same browser profile/device for localStorage changes to be shared. There is no secure authentication, server-side expiry, secure cross-device invitation, real-time stock locking, automated payment message delivery or production payment verification. Do not use this preview to process real customer orders.

VERSION 45 VALIDATION
- Node.js syntax validation passed.
- A Chromium headless page-load attempt did not complete in the build environment. No browser interaction test is claimed.


VERSION 46 UPDATE — PREORDER REVIEW AND STOCK VALIDATION
- Replaced free-text substitution naming with selection of an actual in-stock product and variant from the local inventory. Substitute pricing is populated from the selected product variant where available and remains editable for operator review.
- The local preview supports one proposed substitution per offer to avoid ambiguity in the shared substitution controls. The customer sees the substituted product and must accept the offer.
- Offer reservation validation now aggregates repeated product/variant lines before reserving stock, preventing duplicate lines from independently passing an availability check and collectively over-reserving the same stock.
- The 24-hour expiry and customer-response workflow remains local-only and is not a production security control.

VERSION 46 VALIDATION
- Node.js syntax check passed.
- ZIP integrity and HTML parser checks are to be performed on the packaged build.
- No complete interactive browser or Android end-to-end test has been performed.


VERSION 47 — UNIFIED CREATE ORDER
- Replaced the separate Create preorder and Record WhatsApp order actions with one Create Order button.
- The form starts with customer type: Existing customer or New customer.
- Existing customers can be searched by name, phone or email from the Customers list; selecting a customer fills their contact details.
- New customers can be entered with name, WhatsApp number and email.
- Communication route selector: WhatsApp message or email invitation link. Defaults to WhatsApp for existing customers and email invitation for new customers.
- Products and variants are selected from published catalogue records with available inventory; free-text item names are no longer accepted.
- Operator-created orders are preorders. Creating the request does not reserve or deduct stock.
- The invitation token is retained when the operator later issues the reviewed offer, so the same invitation link remains valid.
- Customer invitation page now supports the initial Awaiting review stage; customer account creation/sign-in simulation does not accept the offer.
- Local preview only. Browser localStorage is not shared across devices; mailto/WhatsApp links require the operator to send the prepared message. No real account creation, secure token validation or backend integration.


VERSION 49 UPDATE
- Orders & Preorders product selection now resolves catalogue variants to the matching inventory record, including variants whose catalogue label includes a flavour plus a shared size (for example, Strawberry · 500ml linked to the 500ml stock row).
- Staff review uses the same inventory-variant mapping.
- Order creation validates combined quantities against shared stock so multiple catalogue variants cannot over-allocate one inventory row.
- This remains a local preview using browser storage. It is not connected to Supabase or a live database.


VERSION 50 UPDATE — STAFF & PERMISSIONS (LOCAL PREVIEW)
- Replaced the Staff & Permissions placeholder with a staff directory and role-permission overview.
- Staff directory supports adding, editing, searching, filtering and activating/deactivating staff records.
- Staff records include name, email, phone, role, assigned division and account status.
- Added permission templates for Super Admin, Owner, Business Manager, Accountant and Operator across the CMS modules.
- Staff directory records are stored in browser localStorage for this preview.
- Sample team entries are illustrative and can be edited or deactivated.
- No real invitations, authentication, access enforcement or database persistence are active. Live role enforcement must be implemented through Supabase Auth, server-side authorization and database RLS policies.

VERSION 50 VALIDATION
- JavaScript syntax validation passed.
- HTML parser and duplicate-ID checks performed before packaging.
- ZIP integrity check performed.
- No real browser interaction or Android end-to-end test is claimed.
