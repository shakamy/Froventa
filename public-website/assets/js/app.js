const products = [];
let cart = JSON.parse(localStorage.getItem("froventa_public_cart") || "[]");
const $ = (s) => document.querySelector(s);
const naira = (n) => "₦" + Number(n).toLocaleString("en-NG");
function persist() {
  localStorage.setItem("froventa_public_cart", JSON.stringify(cart));
  window.dispatchEvent(new Event("froventa:cart-updated"));
  renderCart();
}
function syncCart() {
  try {
    cart = JSON.parse(localStorage.getItem("froventa_public_cart") || "[]");
  } catch {
    cart = [];
  }
  renderCart();
  const n = cart.reduce((a, x) => a + (+x.qty || 0), 0);
  if ($("#cartCount")) {
    $("#cartCount").textContent = n > 99 ? "99+" : n;
    $("#cartCount").hidden = !n;
  }
}
window.addEventListener("storage", syncCart);
window.addEventListener("froventa:cart-updated", syncCart);
document.addEventListener("visibilitychange", syncCart);
function renderProducts(filter = "all") {
  if (!$("#productGrid")) return;
  const list = products.filter(
    (p) => filter === "all" || p.category === filter,
  );
  $("#productGrid").innerHTML = list
    .map(
      (p) =>
        `<article class="product-card"><div class="product-image" style="background-image:url('${p.img}')"><button aria-label="View ${p.name}" data-view="${p.id}">↗</button></div><div class="product-info"><span class="product-category">${p.label}</span><h3>${p.name}</h3><div class="product-bottom"><span class="price">${naira(p.price)}</span><button class="quick-add" data-add="${p.id}">Add to basket +</button></div></div></article>`,
    )
    .join("");
}
function renderCart() {
  const count = cart.reduce((a, x) => a + (+x.qty || 0), 0),
    total = cart.reduce((a, x) => a + (+x.qty || 0) * (+x.price || 0), 0);
  if ($("#cartCount")) {
    $("#cartCount").textContent = count > 99 ? "99+" : count;
    $("#cartCount").hidden = !count;
  }
  if ($("#cartSubtotal")) $("#cartSubtotal").textContent = naira(total);
  if ($("#checkoutTotal")) $("#checkoutTotal").textContent = naira(total);
  if (!$("#cartItems")) return;
  if (!cart.length) {
    $("#cartItems").innerHTML =
      '<p class="empty-cart">Your basket is waiting for something lovely.</p>';
    return;
  }
  $("#cartItems").innerHTML = cart
    .map(
      (x) =>
        `<div class="cart-line"><div class="cart-thumb" style="background-image:url('${x.img}')"></div><div><b>${x.name}</b><small>${naira(x.price)}</small><div class="qty"><button data-qty="${x.id}" data-step="-1">−</button><span>${x.qty}</span><button data-qty="${x.id}" data-step="1">+</button></div></div><b>${naira(x.price * x.qty)}</b></div>`,
    )
    .join("");
}
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}
function showModal(id) {
  closeAll();
  $("#overlay").classList.add("open");
  $("#" + id).classList.add("open");
}
function openCart() {
  closeAll();
  $("#overlay").classList.add("open");
  $("#cartDrawer").classList.add("open");
  $("#cartDrawer").setAttribute("aria-hidden", "false");
}
function closeAll() {
  document
    .querySelectorAll(".modal.open,.drawer.open")
    .forEach((x) => x.classList.remove("open"));
  $("#overlay").classList.remove("open");
  $("#cartDrawer").setAttribute("aria-hidden", "true");
}
function add(id) {
  const p = products.find((x) => x.id === id);
  const found = cart.find((x) => x.id === id);
  if (found) found.qty++;
  else cart.push({ ...p, qty: 1 });
  persist();
  toast(`${p.name} added to your basket`);
}
function viewProduct(id) {
  const p = products.find((x) => x.id === id);
  $("#productModalContent").innerHTML =
    `<div class="product-detail"><div class="product-detail-image" style="background-image:url('${p.img}')"></div><div><span class="product-category">${p.label}</span><h2 id="modalTitle">${p.name}</h2><p>${p.desc}</p><div class="price">${naira(p.price)}</div><button class="btn btn-primary" style="margin-top:1.2rem" data-add="${p.id}">Add to basket <span>+</span></button><p class="fine-print">Availability and fulfilment details are confirmed by Froventa.</p></div></div>`;
  showModal("productModal");
}
document.addEventListener("click", (e) => {
  const addBtn = e.target.closest("[data-add]");
  if (addBtn) {
    add(Number(addBtn.dataset.add));
    if ($("#productModal").classList.contains("open")) closeAll();
    return;
  }
  const view = e.target.closest("[data-view]");
  if (view) {
    viewProduct(Number(view.dataset.view));
    return;
  }
  const qty = e.target.closest("[data-qty]");
  if (qty) {
    const item = cart.find((x) => x.id === Number(qty.dataset.qty));
    item.qty += Number(qty.dataset.step);
    if (item.qty <= 0) cart = cart.filter((x) => x.id !== item.id);
    persist();
    return;
  }
  if (e.target.closest("[data-close]")) closeAll();
});
document.querySelectorAll(".filter").forEach((b) =>
  b.addEventListener("click", () => {
    document
      .querySelectorAll(".filter")
      .forEach((x) => x.classList.remove("active"));
    b.classList.add("active");
    renderProducts(b.dataset.filter);
  }),
);
$("#cartBtn")?.addEventListener("click", (e) => {
  if ($("#cartBtn").tagName === "BUTTON") {
    e.preventDefault();
    openCart();
  }
});
$("#accountBtn").addEventListener("click", () => showModal("accountModal"));
$("#menuToggle").addEventListener("click", () =>
  $("#mainNav").classList.toggle("open"),
);
$("#mainNav").addEventListener("click", (e) => {
  if (e.target.closest("a")) $("#mainNav").classList.remove("open");
});
$("#overlay").addEventListener("click", closeAll);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeAll();
});
$("#checkoutBtn").addEventListener("click", () => {
  if (!cart.length) {
    toast("Your basket is empty");
    return;
  }
  showModal("checkoutModal");
});
$("#checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  const ref = "FV-" + Date.now().toString().slice(-7);
  toast(`Request ${ref} has not been sent to Froventa.`);
  console.info("Froventa local order", { ref, data, cart });
  cart = [];
  persist();
  e.target.reset();
  closeAll();
});
$("#applyForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const ref = "FA-" + Date.now().toString().slice(-7);
  toast(`Application ${ref} has not been submitted.`);
  console.info(
    "Froventa academy application",
    Object.fromEntries(new FormData(e.target)),
  );
  e.target.reset();
  closeAll();
});
$("#accountForm").addEventListener("submit", (e) => {
  e.preventDefault();
  toast("Customer sign-in will be available after backend integration");
  e.target.reset();
});
$("#newsletterForm").addEventListener("submit", (e) => {
  e.preventDefault();
  $("#newsletterMessage").textContent =
    "Thank you! Newsletter signup will be connected when the website backend is ready.";
  e.target.reset();
});
document.querySelectorAll('a[href="#apply"]').forEach((a) =>
  a.addEventListener("click", (e) => {
    e.preventDefault();
    showModal("applyModal");
  }),
);
if ($("#year")) $("#year").textContent = new Date().getFullYear();
if ($("#productGrid")) renderProducts();
renderCart();
