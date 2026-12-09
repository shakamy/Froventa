(() => {
  "use strict";
  const KEY = "froventa_public_cart",
    root = document.getElementById("cartPageItems");
  const money = (n) => "₦" + Number(n || 0).toLocaleString("en-NG");
  let fulfilment = "delivery";
  function read() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "[]");
    } catch {
      return [];
    }
  }
  function save(c) {
    localStorage.setItem(KEY, JSON.stringify(c));
    window.dispatchEvent(new Event("froventa:cart-updated"));
    render();
    document.querySelectorAll("[data-cart-count]").forEach((e) => {
      let n = c.reduce((a, x) => a + (+x.qty || 0), 0);
      e.textContent = n > 99 ? "99+" : n;
      e.hidden = !n;
    });
  }
  function render() {
    const cart = read(),
      count = cart.reduce((n, x) => n + (+x.qty || 0), 0),
      subtotal = cart.reduce((n, x) => n + (+x.price || 0) * (+x.qty || 0), 0);
    document.getElementById("cartItemCount").textContent =
      count + " item" + (count === 1 ? "" : "s");
    document.getElementById("cartSubtotal").textContent = money(subtotal);
    root.innerHTML = cart.length
      ? cart
          .map(
            (x, i) =>
              `<article class="cart-page-line" data-preview="${i}"><img src="${x.img || ""}" alt="${x.name || "Product"}"><div class="cart-page-product"><b>${x.name || "Product"}</b><small>${x.variant || x.option || "Selected option"}</small><div class="cart-line-controls"><button type="button" data-dec="${i}" aria-label="Decrease quantity">−</button><span>${x.qty}</span><button type="button" data-inc="${i}" aria-label="Increase quantity">+</button><button class="remove-cart-item" type="button" data-remove="${i}">Remove</button></div><small>Tap product to view details</small></div><strong>${money((+x.price || 0) * (+x.qty || 0))}</strong></article>`,
          )
          .join("")
      : '<div class="cart-empty-state"><span class="empty-cart-icon">🛒</span><h3>Your cart is empty</h3><p>Browse the Creamery & Café collection to find something you love.</p><a class="btn btn-primary" href="creamery-products.html">Start shopping</a></div>';
  }
  function toast(t) {
    const el = document.getElementById("cartToast");
    el.textContent = t;
    el.classList.add("show");
    setTimeout(() => el.classList.remove("show"), 2600);
  }
  function subtotal() {
    return read().reduce((n, x) => n + (+x.price || 0) * (+x.qty || 0), 0);
  }
  function fee() {
    if (fulfilment === "pickup") return 0;
    return null;
  }
  function updateTotals() {
    const sub = subtotal(),
      f = fee();
    document.getElementById("checkoutSubtotal").textContent = money(sub);
    document.getElementById("deliveryFee").textContent =
      f == null ? "To be confirmed" : money(f);
    document.getElementById("checkoutGrandTotal").textContent =
      f == null ? "To be confirmed" : money(sub + f);
    document.getElementById("fulfilmentLabel").textContent =
      fulfilment === "pickup" ? "Pickup fee" : "Delivery fee";
  }
  function setFulfilment(type) {
    fulfilment = type;
    const delivery = type === "delivery";
    document
      .getElementById("deliveryChoice")
      .setAttribute("aria-pressed", String(delivery));
    document
      .getElementById("pickupChoice")
      .setAttribute("aria-pressed", String(!delivery));
    document
      .getElementById("deliveryFields")
      .classList.toggle("hidden-field", !delivery);
    document
      .getElementById("pickupFields")
      .classList.toggle("hidden-field", delivery);
    document.getElementById("deliveryAddress").required = delivery;
    document.getElementById("pickupLocation").required = !delivery;
    updateTotals();
  }
  function preview(i) {
    const x = read()[i];
    if (!x) return;
    const variants = x.availableVariants || [
      {
        name: x.variant || x.option || "Selected option",
        price: +x.price || 0,
      },
    ];
    document.getElementById("cartPreviewContent").innerHTML =
      `<div class="cart-preview-grid"><img src="${x.img || ""}" alt="${x.name || "Product"}"><div><p class="eyebrow">FROVENTA PRODUCT</p><h2 id="cartPreviewTitle">${x.name || "Product"}</h2><p>${x.desc || x.description || "Product details will be provided in the approved catalogue."}</p><h3>Choose or adjust variants</h3><div class="cart-preview-variants">${variants
        .map((v) => {
          const line = read().find(
            (y) => y.id === x.id && y.variant === v.name,
          );
          return `<label class="cart-preview-variant"><span><b>${v.name}</b><small>${money(v.price)} each</small></span><input type="number" min="0" max="99" value="${line ? line.qty : 0}" data-edit-variant="${v.name}" data-edit-price="${v.price}" aria-label="Quantity ${v.name}"></label>`;
        })
        .join(
          "",
        )}</div><button class="btn btn-primary" id="saveCartVariants">Update cart</button></div></div>`;
    document.getElementById("cartPreview").classList.add("open");
    document.getElementById("saveCartVariants").onclick = () => {
      let c = read();
      variants.forEach((v) => {
        const input = [
          ...document.querySelectorAll("[data-edit-variant]"),
        ].find((el) => el.dataset.editVariant === v.name);
        const qty = Math.max(0, Math.min(99, +input.value || 0));
        const idx = c.findIndex((y) => y.id === x.id && y.variant === v.name);
        if (idx >= 0) {
          if (qty) c[idx].qty = qty;
          else c.splice(idx, 1);
        } else if (qty)
          c.push({
            ...x,
            name: x.name,
            variant: v.name,
            price: v.price,
            qty,
            catalogueKey: x.id + "-" + v.name,
          });
      });
      localStorage.setItem(KEY, JSON.stringify(c));
      window.dispatchEvent(new Event("froventa:cart-updated"));
      document.getElementById("cartPreview").classList.remove("open");
      render();
      toast("Cart updated");
    };
  }
  root.addEventListener("click", (e) => {
    const c = read(),
      d = e.target.closest("[data-dec]"),
      u = e.target.closest("[data-inc]"),
      r = e.target.closest("[data-remove]"),
      line = e.target.closest("[data-preview]");
    if (d || u || r) {
      e.stopPropagation();
      const i = +(d || u || r).dataset[d ? "dec" : u ? "inc" : "remove"];
      if (d) c[i].qty = Math.max(1, (+c[i].qty || 1) - 1);
      if (u) c[i].qty = Math.min(99, (+c[i].qty || 1) + 1);
      if (r) c.splice(i, 1);
      save(c);
      return;
    }
    if (line) preview(+line.dataset.preview);
  });
  document.getElementById("cartContinue").addEventListener("click", () => {
    if (!read().length) {
      toast("Your cart is empty.");
      return;
    }
    document.getElementById("checkoutModal").classList.add("open");
    setFulfilment("delivery");
    updateTotals();
  });
  document
    .getElementById("checkoutClose")
    .addEventListener("click", () =>
      document.getElementById("checkoutModal").classList.remove("open"),
    );
  document
    .getElementById("deliveryChoice")
    .addEventListener("click", () => setFulfilment("delivery"));
  document
    .getElementById("pickupChoice")
    .addEventListener("click", () => setFulfilment("pickup"));
  document
    .getElementById("deliveryAddress")
    .addEventListener("input", updateTotals);
  document.getElementById("checkoutForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form)),
      items = read(),
      ref = "FRO-" + Date.now().toString().slice(-8),
      feeAmt = fee(),
      total = feeAmt == null ? null : subtotal() + feeAmt,
      createdAt = new Date().toISOString();
    if (fulfilment === "pickup" && !data.pickup) {
      toast("Please select a pickup location.");
      return;
    }
    const lines = items
      .map(
        (x) =>
          `• ${x.name}${x.variant ? " (" + x.variant + ")" : ""} × ${x.qty} — ${money(x.price * x.qty)}`,
      )
      .join("\n");
    const msg = `Hello Froventa, I would like to place this order.\nOrder reference: ${ref}\nName: ${data.name}\nWhatsApp: ${data.phone}\nEmail: ${data.email}\nFulfilment: ${fulfilment === "delivery" ? "Delivery" : "Pickup"}\n${fulfilment === "delivery" ? "Address: " + data.address : "Pickup: " + data.pickup}\n\nItems:\n${lines}\n\nSubtotal: ${money(subtotal())}\n${fulfilment === "delivery" ? "Delivery fee: " + (feeAmt == null ? "To be confirmed" : money(feeAmt)) + "\n" : ""}Total: ${total == null ? "To be confirmed after delivery pricing" : money(total)}\n\nPlease confirm availability and next steps.`;
    const order = {
      ref,
      reference: ref,
      customerEmail: data.email.trim().toLowerCase(),
      customerName: data.name.trim(),
      phone: data.phone,
      fulfilment: fulfilment === "delivery" ? "Delivery" : "Pickup",
      address: fulfilment === "delivery" ? data.address : "",
      pickupLocation: fulfilment === "pickup" ? data.pickup : "",
      items: items.map((x) => ({
        name: x.name,
        variant: x.variant || x.option || "",
        qty: Number(x.qty) || 1,
        unitPrice: Number(x.price) || 0,
        lineTotal: (Number(x.price) || 0) * (Number(x.qty) || 1),
      })),
      subtotal: subtotal(),
      deliveryFee: feeAmt,
      total,
      status: "Message prepared",
      createdAt,
      statusHistory: [
        {
          status: "Message prepared",
          at: createdAt,
          note: "Order details prepared for WhatsApp. Froventa has not confirmed this request.",
        },
      ],
      previewOnly: true,
    };
    localStorage.setItem(
      "froventa_last_preview_order",
      JSON.stringify({ ref, data, fulfilment, items, total, createdAt }),
    );
    try {
      const key = "froventaOrders_preview_v1",
        orders = JSON.parse(localStorage.getItem(key) || "[]");
      orders.unshift(order);
      localStorage.setItem(key, JSON.stringify(orders));
    } catch (err) {
      console.warn("Could not save order on this device", err);
    }
    const waNumber =
      (window.FROVENTA_CONFIG && window.FROVENTA_CONFIG.whatsappNumber) || "";
    if (!waNumber) {
      toast("Froventa WhatsApp number has not been configured.");
      return;
    }
    const wa =
      "https://wa.me/" +
      waNumber.replace(/\\D/g, "") +
      "?text=" +
      encodeURIComponent(msg);
    window.open(wa, "_blank", "noopener");
    toast("Order message prepared for WhatsApp.");
  });
  document
    .getElementById("cartPreviewClose")
    .addEventListener("click", () =>
      document.getElementById("cartPreview").classList.remove("open"),
    );
  document.getElementById("cartPreview").addEventListener("click", (e) => {
    if (e.target.id === "cartPreview") e.currentTarget.classList.remove("open");
  });
  document
    .querySelectorAll(".year")
    .forEach((x) => (x.textContent = new Date().getFullYear()));
  document
    .getElementById("menuToggle")
    ?.addEventListener("click", () =>
      document.getElementById("mainNav").classList.toggle("open"),
    );
  render();
})();
