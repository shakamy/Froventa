(() => {
  const root = document.getElementById("accountRoot");
  if (!root) return;
  const USERS = "froventaCustomerAccounts_preview_v1",
    SESSION = "froventaCustomerSession_preview_v1",
    OTP = "froventaCustomerOtp_preview_v1",
    ORDERS = "froventaOrders_preview_v1";
  const get = (k, d) => {
      try {
        return JSON.parse(localStorage.getItem(k) || "null") ?? d;
      } catch {
        return d;
      }
    },
    put = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const returnTo = new URLSearchParams(location.search).get("next");
  const continueAfterAuth = () => {
    if (returnTo && returnTo.startsWith("/") && !returnTo.startsWith("//")) {
      location.href = returnTo;
      return true;
    }
    return false;
  };
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const randomCode = () => String(Math.floor(100000 + Math.random() * 900000));
  const hash = async (password, salt) => {
    const enc = new TextEncoder(),
      key = await crypto.subtle.importKey(
        "raw",
        enc.encode(password),
        "PBKDF2",
        false,
        ["deriveBits"],
      );
    const bits = await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: enc.encode(salt),
        iterations: 150000,
        hash: "SHA-256",
      },
      key,
      256,
    );
    return [...new Uint8Array(bits)]
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("");
  };
  const salt = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(16)))
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("");
  let tab = "login",
    pending = null,
    recovery = null,
    notice = "";
  function tabs() {
    return `<div class="account-tabs" role="tablist"><button type="button" data-tab="login" aria-selected="${tab === "login"}">Sign in</button><button type="button" data-tab="signup" aria-selected="${tab === "signup"}">Create account</button></div>`;
  }
  function message(t, kind = "") {
    return t
      ? `<div class="account-message ${kind}" role="status">${t}</div>`
      : "";
  }
  function render() {
    const session = get(SESSION, null);
    if (session) {
      dashboard(session);
      return;
    }
    root.innerHTML =
      tabs() +
      (pending
        ? verifyMarkup()
        : tab === "signup"
          ? signupMarkup()
          : loginMarkup());
    root.querySelectorAll("[data-tab]").forEach(
      (b) =>
        (b.onclick = () => {
          tab = b.dataset.tab;
          pending = null;
          notice = "";
          render();
        }),
    );
    const form = root.querySelector("form");
    if (form) form.onsubmit = submit;
    const resend = root.querySelector("[data-resend]");
    if (resend) resend.onclick = () => startOtp();
    const forgot = root.querySelector("[data-forgot]");
    if (forgot) forgot.onclick = () => beginRecovery();
  }
  function loginMarkup() {
    return `<h2>Welcome back</h2><p class="account-muted">Sign in to see your Froventa orders and manage your account.</p>${message(notice, notice.includes("incorrect") || notice.includes("not found") ? "error" : "")}<form class="account-form" id="loginForm"><label class="account-field full">Email address<input name="email" type="email" autocomplete="email" required></label><label class="account-field full">Password<input name="password" type="password" autocomplete="current-password" required minlength="8"></label><button class="account-primary" type="submit">Sign in</button></form><button class="account-link" type="button" data-forgot>Forgot password?</button><div class="account-section"><p class="account-muted">New to Froventa? Create an account to submit preorder requests when enabled.</p></div>`;
  }
  function signupMarkup() {
    return `<h2>Create your account</h2><p class="account-muted">Use an email address you can access and your WhatsApp number for order updates.</p>${message(notice)}<form class="account-form" id="signupForm"><label class="account-field full">Full name<input name="name" autocomplete="name" required maxlength="100"></label><label class="account-field full">Email address<input name="email" type="email" autocomplete="email" required></label><label class="account-field full">WhatsApp number<input name="phone" type="tel" autocomplete="tel" placeholder="e.g. 08012345678" required></label><label class="account-field">Password<input name="password" type="password" autocomplete="new-password" minlength="8" required></label><label class="account-field">Confirm password<input name="confirm" type="password" autocomplete="new-password" minlength="8" required></label><button class="account-primary" type="submit">Create account</button></form><p class="account-muted">By creating an account, you agree to Froventa's <a href="policies.html">policies</a>.</p>`;
  }
  function verifyMarkup() {
    return `<h2>Verify your email</h2><p class="account-muted">Enter the six-digit code for <strong>${esc(pending.email)}</strong>. No email will be sent from this page yet.</p>${message(notice)}<div class="account-message warn">Email verification is not connected yet. This code appears only in this browser.</div><div class="account-preview-code">${esc(pending.code)}</div><form class="account-form" id="verifyForm"><label class="account-field full">Verification code<input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></label><button class="account-primary" type="submit">Verify email & create account</button></form><button class="account-link" type="button" data-resend>Generate a new code</button>`;
  }
  function startOtp() {
    if (pending) {
      pending.code = randomCode();
      notice = "A new code has been generated.";
      render();
    }
  }
  function beginRecovery() {
    const email = root
      .querySelector("[name=email]")
      ?.value.trim()
      .toLowerCase();
    if (!email) {
      notice = "Enter your account email first, then choose Forgot password.";
      render();
      return;
    }
    const user = get(USERS, []).find((u) => u.email === email);
    if (!user) {
      notice = "No account was found for that email address.";
      render();
      return;
    }
    recovery = { email, code: randomCode(), step: "verify" };
    renderRecovery();
  }
  function renderRecovery() {
    root.innerHTML = `<button class="account-link" type="button" data-back>← Back to sign in</button><h2>Reset your password</h2><p class="account-muted">A verification code for ${esc(recovery.email)} is shown below. No email will be sent from this page yet.</p>${message(notice)}<div class="account-preview-code">${esc(recovery.code)}</div><form class="account-form" id="recoveryForm"><label class="account-field full">Verification code<input name="code" inputmode="numeric" maxlength="6" required></label><label class="account-field">New password<input name="next" type="password" minlength="8" required></label><label class="account-field">Confirm password<input name="confirm" type="password" minlength="8" required></label><button class="account-primary" type="submit">Update password</button></form>`;
    root.querySelector("[data-back]").onclick = () => {
      recovery = null;
      notice = "";
      render();
    };
    root.querySelector("#recoveryForm").onsubmit = async (e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      if (f.get("code") !== recovery.code) {
        notice = "That verification code is incorrect.";
        renderRecovery();
        return;
      }
      if (f.get("next") !== f.get("confirm")) {
        notice = "Your passwords do not match.";
        renderRecovery();
        return;
      }
      const users = get(USERS, []),
        u = users.find((x) => x.email === recovery.email),
        ns = salt();
      u.salt = ns;
      u.passwordHash = await hash(f.get("next"), ns);
      put(USERS, users);
      recovery = null;
      tab = "login";
      notice = "Password updated. You can now sign in.";
      render();
    };
  }
  async function submit(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget),
      v = Object.fromEntries(fd.entries());
    if (e.currentTarget.id === "signupForm") {
      if (v.password !== v.confirm) {
        notice = "Your passwords do not match.";
        render();
        return;
      }
      if (v.password.length < 8) {
        notice = "Use at least 8 characters for your password.";
        render();
        return;
      }
      const users = get(USERS, []);
      if (users.some((u) => u.email === v.email.trim().toLowerCase())) {
        notice = "An account with this email already exists. Please sign in.";
        tab = "login";
        render();
        return;
      }
      pending = {
        name: v.name.trim(),
        email: v.email.trim().toLowerCase(),
        phone: v.phone.trim(),
        password: v.password,
        code: randomCode(),
      };
      notice = "";
      render();
      return;
    }
    if (e.currentTarget.id === "verifyForm") {
      if (v.code !== pending.code) {
        notice = "That code is incorrect. Please try again.";
        render();
        return;
      }
      const s = salt(),
        users = get(USERS, []),
        passwordHash = await hash(pending.password, s);
      const user = {
        id: "fc_" + Date.now().toString(36),
        name: pending.name,
        email: pending.email,
        phone: pending.phone,
        passwordHash,
        salt: s,
        emailVerified: true,
        createdAt: new Date().toISOString(),
        preferences: { orderEmails: true, academyEmails: false },
      };
      users.push(user);
      put(USERS, users);
      put(SESSION, { userId: user.id });
      pending = null;
      if (!continueAfterAuth()) {
        notice = "";
        render();
      }
      return;
    }
    if (e.currentTarget.id === "loginForm") {
      const email = v.email.trim().toLowerCase(),
        user = get(USERS, []).find((u) => u.email === email);
      if (!user) {
        notice = "Account not found. Please create an account first.";
        render();
        return;
      }
      const h = await hash(v.password, user.salt);
      if (h !== user.passwordHash) {
        notice = "Email or password is incorrect.";
        render();
        return;
      }
      put(SESSION, { userId: user.id });
      if (!continueAfterAuth()) {
        notice = "";
        render();
      }
    }
  }
  function dashboard(session) {
    const users = get(USERS, []),
      u = users.find((x) => x.id === session.userId);
    if (!u) {
      localStorage.removeItem(SESSION);
      render();
      return;
    }
    const orders = get(ORDERS, []).filter(
      (o) =>
        (o.customerEmail || o.email || "").toLowerCase() ===
        u.email.toLowerCase(),
    );
    const preorderRequests = get(
      "froventaCustomerPreorders_preview_v1",
      [],
    ).filter((x) => x.customerId === u.id);
    const staffPreorders = get("froventaStaffPreorders_v1", []),
      offerHistory = get("froventaOfferHistory_v1", {});
    const statusOf = (r) =>
      staffPreorders.find((x) => x.customerRequestId === r.id)?.status ||
      r.status ||
      "Submitted";
    const dateLabel = (v) => {
      if (!v) return "Date not recorded";
      const d = new Date(v);
      return Number.isNaN(d.getTime()) ? esc(v) : esc(d.toLocaleString());
    };
    const money = (v) => "₦" + Number(v || 0).toLocaleString("en-NG");
    const timeline = (events, current) =>
      `<ol class="tracking-timeline">${events.map((x, i) => `<li class="${i === events.length - 1 ? "current" : ""}"><span class="tracking-dot" aria-hidden="true"></span><div><strong>${esc(x.status)}</strong><small>${dateLabel(x.at)}</small>${x.note ? `<p>${esc(x.note)}</p>` : ""}</div></li>`).join("")}</ol>`;
    const orderCard = (o) => {
      const hist =
        Array.isArray(o.statusHistory) && o.statusHistory.length
          ? o.statusHistory
          : [
              {
                status: o.status || "Message prepared",
                at: o.createdAt,
                note: "Order message prepared for WhatsApp; awaiting Froventa confirmation.",
              },
            ];
      const items = Array.isArray(o.items) ? o.items : [];
      return `<article class="tracking-card"><div class="tracking-card-head"><div><span class="tracking-kind">IMMEDIATE ORDER</span><h4>${esc(o.reference || o.orderReference || o.ref || "Froventa order")}</h4></div><span class="tracking-status">${esc(o.status || "Message prepared")}</span></div><p class="tracking-date">Placed ${dateLabel(o.createdAt)}</p><div class="tracking-grid"><div><b>Order details</b>${items.length ? `<ul class="tracking-items">${items.map((x) => `<li>${esc(x.name || x.product || "Item")}${x.variant ? ` · ${esc(x.variant)}` : ""} × ${Number(x.qty || x.quantity) || 1}<span>${money(x.lineTotal ?? (Number(x.unitPrice ?? x.price) || 0) * (Number(x.qty || x.quantity) || 1))}</span></li>`).join("")}</ul>` : "<small>Item details are unavailable in this saved record.</small>"}</div><div><b>Payment summary</b><small>Subtotal: ${money(o.subtotal)}</small><small>Delivery fee: ${o.deliveryFee === null ? "To be confirmed" : money(o.deliveryFee)}</small><strong>Total: ${o.total == null ? "To be confirmed" : money(o.total)}</strong><small>Payment status: ${esc(o.paymentStatus || "Not recorded")}</small></div></div><div class="tracking-fulfilment"><b>${esc(o.fulfilment || "Fulfilment not recorded")}</b>${o.fulfilment === "Pickup" ? `<small>${esc(o.pickupLocation || "Pickup location not recorded")}</small>` : `<small>${esc(o.address || "Delivery address not recorded")}</small>`}</div><h5>Status timeline</h5>${timeline(hist)}</article>`;
    };
    const preorderCard = (r) => {
      const status = statusOf(r),
        staff = staffPreorders.find((x) => x.customerRequestId === r.id),
        history = [...(Array.isArray(r.statusHistory) ? r.statusHistory : [])];
      if (!history.length)
        history.push({
          status: "Submitted",
          at: r.submittedAt,
          note: "Preorder request submitted for staff review.",
        });
      if (!history.some((x) => x.status === status))
        history.push({
          status,
          at:
            staff?.respondedAt ||
            staff?.offerIssuedAt ||
            r.updatedAt ||
            r.submittedAt,
          note:
            status === "Accepted"
              ? "Offer accepted; payment is due according to the instructions from Froventa."
              : "Latest status saved on this browser.",
        });
      const offers = offerHistory[staff?.ref || r.staffReference] || [];
      const offerItems = staff?.offerItems || r.offerItems || [];
      const latestOffer = offers[offers.length - 1];
      const total = r.offerTotal ?? staff?.offerTotal ?? latestOffer?.total;
      const historyMarkup = offers.length
        ? `<details class="offer-history"><summary>Offer history (${offers.length})</summary>${offers.map((o) => `<p><b>Version ${Number(o.version) || 1} · ${esc(o.status || "Offer")}</b><small> ${dateLabel(o.issuedAt)}${o.total != null ? " · " + money(o.total) : ""}</small></p>`).join("")}</details>`
        : "";
      return `<article class="tracking-card"><div class="tracking-card-head"><div><span class="tracking-kind">PREORDER</span><h4>${esc(r.productName || "Preorder request")} · ${esc(r.variant || "")}</h4></div><span class="tracking-status">${esc(status)}</span></div><p class="tracking-date">Request ${esc(r.id)} · submitted ${dateLabel(r.submittedAt)}</p><div class="tracking-grid"><div><b>Requested</b><small>${Number(r.quantity) || 1} × ${esc(r.productName || "Item")} ${r.variant ? "· " + esc(r.variant) : ""}</small>${r.preferredDate ? `<small>Preferred date: ${esc(r.preferredDate)}</small>` : ""}${offerItems.length ? `<b class="tracking-subhead">Offer details</b><ul class="tracking-items">${offerItems.map((x) => `<li>${esc(x.product || x.name || "Item")}${x.variant ? " · " + esc(x.variant) : ""} × ${Number(x.qty) || 1}<span>${money((Number(x.price) || 0) * (Number(x.qty) || 1))}</span></li>`).join("")}</ul>` : ""}</div><div><b>Offer & payment</b>${total != null ? `<strong>Offer total: ${money(total)}</strong>` : "<small>No offer total has been recorded.</small>"}<small>Payment status: ${status === "Accepted" ? "Awaiting payment" : "Not due unless you accept an offer"}</small>${staff?.fulfilment ? `<small>Fulfilment: ${esc(staff.fulfilment)}</small>` : ""}</div></div>${historyMarkup}<h5>Status timeline</h5>${timeline(history, status)}</article>`;
    };
    const entries = [
      ...orders.map((o) => ({ date: o.createdAt || "", html: orderCard(o) })),
      ...preorderRequests.map((r) => ({
        date: r.submittedAt || "",
        html: preorderCard(r),
      })),
    ].sort((a, b) => new Date(b.date) - new Date(a.date));
    root.innerHTML = `<div class="account-topline"><div><p class="eyebrow">CUSTOMER DASHBOARD</p><h2>Hello, ${esc(u.name.split(" ")[0])}</h2><p class="account-muted">Manage your account and follow immediate orders and accepted preorder offers.</p></div><button class="account-link" data-logout>Sign out</button></div><div class="account-stat-grid"><div class="account-stat"><strong>${entries.length}</strong><span>Orders and preorder requests on this device</span></div><div class="account-stat"><strong>${u.emailVerified ? "Verified" : "Pending"}</strong><span>Email status</span></div></div><section class="account-section"><h3>Order tracking</h3><p class="account-muted">Immediate order messages and preorder requests appear together here. A WhatsApp message marked “Message prepared” has not yet been confirmed by Froventa.</p>${entries.length ? entries.map((x) => x.html).join("") : '<div class="account-empty">Your orders and preorder requests will appear here when created under this account. Only records saved in this browser are shown here.</div>'}</section><section class="account-section"><h3>Personal details</h3><form class="account-form" id="profileForm"><label class="account-field full">Full name<input name="name" value="${esc(u.name)}" required></label><label class="account-field full">Email address<input value="${esc(u.email)}" disabled></label><label class="account-field full">WhatsApp number<input name="phone" value="${esc(u.phone)}" required></label><button class="account-primary" type="submit">Save changes</button></form></section><section class="account-section"><h3>Communication preferences</h3><form class="account-form" id="prefsForm"><label class="account-field full"><span><input style="width:auto;margin-right:.45rem" type="checkbox" name="orderEmails" ${u.preferences?.orderEmails !== false ? "checked" : ""}> Order confirmations and important order updates</span></label><label class="account-field full"><span><input style="width:auto;margin-right:.45rem" type="checkbox" name="academyEmails" ${u.preferences?.academyEmails ? "checked" : ""}> Academy programme and training updates</span></label><button class="account-secondary" type="submit">Save preferences</button></form></section><section class="account-section"><h3>Security</h3><form class="account-form" id="passwordForm"><label class="account-field full">Current password<input type="password" name="current" required></label><label class="account-field">New password<input type="password" name="next" minlength="8" required></label><label class="account-field">Confirm new password<input type="password" name="confirm" minlength="8" required></label><button class="account-secondary" type="submit">Update password</button></form></section><div id="dashboardFeedback"></div><div class="account-message warn">Account and order details on this device are not synced with Froventa. Staff status, payment confirmation and fulfilment updates may be incomplete.</div>`;
    root.querySelector("[data-logout]").onclick = () => {
      localStorage.removeItem(SESSION);
      render();
    };
    root.querySelector("#profileForm").onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget),
        all = get(USERS, []),
        x = all.find((a) => a.id === u.id);
      x.name = f.get("name").trim();
      x.phone = f.get("phone").trim();
      put(USERS, all);
      feedback("Your profile has been updated.", "success");
    };
    root.querySelector("#prefsForm").onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget),
        all = get(USERS, []),
        x = all.find((a) => a.id === u.id);
      x.preferences = {
        orderEmails: f.has("orderEmails"),
        academyEmails: f.has("academyEmails"),
      };
      put(USERS, all);
      feedback("Your preferences have been saved.", "success");
    };
    root.querySelector("#passwordForm").onsubmit = async (e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget),
        all = get(USERS, []),
        x = all.find((a) => a.id === u.id);
      if ((await hash(f.get("current"), x.salt)) !== x.passwordHash) {
        feedback("Your current password is incorrect.", "error");
        return;
      }
      if (f.get("next") !== f.get("confirm")) {
        feedback("Your new passwords do not match.", "error");
        return;
      }
      const ns = salt();
      x.salt = ns;
      x.passwordHash = await hash(f.get("next"), ns);
      put(USERS, all);
      e.currentTarget.reset();
      feedback(
        "Your password was updated on this device.",
        "success",
      );
    };
    function feedback(t, k) {
      const el = root.querySelector("#dashboardFeedback");
      el.innerHTML = message(esc(t), k);
    }
  }
  render();
})();
