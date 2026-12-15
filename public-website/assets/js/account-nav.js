(() => {
  async function updateAccountNav() {
    const labels = document.querySelectorAll(".mobile-account-link span"), links = document.querySelectorAll(".mobile-account-link"), icons = document.querySelectorAll(".site-header .icon-btn[aria-label]");
    let firstName = "";
    try {
      const client = await window.FROVENTA_DB_READY;
      const { data: { user } } = await client.auth.getUser();
      if (user) {
        const { data } = await client.from("customer_profiles").select("full_name").eq("user_id", user.id).maybeSingle();
        firstName = String(data?.full_name || "").trim().split(/\s+/)[0] || "";
      }
    } catch { /* Account navigation stays available if auth is temporarily offline. */ }
    const label = firstName || "Account", accessibleName = firstName ? `Account for ${firstName}` : "Account";
    labels.forEach((element) => { element.textContent = label; });
    links.forEach((element) => element.setAttribute("aria-label", accessibleName));
    icons.forEach((element) => { element.setAttribute("aria-label", accessibleName); element.title = accessibleName; });
  }
  window.addEventListener("froventa:db-ready", updateAccountNav);
  window.addEventListener("froventa:account-updated", updateAccountNav);
  document.addEventListener("DOMContentLoaded", updateAccountNav);
})();
