(() => {
  const KEY = "froventa_public_cart";
  function read() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "[]");
    } catch {
      return [];
    }
  }
  function update() {
    const count = read().reduce((n, x) => n + (Number(x.qty) || 0), 0);
    document.querySelectorAll("[data-cart-count],#cartCount").forEach((el) => {
      el.textContent = count > 99 ? "99+" : String(count);
      el.hidden = count === 0;
    });
  }
  window.addEventListener("storage", update);
  window.addEventListener("froventa:cart-updated", update);
  document.addEventListener("visibilitychange", update);
  update();
})();
