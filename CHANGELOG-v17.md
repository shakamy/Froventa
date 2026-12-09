# Froventa Project v17 — Website preorder staff workflow

## Added
- Customer-submitted preorder requests from `froventaCustomerPreorders_preview_v1` are imported into the CMS Orders & Preorders workspace.
- Website-origin requests are labelled separately from staff-created preorder invitations.
- The CMS refreshes the queue on startup, when the tab regains focus, and when another same-origin tab writes a new customer request.
- Staff can open a website-submitted request in the existing item-by-item preorder review screen.
- Staff review uses the existing product and inventory records to calculate availability and current catalogue price; staff can reduce, reject or substitute items where the existing review workflow permits.
- Issuing an offer updates the customer's request record, records the offer details and expiry, and prepares the customer's WhatsApp/email invitation using the existing local preview workflow.
- Customer dashboard status now reflects CMS staff updates, including offer sent, accepted, declined and other review states.
- The existing offer flow reserves available stock for 24 hours; customer acceptance is still required before the reserved quantity is deducted. Decline/expiry releases reservations through the existing preview logic.

## Important boundaries
- Local browser preview only. The CMS and public site must be served from the same browser origin and use the same browser profile for localStorage sharing.
- This is not a secure cross-device staff queue. There is no server-side authentication, authorization, atomic stock reservation, server-enforced expiry, real email delivery or production audit log.
- A request for an out-of-stock variant can be reviewed, but the current offer workflow only allows an offer to be issued when the approved quantity is physically available in the local inventory snapshot. Staff must not promise or reserve unreceived stock in this preview.
- Customer invitation links and response handling are local demonstrations; live token validation and customer-bound single-use acceptance require the backend.
