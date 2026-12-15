(() => {
  const root = document.getElementById("accountRoot");
  if (!root) return;
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const money = (value) => "₦" + Number(value || 0).toLocaleString("en-NG");
  const state = { tab: new URLSearchParams(location.search).get("tab") === "signup" ? "signup" : "login", notice: "", busy: false, recovery: false, user: null, profile: null };
  const returnTo = new URLSearchParams(location.search).get("next");
  const message = (text, kind = "") => text ? `<div class="account-message ${kind}" role="status">${escapeHtml(text)}</div>` : "";
  const setNotice = (text, kind = "") => { state.notice = text; state.noticeKind = kind; render(); };
  const signInMarkup = () => `<div class="account-tabs" role="tablist"><button type="button" data-tab="login" aria-selected="true">Sign in</button><button type="button" data-tab="signup" aria-selected="false">Create account</button></div><h2>Welcome back</h2><p class="account-muted">Sign in to follow your Froventa requests and orders.</p>${message(state.notice, state.noticeKind)}<form class="account-form" id="loginForm"><label class="account-field full">Email address<input type="email" name="email" autocomplete="email" required></label><label class="account-field full">Password<input type="password" name="password" autocomplete="current-password" required></label><button class="account-primary" type="submit">Sign in</button></form><button class="account-link" type="button" data-reset>Forgot password?</button>`;
  const signUpMarkup = () => `<div class="account-tabs" role="tablist"><button type="button" data-tab="login" aria-selected="false">Sign in</button><button type="button" data-tab="signup" aria-selected="true">Create account</button></div><h2>Create your account</h2><p class="account-muted">Your details and requests will be saved to your Froventa account.</p>${message(state.notice, state.noticeKind)}<form class="account-form" id="signupForm"><label class="account-field full">Full name<input name="name" autocomplete="name" required maxlength="120"></label><label class="account-field full">Email address<input type="email" name="email" autocomplete="email" required></label><label class="account-field full">WhatsApp number<input name="phone" autocomplete="tel" required></label><label class="account-field full">Password<input type="password" name="password" minlength="8" autocomplete="new-password" required></label><label class="account-field full">Confirm password<input type="password" name="confirm" minlength="8" autocomplete="new-password" required></label><button class="account-primary" type="submit">Create account</button></form>`;
  function render() {
    if (state.recovery) {
      root.innerHTML = `<h2>Choose a new password</h2>${message(state.notice, state.noticeKind)}<form class="account-form" id="recoveryForm"><label class="account-field full">New password<input type="password" name="password" minlength="8" autocomplete="new-password" required></label><button class="account-primary" type="submit">Update password</button></form>`;
      root.querySelector("#recoveryForm").onsubmit = async (event) => {
        event.preventDefault();
        const { error } = await window.froventaSupabase.auth.updateUser({ password: new FormData(event.currentTarget).get("password") });
        if (error) { setNotice("Password could not be updated. Request another reset link.", "error"); return; }
        state.recovery = false;
        state.notice = "Your password has been updated. Sign in with the new password.";
        await window.froventaSupabase.auth.signOut();
        state.user = null;
        state.tab = "login";
        render();
      };
      return;
    }
    if (!state.user) {
      root.innerHTML = state.tab === "signup" ? signUpMarkup() : signInMarkup();
      root.querySelectorAll("[data-tab]").forEach((button) => button.addEventListener("click", () => { state.tab = button.dataset.tab; state.notice = ""; render(); }));
      root.querySelector("form")?.addEventListener("submit", submitAuth);
      root.querySelector("[data-reset]")?.addEventListener("click", sendReset);
      return;
    }
    renderDashboard();
  }
  async function submitAuth(event) {
    event.preventDefault();
    const client = window.froventaSupabase;
    if (!client || state.busy) return;
    const form = new FormData(event.currentTarget), email = String(form.get("email")).trim().toLowerCase(), password = String(form.get("password"));
    state.busy = true;
    try {
      if (event.currentTarget.id === "signupForm") {
        const name = String(form.get("name")).trim(), phone = String(form.get("phone")).trim();
        if (password !== form.get("confirm")) throw new Error("Your passwords do not match.");
        const { data, error } = await client.auth.signUp({ email, password, options: { data: { full_name: name, whatsapp: phone }, emailRedirectTo: location.origin + "/account.html" } });
        if (error) throw error;
        if (!data.session) {
          state.tab = "login";
          state.busy = false;
          setNotice("Check your email to confirm your account, then sign in.", "success");
          return;
        }
      } else {
        const { error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw new Error("Sign-in failed. Check your email and password.");
      }
      await loadCustomer();
      if (returnTo && returnTo.startsWith("/") && !returnTo.startsWith("//")) { location.assign(returnTo); return; }
      state.notice = "";
      render();
    } catch (error) {
      setNotice(error.message || "Could not complete sign-in. Try again.", "error");
    } finally { state.busy = false; }
  }
  async function sendReset() {
    const email = root.querySelector('[name="email"]')?.value.trim();
    if (!email) { setNotice("Enter your account email first."); return; }
    const { error } = await window.froventaSupabase.auth.resetPasswordForEmail(email, { redirectTo: location.origin + "/account.html" });
    setNotice(error ? "Could not send a reset email. Check the address and try again." : "If an account exists for that email, a password reset link has been sent.", error ? "error" : "success");
  }
  async function loadCustomer() {
    const client = window.froventaSupabase;
    const { data: { user }, error: userError } = await client.auth.getUser();
    if (userError || !user) { state.user = null; return; }
    const { data: profile, error } = await client.from("customer_profiles").select("user_id,full_name,whatsapp,communication_preferences").eq("user_id", user.id).single();
    if (error) throw new Error("Your account profile could not be loaded. Try reloading.");
    state.user = user;
    state.profile = profile;
    window.dispatchEvent(new Event("froventa:account-updated"));
  }
  function trackingCard(kind, ref, status, createdAt, items, total) {
    const date = createdAt ? new Date(createdAt).toLocaleDateString() : "";
    return `<article class="tracking-card"><div class="tracking-card-head"><div><span class="tracking-kind">${escapeHtml(kind)}</span><h4>${escapeHtml(ref)}</h4></div><span class="tracking-status">${escapeHtml(status)}</span></div><p class="tracking-date">${escapeHtml(date)}</p><ul class="tracking-items">${(items || []).map((item) => `<li>${escapeHtml(item.product_name_snapshot || "Item")}${item.variant_name_snapshot ? " · " + escapeHtml(item.variant_name_snapshot) : ""} × ${Number(item.quantity) || 1}<span>${money(item.line_total_ngn ?? item.unit_price_ngn * item.quantity)}</span></li>`).join("")}</ul><strong>${total == null ? "Total confirmed after review" : money(total)}</strong></article>`;
  }
  async function renderDashboard() {
    const client = window.froventaSupabase, profile = state.profile || {};
    root.innerHTML = `<div class="account-topline"><div><p class="eyebrow">CUSTOMER DASHBOARD</p><h2>Hello, ${escapeHtml((profile.full_name || "there").split(" ")[0])}</h2><p class="account-muted">Your requests and orders are linked to your Froventa account.</p></div><button class="account-link" data-logout>Sign out</button></div><div id="accountRecords">Loading your records…</div><section class="account-section"><h3>Personal details</h3><form class="account-form" id="profileForm"><label class="account-field full">Full name<input name="name" value="${escapeHtml(profile.full_name)}" required maxlength="120"></label><label class="account-field full">Email address<input value="${escapeHtml(state.user.email)}" disabled></label><label class="account-field full">WhatsApp number<input name="phone" value="${escapeHtml(profile.whatsapp)}" required></label><button class="account-primary" type="submit">Save changes</button></form></section><section class="account-section"><h3>Communication preferences</h3><form class="account-form" id="prefsForm"><label class="account-field full"><span><input style="width:auto;margin-right:.45rem" type="checkbox" name="orderUpdates" ${profile.communication_preferences?.orderUpdates !== false ? "checked" : ""}> Order updates</span></label><label class="account-field full"><span><input style="width:auto;margin-right:.45rem" type="checkbox" name="academyUpdates" ${profile.communication_preferences?.academyUpdates ? "checked" : ""}> Academy updates</span></label><button class="account-secondary" type="submit">Save preferences</button></form></section><section class="account-section"><h3>Security</h3><form class="account-form" id="passwordForm"><label class="account-field full">New password<input type="password" name="password" minlength="8" autocomplete="new-password" required></label><button class="account-secondary" type="submit">Update password</button></form></section><div id="dashboardFeedback"></div>`;
    root.querySelector("[data-logout]").onclick = async () => { await client.auth.signOut(); state.user = null; state.profile = null; state.tab = "login"; render(); };
    root.querySelector("#profileForm").onsubmit = async (event) => { event.preventDefault(); const f = new FormData(event.currentTarget); await updateProfile({ full_name: String(f.get("name")).trim(), whatsapp: String(f.get("phone")).trim() }); };
    root.querySelector("#prefsForm").onsubmit = async (event) => { event.preventDefault(); const f = new FormData(event.currentTarget); await updateProfile({ communication_preferences: { orderUpdates: f.has("orderUpdates"), academyUpdates: f.has("academyUpdates") } }); };
    root.querySelector("#passwordForm").onsubmit = async (event) => { event.preventDefault(); const { error } = await client.auth.updateUser({ password: new FormData(event.currentTarget).get("password") }); feedback(error ? "Password could not be updated." : "Your password has been updated.", error ? "error" : "success"); };
    try {
      const [orders, requests, preorders] = await Promise.all([
        client.from("orders").select("id,reference,status,payment_status,subtotal_ngn,delivery_fee_ngn,total_ngn,created_at,order_items(product_name_snapshot,variant_name_snapshot,quantity,unit_price_ngn,line_total_ngn)").order("created_at", { ascending: false }),
        client.from("immediate_order_requests").select("id,reference,status,subtotal_ngn,created_at,immediate_order_request_items(product_name_snapshot,variant_name_snapshot,quantity,unit_price_ngn,line_total_ngn)").order("created_at", { ascending: false }),
        client.from("preorder_requests").select("id,reference,status,submitted_at,preorder_request_items(quantity,requested_at_price_ngn,product_variants(name,products(name)))").order("submitted_at", { ascending: false }),
      ]);
      for (const result of [orders, requests, preorders]) if (result.error) throw result.error;
      const entries = [
        ...(orders.data || []).map((x) => trackingCard("ORDER", x.reference, x.status, x.created_at, x.order_items, x.total_ngn)),
        ...(requests.data || []).map((x) => trackingCard("ORDER REQUEST", x.reference, x.status, x.created_at, x.immediate_order_request_items, null)),
        ...(preorders.data || []).map((x) => trackingCard("PREORDER", x.reference, x.status, x.submitted_at, (x.preorder_request_items || []).map((i) => ({ product_name_snapshot: i.product_variants?.products?.name || "Product", variant_name_snapshot: i.product_variants?.name, quantity: i.quantity, unit_price_ngn: i.requested_at_price_ngn })), null)),
      ];
      root.querySelector("#accountRecords").innerHTML = `<section class="account-section"><h3>Order tracking</h3>${entries.length ? entries.join("") : '<div class="account-empty">No orders or preorder requests yet.</div>'}</section>`;
    } catch {
      root.querySelector("#accountRecords").innerHTML = '<div class="account-message error">Your account is connected, but records could not be loaded. Please refresh or try again.</div>';
    }
  }
  async function updateProfile(changes) {
    const feedbackNode = root.querySelector("#dashboardFeedback");
    const { error } = await window.froventaSupabase.from("customer_profiles").update(changes).eq("user_id", state.user.id);
    if (!error) { state.profile = { ...state.profile, ...changes }; }
    if (feedbackNode) feedbackNode.className = `account-message ${error ? "error" : "success"}`, feedbackNode.textContent = error ? "Your changes could not be saved." : "Your changes have been saved to your account.";
  }
  function feedback(text, kind) { const node = root.querySelector("#dashboardFeedback"); if (node) node.className = `account-message ${kind}`, node.textContent = text; }
  document.addEventListener("DOMContentLoaded", async () => {
    try { const client = await window.FROVENTA_DB_READY; await loadCustomer(); render(); client.auth.onAuthStateChange((event) => { if (event === "PASSWORD_RECOVERY") { state.recovery = true; render(); } if (event === "SIGNED_OUT") { state.user = null; state.profile = null; render(); } }); }
    catch { root.innerHTML = '<div class="account-message error">Customer accounts are not connected yet. Please try again later.</div>'; }
  });
})();
