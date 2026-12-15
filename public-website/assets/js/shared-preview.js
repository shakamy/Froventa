/* Supabase-backed public catalogue. No browser data store is used. */
(() => {
  const money = (value) => Number(value) || 0;
  const exposeProduct = (record) => {
    const variants = (record.product_variants || []).map((v) => ({ id: v.id, name: v.name, measurement: v.measurement || "", price: money(v.price_ngn), availability: v.availability || "Unavailable", preorderEnabled: !!v.allow_preorder }));
    const image = record.image_url || "";
    return { id: record.id, productCode: record.product_code || "", name: record.name, cat: record.category || "Ice Cream", division: record.division, desc: record.description || "", price: variants.length ? Math.min(...variants.map((v) => v.price)) : 0, variants: variants.map((v) => v.name), variantRecords: variants, cmsPrices: Object.fromEntries(variants.map((v) => [v.name, v.price])), thumb: image, images: image ? [image] : [], specs: [["Product ID", record.product_code || ""], ["Variants", String(variants.length)]], details: [["Product information", record.description || ""]], cmsManaged: true };
  };
  window.FROVENTA_SHARED = { products: [], settings: {}, publishedCreamery: () => window.FROVENTA_SHARED.products.filter((p) => p.division === "Creamery & Café") };
  window.FROVENTA_SHARED_READY = new Promise((resolve, reject) => {
    const load = async () => {
      try {
        const client = await window.FROVENTA_DB_READY;
        const { data, error } = await client.from("products").select("id,product_code,name,division,category,description,image_url,product_variants(id,name,measurement,price_ngn,availability,allow_preorder)").eq("publication_status", "published");
        if (error) throw error;
        window.FROVENTA_SHARED.products = (data || []).map(exposeProduct).filter((p) => p.thumb);
        window.dispatchEvent(new Event("froventa:shared-data-updated"));
        resolve(window.FROVENTA_SHARED);
      } catch (error) { reject(error); }
    };
    if (window.froventaSupabase) load();
    else {
      window.addEventListener("froventa:db-ready", load, { once: true });
      window.addEventListener("froventa:db-error", (event) => reject(event.detail), { once: true });
    }
  });
})();