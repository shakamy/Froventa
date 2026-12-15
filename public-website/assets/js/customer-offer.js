(() => {
  const $ = (id) => document.getElementById(id);
  const money = (n) => "₦" + Number(n || 0).toLocaleString("en-NG");
  const status = (text, kind = "") => { $("status").textContent = text; $("status").className = `status ${kind}`; };
  document.addEventListener("DOMContentLoaded", async () => {
    const token = new URLSearchParams(location.search).get("token");
    if (!token) { $("heading").textContent = "Offer link unavailable"; $("details").classList.add("hidden"); $("account").classList.add("hidden"); status("Ask Froventa to resend your offer link."); return; }
    const next = `customer-offer.html?token=${encodeURIComponent(token)}`;
    $("signInLink").href = `account.html?next=${encodeURIComponent(next)}`;
    $("createAccountLink").href = `account.html?tab=signup&next=${encodeURIComponent(next)}`;
    try {
      const client = await window.FROVENTA_DB_READY;
      const { data: { user } } = await client.auth.getUser();
      if (!user) { $("details").classList.add("hidden"); status("Sign in to the Froventa account linked to this preorder."); return; }
      await loadOffer(client, token);
    } catch { $("heading").textContent = "Offer unavailable"; $("details").classList.add("hidden"); status("Could not load this offer. Check your connection and try again."); }
  });
  async function loadOffer(client, token) {
    const { data: offer, error } = await client.rpc("customer_offer_details", { p_token: token });
    if (error) throw error;
    $("ref").textContent = offer.reference || "—";
    $("customer").textContent = offer.customer_name || "Froventa customer";
    $("total").textContent = money(offer.total_ngn);
    $("expires").textContent = offer.expires_at ? new Date(offer.expires_at).toLocaleString() : "—";
    $("items").textContent = (offer.items || []).map((item) => `${item.product} · ${item.variant} × ${item.quantity}${item.decision === "Rejected" ? " (not included)" : ""}`).join(" · ");
    $("account").classList.add("hidden");
    if (offer.status !== "Offer sent" || new Date(offer.expires_at) <= new Date()) {
      $("decision").classList.add("hidden");
      status(offer.status === "Accepted" ? "This offer was accepted. Check your account for the linked order." : offer.status === "Declined" ? "This offer was declined." : offer.status === "Expired" || new Date(offer.expires_at) <= new Date() ? "This offer has expired. Contact Froventa for a new review." : "This offer is not available for a response.");
      return;
    }
    $("decision").classList.remove("hidden");
    $("accept").addEventListener("click", () => respond(client, token, "Accepted"));
    $("decline").addEventListener("click", () => respond(client, token, "Declined"));
    status("Review the quantities and total, then choose whether to accept.");
  }
  async function respond(client, token, decision) {
    $("accept").disabled = true; $("decline").disabled = true;
    const { data, error } = await client.rpc("customer_respond_to_offer", { p_token: token, p_decision: decision });
    if (error) { $("accept").disabled = false; $("decline").disabled = false; status(error.message || "Your response could not be saved.", "error"); return; }
    $("decision").classList.add("hidden");
    if (data.status === "Accepted") { $("heading").textContent = "Offer accepted"; status(`Your acceptance is recorded. Order ${data.order_reference} has been created; payment is still due.`); }
    else if (data.status === "Declined") { $("heading").textContent = "Offer declined"; status("Your decline is recorded in your Froventa account."); }
    else status("This offer has expired. Contact Froventa for a new review.");
  }
})();
