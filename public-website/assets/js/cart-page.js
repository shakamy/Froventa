(() => {
  "use strict";
  const root = document.getElementById("cartPageItems");
  const money = (n) => "₦" + Number(n || 0).toLocaleString("en-NG");
  let items = [], fulfilment = "delivery";
  const toast = (text) => { const el = document.getElementById("cartToast"); el.textContent = text; el.classList.add("show"); setTimeout(() => el.classList.remove("show"), 3000); };
  const subtotal = () => items.reduce((n, item) => n + (Number(item.price) || 0) * (Number(item.qty) || 0), 0);
  function render() {
    const count = items.reduce((n, item) => n + Number(item.qty || 0), 0);
    document.getElementById("cartItemCount").textContent = count + " item" + (count === 1 ? "" : "s");
    document.getElementById("cartSubtotal").textContent = money(subtotal());
    root.innerHTML = items.length ? items.map((item) => `<article class="cart-page-line" data-variant="${item.variantId}"><img src="${item.img}" alt="${item.name}"><div class="cart-page-product"><b>${item.name}</b><small>${item.variant}</small><div class="cart-line-controls"><button type="button" data-dec="${item.variantId}" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button type="button" data-inc="${item.variantId}" aria-label="Increase quantity">+</button><button class="remove-cart-item" type="button" data-remove="${item.variantId}">Remove</button></div></div><strong>${money(item.price * item.qty)}</strong></article>`).join("") : '<div class="cart-empty-state"><span class="empty-cart-icon">🛒</span><h3>Your cart is empty</h3><p>Browse the Creamery & Café collection to find something you love.</p><a class="btn btn-primary" href="creamery-products.html">Start shopping</a></div>';
    document.querySelectorAll("[data-cart-count]").forEach((el) => { el.textContent = count > 99 ? "99+" : String(count); el.hidden = count === 0; });
    updateTotals();
  }
  function updateTotals() {
    document.getElementById("checkoutSubtotal").textContent = money(subtotal());
    document.getElementById("deliveryFee").textContent = fulfilment === "pickup" ? money(0) : "To be confirmed";
    document.getElementById("checkoutGrandTotal").textContent = fulfilment === "pickup" ? money(subtotal()) : "To be confirmed";
    document.getElementById("fulfilmentLabel").textContent = fulfilment === "pickup" ? "Pickup fee" : "Delivery fee";
  }
  function setFulfilment(type) {
    fulfilment = type;
    const delivery = type === "delivery";
    document.getElementById("deliveryChoice").setAttribute("aria-pressed", String(delivery));
    document.getElementById("pickupChoice").setAttribute("aria-pressed", String(!delivery));
    document.getElementById("deliveryFields").classList.toggle("hidden-field", !delivery);
    document.getElementById("pickupFields").classList.toggle("hidden-field", delivery);
    document.getElementById("deliveryAddress").required = delivery;
    document.getElementById("pickupLocation").required = !delivery;
    updateTotals();
  }
  async function refresh() {
    try { await window.FROVENTA_DB_READY; items = await window.FROVENTA_CART.refresh(); render(); }
    catch { root.innerHTML = '<div class="cart-empty-state"><h3>Connect to your account</h3><p>Sign in to keep your cart saved to your Froventa account.</p><a class="btn btn-primary" href="account.html?next=cart.html">Sign in</a></div>'; }
  }
  root.addEventListener("click", async (event) => {
    const dec = event.target.closest("[data-dec]"), inc = event.target.closest("[data-inc]"), remove = event.target.closest("[data-remove]");
    const button = dec || inc || remove;
    if (!button) return;
    const id = button.dataset[dec ? "dec" : inc ? "inc" : "remove"];
    const item = items.find((x) => x.variantId === id);
    if (!item) return;
    const qty = remove ? 0 : Math.max(1, Math.min(99, item.qty + (dec ? -1 : 1)));
    try { await window.FROVENTA_CART.setQuantity(id, qty); }
    catch { toast("Could not update your cart. Try again."); }
  });
  document.getElementById("cartContinue").addEventListener("click", async () => {
    if (!items.length) { toast("Your cart is empty."); return; }
    const client = await window.FROVENTA_DB_READY, { data: { user } } = await client.auth.getUser();
    if (!user) { location.assign("account.html?next=cart.html"); return; }
    document.getElementById("checkoutModal").classList.add("open"); setFulfilment("delivery");
  });
  document.getElementById("checkoutClose").addEventListener("click", () => document.getElementById("checkoutModal").classList.remove("open"));
  document.getElementById("deliveryChoice").addEventListener("click", () => setFulfilment("delivery"));
  document.getElementById("pickupChoice").addEventListener("click", () => setFulfilment("pickup"));
  document.getElementById("deliveryAddress").addEventListener("input", updateTotals);
  document.getElementById("checkoutForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form));
    try {
      const reference = await window.FROVENTA_CART.submitRequest({ ...data, fulfilment });
      if (!reference) return;
      document.getElementById("checkoutModal").classList.remove("open");
      form.reset();
      toast(`Request ${reference} was sent to Froventa for review. No stock was reserved.`);
      await refresh();
    } catch (error) { toast(error.message || "Your request could not be submitted."); }
  });
  document.addEventListener("DOMContentLoaded", refresh);
  window.addEventListener("froventa:db-ready", refresh);
  window.addEventListener("froventa:account-updated", refresh);
  window.addEventListener("froventa:cart-updated", () => { items = window.FROVENTA_CART.items; render(); });
})();
