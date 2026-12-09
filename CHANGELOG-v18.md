# Froventa Project v18 — Customer order tracking

## Added
- The customer account now brings immediate order-message records and the customer's preorder requests into one chronological tracking area.
- Immediate orders show their reference, date, product lines and quantities, totals, fulfilment details, payment state when recorded, and a status timeline.
- Preparing a WhatsApp order message saves a same-browser local order record under the checkout email. It is labelled **Message prepared** and clearly says Froventa has not confirmed it.
- Preorder tracking shows submitted/request details, offer details where the v17 data contains them, offer revision history, payment state after acceptance, and recorded status events.
- Added responsive account styles for order cards and timelines.

## Preview boundaries
- The local account and order records remain in browser localStorage and are not secure or cross-device.
- Accepted preorder statuses rely on the existing v17 local CMS/customer offer records.
- Immediate WhatsApp messages are not automatically imported into the CMS. Payment verification and live staff updates do not reach this account.
- Pickup/delivery status progress requires the live backend connection; the customer page shows only fulfilment information saved with the local checkout record.
- No browser interaction testing was performed for this increment.
