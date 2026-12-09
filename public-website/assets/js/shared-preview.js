/* Browser-storage bridge. Both frontends must be served from the same origin. */
(() => {
  const PRODUCT_KEY = "froventaCreameryProducts_v2",
    SETTINGS_KEY = "froventaGeneralSettings_v1";
  const read = (key, fallback) => {
    try {
      return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
    } catch {
      return fallback;
    }
  };
  const products = read(PRODUCT_KEY, []);
  window.FROVENTA_SHARED = {
    products: Array.isArray(products) ? products : [],
    settings: read(SETTINGS_KEY, {}),
    publishedCreamery() {
      return this.products
        .filter(
          (p) => p && p.status === "Published" && Array.isArray(p.variants),
        )
        .map((p) => {
          const variants = p.variants
            .filter((v) => v && v.name)
            .map((v) => ({
              name: v.name,
              measurement: v.measurement || "",
              price: Number(v.price) || 0,
              availability: v.availability || "Available",
              preorderEnabled: !!v.preorderEnabled,
            }));
          const prices = variants.map((v) => v.price).filter((n) => n > 0);
          const image = p.imageData || "";
          return {
            id: p.id,
            name: p.name,
            cat: p.category || "Ice Cream",
            desc: p.description || "A Froventa Creamery & Café product.",
            price: prices.length ? Math.min(...prices) : 0,
            variants: variants.map((v) => v.name),
            variantRecords: variants,
            cmsPrices: Object.fromEntries(
              variants.map((v) => [v.name, v.price]),
            ),
            thumb: image,
            images: [image],
            specs: [
              ["Product ID", p.id],
              ["Variants", String(variants.length)],
              [
                "Availability",
                variants.some((v) => v.availability === "Available")
                  ? "Available"
                  : "Unavailable",
              ],
            ],
            details: [
              [
                "Product information",
                p.description ||
                  "Product information will be updated by Froventa.",
              ],
            ],
            cmsManaged: true,
          };
        })
        .filter((p) => p.thumb);
    },
    refresh() {
      this.products = read(PRODUCT_KEY, []);
      this.settings = read(SETTINGS_KEY, {});
      window.dispatchEvent(new CustomEvent("froventa:shared-data-updated"));
    },
  };
  window.addEventListener("storage", (e) => {
    if ([PRODUCT_KEY, SETTINGS_KEY].includes(e.key))
      window.FROVENTA_SHARED.refresh();
  });
})();
