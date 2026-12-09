FROVENTA PUBLIC WEBSITE PREVIEW — V12 CONFIGURATION NOTES

Temporary WhatsApp contact
- The checkout preview opens WhatsApp directly to 234904234552 (the supplied sample number).
- The number is stored in froventa-config.js as window.FROVENTA_CONFIG.whatsappNumber.
- In production, this setting must be managed from CMS General Settings and delivered to the public website through the backend configuration endpoint. Do not ask staff to edit frontend source files.

Product sizes and variants
- Product variant names, prices and stock must be product-level CMS data.
- Administrators can add/edit/remove variant options per product; examples in froventa-config.js are illustrative only.
- Every variant requires its own price and stock quantity. Immediate add-to-cart and checkout must be blocked when available stock is insufficient.
- Pre-order is allowed only when enabled by an administrator for that product/variant. Only authenticated registered customers may submit a preorder request.

Agreed order statuses
1. Received
2. Reviewed
3. Payment Confirmed & Order Approved
4. Processing
5. Ready
6. Dispatched / Picked Up

Customer communication
- Email 1: Order Received, triggered after successful order persistence.
- Email 2: Payment Confirmed & Order Approved, triggered only after staff verifies payment and approves the order.
- Staff also sends a customer message after approval.
- WhatsApp is prefilled for the customer to review and send. WhatsApp sending is not proof of order creation.

IMPORTANT IMPLEMENTATION BOUNDARY
This ZIP is the public website prototype, not the separate administrative CMS or Supabase backend.
The local config file is a preview fallback and demonstrates the editable settings contract; it is NOT a live CMS integration.
Live authentication, server-side stock reservation/validation, order persistence, status permissions, transactional email delivery, staff messaging and admin configuration require the CMS/backend integration.
