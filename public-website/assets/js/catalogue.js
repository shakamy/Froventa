(() => {
  "use strict";
  const kind = document.body.dataset.catalogue;
  const img = (id, w = 1100) =>
    String(id || "").startsWith("data:")
      ? id
      : `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=88`;
  // Product listings come from CMS records; no catalogue records are seeded.
  const data = { creamery: [], supplies: [], equipment: [] };
  const cmsProducts = window.FROVENTA_SHARED?.publishedCreamery?.() || [];
  if (cmsProducts.length) data.creamery = cmsProducts;
  const cmsPrices = {};
  (data.creamery || []).forEach((p) => {
    if (p.cmsPrices) cmsPrices[p.id] = p.cmsPrices;
  });
  const sharedSettings = window.FROVENTA_SHARED?.settings || {};
  if (sharedSettings.whatsappNumber)
    window.FROVENTA_CONFIG.whatsappNumber = sharedSettings.whatsappNumber;
  const products = data[kind] || [];
  const $ = (id) => document.getElementById(id);
  const grid = $("catalogueGrid"),
    filters = $("catalogueFilters"),
    search = $("catalogueSearch");
  let active = "All",
    selected = null,
    zoomed = false,
    drag = null,
    lastFocus = null;
  const money = (n) => "₦" + Number(n).toLocaleString("en-NG");
  const PREORDERS_KEY = "froventaCustomerPreorders_preview_v1",
    CUSTOMER_SESSION = "froventaCustomerSession_preview_v1",
    CUSTOMER_USERS = "froventaCustomerAccounts_preview_v1";
  const readLocal = (k, d) => {
    try {
      return JSON.parse(localStorage.getItem(k) || "null") ?? d;
    } catch {
      return d;
    }
  };
  function stockInfo(item, variant) {
    if (!item.cmsManaged) return { known: false, available: null };
    const rows = readLocal("froventaInventoryBalances_v1", []);
    const row = rows.find(
      (x) =>
        (x.productId === item.id || x.product === item.name) &&
        x.variant === variant,
    );
    if (!row) return { known: false, available: null };
    return {
      known: true,
      available: Math.max(
        0,
        (Number(row.onHand) || 0) - (Number(row.reserved) || 0),
      ),
    };
  }
  function variantCanPreorder(item, variant) {
    const v = (item.variantRecords || []).find((x) => x.name === variant);
    return !!(
      item.cmsManaged &&
      v &&
      v.preorderEnabled &&
      v.availability !== "Unavailable"
    );
  }
  function signedInCustomer() {
    const session = readLocal(CUSTOMER_SESSION, null);
    if (!session) return null;
    return (
      readLocal(CUSTOMER_USERS, []).find((u) => u.id === session.userId) || null
    );
  }
  function requestPreorder(item, variant, qty, preferredDate = "") {
    const user = signedInCustomer();
    if (!user) {
      const next = encodeURIComponent(location.pathname + location.search);
      location.href = `account.html?next=${next}&reason=preorder`;
      return false;
    }
    const n = Math.max(1, Math.min(99, Number(qty) || 1));
    const requests = readLocal(PREORDERS_KEY, []);
    const request = {
      id: "FPR-" + Date.now().toString(36).toUpperCase(),
      customerId: user.id,
      customerName: user.name,
      customerEmail: user.email,
      customerPhone: user.phone,
      productId: item.id,
      productName: item.name,
      variant,
      quantity: n,
      preferredDate,
      status: "Submitted",
      submittedAt: new Date().toISOString(),
      statusHistory: [
        {
          status: "Submitted",
          at: new Date().toISOString(),
          note: "Request received; no stock has been reserved.",
        },
      ],
    };
    requests.unshift(request);
    localStorage.setItem(PREORDERS_KEY, JSON.stringify(requests));
    toast(
      "Preorder request submitted. No payment or stock deduction has occurred.",
    );
    return true;
  }

  const variantPrice = (item, variant) =>
    Number(item.cmsPrices?.[variant] || 0);
  const priceRange = (item) => {
    const prices = Object.values(item.cmsPrices || {})
      .map(Number)
      .filter((n) => n > 0);
    return prices.length
      ? `${money(Math.min(...prices))}${Math.min(...prices) !== Math.max(...prices) ? " – " + money(Math.max(...prices)) : ""}`
      : "Price on request";
  };
  if (document.body.dataset.productDetail === "true") {
    renderProductPage();
    return;
  }
  function toast(msg) {
    const t = $("catalogueToast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(window._catalogueToast);
    window._catalogueToast = setTimeout(() => t.classList.remove("show"), 2600);
  }
  function renderProductPage() {
    const params = new URLSearchParams(location.search),
      division = params.get("division") || "creamery",
      id = params.get("id");
    const item = (data[division] || []).find((p) => p.id === id);
    const root = $("productDetailRoot");
    if (!item) {
      root.innerHTML =
        '<div class="catalogue-empty">This product could not be found. <a href="creamery-products.html">Browse products</a></div>';
      return;
    }
    document.title = item.name + " | Froventa";
    const isCreamery = division === "creamery";
    const divisionName =
      division === "creamery"
        ? "Creamery & Café"
        : division === "supplies"
          ? "Supplies"
          : "Equipment";
    $("productBreadcrumb").innerHTML =
      `<a href="index.html">Home</a> / <a href="${division}.html">${divisionName}</a> / ${item.name}`;
    root.innerHTML = `<div class="product-detail-shell"><section class="product-gallery-panel"><div class="product-main-image"><img id="detailMainImage" src="${item.images[0]}" alt="Product image for ${item.name}"></div><div class="product-detail-thumbs">${item.images.map((src, i) => `<button type="button" data-detail-image="${i}" class="${i === 0 ? "active" : ""}" style="background-image:url('${src}')" aria-label="View product image ${i + 1}"></button>`).join("")}</div></section><section class="product-info-panel"><span class="product-category">${item.cat.toUpperCase()}</span><h1>${item.name}</h1><p class="product-short-desc">${item.desc}</p>${isCreamery ? `<div class="product-detail-price" id="detailPrice">${priceRange(item)}</div><span class="product-price-note">Variant price range. Select an option to see its exact price.</span>` : `<div class="product-detail-price">Request a quotation</div><span class="product-price-note">Pricing and availability are confirmed by Froventa.</span>`}<div class="product-detail-specs">${item.specs.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join("")}</div>${isCreamery ? `<div class="multi-variant-picker"><h3>Choose your variants</h3><p class="variant-picker-note">Add one or more sizes of this product to the same cart.</p>${item.variants.map((v, i) => `<div class="variant-buy-row"><div><b>${v}</b><small>Unit price</small></div><strong>${money(variantPrice(item, v))}</strong><label class="variant-qty-label">Qty<input class="detail-variant-qty" data-variant="${v}" type="number" min="0" max="99" value="0" inputmode="numeric" aria-label="Quantity for ${v}"></label></div>`).join("")}</div><div class="product-add-summary"><span>Selected total</span><strong id="detailSelectedTotal">₦0</strong></div><button class="btn btn-primary product-add-cart" id="detailAddCart" type="button">Add selected variants to cart</button><p class="product-info-note">Add products to your cart and review your selection before proceeding. Availability is confirmed before an order is finalized.</p>` : `<button class="btn btn-primary product-add-cart" id="detailRequest" type="button">Request availability / quotation</button><p class="product-info-note">Froventa coordinates sourcing. Supplier identity and sourcing costs are not displayed to customers.</p>`}</section><aside class="delivery-panel"><h2>Delivery & service information</h2><div class="delivery-location">⌖ Delivery location</div><div class="delivery-option"><b>Delivery estimate</b><p>Enter your location during order processing for delivery availability and charges.</p></div><div class="delivery-option"><b>Availability</b><p>${isCreamery ? "Stock and serving options are confirmed before your order is accepted." : "Availability is confirmed after your enquiry."}</p></div><div class="delivery-option"><b>Need assistance?</b><p>Contact Froventa for product guidance and order support.</p><a href="contact.html">Contact us ↗</a></div></aside></div><section class="product-detail-description"><h2>Product details</h2>${item.details.map(([h, t]) => `<h3>${h}</h3><p>${t}</p>`).join("")}<p class="product-info-note">Product information is maintained by Froventa.</p></section>`;
    if (isCreamery && item.cmsManaged) {
      const eligible = item.variantRecords.filter(
        (v) =>
          variantCanPreorder(item, v.name) &&
          stockInfo(item, v.name).known &&
          stockInfo(item, v.name).available === 0,
      );
      if (eligible.length) {
        const panel = document.createElement("section");
        panel.className = "preorder-panel";
        panel.innerHTML = `<h3>Request a preorder</h3><p>Only available for eligible out-of-stock variants. A request is not an order and does not reserve stock.</p><label>Variant<select id="preorderVariant">${eligible.map((v) => `<option value="${v.name}">${v.name}</option>`).join("")}</select></label><label>Quantity<input id="preorderQty" type="number" min="1" max="99" value="1"></label><button class="btn btn-primary" id="submitPreorder" type="button">Request preorder</button></section>`;
        root.querySelector(".product-info-panel").appendChild(panel);
        panel
          .querySelector("#submitPreorder")
          .addEventListener("click", () =>
            requestPreorder(
              item,
              panel.querySelector("#preorderVariant").value,
              panel.querySelector("#preorderQty").value,
              panel.querySelector("#preorderDate").value,
            ),
          );
      }
    }
    document.querySelectorAll("[data-detail-image]").forEach((b) =>
      b.addEventListener("click", () => {
        document
          .querySelectorAll("[data-detail-image]")
          .forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        $("detailMainImage").src = item.images[Number(b.dataset.detailImage)];
      }),
    );
    if (isCreamery) {
      const updateSelected = () => {
        let total = 0;
        document.querySelectorAll(".detail-variant-qty").forEach((inp) => {
          total +=
            Math.max(0, +inp.value || 0) *
            variantPrice(item, inp.dataset.variant);
        });
        $("detailSelectedTotal").textContent = money(total);
      };
      document
        .querySelectorAll(".detail-variant-qty")
        .forEach((inp) => inp.addEventListener("input", updateSelected));
      $("detailAddCart").addEventListener("click", () => {
        const selections = [
          ...document.querySelectorAll(".detail-variant-qty"),
        ].map((inp) => ({
          variant: inp.dataset.variant,
          qty: +inp.value || 0,
        }));
        if (!selections.some((x) => x.qty > 0)) {
          toast("Choose at least one variant and quantity");
          return;
        }
        addVariantLines(item, selections);
        toast("Selected variants added to cart");
      });
    } else
      $("detailRequest").addEventListener("click", () => {
        selected = item;
        openRequest(item);
      });
    $("menuToggle").addEventListener("click", () =>
      $("mainNav").classList.toggle("open"),
    );
    document
      .querySelectorAll(".year")
      .forEach((x) => (x.textContent = new Date().getFullYear()));
  }
  function renderFilters() {
    const cats = ["All", ...new Set(products.map((p) => p.cat))];
    filters.innerHTML = cats
      .map(
        (c) =>
          `<button class="catalogue-filter ${active === c ? "active" : ""}" type="button" data-filter="${c}" aria-pressed="${active === c}">${c}</button>`,
      )
      .join("");
  }
  function render() {
    const q = search.value.trim().toLowerCase();
    let list = products.filter(
      (p) =>
        (active === "All" || p.cat === active) &&
        `${p.name} ${p.cat} ${p.desc}`.toLowerCase().includes(q),
    );
    const sort = $("catalogueSort")?.value || "featured";
    if (sort === "name-asc") list.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "price-asc")
      list.sort((a, b) => (a.price || 0) - (b.price || 0));
    if (sort === "price-desc")
      list.sort((a, b) => (b.price || 0) - (a.price || 0));
    $("resultsCount").textContent =
      `${list.length} product${list.length === 1 ? "" : "s"}`;
    grid.innerHTML = list.length
      ? list
          .map(
            (p) =>
              `<article class="catalogue-card"><a class="catalogue-card-link" href="product.html?division=${kind}&id=${p.id}" aria-label="View ${p.name} details"><div class="catalogue-card-image" style="background-image:url('${p.thumb}')"></div><div class="catalogue-card-body"><span class="product-category">${p.cat.toUpperCase()}</span><h3>${p.name}</h3><p>${p.desc}</p></div></a><div class="catalogue-card-buy"><strong>${kind === "creamery" ? priceRange(p) : "Request a quotation"}</strong>${kind === "creamery" ? `<label class="quick-variant-label">Option<select class="quick-variant" data-product="${p.id}" aria-label="Choose ${p.name} option">${p.variants.map((v, i) => `<option value="${i}">${v} — ${money(variantPrice(p, v))}</option>`).join("")}</select></label><button class="btn btn-primary quick-add-btn" type="button" data-quick-add="${p.id}">Add to cart</button>` : `<a class="btn btn-primary quick-add-btn" href="product.html?division=${kind}&id=${p.id}">Request quotation</a>`}</div></article>`,
          )
          .join("")
      : '<div class="catalogue-empty">No matching listings. Try another search or category.</div>';
    grid.querySelectorAll("[data-quick-add]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const item = products.find((p) => p.id === btn.dataset.quickAdd);
        const select = grid.querySelector(
          `.quick-variant[data-product="${item.id}"]`,
        );
        const variant = item.variants[Number(select.value)] || item.variants[0];
        addVariantLines(item, [{ variant, qty: 1 }]);
        btn.textContent = "Added ✓";
        btn.classList.add("is-added");
        toast(`${item.name} · ${variant} added to cart`);
        setTimeout(() => {
          btn.textContent = "Add to cart";
          btn.classList.remove("is-added");
        }, 1500);
      }),
    );
  }
  function openProduct(id) {
    selected = products.find((p) => p.id === id);
    if (!selected) return;
    lastFocus = document.activeElement;
    zoomed = false;
    const isCreamery = kind === "creamery";
    const details = selected.details
      .map(
        ([h, t]) =>
          `<section class="detail-block"><h3>${h}</h3><p>${t}</p></section>`,
      )
      .join("");
    $("previewContent").innerHTML =
      `<div class="preview-layout"><div class="preview-visual"><div class="preview-stage" id="previewStage"><span class="gallery-count" id="galleryCount">01 / ${String(selected.images.length).padStart(2, "0")}</span><button class="zoom-toggle" id="zoomToggle" type="button" aria-label="Zoom product image">⌕</button><img id="previewImage" src="${selected.images[0]}" alt="Product image for ${selected.name}" draggable="false"></div><div class="preview-thumbs" aria-label="Product image gallery">${selected.images.map((src, i) => `<button class="preview-thumb ${i === 0 ? "active" : ""}" type="button" style="background-image:url('${src}')" aria-label="Show product image ${i + 1}" aria-pressed="${i === 0}" data-image="${i}"></button>`).join("")}</div><p class="preview-hint">Product gallery. Select a thumbnail to view another image; use zoom to inspect the image.</p></div><div class="preview-copy"><div class="preview-heading"><span class="product-category">${selected.cat.toUpperCase()}</span><span class="preview-kind">${isCreamery ? "READY TO ORDER" : "SOURCE THROUGH FROVENTA"}</span></div><h2 id="previewTitle">${selected.name}</h2><p class="preview-description">${selected.desc}</p>${isCreamery ? `<div class="preview-price" id="previewPrice">${priceRange(selected)} </div>` : ""}<div class="preview-specs">${selected.specs.map((x) => `<div class="preview-spec"><small>${x[0]}</small><b>${x[1]}</b></div>`).join("")}</div><div class="detail-list">${details}</div><div class="preview-purchase">${isCreamery ? `<div class="multi-variant-picker"><h3>Choose your variants</h3>${selected.variants.map((v) => `<div class="variant-buy-row"><b>${v}</b><strong>${money(variantPrice(selected, v))}</strong><label class="variant-qty-label">Qty<input class="preview-variant-qty" data-variant="${v}" type="number" min="0" max="99" value="0" inputmode="numeric"></label></div>`).join("")}</div><div class="product-add-summary"><span>Selected total</span><strong id="previewSelectedTotal">₦0</strong></div><button class="btn btn-primary add-basket" id="addBasket" type="button">Add selected variants to cart</button>` : `<div class="sourcing-cta"><p>${kind === "supplies" ? "Need ingredients, mixes or packaging?" : "Looking for the right production equipment?"}</p><button class="btn btn-primary" id="requestProduct" type="button">Request availability / quotation ↗</button></div>`}</div><p class="preview-disclaimer">${isCreamery ? "Availability and fulfilment are confirmed by Froventa." : "Froventa coordinates product sourcing. Supplier identity and sourcing costs remain private. Availability, specifications, quotation and delivery terms are confirmed by Froventa."}</p></div></div>`;
    $("catalogueOverlay").hidden = false;
    $("productPreview").hidden = false;
    document.body.style.overflow = "hidden";
    $("previewClose").focus();
    bindPreview();
  }
  function bindPreview() {
    document.querySelectorAll("[data-image]").forEach((b) =>
      b.addEventListener("click", () => {
        document.querySelectorAll("[data-image]").forEach((x) => {
          x.classList.remove("active");
          x.setAttribute("aria-pressed", "false");
        });
        b.classList.add("active");
        b.setAttribute("aria-pressed", "true");
        $("previewImage").src = selected.images[Number(b.dataset.image)];
        $("galleryCount").textContent =
          `${String(Number(b.dataset.image) + 1).padStart(2, "0")} / ${String(selected.images.length).padStart(2, "0")}`;
        setZoom(false);
      }),
    );
    const stage = $("previewStage"),
      image = $("previewImage");
    function setZoom(on) {
      zoomed = on;
      stage.classList.toggle("zoomed", on);
      $("zoomToggle").setAttribute(
        "aria-label",
        on ? "Reset image zoom" : "Zoom product image",
      );
      $("zoomToggle").textContent = on ? "−" : "+";
      image.style.transform = on ? "scale(1.55)" : "scale(1)";
    }
    $("zoomToggle").addEventListener("click", () => setZoom(!zoomed));
    stage.addEventListener("pointerdown", (e) => {
      if (!zoomed) return;
      drag = { x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
      stage.setPointerCapture(e.pointerId);
      stage.classList.add("dragging");
    });
    stage.addEventListener("pointermove", (e) => {
      if (!drag) return;
      drag.dx += e.movementX;
      drag.dy += e.movementY;
      image.style.transform = `translate(${drag.dx * 0.35}px,${drag.dy * 0.35}px) scale(1.55)`;
    });
    const end = () => {
      drag = null;
      stage.classList.remove("dragging");
    };
    stage.addEventListener("pointerup", end);
    stage.addEventListener("pointercancel", end);
    if (kind === "creamery") {
      const updateTotal = () => {
        let total = 0;
        document
          .querySelectorAll(".preview-variant-qty")
          .forEach(
            (inp) =>
              (total +=
                Math.max(0, +inp.value || 0) *
                variantPrice(selected, inp.dataset.variant)),
          );
        $("previewSelectedTotal").textContent = money(total);
      };
      document
        .querySelectorAll(".preview-variant-qty")
        .forEach((inp) => inp.addEventListener("input", updateTotal));
      $("addBasket").addEventListener("click", () => {
        const selections = [
          ...document.querySelectorAll(".preview-variant-qty"),
        ].map((inp) => ({
          variant: inp.dataset.variant,
          qty: +inp.value || 0,
        }));
        if (!selections.some((x) => x.qty > 0)) {
          toast("Choose at least one variant and quantity");
          return;
        }
        addVariantLines(selected, selections);
        closeModals();
        toast("Selected variants added to cart");
      });
    } else
      $("requestProduct").addEventListener("click", () =>
        openRequest(selected),
      );
  }
  function addVariantLines(item, selections) {
    let cart = [];
    try {
      cart = JSON.parse(localStorage.getItem("froventa_public_cart") || "[]");
    } catch {
      cart = [];
    }
    const rejected = [];
    selections
      .filter((x) => x.qty > 0)
      .forEach(({ variant, qty }) => {
        const stock = stockInfo(item, variant);
        if (item.cmsManaged && (!stock.known || stock.available < qty)) {
          rejected.push(variant);
          return;
        }
        const key = item.id + "-" + variant;
        const found = cart.find((x) => x.catalogueKey === key);
        if (found)
          found.qty = Math.min(
            99,
            (Number(found.qty) || 0) + Math.min(99, Number(qty) || 0),
          );
        else
          cart.push({
            id: item.id,
            name: item.name + " · " + variant,
            price: variantPrice(item, variant),
            img: item.thumb,
            qty: Math.min(99, Number(qty) || 0),
            variant,
            desc: item.desc,
            catalogueKey: key,
            division: "creamery",
            availableVariants: item.variants.map((v) => ({
              name: v,
              price: variantPrice(item, v),
            })),
          });
      });
    localStorage.setItem("froventa_public_cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("froventa:cart-updated"));
    if (rejected.length)
      toast(
        "Not added: stock is unavailable or stock records are missing for " +
          rejected.join(", "),
      );
  }
  function addToBasket() {
    const n = Math.max(1, Math.min(20, Number($("previewQty").value) || 1));
    const variant = $("previewVariant").value;
    let cart = JSON.parse(localStorage.getItem("froventa_public_cart") || "[]");
    const key = selected.id + "-" + variant;
    const found = cart.find((x) => x.catalogueKey === key);
    if (found) found.qty += n;
    else
      cart.push({
        id: selected.id,
        name: selected.name + " · " + variant,
        price: variantPrice(selected, variant),
        img: selected.thumb,
        qty: n,
        variant,
        desc: selected.desc,
        catalogueKey: key,
        division: "creamery",
      });
    localStorage.setItem("froventa_public_cart", JSON.stringify(cart));
    closeModals();
    toast(`${selected.name} added to your basket`);
  }
  function openRequest(p) {
    $("requestContent").innerHTML =
      `<p class="eyebrow">FROVENTA ${kind.toUpperCase()}</p><h2 id="requestTitle">Request availability / quotation</h2><p class="request-intro">Tell us what you need for <b>${p.name}</b>. Froventa will confirm available options, specifications, quantity requirements and delivery terms.</p><form class="request-form" id="productRequestForm"><input type="hidden" name="product" value="${p.name}"><label>Your name<input name="name" required autocomplete="name"></label><label>Email address<input name="email" type="email" required autocomplete="email"></label><label>WhatsApp number<input name="phone" required autocomplete="tel"></label><label>Quantity / requirements<textarea name="requirements" placeholder="Quantity, preferred specification or brand, intended use and any questions."></textarea></label><label>Delivery location<input name="location" autocomplete="street-address" placeholder="City / delivery area"></label><button class="btn btn-primary" type="submit">Submit enquiry ↗</button></form><p class="preview-disclaimer">This enquiry form is not connected. Your details will not be sent or stored.</p>`;
    $("productPreview").hidden = true;
    $("requestModal").hidden = false;
    $("requestClose").focus();
    $("productRequestForm").addEventListener("submit", (e) => {
      e.preventDefault();
      closeModals();
      toast("Enquiry sending is not connected yet. Contact Froventa directly.");
    });
  }
  function closeModals() {
    const wasOpen = !$("productPreview").hidden || !$("requestModal").hidden;
    $("catalogueOverlay").hidden = true;
    $("productPreview").hidden = true;
    $("requestModal").hidden = true;
    document.body.style.overflow = "";
    if (wasOpen && lastFocus && lastFocus.isConnected) lastFocus.focus();
  }
  function trapFocus(e) {
    if (e.key !== "Tab") return;
    const modal = $("requestModal").hidden
      ? $("productPreview")
      : $("requestModal");
    if (modal.hidden) return;
    const els = [
      ...modal.querySelectorAll(
        'button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]',
      ),
    ].filter((x) => x.offsetParent !== null);
    if (!els.length) return;
    const first = els[0],
      last = els[els.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
  filters.addEventListener("click", (e) => {
    const b = e.target.closest("[data-filter]");
    if (!b) return;
    active = b.dataset.filter;
    renderFilters();
    render();
  });
  search.addEventListener("input", render);
  $("catalogueSort")?.addEventListener("change", render);
  $("previewClose").addEventListener("click", closeModals);
  $("requestClose").addEventListener("click", closeModals);
  $("catalogueOverlay").addEventListener("click", closeModals);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModals();
    trapFocus(e);
  });
  $("menuToggle").addEventListener("click", () =>
    $("mainNav").classList.toggle("open"),
  );
  document
    .querySelectorAll(".year")
    .forEach((x) => (x.textContent = new Date().getFullYear()));
  renderFilters();
  render();
})();
