(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const money = (n) => "₦" + Number(n || 0).toLocaleString("en-NG");
  const toast = (text) => { const node = $("#toast"); if (!node) return; node.textContent = text; node.classList.add("show"); clearTimeout(window.toastTimer); window.toastTimer = setTimeout(() => node.classList.remove("show"), 3000); };
  let products = [], cart = [];
  function renderProducts(filter = "all") {
    const grid = $("#productGrid"); if (!grid) return;
    const list = products.filter((product) => filter === "all" || product.category === filter);
    grid.innerHTML = list.map((p) => `<article class="product-card"><div class="product-image" style="background-image:url('${p.image}')"><button aria-label="View ${p.name}" data-view="${p.id}">↗</button></div><div class="product-info"><span class="product-category">${p.category}</span><h3>${p.name}</h3><div class="product-bottom"><span class="price">${money(p.price)}</span><button class="quick-add" data-add="${p.id}">Add to basket +</button></div></div></article>`).join("") || '<p class="empty-cart">The catalogue is being updated.</p>';
  }
  function renderCart() {
    const count = cart.reduce((n, x) => n + Number(x.qty || 0), 0), total = cart.reduce((n, x) => n + Number(x.qty || 0) * Number(x.price || 0), 0);
    const badge = $("#cartCount"); if (badge) { badge.textContent = count > 99 ? "99+" : count; badge.hidden = count === 0; }
    const subtotal = $("#cartSubtotal"); if (subtotal) subtotal.textContent = money(total);
    const totalNode = $("#checkoutTotal"); if (totalNode) totalNode.textContent = money(total);
    const host = $("#cartItems"); if (!host) return;
    host.innerHTML = cart.length ? cart.map((x) => `<div class="cart-line"><div class="cart-thumb" style="background-image:url('${x.img}')"></div><div><b>${x.name}</b><small>${money(x.price)} · ${x.variant}</small><div class="qty"><button data-qty="${x.variantId}" data-step="-1">−</button><span>${x.qty}</span><button data-qty="${x.variantId}" data-step="1">+</button></div></div><b>${money(x.price * x.qty)}</b></div>`).join("") : '<p class="empty-cart">Your basket is waiting for something lovely.</p>';
  }
  function closeAll() { document.querySelectorAll(".modal.open,.drawer.open").forEach((node) => node.classList.remove("open")); $("#overlay")?.classList.remove("open"); $("#cartDrawer")?.setAttribute("aria-hidden", "true"); }
  function showModal(id) { closeAll(); $("#overlay")?.classList.add("open"); $("#" + id)?.classList.add("open"); }
  function openCart() { closeAll(); $("#overlay")?.classList.add("open"); $("#cartDrawer")?.classList.add("open"); $("#cartDrawer")?.setAttribute("aria-hidden", "false"); }
  async function add(id) {
    const p = products.find((product) => product.id === id); if (!p?.variantId) return;
    try { const ok = await window.FROVENTA_CART.add(p.variantId, 1); if (ok) toast(`${p.name} added to your account cart.`); }
    catch { toast("Could not add that product. Sign in and try again."); }
  }
  function viewProduct(id) {
    const p = products.find((product) => product.id === id); if (!p) return;
    $("#productModalContent").innerHTML = `<div class="product-detail"><div class="product-detail-image" style="background-image:url('${p.image}')"></div><div><span class="product-category">${p.category}</span><h2 id="modalTitle">${p.name}</h2><p>${p.description}</p><div class="price">${money(p.price)}</div><button class="btn btn-primary" style="margin-top:1.2rem" data-add="${p.id}">Add to basket <span>+</span></button><p class="fine-print">Availability and fulfilment are confirmed by Froventa.</p></div></div>`;
    showModal("productModal");
  }
  document.addEventListener("click", async (event) => {
    const addButton = event.target.closest("[data-add]");
    if (addButton) { await add(addButton.dataset.add); if ($("#productModal")?.classList.contains("open")) closeAll(); return; }
    const view = event.target.closest("[data-view]"); if (view) { viewProduct(view.dataset.view); return; }
    const quantity = event.target.closest("[data-qty]");
    if (quantity) { const line = cart.find((x) => x.variantId === quantity.dataset.qty); if (!line) return; try { await window.FROVENTA_CART.setQuantity(line.variantId, line.qty + Number(quantity.dataset.step)); } catch { toast("Cart update failed. Try again."); } return; }
    if (event.target.closest("[data-close]")) closeAll();
  });
  document.querySelectorAll(".filter").forEach((button) => button.addEventListener("click", () => { document.querySelectorAll(".filter").forEach((x) => x.classList.remove("active")); button.classList.add("active"); renderProducts(button.dataset.filter); }));
  $("#cartBtn")?.addEventListener("click", (event) => { if ($("#cartBtn").tagName === "BUTTON") { event.preventDefault(); openCart(); } });
  $("#accountBtn")?.addEventListener("click", () => location.assign("account.html"));
  $("#menuToggle")?.addEventListener("click", () => $("#mainNav")?.classList.toggle("open"));
  $("#mainNav")?.addEventListener("click", (event) => { if (event.target.closest("a")) $("#mainNav").classList.remove("open"); });
  $("#overlay")?.addEventListener("click", closeAll);
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeAll(); });
  $("#checkoutBtn")?.addEventListener("click", async () => { if (!cart.length) { toast("Your basket is empty"); return; } const client = await window.FROVENTA_DB_READY, { data: { user } } = await client.auth.getUser(); if (!user) { location.assign("account.html?next=index.html"); return; } showModal("checkoutModal"); });
  $("#checkoutForm")?.addEventListener("submit", async (event) => {
    event.preventDefault(); const form = event.currentTarget; if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form));
    try { const reference = await window.FROVENTA_CART.submitRequest({ ...values, fulfilment: "delivery" }); if (!reference) return; toast(`Request ${reference} was sent to Froventa for review. No stock was reserved.`); cart = await window.FROVENTA_CART.refresh(); renderCart(); form.reset(); closeAll(); }
    catch (error) { toast(error.message || "Your request could not be submitted."); }
  });
  $("#applyForm")?.addEventListener("submit", async (event) => { event.preventDefault(); const f = Object.fromEntries(new FormData(event.currentTarget)); try { const client = await window.FROVENTA_DB_READY; const { data, error } = await client.rpc("submit_academy_application", { p_full_name: f.name, p_email: f.email, p_whatsapp: f.phone, p_course: f.course, p_message: f.message || "" }); if (error) throw error; toast(`Application ${data} was submitted.`); event.currentTarget.reset(); closeAll(); } catch (error) { toast(error.message || "Application could not be submitted."); } });
  $("#accountForm")?.addEventListener("submit", (event) => { event.preventDefault(); location.assign("account.html"); });
  $("#newsletterForm")?.addEventListener("submit", async (event) => { event.preventDefault(); const email = new FormData(event.currentTarget).get("email"); try { const client = await window.FROVENTA_DB_READY; const { error } = await client.rpc("subscribe_newsletter", { p_email: email }); if (error) throw error; $("#newsletterMessage").textContent = "You have been subscribed."; event.currentTarget.reset(); } catch (error) { $("#newsletterMessage").textContent = error.message || "Could not save your subscription."; } });
  document.querySelectorAll('a[href="#apply"]').forEach((link) => link.addEventListener("click", (event) => { event.preventDefault(); showModal("applyModal"); }));
  if ($("#year")) $("#year").textContent = new Date().getFullYear();
  window.addEventListener("froventa:cart-updated", () => { cart = window.FROVENTA_CART.items; renderCart(); });
  document.addEventListener("DOMContentLoaded", async () => {
    try {
      const [client, shared] = await Promise.all([window.FROVENTA_DB_READY, window.FROVENTA_SHARED_READY]);
      products = (shared.products || []).filter((x) => x.division === "Creamery & Café").map((x) => ({ id: x.id, name: x.name, category: x.cat, label: x.cat, description: x.desc, price: x.price, image: x.thumb, variantId: x.variantRecords?.[0]?.id }));
      renderProducts();
      cart = await window.FROVENTA_CART.refresh(); renderCart();
      client.auth.onAuthStateChange(() => window.FROVENTA_CART.refresh().then((value) => { cart = value; renderCart(); }).catch(() => {}));
    } catch { toast("Connect to Froventa to load products and your account cart."); }
  });
})();
