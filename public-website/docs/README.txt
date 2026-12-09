FROVENTA PUBLIC WEBSITE — LOCAL PREVIEW v2

This is a separate customer-facing frontend prototype, distinct from the Froventa CMS.

OPEN
1. Extract the ZIP.
2. Open froventa_public_v1/index.html in a modern browser.
3. Open the other .html files directly for the separate public pages.
An internet connection is needed for Google Fonts and remote Unsplash photographs.

PAGES
- index.html — homepage, featured products, local cart and checkout preview
- creamery.html — Creamery & Café division landing page
- creamery-products.html — Creamery product catalogue and interactive product preview
- supplies.html — Supplies division landing page
- supplies-products.html — Supplies catalogue and product enquiry preview
- equipment.html — Equipment division landing page
- equipment-products.html — Equipment catalogue and product enquiry preview
- academy.html — Academy information and application preview
- shop.html — division catalogue landing page
- about.html — about Froventa and its four divisions
- account.html — customer sign-in placeholder
- contact.html — enquiry form preview
- orders-delivery.html — ordering, preorder, delivery and payment information
- faq.html — customer FAQs
- policies.html — policy publication placeholders and launch requirements
- customer-offer.html — retained offer-flow preview artifact

LIMITATIONS
- Product catalogue entries, descriptions, prices and photographs on the homepage are illustrative only, not approved catalogue data.
- Division and shop pages are content pages; the live product catalogue and stock are not connected.
- No order, preorder, payment, customer account, newsletter, contact enquiry or Academy application is sent to Froventa.
- Cart data on the homepage is stored in browser localStorage on that device only.
- No live CMS publishing, Supabase, Cloudflare deployment, real inventory, supplier mapping, delivery calculation or secure backend is connected.
- Policy page contains launch placeholders, not final legal terms.
- Do not enter real credentials or sensitive personal information in preview forms.

BEFORE LAUNCH
Connect CMS-managed content and approved product records to the shared database; implement secure customer authentication, server-side ordering and preorder rules, stock reservation, payment verification, delivery pricing, application storage, privacy/terms/refund/cookie documents and consent; verify image licensing; and complete browser, accessibility, security and end-to-end testing.

TECH
Plain HTML, CSS and vanilla JavaScript. No React, Vite, Tailwind or build step.

PRODUCT PAGE FLOW (v3 update)
- Each division landing page's Browse Products button opens its own catalogue page directly.
- Clicking a catalogue item opens the approved interactive product-preview modal, not another descriptive page.
- Creamery & Cafe: variants, quantity and Add to Basket.
- Supplies and Equipment: product specifications and Request Availability / Quotation enquiry; they do not enter the Creamery basket.
- Supplier identity and sourcing costs are not shown to customers.
- Sample listings and prices are illustrative; the approved catalogue will be loaded from CMS/database records.
- Product preview supports multiple image angles, floating presentation, pointer drag and tap-to-zoom. GLB/GLTF model support remains optional for a future media integration.


PRODUCT PREVIEW REFINEMENT (v4)
- Product modal now has a clear image gallery with image counter, selectable thumbnails and explicit zoom/pan controls. Gallery photos are labelled illustrative.
- Creamery preview shows serving options, quantity stepper and Add to Basket. Preview price is explicitly illustrative; variant pricing is not inferred.
- Supplies and Equipment previews show product information and structured details, then open a quotation/availability enquiry. They do not add to the Creamery basket.
- Enquiry form asks for quantity/specification and delivery location, but does not send or persist submissions in this local preview.
- Dialog supports Escape, focus restoration and basic keyboard focus containment.
- Product specs that are not approved remain marked as requiring confirmation; no supplier identities or sourcing costs are exposed.
