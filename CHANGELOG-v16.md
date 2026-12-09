# Froventa Project v16 — Customer preorder requests

## Added
- Eligible out-of-stock CMS Creamery variants now expose a preorder request panel on the product detail page when the variant's `preorderEnabled` flag is enabled and an inventory balance record exists with zero available stock.
- Preorder requests require a signed-in local preview customer. Guests are redirected to the account page and returned to the product page after login/signup (where browser navigation supports it).
- Customer requests are stored locally with a unique preview reference, customer/product/variant/quantity, submission timestamp and initial `Submitted` status.
- Customer dashboard now lists the signed-in customer's preorder requests and their current preview status.
- CMS-managed variants cannot be added to immediate cart if inventory is missing or insufficient in the local preview.

## Boundaries
- Local browser preview only. No server-side authorization, email, notifications, shared staff queue, atomic reservation, expiry enforcement or stock deduction is implemented.
- Requests are not yet visible in the CMS staff Orders & Preorders workspace. Staff review/offer/acceptance and 24-hour reservation remain a next integration step.
- Static sample catalogue products do not have CMS stock records and remain demonstration content; they do not receive preorder actions.
- A missing inventory record is treated as unknown/unavailable for CMS-managed immediate cart additions, not as zero stock eligible for preorder.
