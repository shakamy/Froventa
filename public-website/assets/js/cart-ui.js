(() => {
  async function update() {
    try {
      const items = await window.FROVENTA_CART.refresh();
      const count = items.reduce((n, item) => n + (Number(item.qty) || 0), 0);
      document.querySelectorAll("[data-cart-count],#cartCount").forEach((el) => {
        el.textContent = count > 99 ? "99+" : String(count);
        el.hidden = count === 0;
      });
    } catch {
      document.querySelectorAll("[data-cart-count],#cartCount").forEach((el) => { el.textContent = "0"; el.hidden = true; });
    }
  }
  window.addEventListener("froventa:db-ready", update);
  window.addEventListener("froventa:cart-updated", update);
  window.addEventListener("froventa:account-updated", update);
  document.addEventListener("DOMContentLoaded", update);
})();
