(() => {
  const SESSION_KEY = "froventaCustomerSession_preview_v1";
  const USERS_KEY = "froventaCustomerAccounts_preview_v1";

  function read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
    } catch {
      return fallback;
    }
  }

  function updateAccountNav() {
    const session = read(SESSION_KEY, null);
    const users = read(USERS_KEY, []);
    const user = Array.isArray(users)
      ? users.find((item) => item?.id === session?.userId)
      : null;
    const firstName =
      typeof user?.name === "string" ? user.name.trim().split(/\s+/)[0] : "";
    const label = firstName || "Account";
    const accessibleName = firstName ? `Account for ${firstName}` : "Account";

    document
      .querySelectorAll(".mobile-account-link span")
      .forEach((element) => {
        element.textContent = label;
      });
    document.querySelectorAll(".mobile-account-link").forEach((element) => {
      element.setAttribute("aria-label", accessibleName);
    });
    document
      .querySelectorAll(".site-header .icon-btn[aria-label]")
      .forEach((element) => {
        element.setAttribute("aria-label", accessibleName);
        element.title = accessibleName;
      });
  }

  window.addEventListener("froventa:account-updated", updateAccountNav);
  window.addEventListener("storage", updateAccountNav);
  window.addEventListener("pageshow", updateAccountNav);
  const accountRoot = document.getElementById("accountRoot");
  if (accountRoot) {
    new MutationObserver(updateAccountNav).observe(accountRoot, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }
  updateAccountNav();
})();
