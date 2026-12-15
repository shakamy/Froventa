/* Account-owned cart persisted in Supabase; no browser data store is used. */
(() => {
  let current = [];
  async function client() { return await window.FROVENTA_DB_READY; }
  async function refresh() {
    const db = await client();
    const { data: { user } } = await db.auth.getUser();
    if (!user) { current = []; window.dispatchEvent(new Event("froventa:cart-updated")); return current; }
    const { data, error } = await db.from("customer_cart_items")
      .select("variant_id,quantity,product_variants(id,name,price_ngn,products(id,product_code,name,image_url,description))")
      .order("updated_at", { ascending: false });
    if (error) throw error;
    current = (data || []).map((row) => ({
      variantId: row.variant_id, qty: row.quantity,
      variant: row.product_variants?.name || "",
      price: Number(row.product_variants?.price_ngn) || 0,
      productId: row.product_variants?.products?.id || "",
      name: row.product_variants?.products?.name || "Product",
      img: row.product_variants?.products?.image_url || "",
      desc: row.product_variants?.products?.description || "",
    }));
    window.dispatchEvent(new Event("froventa:cart-updated"));
    return current;
  }
  async function currentCustomer() {
    const db = await client();
    const { data: { user } } = await db.auth.getUser();
    return { db, user };
  }
  function signInReturn() {
    const next = encodeURIComponent(location.pathname + location.search);
    location.assign(`account.html?next=${next}`);
  }
  async function setQuantity(variantId, quantity) {
    const { db, user } = await currentCustomer();
    if (!user) { signInReturn(); return false; }
    if (quantity <= 0) {
      const { error } = await db.from("customer_cart_items").delete().eq("variant_id", variantId);
      if (error) throw error;
    } else {
      const { error } = await db.from("customer_cart_items").upsert({ customer_id: user.id, variant_id: variantId, quantity: Math.min(99, quantity), updated_at: new Date().toISOString() }, { onConflict: "customer_id,variant_id" });
      if (error) throw error;
    }
    await refresh();
    return true;
  }
  async function add(variantId, quantity = 1) {
    const { db, user } = await currentCustomer();
    if (!user) { signInReturn(); return false; }
    const { data: existing, error: readError } = await db.from("customer_cart_items").select("quantity").eq("variant_id", variantId).maybeSingle();
    if (readError) throw readError;
    return setQuantity(variantId, Math.min(99, (Number(existing?.quantity) || 0) + quantity));
  }
  async function submitRequest(formValues) {
    const { db, user } = await currentCustomer();
    if (!user) { signInReturn(); return null; }
    const fullName = String(formValues.name || "").trim();
    const whatsapp = String(formValues.phone || "").trim();
    if (fullName || whatsapp) {
      const patch = {};
      if (fullName) patch.full_name = fullName;
      if (whatsapp) patch.whatsapp = whatsapp;
      const { error: profileError } = await db.from("customer_profiles").update(patch).eq("user_id", user.id);
      if (profileError) throw profileError;
    }
    const { data, error } = await db.rpc("customer_submit_order_request", {
      p_fulfilment_method: formValues.fulfilment === "pickup" ? "Pickup" : "Delivery",
      p_delivery_address: formValues.fulfilment === "pickup" ? null : String(formValues.address || "").trim(),
      p_pickup_location: formValues.fulfilment === "pickup" ? String(formValues.pickup || "").trim() : null,
    });
    if (error) throw error;
    await refresh();
    return data;
  }
  window.FROVENTA_CART = { refresh, get items() { return current; }, setQuantity, add, submitRequest };
  window.addEventListener("froventa:db-ready", () => refresh().catch(() => {}));
  window.addEventListener("froventa:account-updated", () => refresh().catch(() => {}));
})();
