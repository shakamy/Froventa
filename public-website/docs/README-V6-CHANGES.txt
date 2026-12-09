FROVENTA PUBLIC WEBSITE PREVIEW v6

Changes:
- Removed the standalone Shop page and all Shop navigation/footer links. Customers enter product catalogues through the relevant division pages.
- Added About and Contact to the main navigation and footer links.
- Reworked cart continuation into a delivery/pickup checkout modal.
- Added customer contact details, delivery address or pickup selection, subtotal, preview delivery fee and total.
- Added WhatsApp message preparation with a local preview reference.
- Cart items can be clicked to reopen a product detail preview.

Important limitations:
- This is a local frontend preview only. It does not create a server-side order, reserve stock or verify inventory.
- Delivery fee shown is a temporary illustrative estimate, not a road-distance calculation or approved tariff.
- Pickup location is a placeholder until actual locations are configured.
- WhatsApp opens a prefilled message; the customer must review and send it.
- Live order creation must be completed before WhatsApp handoff during Supabase integration.
- No browser interaction testing has been performed.
