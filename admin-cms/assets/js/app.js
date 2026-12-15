const nav = document.querySelector("nav"),
  buttons = [...document.querySelectorAll("nav button")],
  dash = document.getElementById("dash"),
  orders = document.getElementById("ordersPage"),
  review = document.getElementById("reviewPage"),
  other = document.getElementById("other"),
  crumb = document.getElementById("crumb"),
  side = document.querySelector(".side"),
  toast = document.getElementById("toast");
let timer;
function note(msg = "Done.") {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => toast.classList.remove("show"), 2400);
}
function go(name) {
  const reports = document.getElementById("reportsPage"),
    staff = document.getElementById("staffPage"),
    website = document.getElementById("websitePage"),
    products = document.getElementById("productsPage"),
    inventory = document.getElementById("inventoryPage"),
    stockIn = document.getElementById("stockInPage"),
    payments = document.getElementById("paymentsPage"),
    customers = document.getElementById("customersPage"),
    academy = document.getElementById("academyPage"),
    delivery = document.getElementById("deliveryPage"),
    media = document.getElementById("mediaLibraryPage"),
    supplies = document.getElementById("suppliesPage"),
    equipment = document.getElementById("equipmentPage"),
    generalSettings = document.getElementById("generalSettingsPage");
  [
    dash,
    orders,
    review,
    reports,
    staff,
    website,
    products,
    inventory,
    stockIn,
    payments,
    customers,
    academy,
    delivery,
    media,
    supplies,
    equipment,
    generalSettings,
    other,
  ].forEach((section) => (section.hidden = true));
  if (name === "Dashboard") dash.hidden = false;
  else if (name === "Orders & Preorders") orders.hidden = false;
  else if (name === "Preorder review") {
    review.hidden = false;
  } else if (name === "Reports & Analytics") {
    reports.hidden = false;
    renderFroventaReports();
  } else if (name === "Staff & Permissions") staff.hidden = false;
  else if (name === "Website Management") {
    website.hidden = false;
  } else if (name === "General Settings") {
    generalSettings.hidden = false;
  } else if (name === "Products & Catalogue") products.hidden = false;
  else if (name === "Inventory & Purchases") inventory.hidden = false;
  else if (name === "Payments") payments.hidden = false;
  else if (name === "Customers") customers.hidden = false;
  else if (name === "Academy") academy.hidden = false;
  else if (name === "Delivery & Pickup") delivery.hidden = false;
  else if (name === "Media Library") media.hidden = false;
  else if (name === "Supplies") supplies.hidden = false;
  else if (name === "Equipment") equipment.hidden = false;
  else {
    other.hidden = false;
    document.getElementById("otherTitle").textContent = name;
    document.getElementById("otherHeading").textContent = name;
  }
  buttons.forEach((b) => b.classList.toggle("active", b.dataset.name === name));
  crumb.textContent = name;
  closeSidebar();
  window.scrollTo(0, 0);
}
nav.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-name]");
  if (btn) go(btn.dataset.name);
});
document.addEventListener("click", (e) => {
  const link = e.target.closest("[data-target]");
  if (link) {
    e.preventDefault();
    go(link.dataset.target);
  }
});
document
  .getElementById("back")
  .addEventListener("click", () => go("Dashboard"));
const sidebarOverlay = document.getElementById("sidebarOverlay");
function closeSidebar() {
  side.classList.remove("open");
  sidebarOverlay.hidden = true;
}
function openSidebar() {
  side.classList.add("open");
  sidebarOverlay.hidden = false;
}
document
  .getElementById("menu")
  .addEventListener("click", () =>
    side.classList.contains("open") ? closeSidebar() : openSidebar(),
  );
sidebarOverlay.addEventListener("click", closeSidebar);
document.addEventListener("click", (e) => {
  if (
    side.classList.contains("open") &&
    !side.contains(e.target) &&
    !e.target.closest("#menu")
  )
    closeSidebar();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeSidebar();
});
document.getElementById("quick").addEventListener("click", () => {
  go("Orders & Preorders");
  document.getElementById("newCreateOrder").click();
});
const orderSearch = document.getElementById("orderSearch");
const statusFilter = document.getElementById("statusFilter");
const divisionFilter = document.getElementById("divisionFilter");
let channelFilter = "All";
function filterOrders() {
  const rows = [...document.querySelectorAll("#ordersTable tbody tr")];
  let visible = 0;
  rows.forEach((row) => {
    const text = row.innerText.toLowerCase();
    const matchesText =
      !orderSearch.value || text.includes(orderSearch.value.toLowerCase());
    const matchesStatus =
      statusFilter.value === "All" || row.dataset.status === statusFilter.value;
    const matchesDivision =
      divisionFilter.value === "All" ||
      row.dataset.division === divisionFilter.value;
    const matchesChannel =
      channelFilter === "All" || row.dataset.channel === channelFilter;
    const show =
      matchesText && matchesStatus && matchesDivision && matchesChannel;
    row.hidden = !show;
    if (show) visible++;
  });
  document.getElementById("orderCount").textContent =
    `Showing ${visible} order${visible === 1 ? "" : "s"}`;
}
[orderSearch, statusFilter, divisionFilter].forEach((el) =>
  el.addEventListener("input", filterOrders),
);
document.querySelectorAll(".order-tabs button").forEach((btn) =>
  btn.addEventListener("click", () => {
    channelFilter = btn.dataset.filter;
    document
      .querySelectorAll(".order-tabs button")
      .forEach((b) => b.classList.toggle("selected", b === btn));
    filterOrders();
  }),
);
document
  .getElementById("exportOrders")
  .addEventListener("click", () =>
    note("Export will be enabled when the real order data is connected."),
  );

function openReview() {
  dash.hidden = true;
  orders.hidden = true;
  other.hidden = true;
  review.hidden = false;
  crumb.textContent = "Preorder review";
  window.scrollTo(0, 0);
}
document
  .querySelector(".open-review-row")
  ?.addEventListener("click", openReview);
document
  .getElementById("backOrders")
  .addEventListener("click", () => go("Orders & Preorders"));
const money = (n) => "₦" + Math.max(0, Math.round(n)).toLocaleString("en-NG");
let activeReviewRef = "";
let activeReviewRequestId = "";
let staffPreorderRecords = [];
function recalcOffer() {
  let subtotal = 0;
  document.querySelectorAll(".review-item").forEach((row) => {
    const decision = row.querySelector(".decision").value;
    let qty = Math.max(0, Number(row.querySelector(".approved").value) || 0);
    let price = Number(row.querySelector(".unit-price").dataset.price) || 0;
    if (decision === "Substituted") {
      qty = Number(document.getElementById("subQty").value) || qty;
      price = Number(document.getElementById("subPrice").value) || 0;
    }
    if (decision !== "Rejected") subtotal += qty * price;
  });
  const fee = Number(document.getElementById("deliveryFee").value) || 0;
  document.getElementById("subtotal").textContent = money(subtotal);
  document.getElementById("grandTotal").textContent = money(subtotal + fee);
}
document.querySelector(".items-panel").addEventListener("input", (e) => {
  const el = e.target;
  if (!el.matches(".decision,.approved")) return;
  const row = el.closest(".review-item");
  const decision = row.querySelector(".decision").value;
  if (decision === "Rejected") row.querySelector(".approved").value = 0;
  if (
    decision === "Approved" &&
    Number(row.querySelector(".approved").value) === 0
  )
    row.querySelector(".approved").value =
      row.querySelector(".requested").value;
  document.getElementById("substitutionBox").hidden = ![
    ...document.querySelectorAll(".review-item .decision"),
  ].some((x) => x.value === "Substituted");
  recalcOffer();
});
document.querySelector(".items-panel").addEventListener("change", (e) => {
  if (e.target.matches(".decision")) {
    document.getElementById("substitutionBox").hidden = ![
      ...document.querySelectorAll(".review-item .decision"),
    ].some((x) => x.value === "Substituted");
    recalcOffer();
  }
});
document.getElementById("deliveryFee").addEventListener("input", recalcOffer);
["subQty", "subPrice"].forEach((id) =>
  document.getElementById(id)?.addEventListener("input", recalcOffer),
);
document.getElementById("subProduct")?.addEventListener("change", () => {
  const product = document.getElementById("subProduct").value,
    variants = [...inventoryRows()].filter(
      (r) =>
        r.dataset.product === product &&
        Number(r.dataset.onhand) - Number(r.dataset.reserved) > 0,
    ),
    select = document.getElementById("subVariant");
  select.innerHTML =
    '<option value="">Select variant</option>' +
    variants
      .map(
        (r) =>
          `<option value="${String(r.dataset.variant).replace(/&/g, "&amp;").replace(/\"/g, "&quot;")}">${String(r.dataset.variant).replace(/&/g, "&amp;").replace(/</g, "&lt;")}</option>`,
      )
      .join("");
  document.getElementById("subPrice").value = "";
  recalcOffer();
});
document.getElementById("subVariant")?.addEventListener("change", () => {
  const product = document.getElementById("subProduct").value,
    variant = document.getElementById("subVariant").value,
    row = inventoryRows().find(
      (r) => r.dataset.product === product && r.dataset.variant === variant,
    ),
    record = productRecords.find((x) => x.name === product),
    v = record?.variants?.find((x) => x.name === variant);
  document.getElementById("subPrice").value =
    Number(v?.price) || Number(row?.dataset.cost) || 0;
  recalcOffer();
});
let activeOffer = null;
function setReviewOrderStatus(status) {
  const row = document.querySelector('#ordersTable tbody tr[data-order-ref="' + activeReviewRef + '"]');
  if (row) {
    row.dataset.status = status;
    const pill = row.querySelector(".pill");
    if (pill) pill.textContent = status;
  }
  const reviewPill = document.querySelector(".review-heading .pill");
  if (reviewPill) reviewPill.textContent = status;
}
function renderOfferResponse(offer = activeOffer) {
  const panel = document.getElementById("offerResponsePanel");
  if (!offer) { panel.hidden = true; return; }
  panel.hidden = false;
  const title = document.getElementById("offerResponseTitle");
  const message = document.getElementById("offerResponseText");
  title.textContent = offer.status === "Offer sent"
    ? "Offer sent — awaiting customer"
    : offer.status === "Accepted"
      ? "Customer accepted — payment due"
      : "Offer " + String(offer.status || "").toLowerCase();
  message.textContent = offer.status === "Offer sent"
    ? "The customer must respond through their Froventa account before " + new Date(offer.expires_at).toLocaleString() + "."
    : offer.status === "Accepted"
      ? "The customer's acceptance is recorded. Payment remains due and must be verified by staff."
      : "The offer status is " + offer.status + ".";
  document.getElementById("acceptCustomerOffer").hidden = true;
  document.getElementById("declineCustomerOffer").hidden = true;
  document.getElementById("sendPreorderPaymentInstructions")?.remove();
}
async function loadLiveOffer() {
  if (!window.froventaSupabase || !activeReviewRequestId) { activeOffer = null; renderOfferResponse(); return; }
  const { data, error } = await window.froventaSupabase.from("preorder_offers")
    .select("id,version,status,subtotal_ngn,delivery_fee_ngn,total_ngn,expires_at,responded_at")
    .eq("request_id", activeReviewRequestId).order("version", { ascending: false }).limit(1).maybeSingle();
  activeOffer = error ? null : data;
  renderOfferResponse();
}
document.getElementById("saveDraft").addEventListener("click", () =>
  note("Offer drafts are not saved yet. No browser copy was created."),
);
document.getElementById("issueOffer").addEventListener("click", async () => {
  if (!window.froventaSupabase || !activeReviewRequestId) {
    note("Select a customer preorder from the connected queue first.");
    return;
  }
  const hasSub = [...document.querySelectorAll(".review-item .decision")].some((x) => x.value === "Substituted");
  if (hasSub && (!document.getElementById("subProduct").value || !document.getElementById("subVariant").value || !document.getElementById("subPrice").value)) {
    note("Choose an available substitute and enter its price and quantity.");
    return;
  }
  const items = [];
  for (const row of document.querySelectorAll(".review-item")) {
    const requestItemId = row.dataset.requestItemId;
    if (!requestItemId) { note("This request line cannot be matched to its database record."); return; }
    const decision = row.querySelector(".decision").value;
    const requested = Number(row.querySelector(".requested").value) || 1;
    let quantity = decision === "Rejected" ? requested : Number(row.querySelector(".approved").value);
    let variantId = row.dataset.variantId;
    let price = Number(row.querySelector(".unit-price").dataset.price) || 0;
    if (decision === "Substituted") {
      quantity = Number(document.getElementById("subQty").value);
      const productName = document.getElementById("subProduct").value;
      const variantName = document.getElementById("subVariant").value;
      const product = productRecords.find((p) => p.name === productName);
      const variant = product?.variants.find((v) => v.name === variantName);
      variantId = variant?.variant_id || variant?.id;
      price = Number(document.getElementById("subPrice").value);
    }
    if (!Number.isInteger(quantity) || quantity < 1 || !variantId || !Number.isFinite(price) || price < 0) {
      note("Check every approved quantity, price and substitution before issuing.");
      return;
    }
    const reason = row.querySelector(".reason")?.value.trim() || "";
    items.push({
      request_item_id: requestItemId,
      variant_id: variantId,
      quantity,
      unit_price_ngn: decision === "Rejected" ? 0 : price,
      decision,
      decision_note: reason,
    });
  }
  const fee = Number(document.getElementById("deliveryFee").value) || 0;
  if (!Number.isInteger(fee) || fee < 0) { note("Delivery fee must be a whole number of zero or more."); return; }
  if (!confirm("Issue this offer? Supabase will recheck stock and reserve approved quantities for 24 hours.")) return;
  const button = document.getElementById("issueOffer");
  button.disabled = true;
  try {
    const { data, error } = await window.froventaSupabase.rpc("staff_issue_preorder_offer", {
      p_request_id: activeReviewRequestId,
      p_items: items,
      p_delivery_fee_ngn: fee,
    });
    if (error) throw error;
    const customer = staffPreorderRecords.find((r) => r.id === activeReviewRequestId);
    const config = window.FROVENTA_SUPABASE_CONFIG || {};
    if (!config.publicWebsiteUrl) throw new Error("Set the customer website URL in the CMS Supabase configuration before sending offers.");
    const link = new URL("customer-offer.html", config.publicWebsiteUrl);
    link.searchParams.set("token", data.token);
    const total = Number(data.total_ngn) || 0;
    const text = "Hello " + (customer?.customer || "Froventa customer") + ", Froventa has reviewed your preorder " + activeReviewRef + ". Your offer total is " + money(total) + ". Review and accept or decline using your Froventa account: " + link.href + "\n\nThe offer expires in 24 hours.";
    if (customer?.phone) {
      const digits = customer.phone.replace(/\D/g, "");
      const wa = digits.startsWith("0") ? "234" + digits.slice(1) : digits;
      window.open("https://wa.me/" + wa + "?text=" + encodeURIComponent(text), "_blank", "noopener");
    } else if (customer?.email) {
      location.href = "mailto:" + encodeURIComponent(customer.email) +
        "?subject=" + encodeURIComponent("Your Froventa preorder offer " + activeReviewRef) +
        "&body=" + encodeURIComponent(text);
    }
    setReviewOrderStatus("Offer sent");
    activeOffer = {
      status: "Offer sent",
      total_ngn: data.total_ngn,
      expires_at: data.expires_at,
    };
    loadLiveOffer();
    note("Offer and 24-hour stock reservation were saved in Supabase.");
    await syncCustomerWebsitePreorders();
  } catch (error) {
    note(error.message || "The offer was not issued. No local offer was saved.");
  } finally {
    button.disabled = false;
  }
});
document.getElementById("acceptCustomerOffer").hidden = true;
document.getElementById("declineCustomerOffer").hidden = true;
function expireLocalOffers() {}
function reconcileCustomerPreorderResponses() {}
// Assign stable IDs to locally saved products that do not already have one.
document.querySelectorAll("#productsTable tbody tr").forEach((r, i) => {
  r.dataset.productId = "FRV-P" + String(i + 1).padStart(5, "0");
  r.querySelector(".product-name small").textContent =
    r.dataset.productId +
    " · " +
    r.querySelector(".product-name small").textContent;
});
// Administrator-managed product categories (local preview only)
let categories = [
  "Ice Cream",
  "Milkshakes",
  "Smoothies & Drinks",
  "Parfaits",
  "Cakes & Desserts",
];
const categoryModal = document.getElementById("categoryModal");
function refreshCategoryControls() {
  const filter = document.getElementById("productCategory"),
    form = document.getElementById("pCategory"),
    currentFilter = filter.value,
    currentForm = form.value;
  filter.innerHTML =
    '<option value="All">All categories</option>' +
    categories.map((c) => `<option value="${c}">${c}</option>`).join("");
  form.innerHTML = categories
    .map((c) => `<option value="${c}">${c}</option>`)
    .join("");
  if (categories.includes(currentFilter)) filter.value = currentFilter;
  if (categories.includes(currentForm)) form.value = currentForm;
}
function renderCategoryList() {
  const host = document.getElementById("categoryList");
  host.innerHTML =
    categories
      .map(
        (c, i) =>
          `<div class="category-item"><span>${c}</span><div><button class="text-action edit-category" data-index="${i}">Rename</button><button class="text-action archive-category" data-index="${i}">Remove</button></div></div>`,
      )
      .join("") || '<p class="muted">No categories created yet.</p>';
}
function openCategoryManager() {
  renderCategoryList();
  categoryModal.hidden = false;
  document.getElementById("newCategoryName").value = "";
}
function closeCategoryManager() {
  categoryModal.hidden = true;
}
document
  .getElementById("manageCategories")
  .addEventListener("click", openCategoryManager);
document
  .getElementById("closeCategories")
  .addEventListener("click", closeCategoryManager);
document
  .getElementById("doneCategories")
  .addEventListener("click", closeCategoryManager);
categoryModal.addEventListener("click", (e) => {
  if (e.target === categoryModal) closeCategoryManager();
});
document.getElementById("createCategory").addEventListener("click", () => {
  const input = document.getElementById("newCategoryName"),
    name = input.value.trim();
  if (!name) {
    note("Enter a category name.");
    return;
  }
  if (categories.some((c) => c.toLowerCase() === name.toLowerCase())) {
    note("That category already exists.");
    return;
  }
  categories.push(name);
  refreshCategoryControls();
  renderCategoryList();
  input.value = "";
      note("Category created.");
});
document.getElementById("categoryList").addEventListener("click", (e) => {
  const rename = e.target.closest(".edit-category"),
    remove = e.target.closest(".archive-category");
  if (rename) {
    const i = Number(rename.dataset.index),
      next = prompt("Rename category:", categories[i]);
    if (next === null) return;
    const name = next.trim();
    if (!name) return;
    if (
      categories.some(
        (c, j) => j !== i && c.toLowerCase() === name.toLowerCase(),
      )
    ) {
      note("A category with that name already exists.");
      return;
    }
    const old = categories[i];
    categories[i] = name;
    document.querySelectorAll("#productsTable tbody tr").forEach((r) => {
      if (r.dataset.category === old) {
        r.dataset.category = name;
        r.children[1].textContent = name;
      }
    });
    refreshCategoryControls();
    renderCategoryList();
    filterProducts();
    note("Category renamed.");
  }
  if (remove) {
    const i = Number(remove.dataset.index),
      name = categories[i],
      used = [...document.querySelectorAll("#productsTable tbody tr")].some(
        (r) => r.dataset.category === name,
      );
    if (used) {
      note(
        "This category is assigned to products. Rename it or reassign those products before removing it.",
      );
      return;
    }
    if (confirm(`Remove "${name}"?`)) {
      categories.splice(i, 1);
      refreshCategoryControls();
      renderCategoryList();
      filterProducts();
      note("Category removed.");
    }
  }
});
refreshCategoryControls();

// Products & Catalogue: backend-only for authorized staff.
const productModal = document.getElementById("productModal");
let editingProductRow = null,
  productTab = "All",
  catalogueDatabaseReady = false;
let nextProductId = 5;
function generateProductId() {
  return "FRV-P" + String(nextProductId++).padStart(5, "0");
}
const productRecords = [];
function variantRowMarkup(v = {}) {
  return `<tr><td><input placeholder="e.g. 1 L tub" value="${escAcademy(v.measurement || v.name || "")}"></td><td><input type="number" min="0" placeholder="Selling price" value="${v.price ?? ""}"></td><td><input type="number" min="0" placeholder="Unit cost" value="${v.cost ?? ""}"></td><td><input placeholder="SKU" value="${escAcademy(v.sku || "")}"></td><td><select aria-label="Variant availability"><option ${!v.availability || v.availability === "Available" ? "selected" : ""}>Available</option><option ${v.availability === "Unavailable" ? "selected" : ""}>Unavailable</option></select></td><td><label class="variant-preorder-toggle"><input type="checkbox" ${v.preorderEnabled ? "checked" : ""}> Enabled</label></td><td><button class="remove-variant" title="Remove" type="button">×</button></td></tr>`;
}
function readSeedProducts() {
  return [];
}
function renderProductRecords() {
  const body = document.querySelector("#productsTable tbody");
  body.innerHTML = productRecords
    .map((p) => {
      const prices = p.variants
          .map((v) => Number(v.price) || 0)
          .filter((v) => v > 0),
        priceText = prices.length
          ? "₦" +
            Math.min(...prices).toLocaleString("en-NG") +
            (Math.min(...prices) !== Math.max(...prices)
              ? " – ₦" + Math.max(...prices).toLocaleString("en-NG")
              : "")
          : "₦ —";
      return `<tr data-product-id="${escAcademy(p.id)}" data-status="${escAcademy(p.status)}" data-category="${escAcademy(p.category)}" data-availability="${p.variants.some((v) => v.availability === "Available") ? "Available" : "Unavailable"}"><td><div class="product-name"><span class="product-emoji ice">🍦</span><span><strong>${escAcademy(p.name)}</strong><small>${escAcademy(p.id)}${p.sku ? " · " + escAcademy(p.sku) : ""}</small></span></div></td><td>${escAcademy(p.category)}</td><td>${p.variants.length} variant${p.variants.length === 1 ? "" : "s"}</td><td class="money">${priceText}</td><td><span class="avail ${p.variants.some((v) => v.availability === "Available") ? "" : "off"}"><i></i> ${p.variants.some((v) => v.availability === "Available") ? "Available" : "Unavailable"}</span></td><td><span class="pill ${p.status === "Published" ? "paid" : "pending"}">${escAcademy(p.status)}</span></td><td><button class="text-action edit-product" type="button">Edit</button> <button class="text-action delete-product" type="button">Delete</button></td></tr>`;
    })
    .join("");
  document.getElementById("productTotal").textContent = productRecords.filter(
    (p) => p.status === "Published",
  ).length;
  document.getElementById("productCount").textContent =
    `Showing ${productRecords.length} product${productRecords.length === 1 ? "" : "s"}`;
}
function persistProducts() {
  note("Product changes must be saved through the connected database.");
  return false;
}
function openProductModal(row = null) {
  editingProductRow = row;
  const id = row?.dataset.productId,
    record = productRecords.find((p) => p.id === id);
  document.getElementById("modalTitle").textContent = row
    ? "Edit product"
    : "Add product";
  document.getElementById("pName").value = record?.name || "";
  document.getElementById("pId").value =
    record?.id || (window.pendingProductId = generateProductId());
  document.getElementById("pCategory").value = record?.category || "Ice Cream";
  document.getElementById("pSku").value = record?.sku || "";
  document.getElementById("pPublish").value = record?.status || "Published";
  document.getElementById("pDescription").value = record?.description || "";
  document.getElementById("pImage").value = "";
  document.getElementById("imageName").textContent =
    record?.imageName || "No image selected";
  document.getElementById("variantRows").innerHTML = (
    record?.variants?.length
      ? record.variants
      : [{ name: "", measurement: "", price: "", cost: "", sku: "" }]
  )
    .map(variantRowMarkup)
    .join("");
  productModal.hidden = false;
  document.getElementById("pName").focus();
}
function closeProductModal() {
  productModal.hidden = true;
}
document
  .getElementById("addProduct")
  .addEventListener("click", () => openProductModal());
document
  .querySelector("#productsTable tbody")
  .addEventListener("click", async (e) => {
    const deleteBtn = e.target.closest(".delete-product");
    if (deleteBtn) {
      e.stopPropagation();
      if (deleteBtn.dataset.confirmDelete !== "true") {
        deleteBtn.dataset.confirmDelete = "true";
        deleteBtn.textContent = "Confirm delete";
        return;
      }
      const row = deleteBtn.closest("tr"),
        id = row.dataset.productId,
        product = productRecords.find((p) => p.id === id);
      if (!product) return;
      if (catalogueDatabaseReady) {
        const { error } = await window.froventaSupabase.rpc("staff_archive_product", {
          p_product_code: product.id,
        });
        if (error) {
          note("Could not archive this product. Check your staff role and connection.");
          deleteBtn.dataset.confirmDelete = "false";
          deleteBtn.textContent = "Delete";
          return;
        }
        await loadDatabaseProducts();
        filterProducts();
        note(`${product.name} archived from the catalogue.`);
        return;
      }
      note("The catalogue database is not connected. No product was changed.");
      return;
    }
    const btn = e.target.closest(".edit-product");
    if (btn) {
      e.stopPropagation();
      openProductModal(btn.closest("tr"));
    }
  });
document
  .getElementById("closeProduct")
  .addEventListener("click", closeProductModal);
document
  .getElementById("cancelProduct")
  .addEventListener("click", closeProductModal);
productModal.addEventListener("click", (e) => {
  if (e.target === productModal) closeProductModal();
});
document
  .getElementById("addVariant")
  .addEventListener("click", () =>
    document
      .getElementById("variantRows")
      .insertAdjacentHTML("beforeend", variantRowMarkup()),
  );
document.getElementById("variantRows").addEventListener("click", (e) => {
  if (e.target.classList.contains("remove-variant")) {
    const rows = document.querySelectorAll("#variantRows tr");
    if (rows.length > 1) e.target.closest("tr").remove();
    else note("A product needs at least one variant row.");
  }
});
document.getElementById("pImage").addEventListener("change", (e) => {
  document.getElementById("imageName").textContent =
    e.target.files[0]?.name || "No image selected";
});
document.getElementById("saveProduct").addEventListener("click", async () => {
  const name = document.getElementById("pName").value.trim(),
    sku = document.getElementById("pSku").value.trim(),
    productId = document.getElementById("pId").value,
    category = document.getElementById("pCategory").value,
    status = document.getElementById("pPublish").value;
  const variants = [...document.querySelectorAll("#variantRows tr")]
    .map((r) => {
      const a = r.querySelectorAll("input");
      return {
        name: a[0].value.trim(),
        measurement: a[0].value.trim(),
        price: Number(a[1].value),
        cost: Number(a[2].value),
        sku: a[3].value.trim(),
        availability: r.querySelector("select")?.value || "Available",
        preorderEnabled: !!r.querySelector("input[type=checkbox]")?.checked,
      };
    })
    .filter((v) => v.measurement);
  if (!name) {
    note("Enter a product name.");
    return;
  }
  if (!variants.length) {
    note("Add at least one product size or measurement.");
    return;
  }
  if (
    variants.some(
      (v) =>
        !Number.isFinite(v.price) ||
        v.price < 0 ||
        !Number.isFinite(v.cost) ||
        v.cost < 0,
    )
  ) {
    note("Enter valid selling prices and unit costs for every variant.");
    return;
  }
  const existing = productRecords.find((p) => p.id === productId),
    file = document.getElementById("pImage").files[0];
  let imageUrl = existing?.imageUrl || "",
    imageName = existing?.imageName || "";
  if (file) {
    if (file.size > 1500000) {
      note("Product image must be 1.5 MB or smaller.");
      return;
    }
    if (catalogueDatabaseReady) {
      const ext = (file.name.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
      const path = `${productId}/${Date.now()}.${ext}`;
      const { error: uploadError } = await window.froventaSupabase.storage
        .from("product-images")
        .upload(path, file, { upsert: true, contentType: file.type });
      if (uploadError) {
        note("Could not upload the product image. Check your connection and staff access.");
        return;
      }
      imageUrl = window.froventaSupabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    } else {
      note("Connect the catalogue database before uploading product images.");
      return;
    }
    imageName = file.name;
  }
  if (status === "Published" && !imageUrl) {
    note("A front image is required before publishing.");
    return;
  }
  const record = {
    id: productId,
    name,
    sku,
    category,
    description: document.getElementById("pDescription").value.trim(),
    status,
    availability: variants.some((v) => v.availability === "Available")
      ? "Available"
      : "Unavailable",
    variants,
    imageUrl,
    imageName,
    updatedAt: new Date().toISOString(),
  };
  if (catalogueDatabaseReady) {
    const { error } = await window.froventaSupabase.rpc("staff_save_product", {
      p_product_code: productId,
      p_name: name,
      p_product_sku: sku,
      p_category: category,
      p_description: record.description,
      p_publication_status: status.toLowerCase(),
      p_image_url: imageUrl,
      p_variants: variants.map((v) => ({
        measurement: v.measurement,
        sku: v.sku,
        price: v.price,
        cost: v.cost,
        availability: v.availability,
        preorderEnabled: v.preorderEnabled,
      })),
    });
    if (error) {
      note("Could not save this product to Supabase. Check the migration and staff access.");
      return;
    }
    await loadDatabaseProducts();
    renderProductRecords();
    closeProductModal();
    filterProducts();
    variants.forEach((v) => {
      masterVariantPrices[name + "|" + v.name] = { cost: v.cost, selling: v.price };
    });
    refreshStockInProductOptions();
    note("Product and variants saved to Supabase.");
    return;
  }
  note("The catalogue database is not connected. No product was saved.");
});

async function loadDatabaseProducts() {
  let { data, error } = await window.froventaSupabase.rpc("staff_catalogue_list");
  if (error) ({ data, error } = await window.froventaSupabase.rpc("staff_order_catalogue"));
  if (error || !Array.isArray(data)) {
    note("Could not load the database catalogue. No browser copy was used.");
    return false;
  }
  productRecords.splice(0, productRecords.length, ...data.map((p) => ({
    ...p,
    variants: Array.isArray(p.variants) ? p.variants.map((v) => ({ ...v })) : [],
    imageName: p.imageUrl ? "Saved product image" : "No image selected",
  })));
  categories = [...new Set([...categories, ...productRecords.map((p) => p.category).filter(Boolean)])];
  refreshCategoryControls();
  catalogueDatabaseReady = true;
  renderProductRecords();
  return true;
}

window.addEventListener("froventa:staff-ready", async () => {
  if (!window.froventaSupabase) return;
  catalogueDatabaseReady = true;
  productRecords.splice(0, productRecords.length);
  renderProductRecords();
  const loaded = await loadDatabaseProducts();
  if (loaded) {
    nextProductId = Math.max(5, ...productRecords.map((p) => Number(String(p.id).match(/(\d+)$/)?.[1] || 0) + 1));
    productRecords.forEach((p) => p.variants.forEach((v) => {
      masterVariantPrices[p.name + "|" + v.name] = { cost: v.cost, selling: v.price };
    }));
    filterProducts();
    refreshStockInProductOptions();
    await loadDatabaseInventory();
    await loadPurchaseRecords();
  }
});
renderProductRecords();
function filterProducts() {
  const q = document.getElementById("productSearch").value.toLowerCase(),
    cat = document.getElementById("productCategory").value,
    avail = document.getElementById("productStatus").value;
  let n = 0;
  document.querySelectorAll("#productsTable tbody tr").forEach((row) => {
    const show =
      (productTab === "All" || row.dataset.status === productTab) &&
      (!q || row.innerText.toLowerCase().includes(q)) &&
      (cat === "All" || row.dataset.category === cat) &&
      (avail === "All" || row.dataset.availability === avail);
    row.hidden = !show;
    if (show) n++;
  });
  document.getElementById("productCount").textContent =
    `Showing ${n} product${n === 1 ? "" : "s"}`;
}
["productSearch", "productCategory", "productStatus"].forEach((id) =>
  document.getElementById(id).addEventListener("input", filterProducts),
);
document.querySelectorAll("[data-product-filter]").forEach((btn) =>
  btn.addEventListener("click", () => {
    productTab = btn.dataset.productFilter;
    document
      .querySelectorAll("[data-product-filter]")
      .forEach((b) => b.classList.toggle("selected", b === btn));
    filterProducts();
  }),
);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    const product = document.getElementById("productModal");
    const category = document.getElementById("categoryModal");
    if (!product.hidden) product.hidden = true;
    if (!category.hidden) category.hidden = true;
  }
});

// Inventory & Purchases — local-only preview interactions
let inventoryTab = "Current Stock",
  purchaseSequence = 13;
const moneyFmt = (n) =>
  "₦" + Math.max(0, Math.round(n)).toLocaleString("en-NG");
const inventoryHistoryKey = "froventaInventoryHistory_v1";
const inventoryAuditKey = "froventaInventoryAudit_v2";
let inventoryAudit = [];
let inventoryAuditSequence = 0;
function persistInventoryAudit() {
  // Inventory movements are written by the authorized database functions.
}
function auditInventory(entry) {
  inventoryAudit.unshift({
    ...entry,
    sequence: ++inventoryAuditSequence,
    id:
      entry.id ||
      "MOV-" +
        Date.now().toString(36).toUpperCase() +
        "-" +
        inventoryAuditSequence,
    at: entry.at || new Date().toISOString(),
    actor: "Local administrator",
  });
  persistInventoryAudit();
}
function saveInventoryHistory() {
  // History is read from purchase and movement tables in Supabase.
}
function restoreInventoryHistory() {
  document.getElementById("purchaseRows").replaceChildren();
  document.getElementById("adjustmentRows").replaceChildren();
  document.getElementById("movementRows").replaceChildren();
}
restoreInventoryHistory();
function inventoryRows() {
  return [...document.querySelectorAll("#stockTable tbody tr")];
}
const inventoryStorageKey = "froventaInventoryBalances_v1";
function saveInventorySnapshot() {
  // Supabase inventory rows are authoritative.
}
function restoreInventorySnapshot() {
  document.querySelector("#stockTable tbody").replaceChildren();
}
restoreInventorySnapshot();
async function loadDatabaseInventory() {
  if (!window.froventaSupabase) return false;
  let { data, error } = await window.froventaSupabase.rpc("staff_inventory_snapshot");
  if (error) ({ data, error } = await window.froventaSupabase.rpc("staff_order_inventory"));
  if (error || !Array.isArray(data)) {
    note("Could not load current inventory from Supabase.");
    return false;
  }
  const body = document.querySelector("#stockTable tbody");
  body.innerHTML = data.map((x) => `<tr data-product="${escAcademy(x.product)}" data-variant="${escAcademy(x.variant)}" data-variant-id="${escAcademy(x.variant_id)}" data-onhand="${Number(x.on_hand)||0}" data-reserved="${Number(x.reserved)||0}" data-min="${Number(x.minimum_stock)||0}" data-cost="${Number(x.unit_cost_ngn)||0}"><td><strong>${escAcademy(x.product)}</strong><small class="cell-sub">${escAcademy(x.variant)}</small></td><td>${escAcademy(x.product_id||"")}</td><td>${Number(x.on_hand)||0}</td><td>${Number(x.reserved)||0}</td><td>${Number(x.available)||0}</td><td><span class="min-stock-value">${Number(x.minimum_stock)||0}</span> <button class="edit-min-stock" type="button" title="Edit minimum stock" aria-label="Edit minimum stock">Edit</button></td><td class="money">${moneyFmt(Number(x.unit_cost_ngn)||0)}</td><td class="money">${moneyFmt((Number(x.on_hand)||0)*(Number(x.unit_cost_ngn)||0))}</td></tr>`).join("");
  updateInventoryMetrics();
  filterInventory();
  refreshStockInProductOptions();
  refreshReservationProducts();
  return true;
}
function updateInventoryMetrics() {
  const rows = inventoryRows();
  let low = 0,
    out = 0,
    value = 0,
    negative = 0;
  rows.forEach((r) => {
    const on = Number(r.dataset.onhand),
      min = Number(r.dataset.min),
      cost = Number(r.dataset.cost);
    if (on < 0) negative++;
    if (on === 0) out++;
    else if (on - Number(r.dataset.reserved) <= min) low++;
    value += Math.max(0, on) * cost;
  });
  const neg = document.getElementById("negativeStockCount");
  if (neg) neg.textContent = negative;
  document.getElementById("trackedVariants").textContent = rows.length;
  document.getElementById("lowStockCount").textContent = low;
  document.getElementById("outStockCount").textContent = out;
  document.getElementById("stockValue").textContent = moneyFmt(value);
}
function filterInventory() {
  const q = document.getElementById("inventorySearch").value.toLowerCase(),
    level = document.getElementById("inventoryStockFilter").value;
  let n = 0;
  inventoryRows().forEach((r) => {
    const on = Number(r.dataset.onhand),
      available = on - Number(r.dataset.reserved),
      min = Number(r.dataset.min);
    const low = on > 0 && available <= min,
      out = on === 0;
    const show =
      (!q || r.innerText.toLowerCase().includes(q)) &&
      (level === "All" ||
        (level === "Low stock" && low) ||
        (level === "Out of stock" && out) ||
        (level === "Negative stock" && on < 0));
    r.hidden = !show;
    if (show) n++;
  });
  document.getElementById("stockCount").textContent =
    `Showing ${n} stock record${n === 1 ? "" : "s"}`;
}
document.querySelectorAll("[data-inventory-tab]").forEach((btn) =>
  btn.addEventListener("click", () => {
    inventoryTab = btn.dataset.inventoryTab;
    document
      .querySelectorAll("[data-inventory-tab]")
      .forEach((b) => b.classList.toggle("selected", b === btn));
    [
      "stockPanel",
      "purchasePanel",
      "adjustmentPanel",
      "movementPanel",
      "reservationPanel",
      "reconciliationPanel",
    ].forEach(
      (id, i) =>
        (document.getElementById(id).hidden =
          i !==
          [
            "Current Stock",
            "Purchases",
            "Adjustments",
            "Movements",
            "Reservations",
            "Reconciliation",
          ].indexOf(inventoryTab)),
    );
    if (inventoryTab === "Reconciliation") renderInventoryReconciliation();
  }),
);
document
  .getElementById("inventorySearch")
  .addEventListener("input", filterInventory);
document
  .getElementById("inventoryStockFilter")
  .addEventListener("change", filterInventory);
// Minimum stock thresholds are administrator-managed in this local prototype.
function renderMinimumStockCell(cell, value) {
  cell.innerHTML = `<span class="min-stock-value">${value}</span> <button class="edit-min-stock" type="button" title="Edit minimum stock" aria-label="Edit minimum stock">Edit</button>`;
}
async function saveMinimumStock(row, input) {
  const current = Number(row.dataset.min),
    value = Number(input.value);
  if (!Number.isInteger(value) || value < 0) {
    note("Minimum stock must be a whole number of zero or more.");
    input.focus();
    return;
  }
  const { error } = await window.froventaSupabase.rpc("staff_set_minimum_stock", {
    p_variant_id: row.dataset.variantId,
    p_minimum: value,
  });
  if (error) {
    note("Could not update the minimum stock level in Supabase.");
    input.focus();
    return;
  }
  const cell = input.closest("td");
  row.dataset.min = String(value);
  renderMinimumStockCell(cell, value);
  refreshStockInProductOptions();
  updateInventoryMetrics();
  filterInventory();
  note(
    `Minimum stock updated to ${value} for ${row.dataset.product} · ${row.dataset.variant}.`,
  );
}
document.getElementById("stockTable").addEventListener("click", (e) => {
  const edit = e.target.closest(".edit-min-stock"),
    save = e.target.closest(".save-min-stock"),
    cancel = e.target.closest(".cancel-min-stock");
  if (edit) {
    const row = edit.closest("tr"),
      cell = edit.closest("td"),
      value = Number(row.dataset.min) || 0;
    cell.innerHTML = `<div class="min-stock-editor"><input type="number" min="0" step="1" value="${value}" aria-label="Minimum stock for ${escAcademy(row.dataset.product)} ${escAcademy(row.dataset.variant)}"><button class="save-min-stock" type="button">Save</button><button class="cancel-min-stock" type="button" aria-label="Cancel minimum stock edit">Cancel</button></div>`;
    cell.querySelector("input").focus();
    cell.querySelector("input").select();
    return;
  }
  if (save) {
    saveMinimumStock(
      save.closest("tr"),
      save.closest("td").querySelector("input"),
    );
    return;
  }
  if (cancel) {
    const cell = cancel.closest("td"),
      row = cancel.closest("tr");
    renderMinimumStockCell(cell, Number(row.dataset.min) || 0);
  }
});
document.getElementById("stockTable").addEventListener("keydown", (e) => {
  if (!e.target.matches(".min-stock-editor input")) return;
  if (e.key === "Enter") {
    e.preventDefault();
    saveMinimumStock(e.target.closest("tr"), e.target);
  }
  if (e.key === "Escape") {
    const cell = e.target.closest("td"),
      row = e.target.closest("tr");
    renderMinimumStockCell(cell, Number(row.dataset.min) || 0);
  }
});
function showModal(id) {
  document.getElementById(id).hidden = false;
}
function hideModal(id) {
  document.getElementById(id).hidden = true;
}
// Multi-item Stock In workflow — local-only preview
const stockInItems = [];
const latestPurchaseCostKey = "froventaLatestPurchaseCosts_v1";
let latestPurchaseCosts = {};
function saveLatestPurchaseCosts() {
  // Latest purchase cost is stored on the variant and read from Supabase.
}
const purchaseCostHistoryKey = "froventaPurchaseCostHistory_v1";
let purchaseCostHistory = [];
function savePurchaseCostHistory() {
  // Purchase cost history belongs to purchase_batch_items.
}
const masterVariantPrices = {};
productRecords.forEach((p) =>
  p.variants.forEach((v) => {
    masterVariantPrices[p.name + "|" + v.name] = {
      cost: Number(v.cost) || 0,
      selling: Number(v.price) || 0,
    };
  }),
);
function refreshStockInProductOptions() {
  const select = document.getElementById("stockInProduct"),
    previous = select.value,
    opts = [];
  productRecords.forEach((p) =>
    p.variants.forEach((v) => {
      const label = v.name;
      opts.push({
        value: [p.name, label, p.id, v.cost, v.price, v.variant_id || v.id || ""].join("|"),
        text:
          p.name +
          " · " +
          label +
          (v.measurement ? " (" + v.measurement + ")" : ""),
      });
    }),
  );
  const seen = new Set(opts.map((x) => x.value));
  [...document.querySelectorAll("#stockTable tbody tr")].forEach((r) => {
    const name = r.dataset.product,
      variant = r.dataset.variant,
      id = r.children[1]?.textContent || "",
      key = name + "|" + variant;
    if (!opts.some((o) => o.text === name + " · " + variant)) {
      const cost = Number(r.dataset.cost) || 0;
      opts.push({
        value: [name, variant, id, cost, 0, r.dataset.variantId || ""].join("|"),
        text: name + " · " + variant,
      });
    }
  });
  select.innerHTML = '<option value="" disabled>Select a product or stock record</option>' + opts
    .map(
      (o) =>
        `<option value="${escAcademy(o.value)}">${escAcademy(o.text)}</option>`,
    )
    .join("");
  if (opts.some((o) => o.value === previous)) select.value = previous;
  else select.value = "";
}
function selectedStockProduct() {
  const [name, variant, id, cost, selling, variantId] = document
    .getElementById("stockInProduct")
    .value.split("|");
  return {
    name,
    variant,
    id,
    variantId,
    key: name + "|" + variant,
    cost: Number(cost),
    selling: Number(selling),
  };
}
function openStockIn() {
  editingPurchaseRef = null;
  stockInItems.length = 0;
  renderStockInItems();
  document.getElementById("stockInSupplier").value = "";
  document.getElementById("stockInInvoice").value = "";
  document.getElementById("stockInNote").value = "";
  document.getElementById("stockInDate").value = new Date()
    .toISOString()
    .slice(0, 10);
  const item = selectedStockProduct(),
    saved = masterVariantPrices[item.key] || item;
  document.getElementById("stockInCost").value = Number(
    latestPurchaseCosts[item.key] ?? saved.cost,
  );
  document.getElementById("stockInSelling").value = saved.selling;
  document.getElementById("stockInQty").value = "";
  document.getElementById("inventoryPage").hidden = true;
  document.getElementById("stockInPage").hidden = false;
  document.getElementById("crumb").textContent = "Stock In";
  window.scrollTo(0, 0);
}
function closeStockIn() {
  document.getElementById("stockInPage").hidden = true;
  document.getElementById("inventoryPage").hidden = false;
  document.getElementById("crumb").textContent = "Inventory & Purchases";
}
function renderStockInItems() {
  const body = document.getElementById("stockInItems");
  if (!stockInItems.length)
    body.innerHTML =
      '<tr class="empty-stockin"><td colspan="6">Your selected products will appear here. Add the first item above.</td></tr>';
  else
    body.innerHTML = stockInItems
      .map(
        (item, i) =>
          `<tr data-index="${i}"><td><strong>${item.name}</strong><small class="cell-sub">${item.variant} · ${item.id}</small></td><td><input class="stockin-edit-qty" type="number" min="1" value="${item.qty}"></td><td><input class="stockin-edit-cost" type="number" min="0" value="${item.cost}"></td><td><input class="stockin-edit-selling" type="number" min="0" value="${item.selling}"></td><td class="money stockin-line-total">${moneyFmt(item.qty * item.cost)}</td><td><button class="stockin-remove" data-remove="${i}" title="Remove item">×</button></td></tr>`,
      )
      .join("");
  document.getElementById("stockInItemCount").textContent = stockInItems.length
    ? `${stockInItems.length} product variant${stockInItems.length === 1 ? "" : "s"} added`
    : "No items added yet";
  updateStockInTotals();
}
function updateStockInTotals() {
  const qty = stockInItems.reduce((a, x) => a + x.qty, 0),
    total = stockInItems.reduce((a, x) => a + x.qty * x.cost, 0);
  document.getElementById("stockInProductsTotal").textContent =
    stockInItems.length;
  document.getElementById("stockInQtyTotal").textContent = qty;
  document.getElementById("stockInGrandTotal").textContent = moneyFmt(total);
}
document.getElementById("newPurchase").addEventListener("click", openStockIn);
document
  .getElementById("cancelStockInTop")
  .addEventListener("click", closeStockIn);
document.getElementById("cancelStockIn").addEventListener("click", () => {
  if (!stockInItems.length || confirm("Discard this Stock In transaction?"))
    closeStockIn();
});
document.getElementById("stockInProduct").addEventListener("change", () => {
  const item = selectedStockProduct(),
    saved = masterVariantPrices[item.key] || item;
  document.getElementById("stockInCost").value = Number(
    latestPurchaseCosts[item.key] ?? saved.cost,
  );
  document.getElementById("stockInSelling").value = saved.selling;
});
document.getElementById("addStockInItem").addEventListener("click", () => {
  const item = selectedStockProduct(),
    qty = Number(document.getElementById("stockInQty").value),
    cost = Number(document.getElementById("stockInCost").value),
    selling = Number(document.getElementById("stockInSelling").value);
  if (!item.name || !item.variant) {
    note("Add a product or stock record before creating a Stock In entry.");
    return;
  }
  if (
    !Number.isInteger(qty) ||
    qty < 1 ||
    !Number.isFinite(cost) ||
    cost < 0 ||
    !Number.isFinite(selling) ||
    selling < 0
  ) {
    note("Enter a valid quantity, unit cost and selling price.");
    return;
  }
  if (stockInItems.some((x) => x.key === item.key)) {
    note("This product variant is already on the list. Edit its row instead.");
    return;
  }
  const saved = masterVariantPrices[item.key] || {
    cost: item.cost,
    selling: item.selling,
  };
  stockInItems.push({
    ...item,
    qty,
    cost,
    selling,
    masterCost: saved.cost,
    masterSelling: saved.selling,
  });
  renderStockInItems();
  document.getElementById("stockInQty").value = "";
  note("Added to Stock In. You can add another product.");
});
document.getElementById("stockInItems").addEventListener("input", (e) => {
  const tr = e.target.closest("tr[data-index]");
  if (!tr) return;
  const item = stockInItems[Number(tr.dataset.index)];
  if (e.target.classList.contains("stockin-edit-qty"))
    item.qty = Math.max(1, Math.floor(Number(e.target.value) || 1));
  if (e.target.classList.contains("stockin-edit-cost"))
    item.cost = Math.max(0, Number(e.target.value) || 0);
  if (e.target.classList.contains("stockin-edit-selling"))
    item.selling = Math.max(0, Number(e.target.value) || 0);
  tr.querySelector(".stockin-line-total").textContent = moneyFmt(
    item.qty * item.cost,
  );
  updateStockInTotals();
});
document.getElementById("stockInItems").addEventListener("click", (e) => {
  const b = e.target.closest("[data-remove]");
  if (!b) return;
  stockInItems.splice(Number(b.dataset.remove), 1);
  renderStockInItems();
});
// Purchase lifecycle: Draft -> Received, or Draft -> Cancelled. Only Received changes stock.
let purchaseRecords = [];
let editingPurchaseRef = null;
function purchaseTotal(items) {
  return items.reduce(
    (a, x) => a + (Number(x.qty) || 0) * (Number(x.cost) || 0),
    0,
  );
}
function purchaseSummary(items) {
  return items.map((x) => `${x.name} · ${x.variant} × ${x.qty}`).join("; ");
}
function savePurchaseRecords() {
  // Drafts and received purchases are maintained in Supabase.
}
function renderPurchaseRecords() {
  const body = document.getElementById("purchaseRows");
  if (!purchaseRecords.length) {
    body.innerHTML = '<tr><td colspan="7">No purchase records yet.</td></tr>';
    return;
  }
  body.innerHTML = purchaseRecords
    .slice()
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""))
    .map((r) => {
      const statusClass =
        r.status === "Received"
          ? "paid"
          : r.status === "Draft"
            ? "pending"
            : "cancelled";
      const actions =
        r.status === "Draft"
          ? `<button class="text-action" data-purchase-action="edit" data-ref="${escAcademy(r.ref)}">Edit</button> <button class="text-action" data-purchase-action="receive" data-ref="${escAcademy(r.ref)}">Receive</button> <button class="text-action danger-text" data-purchase-action="cancel" data-ref="${escAcademy(r.ref)}">Cancel</button>`
          : "—";
      return `<tr><td>${escAcademy(r.ref)}</td><td>${escAcademy(r.date)}</td><td>${escAcademy(r.summary || purchaseSummary(r.items || []))}</td><td>${escAcademy(r.supplier)}</td><td class="money">${moneyFmt(r.total || 0)}</td><td><span class="pill ${statusClass}">${escAcademy(r.status)}</span></td><td class="purchase-actions">${actions}</td></tr>`;
    })
    .join("");
}
async function loadPurchaseRecords() {
  if (!window.froventaSupabase) return false;
  const { data, error } = await window.froventaSupabase.rpc("staff_purchase_history");
  if (error || !Array.isArray(data)) {
    note("Could not load purchase history from Supabase.");
    return false;
  }
  purchaseRecords = data.map((r) => {
    const items = (r.items || []).map((x) => ({
      variantId: x.variant_id, product: x.product, name: x.product, variant: x.variant,
      qty: Number(x.quantity), cost: Number(x.unit_cost_ngn), selling: Number(x.selling_price_ngn || 0),
      id: "", key: `${x.product}|${x.variant}`,
    }));
    return {
      ref: r.reference, date: r.date, supplier: r.supplier, invoice: r.invoice,
      note: r.note, status: r.status, items, summary: purchaseSummary(items),
      total: purchaseTotal(items), createdAt: r.date,
    };
  });
  renderPurchaseRecords();
  return true;
}
function collectPurchaseForm() {
  const supplier = document.getElementById("stockInSupplier").value.trim();
  if (!stockInItems.length) {
    note("Add at least one product before saving.");
    return null;
  }
  if (!supplier) {
    note("Select or enter the supplier/source before saving.");
    document.getElementById("stockInSupplier").focus();
    return null;
  }
  const date = document.getElementById("stockInDate").value;
  if (!date) {
    note("Enter the purchase date.");
    return null;
  }
  return {
    date,
    supplier,
    invoice: document.getElementById("stockInInvoice").value.trim(),
    note: document.getElementById("stockInNote").value.trim(),
    items: stockInItems.map((x) => ({ ...x })),
    total: purchaseTotal(stockInItems),
    summary: purchaseSummary(stockInItems),
  };
}
function clearPurchaseForm() {
  stockInItems.length = 0;
  editingPurchaseRef = null;
  renderStockInItems();
}
async function savePurchaseDraft() {
  const data = collectPurchaseForm();
  if (!data) return;
  const lines = data.items.map((item) => ({
    variant_id: item.variantId, quantity: item.qty, unit_cost_ngn: item.cost,
    selling_price_ngn: item.selling,
  }));
  const args = { p_supplier: data.supplier, p_purchased_on: data.date,
    p_invoice_reference: data.invoice, p_note: data.note, p_lines: lines };
  const result = editingPurchaseRef
    ? await window.froventaSupabase.rpc("staff_update_purchase_draft", { p_reference: editingPurchaseRef, ...args })
    : await window.froventaSupabase.rpc("staff_save_purchase_draft", args);
  if (result.error) { note(result.error.message || "Purchase draft could not be saved."); return; }
  const reference = result.data || editingPurchaseRef;
  await loadPurchaseRecords();
  clearPurchaseForm();
  closeStockIn();
  note(`${reference} saved as Draft. Stock has not changed.`);
}
async function applyPurchaseReceipt(record) {
  if (record.status === "Received") {
    note("This purchase has already been received.");
    return;
  }
  if (record.status === "Cancelled") {
    note("A cancelled purchase cannot be received.");
    return;
  }
  if (!record.items?.length) {
    note("This legacy purchase has no item detail and cannot update stock.");
    return;
  }
  const { error } = await window.froventaSupabase.rpc("staff_receive_purchase", { p_reference: record.ref });
  if (error) { note(error.message || "Purchase could not be received."); return; }
  await Promise.all([loadDatabaseInventory(), loadPurchaseRecords()]);
  note(`${record.ref} received. Supabase updated the stock balances and movement ledger.`);
}
document
  .getElementById("saveStockInDraft")
  .addEventListener("click", savePurchaseDraft);
document.getElementById("confirmStockIn").addEventListener("click", async () => {
  const data = collectPurchaseForm();
  if (!data) return;
  const existing = editingPurchaseRef
    ? purchaseRecords.find((r) => r.ref === editingPurchaseRef)
    : null;
  if (existing && existing.status !== "Draft") {
    note("Only a draft purchase can be received from this form.");
    return;
  }
  const args = {
    p_supplier: data.supplier, p_purchased_on: data.date,
    p_invoice_reference: data.invoice, p_note: data.note,
    p_lines: data.items.map((item) => ({ variant_id: item.variantId, quantity: item.qty, unit_cost_ngn: item.cost, selling_price_ngn: item.selling })),
  };
  let reference = editingPurchaseRef;
  if (reference) {
    const updated = await window.froventaSupabase.rpc("staff_update_purchase_draft", { p_reference: reference, ...args });
    if (updated.error) { note(updated.error.message || "Purchase could not be updated."); return; }
  } else {
    const saved = await window.froventaSupabase.rpc("staff_save_purchase_draft", args);
    if (saved.error) { note(saved.error.message || "Purchase could not be saved."); return; }
    reference = saved.data;
  }
  const { error } = await window.froventaSupabase.rpc("staff_receive_purchase", { p_reference: reference });
  if (error) { await loadPurchaseRecords(); note(error.message || "Purchase was saved as Draft, but receiving failed."); return; }
  await Promise.all([loadDatabaseInventory(), loadPurchaseRecords()]);
  clearPurchaseForm();
  closeStockIn();
  note(`${reference} received. Supabase updated the stock balances and movement ledger.`);
});
document.getElementById("purchaseRows").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-purchase-action]");
  if (!btn) return;
  const record = purchaseRecords.find((r) => r.ref === btn.dataset.ref);
  if (!record) return;
  const action = btn.dataset.purchaseAction;
  if (action === "receive") {
    if (
      !confirm(
        `Confirm that purchase ${record.ref} has physically been received? Only confirm after the goods have arrived and been checked.`,
      )
    )
      return;
    applyPurchaseReceipt(record);
  } else if (action === "cancel") {
    if (record.status !== "Draft") {
      note(
        "Only draft purchases can be cancelled. Received purchases require a stock adjustment with a reason.",
      );
      return;
    }
    if (
      !confirm(`Cancel draft purchase ${record.ref}? No stock will be changed.`)
    )
      return;
    window.froventaSupabase.rpc("staff_cancel_purchase", { p_reference: record.ref }).then(async ({ error }) => {
      if (error) { note(error.message || "Draft purchase could not be cancelled."); return; }
      await loadPurchaseRecords();
      note(`${record.ref} cancelled. No stock was added.`);
    });
  } else if (action === "edit") {
    if (record.status !== "Draft") {
      note("Only draft purchases can be edited.");
      return;
    }
    stockInItems.length = 0;
    record.items.forEach((x) => stockInItems.push({ ...x }));
    editingPurchaseRef = record.ref;
    renderStockInItems();
    document.getElementById("stockInSupplier").value = record.supplier;
    document.getElementById("stockInDate").value = record.date;
    document.getElementById("stockInInvoice").value = record.invoice || "";
    document.getElementById("stockInNote").value = record.note || "";
    document.getElementById("inventoryPage").hidden = true;
    document.getElementById("stockInPage").hidden = false;
    document.getElementById("crumb").textContent = "Edit Draft Purchase";
    window.scrollTo(0, 0);
  }
});
loadPurchaseRecords();

// Local preorder reservation ledger. This mirrors the approved lifecycle in the frontend preview.
const reservationStorageKey = "froventaStockReservations_v1";
let stockReservations = [];
function saveReservations() {
  // Preorder offer reservations are maintained by the database transaction.
}
function loadReservations() {
  stockReservations = [];
  renderReservations();
}
function refreshReservationProducts() {
  const select = document.getElementById("reservationProduct"),
    previous = select.value;
  select.innerHTML = inventoryRows()
    .map((r) => {
      const value = [r.dataset.product, r.dataset.variant].join("|");
      return `<option value="${escAcademy(value)}">${escAcademy(r.dataset.product)} · ${escAcademy(r.dataset.variant)} (Available: ${Number(r.dataset.onhand) - Number(r.dataset.reserved)})</option>`;
    })
    .join("");
  if ([...select.options].some((o) => o.value === previous))
    select.value = previous;
  refreshAdjustProductOptions();
}
function refreshAdjustProductOptions() {
  const select = document.getElementById("adjustProduct"),
    previous = select.value,
    options = inventoryRows().map((r) => ({
      value: [r.dataset.product, r.dataset.variant].join("|"),
      label: `${r.dataset.product} · ${r.dataset.variant}`,
    }));
  select.innerHTML = '<option value="" disabled>Select a stock record</option>' +
    options.map((o) => `<option value="${escAcademy(o.value)}">${escAcademy(o.label)}</option>`).join("");
  if (options.some((o) => o.value === previous)) select.value = previous;
  else select.value = "";
}
function renderReservations() {
  const body = document.getElementById("reservationRows");
  if (!stockReservations.length) {
    body.innerHTML = '<tr><td colspan="6">No stock reservations yet.</td></tr>';
    return;
  }
  body.innerHTML = stockReservations
    .slice()
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""))
    .map((r) => {
      const actions =
        r.status === "Reserved"
          ? `<button class="text-action" data-reservation-action="fulfil" data-id="${escAcademy(r.id)}">Fulfil / deduct</button> <button class="text-action danger-text" data-reservation-action="release" data-id="${escAcademy(r.id)}">Release</button>`
          : r.status === "Fulfilled"
            ? `<button class="text-action danger-text" data-reservation-action="restore" data-id="${escAcademy(r.id)}">Restore cancelled order</button>`
            : "—";
      return `<tr><td data-label="Order">${escAcademy(r.orderRef)}</td><td data-label="Product / variant"><strong>${escAcademy(r.product)}</strong><small class="cell-sub">${escAcademy(r.variant)}</small></td><td data-label="Quantity">${r.qty}</td><td data-label="Reserved on">${new Date(r.createdAt).toLocaleString()}</td><td data-label="Status"><span class="pill ${r.status === "Reserved" ? "pending" : r.status === "Fulfilled" ? "paid" : "delivery"}">${r.status}</span></td><td data-label="Actions">${actions}</td></tr>`;
    })
    .join("");
}
function writeInventoryMovement(
  row,
  type,
  qty,
  previous,
  next,
  reference,
  unitCost = Number(row.dataset.cost) || 0,
  details = {},
) {
  const stamp = new Date(),
    date = stamp.toLocaleString();
  const movement = {
    product: row.dataset.product,
    variant: row.dataset.variant,
    type,
    quantity: Number(qty),
    previous: Number(previous),
    next: Number(next),
    reference: String(reference || ""),
    unitCost: Number(unitCost) || 0,
    valueChange: Number(qty) * (Number(unitCost) || 0),
    reason: String(details.reason || ""),
    reservationId: String(details.reservationId || ""),
  };
  auditInventory(movement);
  document
    .getElementById("movementRows")
    .insertAdjacentHTML(
      "afterbegin",
      `<tr><td>${escAcademy(date)}</td><td>${escAcademy(row.dataset.product)} · ${escAcademy(row.dataset.variant)}</td><td>${escAcademy(type)}</td><td>${qty > 0 ? "+" : ""}${qty}</td><td>${previous}</td><td>${next}</td><td>${escAcademy(reference)}</td></tr>`,
    );
}
function updateInventoryRow(row) {
  const on = Number(row.dataset.onhand),
    reserved = Number(row.dataset.reserved),
    cost = Number(row.dataset.cost),
    c = row.children;
  c[2].textContent = on;
  c[3].textContent = reserved;
  c[4].textContent = on - reserved;
  c[7].textContent = moneyFmt(on * cost);
}
// Record opening balances only for stock rows explicitly added by the operator.
function seedOpeningBalanceLedger() {
  const physicalTypes = new Set([
    "Opening balance",
    "Purchase received",
    "Confirmed order deduction",
    "Stock adjustment",
    "Order cancellation stock restoration",
  ]);
  const rows = inventoryRows();
  if (!inventoryAudit.length) {
    document.getElementById("movementRows").innerHTML = "";
  }
  rows.forEach((row) => {
    const exists = inventoryAudit.some(
      (x) =>
        x.product === row.dataset.product &&
        x.variant === row.dataset.variant &&
        physicalTypes.has(x.type),
    );
    const opening = Number(row.dataset.onhand) || 0;
    if (!exists && opening !== 0) {
      const cost = Number(row.dataset.cost) || 0;
      writeInventoryMovement(
        row,
        "Opening balance",
        opening,
        0,
        opening,
        "OPEN-" + (row.children[1]?.textContent || "STOCK"),
        cost,
        { reason: "Opening balance recorded by an operator" },
      );
    }
  });
  if (inventoryAudit.length) {
    saveInventorySnapshot();
    saveInventoryHistory();
  }
}
seedOpeningBalanceLedger();
document.getElementById("createReservation").addEventListener("click", () => {
  note("Reservations are created with a customer offer or confirmed order in Supabase.");
  return;
  const orderRef = document.getElementById("reservationOrderRef").value.trim(),
    [product, variant] = document
      .getElementById("reservationProduct")
      .value.split("|"),
    qty = Number(document.getElementById("reservationQty").value),
    backorder = document.getElementById("reservationBackorder").checked;
  if (!orderRef || !product || !Number.isInteger(qty) || qty < 1) {
    note("Enter an order reference, product and valid quantity.");
    return;
  }
  const row = inventoryRows().find(
    (r) => r.dataset.product === product && r.dataset.variant === variant,
  );
  if (!row) {
    note("The selected stock record could not be found.");
    return;
  }
  if (
    stockReservations.some(
      (r) =>
        r.orderRef.toLowerCase() === orderRef.toLowerCase() &&
        r.product === product &&
        r.variant === variant &&
        r.status === "Reserved",
    )
  ) {
    note("This order already has an active reservation for this variant.");
    return;
  }
  const available = Number(row.dataset.onhand) - Number(row.dataset.reserved);
  if (qty > available && !backorder) {
    note(
      `Only ${available} units are available. A negative-stock reservation requires the confirmed preorder option.`,
    );
    return;
  }
  if (
    qty > available &&
    backorder &&
    !confirm(
      `This reservation is for a confirmed preorder. If the customer accepts, fulfilment will create a negative physical stock balance of ${Math.max(0, qty - available)} units. Continue?`,
    )
  )
    return;
  const previous = Number(row.dataset.onhand),
    nextReserved = Number(row.dataset.reserved) + qty;
  row.dataset.reserved = String(nextReserved);
  updateInventoryRow(row);
  const reservation = {
    id: "RSV-" + Date.now().toString(36).toUpperCase(),
    orderRef,
    product,
    variant,
    qty,
    status: "Reserved",
    backorderApproved: backorder,
    createdAt: new Date().toISOString(),
  };
  stockReservations.unshift(reservation);
  writeInventoryMovement(
    row,
    "Order stock reserved",
    qty,
    previous,
    previous,
    orderRef,
  );
  saveReservations();
  saveInventorySnapshot();
  saveInventoryHistory();
  renderReservations();
  refreshReservationProducts();
  updateInventoryMetrics();
  filterInventory();
  document.getElementById("reservationOrderRef").value = "";
  document.getElementById("reservationQty").value = "";
  document.getElementById("reservationBackorder").checked = false;
  note(
    `${qty} units reserved for ${orderRef}. Available stock has been reduced.`,
  );
});
document.getElementById("reservationRows").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-reservation-action]");
  if (!btn) return;
  const record = stockReservations.find((r) => r.id === btn.dataset.id);
  if (!record || !["Reserved", "Fulfilled"].includes(record.status)) return;
  const row = inventoryRows().find(
    (r) =>
      r.dataset.product === record.product &&
      r.dataset.variant === record.variant,
  );
  if (!row) {
    note("Stock record missing; reservation was not changed.");
    return;
  }
  const action = btn.dataset.reservationAction;
  if (action === "restore") {
    const reason = prompt(
      `Restore stock for cancelled order ${record.orderRef}? Enter the cancellation reason:`,
    );
    if (reason === null) return;
    if (!reason.trim()) {
      note("A cancellation reason is required. No stock was restored.");
      return;
    }
    if (
      !confirm(
        `Restore ${record.qty} units to ${record.product} · ${record.variant}? Only do this when the order is cancelled and the goods are resellable.`,
      )
    )
      return;
    const previous = Number(row.dataset.onhand);
    row.dataset.onhand = String(previous + record.qty);
    record.status = "Restored";
    record.completedAt = new Date().toISOString();
    record.restoreReason = reason.trim();
    writeInventoryMovement(
      row,
      "Order cancellation stock restoration",
      record.qty,
      previous,
      previous + record.qty,
      record.orderRef,
      Number(row.dataset.cost) || 0,
      { reason: record.restoreReason, reservationId: record.id },
    );
  } else if (action === "fulfil") {
    if (record.status !== "Reserved") return;
    if (
      !confirm(
        `Confirm customer acceptance for ${record.orderRef} and deduct ${record.qty} units from stock?`,
      )
    )
      return;
    const previous = Number(row.dataset.onhand);
    if (
      Number(row.dataset.reserved) < record.qty ||
      (!record.backorderApproved && previous < record.qty)
    ) {
      note(
        "Stock reservation is inconsistent or has no approved backorder. No deduction was made.",
      );
      return;
    }
    row.dataset.onhand = String(previous - record.qty);
    row.dataset.reserved = String(Number(row.dataset.reserved) - record.qty);
    record.status = "Fulfilled";
    record.completedAt = new Date().toISOString();
    writeInventoryMovement(
      row,
      "Confirmed order deduction",
      -record.qty,
      previous,
      previous - record.qty,
      record.orderRef,
    );
  } else if (action === "release") {
    if (record.status !== "Reserved") return;
    if (
      !confirm(
        `Release ${record.qty} reserved units for ${record.orderRef}? Use this when an offer is declined or expires.`,
      )
    )
      return;
    const previous = Number(row.dataset.onhand);
    if (Number(row.dataset.reserved) < record.qty) {
      note("Reserved balance is inconsistent. No release was made.");
      return;
    }
    row.dataset.reserved = String(Number(row.dataset.reserved) - record.qty);
    record.status = "Released";
    record.completedAt = new Date().toISOString();
    writeInventoryMovement(
      row,
      "Order reservation released",
      -record.qty,
      previous,
      previous,
      record.orderRef,
    );
  }
  updateInventoryRow(row);
  saveReservations();
  saveInventorySnapshot();
  saveInventoryHistory();
  renderReservations();
  refreshReservationProducts();
  updateInventoryMetrics();
  filterInventory();
  note(
    action === "fulfil"
      ? "Reservation converted to a stock deduction."
      : "Reserved stock released back to available stock.",
  );
});
loadReservations();
refreshReservationProducts();
// Reconcile offer expiry and customer responses only after the inventory reservation ledger is loaded.
expireLocalOffers();
reconcileCustomerPreorderResponses();
window.addEventListener("focus", () => {
  expireLocalOffers();
  reconcileCustomerPreorderResponses();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    expireLocalOffers();
    reconcileCustomerPreorderResponses();
  }
});
document
  .getElementById("newAdjustment")
  .addEventListener("click", () => showModal("adjustmentModal"));
document
  .getElementById("closeAdjustment")
  .addEventListener("click", () => hideModal("adjustmentModal"));
document
  .getElementById("cancelAdjustment")
  .addEventListener("click", () => hideModal("adjustmentModal"));
document.getElementById("adjustmentModal").addEventListener("click", (e) => {
  if (e.target.id === "adjustmentModal") hideModal("adjustmentModal");
});
document.getElementById("saveAdjustment").addEventListener("click", async () => {
  const [name, variant] = document
      .getElementById("adjustProduct")
      .value.split("|"),
    qty = Number(document.getElementById("adjustQty").value),
    reason = document.getElementById("adjustReason").value.trim(),
    type = document.getElementById("adjustType").value;
  if (!name || !variant) {
    note("Add or receive a stock record before making an adjustment.");
    return;
  }
  if (!Number.isInteger(qty) || qty < 1 || !reason) {
    note("Enter a valid quantity and a reason for the adjustment.");
    return;
  }
  const row = inventoryRows().find(
    (r) => r.dataset.product === name && r.dataset.variant === variant,
  );
  if (!row) {
    note("Stock record not found.");
    return;
  }
  const delta = type === "add" ? qty : -qty,
    next = Number(row.dataset.onhand) + delta;
  if (next < 0 || next < Number(row.dataset.reserved)) {
    note("Adjustment cannot create negative physical stock.");
    return;
  }
  const { error } = await window.froventaSupabase.rpc("staff_adjust_inventory", {
    p_variant_id: row.dataset.variantId, p_delta: delta, p_reason: reason,
  });
  if (error) { note(error.message || "Inventory adjustment was not saved."); return; }
  await loadDatabaseInventory();
  document.getElementById("adjustQty").value = "";
  document.getElementById("adjustReason").value = "";
  hideModal("adjustmentModal");
  note("Stock adjustment and reason were recorded in Supabase.");
});
function renderInventoryReconciliation() {
  const rows = inventoryRows();
  let physical = 0,
    reserved = 0,
    available = 0,
    exceptions = 0;
  const activeReservations = stockReservations.filter(
    (x) => x.status === "Reserved",
  );
  const body = document.getElementById("reconciliationRows");
  const physicalTypes = new Set([
    "Opening balance",
    "Purchase received",
    "Confirmed order deduction",
    "Stock adjustment",
    "Order cancellation stock restoration",
  ]);
  const sortedAudit = inventoryAudit.slice().sort((a, b) => {
    const sa = Number(a.sequence) || 0,
      sb = Number(b.sequence) || 0;
    return sa && sb ? sa - sb : new Date(a.at) - new Date(b.at);
  });
  body.innerHTML =
    rows
      .map((r) => {
        const on = Number(r.dataset.onhand),
          held = Number(r.dataset.reserved),
          avail = on - held,
          cost = Number(r.dataset.cost),
          issues = [];
        physical += on;
        reserved += held;
        available += avail;
        const keyMatch = (x) =>
          x.product === r.dataset.product && x.variant === r.dataset.variant;
        const linked = activeReservations.filter(keyMatch),
          ledgerQty = linked.reduce((n, x) => n + Number(x.qty || 0), 0),
          hasApprovedBackorder = linked.some((x) => x.backorderApproved);
        if (on < 0 && !hasApprovedBackorder)
          issues.push("Negative stock without approved preorder");
        if (held < 0 || Math.abs(held - ledgerQty) > 0.0001)
          issues.push(
            `Reservation ledger mismatch (balance ${held}, active records ${ledgerQty})`,
          );
        if (held > Math.max(0, on) && !hasApprovedBackorder)
          issues.push("Reserved quantity exceeds physical stock");
        if (cost <= 0) issues.push("Missing/zero latest purchase cost");
        const costEntries = purchaseCostHistory
          .filter(keyMatch)
          .sort((a, b) => new Date(a.receivedAt) - new Date(b.receivedAt));
        if (costEntries.length) {
          const lastCost = Number(costEntries[costEntries.length - 1].unitCost);
          if (Math.abs(lastCost - cost) > 0.0001)
            issues.push(
              `Latest cost mismatch (purchase ledger ${lastCost}, stock master ${cost})`,
            );
        }
        const moves = sortedAudit.filter(
          (x) => keyMatch(x) && physicalTypes.has(x.type),
        );
        for (let i = 1; i < moves.length; i++) {
          if (
            Math.abs(Number(moves[i].previous) - Number(moves[i - 1].next)) >
            0.0001
          ) {
            issues.push(
              `Movement chain gap at ${moves[i].reference || moves[i].type}`,
            );
            break;
          }
        }
        if (!moves.length && (on !== 0 || held !== 0))
          issues.push("No physical movement ledger for a non-zero balance");
        if (moves.length) {
          if (
            moves[0].type !== "Opening balance" &&
            Math.abs(Number(moves[0].previous)) > 0.0001
          )
            issues.push("Opening balance is not documented");
          const last = Number(moves[moves.length - 1].next);
          if (Math.abs(last - on) > 0.0001)
            issues.push(
              `Movement ledger balance ${last} differs from current stock ${on}`,
            );
        }
        const invalidMoves = sortedAudit.filter(
          (x) =>
            keyMatch(x) &&
            physicalTypes.has(x.type) &&
            Math.abs(Number(x.next) - Number(x.previous) - Number(x.quantity)) >
              0.0001,
        );
        if (invalidMoves.length)
          issues.push("Movement quantity does not match balance change");
        const receivedLines = purchaseRecords
          .filter((x) => x.status === "Received")
          .flatMap((x) => (x.items || []).map((item) => ({ record: x, item })));
        receivedLines
          .filter((x) =>
            keyMatch({ product: x.item.name, variant: x.item.variant }),
          )
          .forEach(({ record, item }) => {
            const found = purchaseCostHistory.some(
              (h) =>
                h.purchaseRef === record.ref &&
                h.product === item.name &&
                h.variant === item.variant &&
                Number(h.quantity) === Number(item.qty) &&
                Math.abs(Number(h.unitCost) - Number(item.cost)) < 0.0001,
            );
            if (!found)
              issues.push(`Missing purchase-cost history for ${record.ref}`);
            const movementFound = inventoryAudit.some(
              (a) =>
                a.type === "Purchase received" &&
                a.reference === record.ref &&
                keyMatch(a),
            );
            if (!movementFound)
              issues.push(`Missing receipt movement for ${record.ref}`);
          });
        if (issues.length) exceptions++;
        return `<tr><td data-label="Product / variant"><strong>${escAcademy(r.dataset.product)}</strong><small class="cell-sub">${escAcademy(r.dataset.variant)}</small></td><td data-label="On hand">${on}</td><td data-label="Reserved">${held}</td><td data-label="Available">${avail}</td><td data-label="Latest cost">${moneyFmt(cost)}</td><td data-label="Stock value">${moneyFmt(on * cost)}</td><td data-label="Review">${issues.length ? `<span class="orange-text">${escAcademy(issues.join("; "))}</span>` : "OK"}</td></tr>`;
      })
      .join("") || '<tr><td colspan="7">No inventory records.</td></tr>';
  const orphanMovements = inventoryAudit.filter(
    (x) =>
      x.product &&
      x.variant &&
      !rows.some(
        (r) =>
          r.dataset.product === x.product && r.dataset.variant === x.variant,
      ),
  );
  if (orphanMovements.length) exceptions += orphanMovements.length;
  document.getElementById("reconPhysical").textContent = physical;
  document.getElementById("reconReserved").textContent = reserved;
  document.getElementById("reconAvailable").textContent = available;
  document.getElementById("reconExceptions").textContent = exceptions;
}
document
  .getElementById("exportInventoryAudit")
  .addEventListener("click", () => {
    const rows = [
      ["INVENTORY MOVEMENTS"],
      [
        "Date",
        "Product",
        "Variant",
        "Movement",
        "Quantity",
        "Previous",
        "New balance",
        "Reference",
        "Unit cost",
        "Value change",
        "Reason",
        "Reservation ID",
        "Recorded by",
      ],
      ...inventoryAudit.map((x) => [
        x.at,
        x.product,
        x.variant,
        x.type,
        x.quantity,
        x.previous,
        x.next,
        x.reference,
        x.unitCost,
        x.valueChange,
        x.reason || "",
        x.reservationId || "",
        x.actor,
      ]),
      [],
      ["PURCHASE COST HISTORY"],
      [
        "Received at",
        "Purchase reference",
        "Supplier",
        "Product",
        "Variant",
        "Quantity",
        "Unit cost",
        "Line total",
      ],
      ...purchaseCostHistory.map((x) => [
        x.receivedAt,
        x.purchaseRef,
        x.supplier,
        x.product,
        x.variant,
        x.quantity,
        x.unitCost,
        x.lineTotal,
      ]),
    ];
    const csv = rows
      .map((r) =>
        r.map((v) => '"' + String(v ?? "").replace(/"/g, '""') + '"').join(","),
      )
      .join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "froventa-inventory-audit.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  });
document
  .getElementById("exportInventoryBackup")
  .addEventListener("click", () => {
    const backup = {
      app: "Froventa CMS",
      module: "Products & Inventory",
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      balances: inventoryRows().map((r) => ({
        product: r.dataset.product,
        variant: r.dataset.variant,
        productId: r.children[1]?.textContent || "",
        onHand: Number(r.dataset.onhand) || 0,
        reserved: Number(r.dataset.reserved) || 0,
        min: Number(r.dataset.min) || 0,
        cost: Number(r.dataset.cost) || 0,
      })),
      purchases: purchaseRecords,
      reservations: stockReservations,
      audit: inventoryAudit,
      purchaseCostHistory,
      latestPurchaseCosts,
      adjustmentHistory: document.getElementById("adjustmentRows").innerHTML,
      movementHistory: document.getElementById("movementRows").innerHTML,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json",
      }),
      url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download =
      "froventa-inventory-backup-" +
      new Date().toISOString().slice(0, 10) +
      ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    note("Inventory backup exported. Keep the file somewhere safe.");
  });
refreshStockInProductOptions();
refreshReservationProducts();
updateInventoryMetrics();
filterInventory();

// Payments — local prototype interactions only; no bank or backend connection.
const paymentModal = document.getElementById("paymentModal");
const paymentOrder = document.getElementById("paymentOrder");
const paymentConfirmModal = document.getElementById("paymentConfirmModal");
const paymentRecords = [];
let firstPaymentMinimum = 65;
let pendingPayment = null;
const currentUserRole = "Local operator"; // Real permissions require the authenticated backend.
const isAdmin = false;
const firstPaymentSetting = document.getElementById("firstPaymentSetting");
const firstPaymentMinimumInput = document.getElementById("firstPaymentMinimum");
const editFirstPaymentMinimum = document.getElementById(
  "editFirstPaymentMinimum",
);
const secondPaymentMaximum = document.getElementById("secondPaymentMaximum");
const paymentInstalmentPolicy = document.getElementById(
  "paymentInstalmentPolicy",
);
if (isAdmin) firstPaymentSetting.hidden = false;
function updatePaymentRuleDisplay() {
  const second = 100 - firstPaymentMinimum;
  secondPaymentMaximum.textContent = `${second}%`;
  paymentInstalmentPolicy.innerHTML = `<b>Instalments:</b> First payment minimum is ${firstPaymentMinimum}% of the order total. The second payment automatically adjusts to the remaining percentage (currently ${second}% maximum). The remaining balance is due one day before collection or delivery. Maximum two payments per order.`;
}
updatePaymentRuleDisplay();
if (isAdmin)
  editFirstPaymentMinimum.addEventListener("click", () => {
    if (firstPaymentMinimumInput.disabled) {
      firstPaymentMinimumInput.disabled = false;
      firstPaymentMinimumInput.focus();
      editFirstPaymentMinimum.textContent = "Save";
      note("Admin setting unlocked. Set the minimum first-payment percentage.");
      return;
    }
    const value = Number(firstPaymentMinimumInput.value);
    if (!Number.isInteger(value) || value < 1 || value > 99) {
      note(
        "Enter a whole percentage from 1 to 99 so the second payment retains a positive balance percentage.",
      );
      return;
    }
    const previous = firstPaymentMinimum;
    firstPaymentMinimum = value;
    firstPaymentMinimumInput.disabled = true;
    editFirstPaymentMinimum.textContent = "Edit";
    updatePaymentRuleDisplay();
    note(
      `Admin setting updated from ${previous}% to ${value}%. Second-payment maximum automatically adjusted to ${100 - value}%.`,
    );
  });
function paymentOrderValues() {
  const [ref, customer, total, paid] = paymentOrder.value.split("|");
  return { ref, customer, total: Number(total), paid: Number(paid) };
}
function preparePayment() {
  note("Payment verification is unavailable until its authorized database workflow is connected. No payment was recorded.");
}
document
  .getElementById("recordPayment")
  .addEventListener("click", preparePayment);
document
  .getElementById("closePayment")
  .addEventListener("click", () => (paymentModal.hidden = true));
document
  .getElementById("cancelPayment")
  .addEventListener("click", () => (paymentModal.hidden = true));
paymentOrder.addEventListener("change", () => {
  const o = paymentOrderValues();
  document.getElementById("paymentOrderTotal").value = o.total;
  document.getElementById("paymentPrevious").value = o.paid;
  document.getElementById("paymentStage").value = o.paid > 0 ? "2" : "1";
});
document.getElementById("paymentsTable").addEventListener("click", (e) => {
  if (e.target.closest("[data-verify]")) {
    const ref = e.target.closest("[data-verify]").dataset.verify;
    const found = [...paymentOrder.options].find((x) =>
      x.value.startsWith(ref + "|"),
    );
    if (found) {
      paymentOrder.value = found.value;
      preparePayment();
      document.getElementById("paymentModalTitle").textContent =
        "Payment details · " + ref;
    }
  }
});
function validatePaymentEntry() {
  const o = paymentOrderValues(),
    amount = Number(document.getElementById("paymentAmount").value),
    reference = document.getElementById("paymentReference").value.trim(),
    stage = document.getElementById("paymentStage").value,
    method = document.getElementById("paymentMethod").value,
    date = document.getElementById("paymentDate").value;
  if (!Number.isFinite(amount) || amount <= 0 || !reference || !date) {
    note("Enter a valid amount, transaction reference and payment date.");
    return null;
  }
  if (
    paymentRecords.some(
      (x) => x.reference.toLowerCase() === reference.toLowerCase(),
    )
  ) {
    note("This transaction reference has already been recorded.");
    return null;
  }
  if (stage === "1" && amount < o.total * (firstPaymentMinimum / 100)) {
    note(
      `First payment must be at least ${firstPaymentMinimum}% of the order total.`,
    );
    return null;
  }
  if (stage === "1" && amount > o.total) {
    note("First payment cannot exceed the order total.");
    return null;
  }
  if (stage === "1" && o.paid > 0) {
    note(
      "A first payment is already recorded for this order. Select the second payment stage.",
    );
    return null;
  }
  if (stage === "2" && o.paid < o.total * (firstPaymentMinimum / 100)) {
    note(
      `The first payment must meet the ${firstPaymentMinimum}% minimum before recording the balance.`,
    );
    return null;
  }
  if (stage === "2" && amount > o.total - o.paid) {
    note("The second payment cannot exceed the outstanding balance.");
    return null;
  }
  if (stage === "2" && amount > o.total * ((100 - firstPaymentMinimum) / 100)) {
    note(
      `The second payment cannot exceed ${100 - firstPaymentMinimum}% of the order total. This limit adjusts automatically when Admin changes the first-payment minimum.`,
    );
    return null;
  }
  if (paymentRecords.filter((x) => x.ref === o.ref).length >= 2) {
    note("This order already has two payment entries.");
    return null;
  }
  if (
    stage === "2" &&
    paymentRecords.some((x) => x.ref === o.ref && x.stage === "2")
  ) {
    note("The second payment has already been entered for this order.");
    return null;
  }
  return { o, amount, reference, stage, method, date };
}
document.getElementById("savePayment").addEventListener("click", () => {
  pendingPayment = validatePaymentEntry();
  if (!pendingPayment) return;
  const { o, amount, reference, method, date } = pendingPayment;
  document.getElementById("paymentConfirmSummary").innerHTML =
    `<div><span>Order</span><strong>${o.ref} · ${o.customer}</strong></div><div><span>Amount to record</span><strong>${moneyFmt(amount)}</strong></div><div><span>Transaction reference</span><strong>${reference.replace(/[<>]/g, "")}</strong></div><div><span>Payment method</span><strong>${method}</strong></div><div><span>Payment date</span><strong>${new Date(date).toLocaleString("en-GB")}</strong></div>`;
  document.getElementById("paymentReceiptConfirmed").checked = false;
  document.getElementById("confirmPaymentSave").disabled = true;
  paymentConfirmModal.hidden = false;
});
const receiptCheck = document.getElementById("paymentReceiptConfirmed"),
  confirmPaymentSave = document.getElementById("confirmPaymentSave");
receiptCheck.addEventListener("change", () => {
  confirmPaymentSave.disabled = !receiptCheck.checked;
});
document
  .getElementById("cancelPaymentConfirm")
  .addEventListener("click", () => {
    paymentConfirmModal.hidden = true;
    pendingPayment = null;
  });
confirmPaymentSave.addEventListener("click", () => {
  if (!pendingPayment || !receiptCheck.checked) return;
  paymentConfirmModal.hidden = true;
  paymentModal.hidden = true;
  pendingPayment = null;
  receiptCheck.checked = false;
  note("Payment verification is unavailable until its database workflow is connected. No payment was recorded.");
});
function filterPayments() {
  const q = document.getElementById("paymentSearch").value.toLowerCase(),
    status = document.getElementById("paymentStatus").value;
  let count = 0;
  document.querySelectorAll("#paymentsTable tbody tr").forEach((r) => {
    const ok =
      r.textContent.toLowerCase().includes(q) &&
      (status === "All statuses" || r.dataset.status === status);
    r.hidden = !ok;
    if (ok) count++;
  });
  document.getElementById("paymentCount").textContent =
    `Showing ${count} payment record${count === 1 ? "" : "s"}`;
}
document
  .getElementById("paymentSearch")
  .addEventListener("input", filterPayments);
document
  .getElementById("paymentStatus")
  .addEventListener("change", filterPayments);
document.querySelectorAll("[data-payfilter]").forEach((b) =>
  b.addEventListener("click", () => {
    document
      .querySelectorAll("[data-payfilter]")
      .forEach((x) => x.classList.toggle("selected", x === b));
    document.getElementById("paymentStatus").value =
      b.dataset.payfilter === "All" ? "All statuses" : b.dataset.payfilter;
    filterPayments();
  }),
);

// Customer directory reads account data through a role-checked database function.
let editingCustomerRow = null;
const customerModal = document.getElementById("customerModal"),
  customerDetailModal = document.getElementById("customerDetailModal");
function openCustomerModal(row = null) {
  editingCustomerRow = row;
  document.getElementById("customerModalTitle").textContent = row
    ? "Edit customer"
    : "Add customer";
  document.getElementById("customerName").value = row?.dataset.customer || "";
  document.getElementById("customerPhone").value = row?.dataset.phone || "";
  document.getElementById("customerEmail").value = row?.dataset.email || "";
  document.getElementById("customerNote").value = row?.dataset.note || "";
  customerModal.hidden = false;
}
function closeCustomerModal() {
  customerModal.hidden = true;
  editingCustomerRow = null;
}
function customerRows() {
  return [...document.querySelectorAll("#customersTable tbody tr")];
}
function filterCustomers() {
  const q = document
    .getElementById("customerSearch")
    .value.trim()
    .toLowerCase();
  const type = document.getElementById("customerType").value;
  let visible = 0;
  const rows = customerRows();
  rows
    .sort((a, b) => {
      const mode = document.getElementById("customerSort").value;
      if (mode === "name")
        return a.dataset.customer.localeCompare(b.dataset.customer);
      if (mode === "orders")
        return Number(b.dataset.orders) - Number(a.dataset.orders);
      return (b.dataset.joined || "").localeCompare(a.dataset.joined || "");
    })
    .forEach((row) =>
      document.querySelector("#customersTable tbody").appendChild(row),
    );
  customerRows().forEach((row) => {
    const text = (
      row.dataset.customer +
      " " +
      row.dataset.phone +
      " " +
      row.dataset.email
    ).toLowerCase();
    const repeat = Number(row.dataset.orders) > 1;
    const show =
      (!q || text.includes(q)) &&
      (type === "All" ||
        (type === "Repeat" && repeat) ||
        (type === "New" && !repeat));
    row.hidden = !show;
    if (show) visible++;
  });
  document.getElementById("customerCount").textContent =
    `Showing ${visible} customer${visible === 1 ? "" : "s"}`;
}
["customerSearch", "customerType", "customerSort"].forEach((id) =>
  document.getElementById(id).addEventListener("input", filterCustomers),
);
document
  .getElementById("addCustomer")
  .addEventListener("click", () => note("Customer accounts are created through the public sign-up flow; staff cannot create account records here."));
document
  .getElementById("closeCustomer")
  .addEventListener("click", closeCustomerModal);
document
  .getElementById("cancelCustomer")
  .addEventListener("click", closeCustomerModal);
document.getElementById("saveCustomer").addEventListener("click", () => {
  closeCustomerModal();
  note("Customer account details are managed by the customer. No change was saved.");
});
async function loadCustomerDirectory() {
  const db = window.froventaSupabase;
  if (!db) return;
  const { data, error } = await db.rpc("staff_customer_directory");
  if (error) { note("Customer directory needs migration 011 and an authorized staff role."); return; }
  const body = document.querySelector("#customersTable tbody");
  body.replaceChildren();
  for (const customer of data || []) {
    const row = document.createElement("tr");
    const orders = Number(customer.order_count) || 0;
    const spend = Number(customer.completed_spend_ngn) || 0;
    const last = customer.last_order_at ? new Date(customer.last_order_at).toLocaleDateString("en-NG") : "—";
    row.dataset.customerId = customer.user_id;
    row.dataset.customer = customer.name || "Froventa customer";
    row.dataset.phone = customer.phone || "";
    row.dataset.email = customer.email || "";
    row.dataset.orders = String(orders);
    row.dataset.spend = String(spend);
    row.dataset.last = last;
    row.dataset.joined = customer.created_at || "";
    row.innerHTML = `<td><strong></strong><small class="cell-sub"></small></td><td></td><td></td><td>${orders}</td><td class="money">${moneyFmt(spend)}</td><td>${last}</td><td><span class="pill ${orders > 1 ? "paid" : "pending"}">${orders > 1 ? "Repeat" : "New"}</span></td><td><button class="table-action" data-customer-view>View</button></td>`;
    row.children[0].querySelector("strong").textContent = row.dataset.customer;
    row.children[0].querySelector("small").textContent = `Customer ID · ${customer.user_id}`;
    row.children[1].textContent = row.dataset.phone || "—";
    row.children[2].textContent = row.dataset.email || "—";
    body.append(row);
  }
  document.getElementById("customerTotal").textContent = String(data?.length || 0);
  filterCustomers();
}
document.addEventListener("froventa:staff-ready", loadCustomerDirectory, { once: true });
document.getElementById("customersTable").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-customer-view]");
  if (!btn) return;
  const row = btn.closest("tr");
  document.getElementById("customerDetailName").textContent =
    row.dataset.customer;
  document.getElementById("customerDetailBody").innerHTML =
    `<div class="customer-detail-grid"><div><small>PHONE</small><strong>${row.dataset.phone || "—"}</strong></div><div><small>EMAIL</small><strong>${row.dataset.email || "Not provided"}</strong></div><div><small>TOTAL ORDERS</small><strong>${row.dataset.orders || 0}</strong></div><div><small>COMPLETED PAID ORDERS</small><strong>${moneyFmt(Number(row.dataset.spend) || 0)}</strong></div><div><small>LAST ORDER</small><strong>${row.dataset.last || "—"}</strong></div><div><small>CUSTOMER SINCE</small><strong>${row.dataset.joined ? new Date(row.dataset.joined).toLocaleDateString("en-NG") : "—"}</strong></div></div><div class="customer-detail-actions"><button class="secondary" id="viewCustomerOrders">View orders</button></div><p class="form-hint">Customer profile details are managed by the customer account owner.</p>`;
  customerDetailModal.hidden = false;
  document.getElementById("viewCustomerOrders").addEventListener(
    "click",
    () => {
      customerDetailModal.hidden = true;
      go("Orders & Preorders");
      document.getElementById("orderSearch").value = row.dataset.customer;
      filterOrders();
    },
    { once: true },
  );
});
function closeCustomerDetail() {
  customerDetailModal.hidden = true;
}
document
  .getElementById("closeCustomerDetail")
  .addEventListener("click", closeCustomerDetail);
document
  .getElementById("closeCustomerDetailBottom")
  .addEventListener("click", closeCustomerDetail);
document.getElementById("exportCustomers").addEventListener("click", () => {
  const rows = [
    ["Customer", "Phone", "Email", "Orders", "Total spend", "Last order"],
    ...customerRows()
      .filter((r) => !r.hidden)
      .map((r) => [
        r.dataset.customer,
        r.dataset.phone,
        r.dataset.email,
        r.dataset.orders,
        r.dataset.spend,
        r.dataset.last,
      ]),
  ];
  const csv = rows
    .map((r) =>
      r.map((v) => '"' + String(v ?? "").replace(/"/g, '""') + '"').join(","),
    )
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = "froventa-customers.csv";
  a.click();
  URL.revokeObjectURL(url);
  note("Customer list exported.");
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!customerModal.hidden) closeCustomerModal();
    if (!customerDetailModal.hidden) closeCustomerDetail();
  }
});

// Froventa Academy — local-only application and programme management.
const academyApps = [
  ...document.querySelectorAll("#academyApplicationsTable tbody tr"),
];
let activeAcademyRow = null,
  activeProgrammeKey = null;
const academyAppModal = document.getElementById("academyApplicationModal"),
  academyProgrammeModal = document.getElementById("academyProgrammeModal");
let academyProgrammeData = {};
function escAcademy(v) {
  return String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
function refreshAcademyProgrammeUI() {
  const grid = document.getElementById("academyProgrammeGrid");
  grid.innerHTML =
    Object.values(academyProgrammeData)
      .map(
        (d, i) =>
          `<article class="panel academy-programme-card"><div class="academy-programme-top"><span class="programme-icon ${i % 2 ? "orange" : ""}">${i % 2 ? "◈" : "✧"}</span><span class="pill ${d.publication === "Published" ? "paid" : "pending"}">${escAcademy(d.publication)}</span></div><h2>${escAcademy(d.name)}</h2><p>${escAcademy(d.description || "Programme description has not been added.")}</p><div class="programme-badges"><span class="duration-badge">${escAcademy(d.duration || "Duration to be set by Admin")}</span><span class="programme-badge">Online & Onsite</span></div><div class="programme-meta"><span>Fee display <b>${escAcademy(d.feeMode === "Fixed fee" ? "Fixed fee" : "Quotation")}</b></span><span>Payment <b>${escAcademy(d.payment)}</b></span></div><div class="programme-card-actions"><button class="secondary" data-edit-programme="${escAcademy(d.id)}">Edit programme</button><button class="danger" data-delete-programme="${escAcademy(d.id)}">Delete</button></div></article>`,
      )
      .join("") ||
    '<article class="panel empty"><h2>No programmes yet</h2><p>Create a programme to start receiving applications.</p></article>';
  const f = document.getElementById("academyProgrammeFilter"),
    v = f.value;
  f.innerHTML =
    "<option>All programmes</option>" +
    Object.values(academyProgrammeData)
      .map((d) => `<option>${escAcademy(d.name)}</option>`)
      .join("");
  if ([...f.options].some((o) => o.value === v)) f.value = v;
}
refreshAcademyProgrammeUI();
// Academy tabs: switch between applications and programme settings.
const academyTabButtons = [...document.querySelectorAll("[data-academy-tab]")];
function setAcademyTab(tab) {
  const applications = document.getElementById("academyApplications");
  const programmes = document.getElementById("academyProgrammes");
  applications.hidden = tab !== "applications";
  programmes.hidden = tab !== "programmes";
  academyTabButtons.forEach((button) =>
    button.classList.toggle("selected", button.dataset.academyTab === tab),
  );
}
academyTabButtons.forEach((button) =>
  button.addEventListener("click", () =>
    setAcademyTab(button.dataset.academyTab),
  ),
);
setAcademyTab("applications");
function refreshProgrammeBadges() {
  refreshAcademyProgrammeUI();
}
function openAcademyProgramme(key) {
  activeProgrammeKey = key;
  const d = key
    ? academyProgrammeData[key]
    : {
        name: "",
        description: "",
        duration: "",
        feeMode: "Quotation",
        fee: "",
        payment: "Full payment or registration deposit",
        deposit: "",
        deadline: "Before training begins",
        publication: "Draft",
        terms: "",
      };
  document.getElementById("academyProgrammeTitle").textContent = key
    ? "Edit programme"
    : "Create programme";
  document.getElementById("academyProgrammeName").value = d.name;
  document.getElementById("academyProgrammeDescription").value =
    d.description || "";
  document.getElementById("academyProgrammeDuration").value = d.duration;
  document.getElementById("academyFeeMode").value = d.feeMode;
  document.getElementById("academyFeeAmount").value = d.fee;
  document.getElementById("academyPaymentOption").value = d.payment;
  document.getElementById("academyDeposit").value = d.deposit;
  document.getElementById("academyBalanceDeadline").value = d.deadline;
  document.getElementById("academyPublication").value = d.publication;
  document.getElementById("academyTerms").value = d.terms;
  academyProgrammeModal.hidden = false;
}
document
  .getElementById("academyProgrammeGrid")
  .addEventListener("click", (e) => {
    const edit = e.target.closest("[data-edit-programme]"),
      del = e.target.closest("[data-delete-programme]");
    if (edit) {
      openAcademyProgramme(edit.dataset.editProgramme);
      return;
    }
    if (del) {
      const key = del.dataset.deleteProgramme,
        d = academyProgrammeData[key];
      if (
        !d ||
        !confirm(
          `Delete “${d.name}”? Existing application records retain the programme name.`,
        )
      )
        return;
      note("Academy programme management is unavailable until its database workflow is connected. No programme was deleted.");
    }
  });
document
  .getElementById("createAcademyProgramme")
  .addEventListener("click", () => openAcademyProgramme(null));
function closeAcademyProgramme() {
  academyProgrammeModal.hidden = true;
  activeProgrammeKey = null;
}
document
  .getElementById("closeAcademyProgramme")
  .addEventListener("click", closeAcademyProgramme);
document
  .getElementById("cancelAcademyProgramme")
  .addEventListener("click", closeAcademyProgramme);
document
  .getElementById("saveAcademyProgramme")
  .addEventListener("click", () => {
    closeAcademyProgramme();
    note("Academy programme management is unavailable until its database workflow is connected. No programme was saved.");
    return;
    const name = document.getElementById("academyProgrammeName").value.trim(),
      duration = document
        .getElementById("academyProgrammeDuration")
        .value.trim();
    if (!name) {
      note("Enter a programme name.");
      return;
    }
    if (!duration) {
      note("Set a fixed programme duration before saving.");
      return;
    }
    const key = activeProgrammeKey || "programme_" + Date.now(),
      d = {
        id: key,
        name,
        description: document
          .getElementById("academyProgrammeDescription")
          .value.trim(),
        duration,
        feeMode: document.getElementById("academyFeeMode").value,
        fee: document.getElementById("academyFeeAmount").value,
        payment: document.getElementById("academyPaymentOption").value,
        deposit: document.getElementById("academyDeposit").value.trim(),
        deadline: document.getElementById("academyBalanceDeadline").value,
        publication: document.getElementById("academyPublication").value,
        terms: document.getElementById("academyTerms").value.trim(),
      };
    academyProgrammeData[key] = d;
    refreshAcademyProgrammeUI();
    closeAcademyProgramme();
    note("Programme saved locally.");
  });
document.getElementById("academyFeeMode").addEventListener("change", (e) => {
  const fee = document.getElementById("academyFeeAmount");
  fee.disabled = e.target.value === "Quotation";
  if (fee.disabled) fee.value = "";
});
document.getElementById("academyExport").addEventListener("click", () => {
  const rows = [
    [
      "Applicant",
      "Phone",
      "Email",
      "Programme",
      "Format",
      "Applied",
      "Preferred date",
      "Status",
    ],
    ...academyApps
      .filter((r) => !r.hidden)
      .map((r) => [
        r.dataset.applicant,
        r.dataset.phone,
        r.dataset.email,
        r.dataset.programme,
        r.dataset.format,
        r.dataset.date,
        r.dataset.preferred,
        r.dataset.status,
      ]),
  ];
  const csv = rows
    .map((r) =>
      r.map((v) => '"' + String(v ?? "").replace(/"/g, '""') + '"').join(","),
    )
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = "froventa-academy-applications.csv";
  a.click();
  URL.revokeObjectURL(url);
  note("Academy applications exported.");
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!academyAppModal.hidden) closeAcademyApplication();
    if (!academyProgrammeModal.hidden) closeAcademyProgramme();
  }
});

// Delivery & Pickup — local-only fulfilment management.
const deliveryModal = document.getElementById("fulfilmentModal");
let activeFulfilmentRow = null;
document.querySelectorAll("[data-delivery-tab]").forEach((btn) =>
  btn.addEventListener("click", () => {
    document
      .querySelectorAll("[data-delivery-tab]")
      .forEach((b) => b.classList.toggle("selected", b === btn));
    ["fulfilment", "pricing", "locations"].forEach(
      (k) =>
        (document.getElementById(
          "delivery" + k[0].toUpperCase() + k.slice(1),
        ).hidden = k !== btn.dataset.deliveryTab),
    );
  }),
);
function filterFulfilment() {
  const q = document.getElementById("deliverySearch").value.toLowerCase(),
    m = document.getElementById("deliveryMethod").value,
    st = document.getElementById("deliveryStatus").value;
  document.querySelectorAll("#fulfilmentTable tbody tr").forEach((r) => {
    r.hidden =
      !(
        r.dataset.order.toLowerCase().includes(q) ||
        r.dataset.customer.toLowerCase().includes(q)
      ) ||
      !(m === "All methods" || r.dataset.method === m) ||
      !(st === "All statuses" || r.dataset.status === st);
  });
}
["deliverySearch", "deliveryMethod", "deliveryStatus"].forEach((id) =>
  document.getElementById(id).addEventListener("input", filterFulfilment),
);
document.getElementById("fulfilmentTable").addEventListener("click", (e) => {
  const b = e.target.closest("[data-fulfilment-edit]");
  if (!b) return;
  activeFulfilmentRow = b.closest("tr");
  document.getElementById("fulfilmentModalTitle").textContent =
    activeFulfilmentRow.dataset.order +
    " · " +
    activeFulfilmentRow.dataset.customer;
  document.getElementById("fulfilmentStatusSelect").value =
    activeFulfilmentRow.dataset.status;
  deliveryModal.hidden = false;
});
function closeFulfilment() {
  deliveryModal.hidden = true;
  activeFulfilmentRow = null;
}
document
  .getElementById("closeFulfilment")
  .addEventListener("click", closeFulfilment);
document
  .getElementById("cancelFulfilment")
  .addEventListener("click", closeFulfilment);
document.getElementById("saveFulfilment").addEventListener("click", () => {
  closeFulfilment();
  note("Fulfilment updates are unavailable until their database workflow is connected. No change was saved.");
});
const deliverySettingIds = [
  "dispatchLocation",
  "deliveryBaseFee",
  "deliveryPerKm",
  "deliveryMinFee",
  "deliveryMaxKm",
  "deliveryFreeThreshold",
  "deliveryAdminOverride",
  "deliveryRequireAddress",
];
const deliveryDefaults = {
  dispatchLocation: "Froventa Main Dispatch — Abuja",
  deliveryBaseFee: "1000",
  deliveryPerKm: "250",
  deliveryMinFee: "1500",
  deliveryMaxKm: "25",
  deliveryFreeThreshold: "",
  deliveryAdminOverride: true,
  deliveryRequireAddress: true,
};
function readDeliverySettings() {
  return Object.fromEntries(
    deliverySettingIds.map((id) => {
      const el = document.getElementById(id);
      return [id, el.type === "checkbox" ? el.checked : el.value];
    }),
  );
}
function applyDeliverySettings(data) {
  deliverySettingIds.forEach((id) => {
    const el = document.getElementById(id);
    if (!el || data[id] === undefined) return;
    if (el.type === "checkbox") el.checked = !!data[id];
    else el.value = data[id];
  });
}
async function loadDeliverySettings() {
  const client = window.froventaSupabase;
  if (!client) return;
  const { data, error } = await client.rpc("staff_cms_get_settings", { p_keys: ["delivery"] });
  if (!error && data?.delivery) applyDeliverySettings(data.delivery);
}
document.addEventListener("froventa:staff-ready", loadDeliverySettings, { once: true });
const deliverySaveState = document.getElementById("deliverySaveState");
deliverySettingIds.forEach((id) =>
  document.getElementById(id).addEventListener("input", () => {
    if (deliverySaveState) deliverySaveState.textContent = "Unsaved changes";
  }),
);
document
  .getElementById("saveDeliverySettings")
  .addEventListener("click", async () => {
    const data = readDeliverySettings();
    const client = window.froventaSupabase;
    if (!client) { note("Sign in to save delivery settings."); return; }
    const { error } = await client.rpc("staff_cms_save_settings", { p_values: { delivery: data } });
    if (!error) {
      if (deliverySaveState) deliverySaveState.textContent = "Saved";
      note("Delivery pricing saved.");
    } else note(`Could not save delivery settings: ${error.message}`);
  });
document.getElementById("addPickupLocation").addEventListener("click", () => {
  note("Pickup locations are unavailable until their database workflow is connected. No location was added.");
});
document.getElementById("pickupLocationGrid").addEventListener("click", (e) => {
  if (!e.target.closest("[data-location-edit]")) return;
  note("Pickup locations are unavailable until their database workflow is connected. No change was saved.");
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && deliveryModal && !deliveryModal.hidden)
    closeFulfilment();
});

// General Settings — saved in the CMS database.
(() => {
  const $ = (id) => document.getElementById(id);
  if (!$("generalSettingsPage")) return;
  const defaults = {
    whatsappNumber: "",
    emailOrderReceived: true,
    emailOrderApproved: true,
    staffCustomerMessage: true,
  };
  let cfg = { ...defaults };
  async function load() {
    const client = window.froventaSupabase;
    if (!client) return;
    const { data, error } = await client.rpc("staff_cms_get_settings", { p_keys: ["general"] });
    if (error || !data?.general) return;
    cfg = { ...cfg, ...data.general };
    $("settingsWhatsApp").value = cfg.whatsappNumber || defaults.whatsappNumber;
    $("emailOrderReceived").checked = cfg.emailOrderReceived !== false;
    $("emailOrderApproved").checked = cfg.emailOrderApproved !== false;
    $("staffCustomerMessage").checked = cfg.staffCustomerMessage !== false;
  }
  document.addEventListener("froventa:staff-ready", load, { once: true });
  function read() {
    return {
      whatsappNumber: $("settingsWhatsApp").value.replace(/\D/g, ""),
      emailOrderReceived: $("emailOrderReceived").checked,
      emailOrderApproved: $("emailOrderApproved").checked,
      staffCustomerMessage: $("staffCustomerMessage").checked,
      orderStatuses: [
        "Received",
        "Reviewed",
        "Payment Confirmed & Order Approved",
        "Processing",
        "Ready",
        "Dispatched / Picked Up",
      ],
    };
  }
  $("saveContactSettings").addEventListener("click", async () => {
    const data = read();
    if (!/^234\d{10}$/.test(data.whatsappNumber)) {
      note("Enter a valid Nigerian WhatsApp number with country code.");
      return;
    }
    const client = window.froventaSupabase;
    if (!client) { note("Sign in to save settings."); return; }
    const { error } = await client.rpc("staff_cms_save_settings", { p_values: { general: { ...cfg, ...data } } });
    if (error) { note(`Could not save contact settings: ${error.message}`); return; }
    cfg = { ...cfg, ...data };
    window.dispatchEvent(new Event("froventa:settings-updated"));
    $("contactSettingsState").textContent = "Saved";
    note("WhatsApp contact saved.");
  });
  $("saveNotificationSettings").addEventListener("click", async () => {
    const updated = { ...cfg, ...read() };
    const client = window.froventaSupabase;
    if (!client) { note("Sign in to save settings."); return; }
    const { error } = await client.rpc("staff_cms_save_settings", { p_values: { general: updated } });
    if (error) { note(`Could not save notification settings: ${error.message}`); return; }
    cfg = updated;
    window.dispatchEvent(new Event("froventa:settings-updated"));
    $("notificationSettingsState").textContent = "Saved";
    note("Notification preferences saved.");
  });
  $("goProductsFromSettings").addEventListener("click", () =>
    go("Products & Catalogue"),
  );
})();

// Media Library — file bytes use Supabase Storage; metadata stays in Postgres.
let mediaFiles = [];
let activeMediaId = null;
const mediaGrid = document.getElementById("mediaGrid"),
  mediaDetail = document.getElementById("mediaDetailModal");
function mediaClient() {
  return window.froventaSupabase || null;
}
async function loadMediaFiles() {
  const client = mediaClient();
  if (!client) return;
  const { data, error } = await client.rpc("staff_cms_media_list");
  if (error) {
    note("Media library needs the latest database migration and an administrator account.");
    return;
  }
  mediaFiles = (data || []).map((f) => ({
    ...f,
    kind: f.type === "application/pdf" ? "document" : "image",
    url: client.storage.from("froventa-media").getPublicUrl(f.path).data.publicUrl,
  }));
  renderMedia();
}
function mediaBytes(n) {
  return n < 1024
    ? `${n} B`
    : n < 1048576
      ? `${(n / 1024).toFixed(1)} KB`
      : `${(n / 1048576).toFixed(1)} MB`;
}
function renderMedia() {
  const q = document.getElementById("mediaSearch").value.toLowerCase(),
    type = document.getElementById("mediaType").value;
  const filtered = mediaFiles.filter(
    (f) =>
      (f.name + " " + (f.alt || "")).toLowerCase().includes(q) &&
      (type === "All" ||
        (type === "Images" ? f.kind === "image" : f.kind !== "image")),
  );
  document.getElementById("mediaTotal").textContent = mediaFiles.length;
  document.getElementById("mediaImages").textContent = mediaFiles.filter(
    (f) => f.kind === "image",
  ).length;
  document.getElementById("mediaDocs").textContent = mediaFiles.filter(
    (f) => f.kind !== "image",
  ).length;
  document.getElementById("mediaStorage").textContent = mediaBytes(
    mediaFiles.reduce((n, f) => n + f.size, 0),
  );
  mediaGrid.innerHTML =
    filtered
      .map(
        (f) =>
          `<article class="media-card" data-media-id="${f.id}"><button class="media-thumb" data-media-open="${f.id}">${f.kind === "image" ? `<img src="${f.url}" alt="">` : `<span class="media-file-icon">${f.type === "application/pdf" ? "PDF" : "FILE"}</span>`}</button><div class="media-card-meta"><strong title="${escAcademy(f.name)}">${escAcademy(f.name)}</strong><small>${mediaBytes(f.size)}</small></div><button class="media-view" data-media-open="${f.id}">Details</button></article>`,
      )
      .join("") || '<div class="media-empty">No matching files.</div>';
}
function openMediaDetails(id) {
  const f = mediaFiles.find((x) => x.id === id);
  if (!f) return;
  activeMediaId = id;
  document.getElementById("mediaDetailTitle").textContent = f.name;
  document.getElementById("mediaFileName").value = f.name;
  document.getElementById("mediaAltText").value = f.alt || "";
  document.getElementById("mediaPreview").innerHTML =
    f.kind === "image"
      ? `<img src="${f.url}" alt="">`
      : `<div class="media-document-preview">${f.type === "application/pdf" ? "PDF DOCUMENT" : "FILE"}<small>${escAcademy(f.name)}</small></div>`;
  mediaDetail.hidden = false;
}
function closeMediaDetails() {
  mediaDetail.hidden = true;
  activeMediaId = null;
}
document.getElementById("mediaUpload").addEventListener("change", async (e) => {
  const files = [...e.target.files];
  for (const file of files) {
    if (file.size > 1500000) {
      note(`${file.name} is over the 1.5 MB limit.`);
      continue;
    }
    if (
      !file.type.startsWith("image/") &&
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".svg")
    ) {
      note(`Unsupported file: ${file.name}`);
      continue;
    }
    const client = mediaClient();
    if (!client) { note("Sign in to the Froventa CMS before uploading media."); break; }
    const cleanName = file.name.replace(/[^A-Za-z0-9._-]/g, "_");
    const path = `${crypto.randomUUID()}/${cleanName}`;
    const { error: uploadError } = await client.storage.from("froventa-media").upload(path, file, { contentType: file.type || "application/octet-stream", upsert: false });
    if (uploadError) { note(`Could not upload ${file.name}: ${uploadError.message}`); continue; }
    const { error: recordError } = await client.rpc("staff_cms_media_add", {
      p_path: path, p_name: file.name, p_type: file.type || "application/octet-stream", p_size: file.size, p_alt: "",
    });
    if (recordError) {
      await client.storage.from("froventa-media").remove([path]);
      note(`Could not save ${file.name} metadata: ${recordError.message}`);
    }
  }
  await loadMediaFiles();
  note("Media upload finished.");
  e.target.value = "";
});
["mediaSearch", "mediaType"].forEach((id) =>
  document.getElementById(id).addEventListener("input", renderMedia),
);
mediaGrid.addEventListener("click", (e) => {
  const b = e.target.closest("[data-media-open]");
  if (b) openMediaDetails(b.dataset.mediaOpen);
});
document
  .getElementById("closeMediaDetail")
  .addEventListener("click", closeMediaDetails);
document
  .getElementById("cancelMediaDetail")
  .addEventListener("click", closeMediaDetails);
document.getElementById("saveMediaDetail").addEventListener("click", async () => {
  const f = mediaFiles.find((x) => x.id === activeMediaId);
  if (!f) return;
  const { error } = await mediaClient().rpc("staff_cms_media_update", {
    p_id: f.id, p_alt: document.getElementById("mediaAltText").value.trim(),
  });
  if (!error) {
    f.alt = document.getElementById("mediaAltText").value.trim();
    closeMediaDetails();
    renderMedia();
    note("Media details saved.");
  } else note(`Could not save media details: ${error.message}`);
});
document.getElementById("deleteMedia").addEventListener("click", async () => {
  const f = mediaFiles.find((x) => x.id === activeMediaId);
  if (!f || !confirm(`Delete “${f.name}” from the media library?`))
    return;
  const { data: path, error } = await mediaClient().rpc("staff_cms_media_delete", { p_id: f.id });
  if (error) { note(`Could not delete media record: ${error.message}`); return; }
  const { error: storageError } = await mediaClient().storage.from("froventa-media").remove([path]);
  if (storageError) note("The metadata was deleted; remove the unreferenced file in Storage if needed.");
  mediaFiles = mediaFiles.filter((x) => x.id !== f.id);
  closeMediaDetails();
  renderMedia();
  note("File deleted from the backend.");
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && mediaDetail && !mediaDetail.hidden)
    closeMediaDetails();
});
renderMedia();
document.addEventListener("froventa:staff-ready", loadMediaFiles, { once: true });

// Supplies and Equipment — server integration is being added separately.
const divisionSeed = {
  Supplies: { items: [], suppliers: [], orders: [] },
  Equipment: { items: [], suppliers: [], orders: [] },
};
const divisionData = {};
// Start empty; operational changes must not fall back to this page's memory.
for (const key of Object.keys(divisionSeed)) {
  try {
    divisionData[key] = {
      items: [], suppliers: [], orders: [],
    };
    divisionData[key].items = divisionData[key].items
      .filter((x) => x && typeof x === "object")
      .map((x) => ({
        ...x,
        name: String(x.name || "Unnamed item"),
        category: String(x.category || ""),
        unit: String(x.unit || ""),
        description: String(x.description || ""),
        supplierModel: String(x.supplierModel || "Single supplier"),
        status: ["Available", "Preorder", "Unavailable"].includes(x.status)
          ? x.status
          : "Available",
      }));
    divisionData[key].suppliers = divisionData[key].suppliers
      .filter((x) => x && typeof x === "object")
      .map((x) => ({
        ...x,
        name: String(x.name || "Unnamed supplier"),
        contact: String(x.contact || ""),
        status: String(x.status || "Active"),
      }));
    divisionData[key].suppliers.forEach((x, i) => {
      x.id =
        x.id ||
        `${key === "Supplies" ? "SUP" : "EQP"}-VEN-${String(i + 1).padStart(3, "0")}`;
    });
    divisionData[key].items.forEach((x, i) => {
      x.supplierIds = Array.isArray(x.supplierIds)
        ? x.supplierIds
        : divisionData[key].suppliers.length
          ? [
              divisionData[key].suppliers[
                i % divisionData[key].suppliers.length
              ].id,
            ]
          : [];
      if (x.supplierModel === "Multiple suppliers" && x.supplierIds.length < 2)
        x.supplierModel = "Single supplier";
    });
    divisionData[key].orders = divisionData[key].orders
      .filter((x) => x && typeof x === "object")
      .map((x) => ({
        ...x,
        ref: String(x.ref || ""),
        customer: String(x.customer || ""),
        item: String(x.item || ""),
        total: Number(x.total) || 0,
        cost: Number(x.cost) || 0,
        fulfilment: String(x.fulfilment || "Supplier to customer"),
        status: String(x.status || "Awaiting confirmation"),
      }));
    divisionData[key].orders.forEach((x, i) => {
      const item =
        divisionData[key].items.find((it) => it.name === x.item) ||
        divisionData[key].items[0];
      x.itemId = x.itemId || item?.id || "";
      x.supplierId =
        x.supplierId ||
        item?.supplierIds?.[0] ||
        divisionData[key].suppliers[0]?.id ||
        "";
      x.paymentArrangement = x.paymentArrangement || "froventa_collects";
      x.availabilityConfirmed = Boolean(x.availabilityConfirmed);
      x.fulfilmentConfirmed = Boolean(x.fulfilmentConfirmed);
      x.amountPaid = Number(x.amountPaid) || 0;
      x.payments = Array.isArray(x.payments) ? x.payments : [];
      x.supplierPayments = Array.isArray(x.supplierPayments)
        ? x.supplierPayments
        : [];
      x.audit = Array.isArray(x.audit) ? x.audit : [];
    });
  } catch (e) {
    divisionData[key] = {
      items: divisionSeed[key].items.map((x) => ({ ...x })),
      suppliers: divisionSeed[key].suppliers.map((x) => ({ ...x })),
      orders: divisionSeed[key].orders.map((x) => ({ ...x })),
    };
  }
}
function saveDivision(key) {
  divisionData[key] = { items: [], suppliers: [], orders: [] };
  note("Supplies and Equipment are read-only until their database workflow is connected. No change was saved.");
  renderDivision(key);
  return false;
}
function renderDivision(key) {
  const d = divisionData[key],
    prefix = key.toLowerCase();
  const itemBody = document.getElementById(prefix + "Items"),
    supplierBody = document.getElementById(prefix + "SupplierRows"),
    orderBody = document.getElementById(prefix + "OrderRows");
  if (!d || !itemBody || !supplierBody || !orderBody) {
    console.error("Division workspace is incomplete:", key);
    return;
  }
  const search =
      document.getElementById(prefix + "Search")?.value.toLowerCase() || "",
    status = document.getElementById(prefix + "Status")?.value || "All";
  const items = d.items.filter(
    (x) =>
      (x.name + " " + x.category).toLowerCase().includes(search) &&
      (status === "All" || x.status === status),
  );
  itemBody.innerHTML =
    items
      .map(
        (x) =>
          `<tr><td><strong>${escAcademy(x.name)}</strong><small class="cell-sub">${x.id}${x.unit ? ` · ${escAcademy(x.unit)}` : ""}</small></td><td>${escAcademy(x.category)}</td><td class="money">₦${Number(x.price).toLocaleString("en-NG")}</td><td>${escAcademy(
            d.suppliers
              .filter((v) => (x.supplierIds || []).includes(v.id))
              .map((v) => v.name)
              .join(", ") || "—",
          )}</td>${key === "Equipment" ? `<td>${escAcademy(x.warranty || "Not specified")}</td>` : ""}<td><span class="pill ${x.status === "Available" ? "paid" : x.status === "Preorder" ? "pending" : "cancelled"}">${escAcademy(x.status)}</span></td><td><button class="division-action" data-div-edit-item="${x.id}" data-div="${key}">Edit</button></td></tr>`,
      )
      .join("") ||
    `<tr><td colspan="${key === "Equipment" ? 7 : 6}" class="division-empty">No items found.</td></tr>`;
  supplierBody.innerHTML =
    d.suppliers
      .map(
        (x, i) =>
          `<tr><td><strong>${escAcademy(x.name)}</strong></td><td>${escAcademy(x.contact)}</td><td>${d.items.filter((it) => (it.supplierIds || []).includes(x.id)).length}</td><td><span class="pill paid">${escAcademy(x.status)}</span></td><td><button class="division-action" data-div-edit-supplier="${i}" data-div="${key}">Edit</button></td></tr>`,
      )
      .join("") ||
    '<tr><td colspan="5" class="division-empty">No suppliers added.</td></tr>';
  orderBody.innerHTML =
    d.orders
      .map(
        (x) =>
          `<tr><td class="ref">${escAcademy(x.ref)}</td><td>${escAcademy(x.customer)}</td><td>${escAcademy(x.item)}</td><td>${escAcademy(x.supplierName || d.suppliers.find((v) => (v.id || v.name) === x.supplierId)?.name || "—")}</td><td class="money">₦${Number(x.total).toLocaleString("en-NG")}</td><td>₦${Number(x.cost).toLocaleString("en-NG")}</td><td>${escAcademy(x.fulfilment)}</td><td><button class="division-action" data-div-edit-order="${x.ref}" data-div="${key}">${escAcademy(x.status)}</button></td></tr>`,
      )
      .join("") ||
    '<tr><td colspan="8" class="division-empty">No sourcing orders.</td></tr>';
  document.getElementById(prefix + "Count").textContent = d.items.length;
  const supplierKpi = document.getElementById(
    key === "Supplies" ? "suppliersCount" : "equipmentSuppliersCount",
  );
  if (supplierKpi)
    supplierKpi.textContent = d.suppliers.filter(
      (x) => x.status === "Active",
    ).length;
  document.getElementById(prefix + "OrdersCount").textContent = d.orders.filter(
    (o) => !["Delivered", "Cancelled"].includes(o.status),
  ).length;
}
let divisionModalMode = null,
  divisionModalKey = null,
  divisionModalRecord = null;
function divisionMoney(value) {
  return Number(value || 0).toLocaleString("en-NG");
}
function openDivisionModal(key, mode, record = null) {
  divisionModalKey = key;
  divisionModalMode = mode;
  divisionModalRecord = record;
  const d = divisionData[key],
    equipment = key === "Equipment",
    modal = document.getElementById("divisionRecordModal"),
    body = document.getElementById("divisionRecordBody"),
    title = document.getElementById("divisionRecordTitle");
  const suppliers = d.suppliers
    .map((x, i) => ({ x, i }))
    .filter(({ x }) => x.status === "Active");
  const linked = Array.isArray(record?.supplierIds) ? record.supplierIds : [];
  if (mode === "item") {
    title.textContent =
      (record ? "Edit " : "Add ") + (equipment ? "equipment" : "supply");
    body.innerHTML = `<form id="divisionRecordForm"><div class="form-grid">
   <label class="wide">Product name<input name="name" required maxlength="100" value="${escAcademy(record?.name || "")}"></label>
   <label>Category<input name="category" required maxlength="80" value="${escAcademy(record?.category || "")}"></label>
   <label>Pack size / unit<input name="unit" maxlength="50" value="${escAcademy(record?.unit || "")}" placeholder="e.g. 1 kg, pack of 50"></label>
   <label>Customer selling price (₦)<input name="price" type="number" min="1" step="0.01" required value="${record?.price ?? ""}"></label>
   <label>Availability<select name="status"><option ${record?.status === "Available" ? "selected" : ""}>Available</option><option ${record?.status === "Preorder" ? "selected" : ""}>Preorder</option><option ${record?.status === "Unavailable" ? "selected" : ""}>Unavailable</option></select></label>
   <label>Supplier arrangement<select name="supplierModel"><option ${!record || record?.supplierModel === "Single supplier" ? "selected" : ""}>Single supplier</option><option ${record?.supplierModel === "Multiple suppliers" ? "selected" : ""}>Multiple suppliers</option></select></label>
   <div class="wide"><span class="field-label">Select supplier(s)</span><div class="division-supplier-picks">${suppliers.map(({ x }) => `<label class="division-supplier-pick"><input type="checkbox" name="supplierIds" value="${escAcademy(x.id)}" ${linked.includes(x.id) ? "checked" : ""}><span>${escAcademy(x.name)}</span></label>`).join("") || "<small>Add a supplier in the Suppliers tab first.</small>"}</div></div>
   ${equipment ? `<label>Warranty<select name="warranty"><option ${!record?.warranty || record?.warranty === "No warranty" ? "selected" : ""}>No warranty</option><option ${record?.warranty === "6 months" ? "selected" : ""}>6 months</option><option ${record?.warranty === "12 months" ? "selected" : ""}>12 months</option><option ${record?.warranty === "24 months" ? "selected" : ""}>24 months</option><option ${record?.warranty === "Other" ? "selected" : ""}>Other</option></select></label><label>Other warranty term<input name="warrantyCustom" value="${record?.warrantyCustom || ""}" placeholder="e.g. 18 months"></label>` : ""}
   <label class="wide">Product description<textarea name="description" rows="2">${escAcademy(record?.description || "")}</textarea></label>
   <label class="wide">Internal notes<textarea name="internalNotes" rows="2">${escAcademy(record?.internalNotes || "")}</textarea></label>
  </div><div class="modal-foot"><button type="button" class="secondary" data-division-close>Cancel</button>${record ? `<button type="button" class="danger" id="divisionArchiveItem">Archive listing</button>` : ""}<button class="primary" type="submit">Save ${equipment ? "equipment" : "supply"}</button></div></form>`;
    const supplierChecks = [...body.querySelectorAll('[name="supplierIds"]')];
    supplierChecks.forEach((c) => (c.checked = linked.includes(c.value)));
  } else if (mode === "supplier") {
    title.textContent = record ? "Edit supplier" : "Add supplier";
    body.innerHTML = `<form id="divisionRecordForm"><div class="form-grid"><label class="wide">Supplier / business name<input name="name" required maxlength="100" value="${escAcademy(record?.name || "")}"></label><label>Contact phone<input name="contact" required value="${escAcademy(record?.contact || "")}"></label><label>Email<input name="email" type="email" value="${escAcademy(record?.email || "")}"></label><label class="wide">Address / location<input name="address" value="${escAcademy(record?.address || "")}"></label><label>Status<select name="status"><option ${record?.status !== "Inactive" ? "selected" : ""}>Active</option><option ${record?.status === "Inactive" ? "selected" : ""}>Inactive</option></select></label><label class="wide">Internal notes<textarea name="notes" rows="2">${escAcademy(record?.notes || "")}</textarea></label></div><div class="modal-foot"><button type="button" class="secondary" data-division-close>Cancel</button>${record && record.status === "Active" ? `<button type="button" class="danger" id="divisionDeactivateSupplier">Deactivate supplier</button>` : ""}<button class="primary" type="submit">Save supplier</button></div></form>`;
  } else if (mode === "payment") {
    const due =
        record.paymentArrangement === "direct_supplier"
          ? Math.max(0, Number(record.total) - Number(record.cost))
          : Number(record.total),
      remaining = Math.max(0, due - Number(record.amountPaid || 0));
    title.textContent = "Record customer payment";
    body.innerHTML = `<form id="divisionRecordForm"><div class="division-payment-summary">Order ${escAcademy(record.ref)} · Customer ${escAcademy(record.customer)}<br>Amount due to Froventa: <strong>₦${divisionMoney(remaining)}</strong></div><div class="form-grid"><label>Amount received (₦)<input name="amount" type="number" min="1" max="${remaining}" step="0.01" required value="${remaining}"></label><label>Payment method<select name="method"><option>Bank transfer</option><option>POS</option><option>Cash</option><option>Other</option></select></label><label class="wide">Transaction reference<input name="reference" required maxlength="100"></label><label>Payment date<input name="paymentDate" type="date" required value="${new Date().toISOString().slice(0, 10)}"></label><label class="wide division-confirm-check"><input name="receiptConfirmed" type="checkbox" required><span>I have checked the actual receiving account/payment channel and confirmed that these funds have arrived.</span></label></div><div class="modal-foot"><button type="button" class="secondary" data-division-close>Cancel</button><button class="primary" type="submit">Confirm receipt & save payment</button></div></form>`;
  } else if (mode === "settlement") {
    const remaining = Math.max(
      0,
      Number(record.cost) - Number(record.supplierAmountPaid || 0),
    );
    title.textContent = "Record supplier settlement";
    body.innerHTML = `<form id="divisionRecordForm"><div class="division-payment-summary">Order ${escAcademy(record.ref)} · Supplier ${escAcademy(record.supplierName || "Selected supplier")}<br>Outstanding supplier payable: <strong>₦${divisionMoney(remaining)}</strong></div><div class="form-grid"><label>Amount paid (₦)<input name="amount" type="number" min="1" max="${remaining}" step="0.01" required value="${remaining}"></label><label>Payment date<input name="paymentDate" type="date" required value="${new Date().toISOString().slice(0, 10)}"></label><label class="wide">Supplier payment reference<input name="reference" required maxlength="100"></label><label class="wide division-confirm-check"><input name="settlementConfirmed" type="checkbox" required><span>I have confirmed that this payment was actually sent to the selected supplier.</span></label></div><div class="modal-foot"><button type="button" class="secondary" data-division-close>Cancel</button><button class="primary" type="submit">Confirm settlement & save</button></div></form>`;
  } else if (mode === "order") {
    title.textContent = record
      ? "Manage sourcing order"
      : "Create sourcing order";
    const itemOpts = d.items
      .map(
        (x) =>
          `<option value="${escAcademy(x.id)}" ${record?.itemId === x.id ? "selected" : ""}>${escAcademy(x.name)}</option>`,
      )
      .join("");
    const supplierOpts = d.suppliers
      .filter((x) => x.status === "Active")
      .map(
        (x) =>
          `<option value="${escAcademy(x.id || x.name)}" ${record?.supplierId === (x.id || x.name) ? "selected" : ""}>${escAcademy(x.name)}</option>`,
      )
      .join("");
    const statusOptions = [
      "Awaiting confirmation",
      "Awaiting payment",
      "Confirmed",
      "Being sourced",
      "Out for dispatch",
      "Delivered",
      "Cancelled",
    ];
    body.innerHTML = `<form id="divisionRecordForm"><div class="form-grid">
   <label>Customer name<input name="customer" required value="${escAcademy(record?.customer || "")}"></label>
   <label>Customer phone<input name="customerPhone" value="${escAcademy(record?.customerPhone || "")}"></label>
   <label class="wide">Product<select name="itemId" required>${itemOpts}</select></label>
   <label>Selected supplier<select name="supplierId" required>${supplierOpts}</select></label>
   <label>Customer selling price (₦)<input name="total" type="number" min="1" step="0.01" required value="${record?.total ?? ""}"></label>
   <label>Supplier cost (₦) <small>Internal only</small><input name="cost" type="number" min="0" step="0.01" required value="${record?.cost ?? ""}"></label>
   <label>Fulfilment method<select name="fulfilment"><option ${record?.fulfilment === "Supplier to customer" ? "selected" : ""}>Supplier to customer</option><option ${record?.fulfilment === "Supplier to Froventa" ? "selected" : ""}>Supplier to Froventa</option></select></label>
   <label>Payment arrangement<select name="paymentArrangement"><option value="froventa_collects" ${!record || record?.paymentArrangement === "froventa_collects" ? "selected" : ""}>Customer pays Froventa; Froventa settles supplier</option><option value="direct_supplier" ${record?.paymentArrangement === "direct_supplier" ? "selected" : ""}>Customer pays supplier; Froventa collects commission</option></select></label>
   <label>Order status<select name="status">${statusOptions.map((x) => `<option ${record?.status === x ? "selected" : ""}>${x}</option>`).join("")}</select></label>
   <label>Supplier availability<select name="availabilityConfirmed"><option value="no" ${!record?.availabilityConfirmed ? "selected" : ""}>Not confirmed</option><option value="yes" ${record?.availabilityConfirmed ? "selected" : ""}>Confirmed</option></select></label>
   <label>Fulfilment date confirmed<select name="fulfilmentConfirmed"><option value="no" ${!record?.fulfilmentConfirmed ? "selected" : ""}>Not confirmed</option><option value="yes" ${record?.fulfilmentConfirmed ? "selected" : ""}>Confirmed</option></select></label>
   <label class="wide">Internal notes<textarea name="notes" rows="2">${escAcademy(record?.notes || "")}</textarea></label>
   ${
     record
       ? `<div class="wide division-payment-summary"><strong>Customer payment:</strong> ${record.paymentStatus === "Verified" ? "Verified" : record.paymentStatus || "Awaiting payment"} · Received: ₦${divisionMoney(record.amountPaid || 0)} · Due to Froventa: ₦${divisionMoney(record.paymentArrangement === "direct_supplier" ? Math.max(0, record.total - record.cost) : record.total)}<br><strong>Payment records:</strong> ${(record.payments || []).length} · <strong>Supplier settlement:</strong> ${record.supplierSettlementStatus || "Not settled"} · Paid: ₦${divisionMoney(record.supplierAmountPaid || 0)} · ${(record.supplierPayments || []).length} settlement(s)<br><strong>Activity:</strong> ${
           (record.audit || [])
             .slice(0, 3)
             .map((a) => escAcademy(a.event))
             .join(" · ") || "No activity yet"
         }</div>`
       : ""
   }
  </div><div class="modal-foot modal-foot-wrap"><button type="button" class="secondary" data-division-close>Close</button>${record ? `<button type="button" class="secondary" id="divisionRecordPayment">Record verified payment</button>${record.paymentArrangement === "froventa_collects" && record.paymentStatus === "Verified" ? `<button type="button" class="secondary" id="divisionSupplierSettlement">Record supplier settlement</button>` : ""}<button type="button" class="primary" id="divisionSaveOrder">Save order</button>` : `<button class="primary" type="submit">Create order</button>`}</div></form>`;
  }
  modal.hidden = false;
  const form = body.querySelector("#divisionRecordForm");
  if (mode === "order" && form) {
    const itemSelect = form.elements.itemId,
      supplierSelect = form.elements.supplierId;
    const refreshSuppliers = () => {
      const item = d.items.find((x) => x.id === itemSelect.value);
      const allowed = new Set(item?.supplierIds || []);
      const options = d.suppliers.filter(
        (x) => allowed.has(x.id) && x.status === "Active",
      );
      const current = supplierSelect.value;
      supplierSelect.innerHTML = options
        .map(
          (x) =>
            `<option value="${escAcademy(x.id)}">${escAcademy(x.name)}</option>`,
        )
        .join("");
      if (options.some((x) => x.id === current)) supplierSelect.value = current;
    };
    itemSelect.addEventListener("change", refreshSuppliers);
    refreshSuppliers();
  }
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(form),
      v = Object.fromEntries(fd.entries());
    if (mode === "item") {
      const supplierIds = fd
        .getAll("supplierIds")
        .map(String)
        .filter((id) =>
          d.suppliers.some((x) => x.id === id && x.status === "Active"),
        );
      if (!supplierIds.length) {
        note("Link at least one supplier to this catalogue product.");
        return;
      }
      if (v.supplierModel === "Single supplier" && supplierIds.length !== 1) {
        note(
          "A single-supplier product must have exactly one linked supplier.",
        );
        return;
      }
      if (v.supplierModel === "Multiple suppliers" && supplierIds.length < 2) {
        note(
          "Select at least two suppliers or change the arrangement to Single supplier.",
        );
        return;
      }
      const item = {
        ...(record || {}),
        id:
          record?.id ||
          `${equipment ? "EQP" : "SUP"}-${String(Date.now()).slice(-7)}`,
        name: v.name.trim(),
        category: v.category.trim(),
        unit: v.unit.trim(),
        description: v.description.trim(),
        price: Number(v.price),
        supplierModel: v.supplierModel,
        supplierIds,
        status: v.status,
        internalNotes: v.internalNotes || "",
      };
      if (equipment) {
        item.warranty =
          v.warranty === "Other"
            ? v.warrantyCustom.trim() || "Other"
            : v.warranty;
        item.warrantyCustom = v.warrantyCustom || "";
      }
      if (record) Object.assign(record, item);
      else d.items.unshift(item);
    } else if (mode === "supplier") {
      const supplier = {
        ...(record || {}),
        id: record?.id || `VEN-${Date.now()}`,
        name: v.name.trim(),
        contact: v.contact.trim(),
        email: v.email.trim(),
        address: v.address.trim(),
        status: v.status,
        notes: v.notes || "",
      };
      if (record) Object.assign(record, supplier);
      else d.suppliers.push(supplier);
    } else if (mode === "payment") {
      const due =
          record.paymentArrangement === "direct_supplier"
            ? Math.max(0, Number(record.total) - Number(record.cost))
            : Number(record.total),
        remaining = Math.max(0, due - Number(record.amountPaid || 0)),
        amount = Number(v.amount),
        ref = v.reference.trim();
      if (
        !v.receiptConfirmed ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        amount > remaining
      ) {
        note(
          "Confirm actual receipt and enter a valid amount within the outstanding balance.",
        );
        return;
      }
      const duplicate = Object.values(divisionData).some((group) =>
        group.orders.some(
          (o) =>
            o !== record &&
            (o.paymentReference === ref ||
              (o.payments || []).some((p) => p.reference === ref)),
        ),
      );
      if (duplicate) {
        note("This transaction reference is already recorded.");
        return;
      }
      record.amountPaid = Number(record.amountPaid || 0) + amount;
      record.paymentReference = ref;
      record.paymentMethod = v.method;
      record.paymentDate = v.paymentDate;
      record.payments = Array.isArray(record.payments) ? record.payments : [];
      record.payments.push({
        amount,
        reference: ref,
        method: v.method,
        date: v.paymentDate,
        verifiedAt: new Date().toISOString(),
        verifiedBy: "Local operator",
      });
      record.audit = Array.isArray(record.audit) ? record.audit : [];
      record.audit.unshift({
        event: `Payment verified: ₦${divisionMoney(amount)}`,
        reference: ref,
        at: new Date().toISOString(),
        by: "Local operator",
      });
      record.paymentStatus =
        record.amountPaid >= due ? "Verified" : "Partially paid";
      record.paymentVerifiedAt = new Date().toISOString();
      record.paymentVerifiedBy = "Local operator";
      if (record.amountPaid >= due && record.status === "Awaiting payment")
        record.status = "Confirmed";
    } else if (mode === "settlement") {
      const remaining = Math.max(
          0,
          Number(record.cost) - Number(record.supplierAmountPaid || 0),
        ),
        amount = Number(v.amount),
        ref = v.reference.trim();
      if (
        !v.settlementConfirmed ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        amount > remaining
      ) {
        note(
          "Confirm the supplier payment and enter a valid amount within the outstanding payable.",
        );
        return;
      }
      const duplicate = Object.values(divisionData).some((group) =>
        group.orders.some(
          (o) =>
            o !== record &&
            (o.supplierSettlementReference === ref ||
              (o.supplierPayments || []).some((p) => p.reference === ref)),
        ),
      );
      if (duplicate) {
        note("This supplier payment reference is already recorded.");
        return;
      }
      record.supplierAmountPaid =
        Number(record.supplierAmountPaid || 0) + amount;
      record.supplierSettlementReference = ref;
      record.supplierPaymentDate = v.paymentDate;
      record.supplierPayments = Array.isArray(record.supplierPayments)
        ? record.supplierPayments
        : [];
      record.supplierPayments.push({
        amount,
        reference: ref,
        date: v.paymentDate,
        recordedAt: new Date().toISOString(),
      });
      record.audit = Array.isArray(record.audit) ? record.audit : [];
      record.audit.unshift({
        event: `Supplier settlement recorded: ₦${divisionMoney(amount)}`,
        reference: ref,
        at: new Date().toISOString(),
        by: "Local operator",
      });
      record.supplierSettlementStatus =
        record.supplierAmountPaid >= Number(record.cost)
          ? "Settled"
          : "Partially settled";
      record.supplierSettledAt = new Date().toISOString();
    } else if (mode === "order") {
      const item = d.items.find((x) => x.id === v.itemId),
        supplier = d.suppliers.find((x) => (x.id || x.name) === v.supplierId);
      if (
        !item ||
        !supplier ||
        supplier.status !== "Active" ||
        !(item.supplierIds || []).includes(supplier.id)
      ) {
        note("Select an active supplier linked to this product.");
        return;
      }
      if (Number(v.total) < Number(v.cost)) {
        note("Customer selling price cannot be lower than supplier cost.");
        return;
      }
      if (
        v.status !== "Awaiting confirmation" &&
        v.status !== "Cancelled" &&
        ((!record?.availabilityConfirmed &&
          v.availabilityConfirmed !== "yes") ||
          (!record?.fulfilmentConfirmed && v.fulfilmentConfirmed !== "yes"))
      ) {
        note(
          "Confirm supplier availability and fulfilment before advancing this order.",
        );
        return;
      }
      if (
        record &&
        Number(record.amountPaid || 0) > 0 &&
        (v.itemId !== record.itemId ||
          v.supplierId !== record.supplierId ||
          Number(v.total) !== Number(record.total) ||
          Number(v.cost) !== Number(record.cost) ||
          v.paymentArrangement !== record.paymentArrangement)
      ) {
        note(
          "Product, supplier, price and payment arrangement cannot be changed after payment has been recorded.",
        );
        return;
      }
      const due =
        v.paymentArrangement === "direct_supplier"
          ? Math.max(0, Number(v.total) - Number(v.cost))
          : Number(v.total);
      if (
        [
          "Confirmed",
          "Being sourced",
          "Out for dispatch",
          "Delivered",
        ].includes(v.status) &&
        Number(record?.amountPaid || 0) < due
      ) {
        note(
          "Record and verify the required customer payment before confirming or fulfilling this order.",
        );
        return;
      }
      const order = {
        ...(record || {}),
        ref:
          record?.ref ||
          `${equipment ? "EQP" : "SUP"}-O-${String(Date.now()).slice(-7)}`,
        customer: v.customer.trim(),
        customerPhone: v.customerPhone.trim(),
        item: item.name,
        itemId: item.id,
        supplierId: supplier.id || supplier.name,
        supplierName: supplier.name,
        total: Number(v.total),
        cost: Number(v.cost),
        fulfilment: v.fulfilment,
        paymentArrangement: v.paymentArrangement,
        status: v.status,
        availabilityConfirmed: v.availabilityConfirmed === "yes",
        fulfilmentConfirmed: v.fulfilmentConfirmed === "yes",
        notes: v.notes || "",
        updatedAt: new Date().toISOString(),
      };
      order.audit = Array.isArray(order.audit) ? order.audit : [];
      order.audit.unshift({
        event: record ? `Order updated: ${v.status}` : "Order created",
        at: new Date().toISOString(),
        by: "Local operator",
      });
      if (!record) d.orders.unshift(order);
      else Object.assign(record, order);
    }
    if (!saveDivision(key)) { closeDivisionModal(); return; }
    renderDivision(key);
    closeDivisionModal();
    note(
      mode === "item"
        ? record
          ? "Product updated."
          : "Product created."
        : mode === "supplier"
          ? record
            ? "Supplier updated."
            : "Supplier created."
          : record
            ? "Order updated."
            : "Sourcing order created.",
    );
  });
  if (mode === "order" && record) {
    document
      .getElementById("divisionSaveOrder")
      .addEventListener("click", () => form.requestSubmit());
    document
      .getElementById("divisionRecordPayment")
      .addEventListener("click", () => recordDivisionPayment(key, record));
    document
      .getElementById("divisionSupplierSettlement")
      ?.addEventListener("click", () => recordSupplierSettlement(key, record));
  }
  if (mode === "item" && record)
    document
      .getElementById("divisionArchiveItem")
      ?.addEventListener("click", () => {
        if (
          !confirm(
            "Archive this listing? It will become unavailable to customers.",
          )
        )
          return;
        record.status = "Unavailable";
        if (!saveDivision(key)) { renderDivision(key); closeDivisionModal(); return; }
        renderDivision(key);
        closeDivisionModal();
        note("Listing archived.");
      });
  if (mode === "supplier" && record)
    document
      .getElementById("divisionDeactivateSupplier")
      ?.addEventListener("click", () => {
        if (
          !confirm(
            "Deactivate this supplier? Existing order history will be retained.",
          )
        )
          return;
        record.status = "Inactive";
        if (!saveDivision(key)) { renderDivision(key); closeDivisionModal(); return; }
        renderDivision(key);
        closeDivisionModal();
        note("Supplier deactivated.");
      });
}
function closeDivisionModal() {
  const m = document.getElementById("divisionRecordModal");
  if (m) m.hidden = true;
  divisionModalRecord = null;
  divisionModalMode = null;
}
function recordDivisionPayment(key, order) {
  if (!order.availabilityConfirmed || !order.fulfilmentConfirmed) {
    note(
      "Confirm supplier availability and fulfilment before recording payment.",
    );
    return;
  }
  if (order.status === "Cancelled") {
    note("Cancelled orders cannot receive payment.");
    return;
  }
  const due =
    order.paymentArrangement === "direct_supplier"
      ? Math.max(0, Number(order.total) - Number(order.cost))
      : Number(order.total);
  if (Number(order.amountPaid || 0) >= due) {
    note("The amount due to Froventa has already been fully received.");
    return;
  }
  openDivisionModal(key, "payment", order);
}
function recordSupplierSettlement(key, order) {
  if (
    order.paymentArrangement !== "froventa_collects" ||
    order.paymentStatus !== "Verified"
  ) {
    note("Customer payment must be fully verified first.");
    return;
  }
  if (Number(order.supplierAmountPaid || 0) >= Number(order.cost)) {
    note("Supplier cost has already been fully settled.");
    return;
  }
  openDivisionModal(key, "settlement", order);
}

function addDivisionItem(key, id = null) {
  openDivisionModal(
    key,
    "item",
    id ? divisionData[key].items.find((x) => x.id === id) : null,
  );
}
function addDivisionSupplier(key, index = null) {
  openDivisionModal(
    key,
    "supplier",
    index === null ? null : divisionData[key].suppliers[index],
  );
}
function addDivisionOrder(key, ref = null) {
  openDivisionModal(
    key,
    "order",
    ref ? divisionData[key].orders.find((x) => x.ref === ref) : null,
  );
}
document
  .getElementById("closeDivisionRecord")
  .addEventListener("click", closeDivisionModal);
document
  .getElementById("divisionRecordModal")
  .addEventListener("click", (e) => {
    if (
      e.target.id === "divisionRecordModal" ||
      e.target.closest("[data-division-close]")
    )
      closeDivisionModal();
  });
for (const key of ["Supplies", "Equipment"]) {
  const prefix = key.toLowerCase(),
    idPrefix = key === "Supplies" ? "Supply" : "Equipment",
    page = document.getElementById(prefix + "Page");
  renderDivision(key);
  document
    .getElementById("add" + idPrefix)
    .addEventListener("click", () => addDivisionItem(key));
  document
    .getElementById("add" + idPrefix + "Supplier")
    .addEventListener("click", () => addDivisionSupplier(key));
  document
    .getElementById("add" + idPrefix + "Order")
    .addEventListener("click", () => addDivisionOrder(key));
  [prefix + "Search", prefix + "Status"].forEach((id) =>
    document
      .getElementById(id)
      .addEventListener("input", () => renderDivision(key)),
  );
  page.querySelectorAll("[data-division-tab]").forEach((btn) =>
    btn.addEventListener("click", () => {
      page
        .querySelectorAll("[data-division-tab]")
        .forEach((b) => b.classList.toggle("selected", b === btn));
      ["catalogue", "suppliers", "orders"].forEach((tab) => {
        const panel = document.getElementById(
          prefix + tab[0].toUpperCase() + tab.slice(1),
        );
        if (panel) panel.hidden = tab !== btn.dataset.divisionTab;
      });
    }),
  );
  page.addEventListener("click", (e) => {
    const item = e.target.closest("[data-div-edit-item]"),
      supplier = e.target.closest("[data-div-edit-supplier]"),
      order = e.target.closest("[data-div-edit-order]");
    if (item) addDivisionItem(key, item.dataset.divEditItem);
    if (supplier)
      addDivisionSupplier(key, Number(supplier.dataset.divEditSupplier));
    if (order) addDivisionOrder(key, order.dataset.divEditOrder);
  });
}

// Order assignments and change requests await server-side workflows.
(() => {
  const staff = [];
  const divisionAccess = {};
  const assignments = {};
  function rowFor(ref) {
    return [...document.querySelectorAll("#ordersTable tbody tr")].find(
      (r) => r.querySelector(".ref")?.textContent.trim() === ref,
    );
  }
  function divisionFor(ref) {
    return rowFor(ref)?.dataset.division || "Creamery & Café";
  }
  function renderAssignments() {
    Object.entries(assignments).forEach(([ref, name]) => {
      const row = rowFor(ref);
      if (row) {
        const cell = row.lastElementChild;
        cell.innerHTML = `<span class="assignee"></span>`;
        cell.querySelector(".assignee").textContent = name;
      }
    });
  }
  function assign(ref, name, manual = true) {
    void ref; void name; void manual;
    note("Order assignments are unavailable until their database workflow is connected.");
  }
  document
    .getElementById("assignOrderBtn")
    ?.addEventListener("click", () =>
      assign(
        document.getElementById("assignmentOrder").value,
        document.getElementById("assignmentStaff").value,
        true,
      ),
    );
  document
    .getElementById("claimOrderBtn")
    ?.addEventListener("click", () =>
      assign(
        document.getElementById("assignmentOrder").value,
        "Operator 1",
        false,
      ),
    );
  document.getElementById("autoAssignOrders")?.addEventListener("click", () => {
    note("Order assignments are unavailable until their database workflow is connected.");
  });
  renderAssignments();
})();

// Staff-created preorder creation is unified in the Create Order modal below.

// Unified staff Create Order workflow — local preview only.
(() => {
  const modal = document.getElementById("whatsAppOrderModal");
  if (!modal) return;
  const items = [],
    money = (n) => "₦" + Math.round(n).toLocaleString("en-NG");
  const esc = (v) =>
    String(v ?? "").replace(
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
  const $ = (id) => document.getElementById(id);
  const read = () => staffPreorderRecords;
  const save = () => {};
  async function syncCustomerWebsitePreorders() {
    if (!window.froventaSupabase) return 0;
    const { data, error } = await window.froventaSupabase.rpc("staff_preorder_queue");
    if (error || !Array.isArray(data)) {
      note("Could not load customer preorder requests from Supabase.");
      return 0;
    }
    staffPreorderRecords = data.map((r) => ({
      ref: r.reference, id: r.id, customerRequestId: r.id, customerId: r.customer_id,
      customer: r.customer_name || "Froventa customer", phone: r.customer_phone || "",
      email: r.customer_email || "", customerType: "registered", channel: "Customer website",
      division: r.items?.[0]?.division || "Creamery & Café",
      requestedDate: r.preferred_date || "Not specified",
      requestedItems: (r.items || []).map((i) => ({
        product: i.product, variant: i.variant, qty: Number(i.quantity) || 1,
        price: Number(i.requested_price_ngn) || 0, division: i.division,
        requestItemId: i.request_item_id, variantId: i.variant_id,
      })),
      items: [], total: 0, note: "Customer-submitted preorder request.",
      status: r.status, createdAt: r.submitted_at, createdBy: "Customer website",
    }));
    document.querySelector("#ordersTable tbody").replaceChildren();
    staffPreorderRecords.forEach(appendRow);
    filterOrders();
    return staffPreorderRecords.length;
  }
  function customerRows() {
    return [...document.querySelectorAll("#customersPage [data-customer]")];
  }
  function customerMatches(q) {
    q = q.trim().toLowerCase();
    return customerRows().filter((r) =>
      (r.dataset.customer + " " + r.dataset.phone + " " + r.dataset.email)
        .toLowerCase()
        .includes(q),
    );
  }
  function populateCustomers() {
    const dl = $("orderCustomerOptions");
    dl.innerHTML = customerRows()
      .map(
        (r) =>
          `<option value="${esc(r.dataset.customer)}">${esc(r.dataset.phone)} · ${esc(r.dataset.email)}</option>`,
      )
      .join("");
  }
  function normaliseVariant(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }
  function stockFor(product, variant) {
    const rows = inventoryRows().filter((r) => r.dataset.product === product);
    const wanted = normaliseVariant(variant);
    return (
      rows.find((r) => normaliseVariant(r.dataset.variant) === wanted) ||
      rows.find(
        (r) =>
          wanted.endsWith(" · " + normaliseVariant(r.dataset.variant)) ||
          wanted.endsWith(" " + normaliseVariant(r.dataset.variant)),
      ) ||
      rows.find((r) =>
        normaliseVariant(r.dataset.variant).endsWith(" · " + wanted),
      )
    );
  }
  function populateProducts() {
    const division = $("orderDivision").value,
      choices = [];
    // Creamery catalogue categories (Ice Cream, Milkshakes, Parfaits, etc.) are
    // product categories, not division names. All published Creamery catalogue
    // items are checked against the shared inventory table before being offered.
    const inDivision = (p) =>
      division === "Creamery & Café"
        ? !["Supplies", "Equipment"].includes(p.category)
        : p.division === division || p.category === division;
    productRecords
      .filter((p) => inDivision(p) && p.status === "Published")
      .forEach((p) =>
        (p.variants || []).forEach((v) => {
          if (v.availability !== "Available") return;
          const stock = stockFor(p.name, v.name);
          if (!stock) return;
          const available = Math.max(
            0,
            Number(stock.dataset.onhand) - Number(stock.dataset.reserved),
          );
          if (available > 0)
            choices.push({
              key: p.id + "|" + v.name,
              product: p.name,
              variant: v.name,
              price: Number(v.price) || 0,
              available,
              division,
              stockVariant: stock.dataset.variant,
            });
        }),
      );
    const select = $("waProductVariant");
    select._choices = choices;
    select.innerHTML =
      choices
        .map(
          (x) =>
            `<option value="${esc(x.key)}">${esc(x.product)} · ${esc(x.variant)} — ${x.available} available</option>`,
        )
        .join("") ||
      '<option value="">No published, stocked items available in this division</option>';
    $("waAddItem").disabled = !choices.length;
  }
  function render() {
    const body = $("waOrderItems");
    body.innerHTML = items.length
      ? items
          .map(
            (x, i) =>
              `<tr><td><strong>${esc(x.product)}</strong><small class="cell-sub">${esc(x.variant)}</small></td><td>${x.available}</td><td>${x.qty}</td><td>${money(x.price * x.qty)}</td><td><button type="button" class="wa-remove-item" data-wa-remove="${i}">Remove</button></td></tr>`,
          )
          .join("")
      : '<tr><td colspan="5" class="empty-state">No items added yet.</td></tr>';
    $("waOrderTotal").textContent = money(
      items.reduce((n, x) => n + x.price * x.qty, 0),
    );
  }
  function setCustomerMode() {
    const type = $("orderCustomerType").value,
      route = $("orderCommunication");
    $("existingCustomerField").hidden = type !== "existing";
    $("newCustomerNameField").hidden = type !== "new";
    $("customerEmailField").hidden = type !== "new";
    route.value = type === "new" ? "invitation" : "whatsapp";
    route.disabled = false;
    $("createOrderHint").textContent =
      type === "new"
        ? "A new customer receives an invitation link to create an account, then review and accept the preorder. Creating an account does not accept the offer."
        : "An existing customer receives a WhatsApp message containing the preorder invitation link. They must sign in and accept personally.";
  }
  function close() {
    modal.hidden = true;
    items.length = 0;
    render();
  }
  $("newCreateOrder").addEventListener("click", () => {
    populateCustomers();
    $("orderCustomerType").value = "existing";
    $("orderCustomerSearch").value = "";
    $("waCustomerName").value = "";
    $("waCustomerPhone").value = "";
    $("orderCustomerEmail").value = "";
    $("orderDivision").value = "Creamery & Café";
    $("waOrderNote").value = "";
    $("waRequestedDate").value = "";
    $("waItemQty").value = "1";
    items.length = 0;
    setCustomerMode();
    populateProducts();
    render();
    modal.hidden = false;
  });
  ["closeWhatsAppOrder", "cancelWhatsAppOrder"].forEach((id) =>
    $(id).addEventListener("click", close),
  );
  modal.addEventListener("click", (e) => {
    if (e.target === modal) close();
  });
  $("orderCustomerType").addEventListener("change", setCustomerMode);
  $("orderDivision").addEventListener("change", () => {
    items.length = 0;
    populateProducts();
    render();
  });
  $("orderCustomerSearch").addEventListener("input", () => {
    const q = $("orderCustomerSearch").value,
      match = customerMatches(q);
    if (
      match.length === 1 ||
      match.some(
        (r) => r.dataset.customer.toLowerCase() === q.trim().toLowerCase(),
      )
    ) {
      const r =
        match.find(
          (x) => x.dataset.customer.toLowerCase() === q.trim().toLowerCase(),
        ) || match[0];
      $("waCustomerName").value = r.dataset.customer;
      $("waCustomerPhone").value = r.dataset.phone;
      $("orderCustomerEmail").value = r.dataset.email;
    } else {
      $("waCustomerName").value = "";
      $("waCustomerPhone").value = "";
      $("orderCustomerEmail").value = "";
    }
  });
  $("waAddItem").addEventListener("click", () => {
    const s = $("waProductVariant"),
      x = s._choices?.find((v) => v.key === s.value),
      qty = Number($("waItemQty").value);
    if (!x || !Number.isInteger(qty) || qty < 1) {
      note("Select an available catalogue item and enter a valid quantity.");
      return;
    }
    const old = items.find((v) => v.key === x.key),
      used = old?.qty || 0;
    if (qty + used > x.available) {
      note(`Only ${x.available - used} additional unit(s) are available.`);
      return;
    }
    if (old) old.qty += qty;
    else items.push({ ...x, qty });
    render();
  });
  $("waOrderItems").addEventListener("click", (e) => {
    const b = e.target.closest("[data-wa-remove]");
    if (b) {
      items.splice(Number(b.dataset.waRemove), 1);
      render();
    }
  });
  function openStaffPreorderReview(o) {
    activeReviewRef = o.ref;
    activeReviewRequestId = o.customerRequestId || o.id || "";
    document.getElementById("acceptCustomerOffer").hidden = true;
    document.getElementById("declineCustomerOffer").hidden = true;
    document.querySelectorAll(".page").forEach((x) => (x.hidden = true));
    document.getElementById("ordersPage").hidden = true;
    document.getElementById("reviewPage").hidden = false;
    document.querySelector(".review-ref").textContent = o.ref;
    const heading = document.querySelector(".review-heading small");
    if (heading) heading.textContent = `PREORDER REVIEW / STAFF · ${o.channel}`;
    const customer = document.querySelector(".customer-details");
    if (customer) {
      customer.innerHTML = `<div><small>CUSTOMER</small><strong>${esc(o.customer)}</strong><span>${esc(o.email || "No email supplied")}</span></div><div><small>PHONE / WHATSAPP</small><strong>${esc(o.phone || "Not supplied")}</strong><span>Staff-created customer request</span></div><div><small>REQUESTED DATE</small><strong>${esc(o.requestedDate || "Not specified")}</strong><span>${esc(o.division)}</span></div><div><small>REQUEST SOURCE</small><strong>${esc(o.channel)}</strong><span>${esc(o.note || "No internal note")}</span></div>`;
    }
    const rows = [];
    for (const raw of o.requestedItems || []) {
      const structured = raw && typeof raw === "object",
        m = structured
          ? null
          : String(raw).match(/^(.+?)\s*(?:×|x|\*)\s*(\d+)\s*$/i);
      const label = structured
          ? raw.product + " (" + raw.variant + ")"
          : (m ? m[1] : String(raw)).trim(),
        qty = structured ? Number(raw.qty) || 1 : m ? Number(m[2]) : 1;
      let product = "",
        variant = "",
        stock = null;
      for (const r of inventoryRows()) {
        const a = r.dataset.product || "",
          b = r.dataset.variant || "";
        if (
          structured &&
          a === raw.product &&
          (normaliseVariant(b) === normaliseVariant(raw.variant) ||
            normaliseVariant(raw.variant).endsWith(
              " · " + normaliseVariant(b),
            ) ||
            normaliseVariant(raw.variant).endsWith(" " + normaliseVariant(b)))
        ) {
          product = a;
          variant = b;
          stock = r;
          break;
        }
        if (!structured && label.toLowerCase().includes(a.toLowerCase()) && a) {
          product = a;
          variant = b;
          stock = r;
          break;
        }
        if (!structured && label.toLowerCase().includes(b.toLowerCase()) && b) {
          product = a;
          variant = b;
          stock = r;
          break;
        }
      }
      if (!stock) {
        rows.push({
          label,
          qty,
          product: label,
          variant: "Unmatched inventory item",
          stock: null,
          price: 0,
          requestItemId: structured ? raw.requestItemId : "",
          variantId: structured ? raw.variantId : "",
        });
        continue;
      }
      const rec = productRecords.find((x) => x.name === product),
        v = rec?.variants?.find((x) => x.name === variant);
      rows.push({
        label,
        qty,
        product,
        variant,
        stock,
        price: Number(v?.price) || Number(stock.dataset.cost) || 0,
        requestItemId: structured ? raw.requestItemId : "",
        variantId: structured ? raw.variantId : stock.dataset.variantId,
      });
    }
    const list = document.querySelector(".items-panel");
    if (list) {
      const count = list.querySelector(".items-count");
      if (count) count.textContent = `${rows.length} requested items`;
      list.querySelectorAll(".review-item").forEach((x) => x.remove());
      const sub = list.querySelector("#substitutionBox");
      rows.forEach((x, i) => {
        const available = x.stock
          ? Math.max(
              0,
              Number(x.stock.dataset.onhand) - Number(x.stock.dataset.reserved),
            )
          : 0;
        const node = document.createElement("div");
        node.className = "review-item";
        node.dataset.requestItemId = x.requestItemId || "";
        node.dataset.variantId = x.variantId || "";
        node.innerHTML = `<div class="product-thumb ice">${x.stock ? "🍦" : "⚠️"}</div><div class="item-info"><strong>${esc(x.product)}</strong><small>${esc(x.variant)}</small><span class="stock-line">${x.stock ? `In stock: ${Number(x.stock.dataset.onhand)} · Reserved: ${Number(x.stock.dataset.reserved)} · Available: ${available}` : "No matching inventory record — cannot approve until corrected"}</span></div><div class="item-control"><label>Requested qty.</label><input class="requested" value="${x.qty}" disabled></div><div class="item-control"><label>Approved qty.</label><input class="approved" type="number" min="0" max="${available}" value="${x.stock ? Math.min(x.qty, available) : 0}"></div><div class="item-control"><label>Unit price</label><strong class="unit-price" data-price="${x.price}">${money(x.price)}</strong></div><div class="item-state"><select class="decision"><option value="Approved" ${x.stock && available >= x.qty ? "selected" : ""}>Approve</option><option value="Reduced" ${x.stock && available < x.qty && available > 0 ? "selected" : ""}>Reduce quantity</option><option value="Rejected" ${!x.stock || available === 0 ? "selected" : ""}>Reject item</option><option value="Substituted">Offer substitution</option></select><input class="reason" placeholder="Reason (if reduced/rejected)"></div>`;
        list.insertBefore(node, sub || list.querySelector(".review-note"));
      });
    }
    document.querySelectorAll(".summary-line b")[0].textContent = o.ref;
    document.querySelectorAll(".summary-line b")[1].textContent = new Date(
      o.createdAt,
    ).toLocaleString();
    document.querySelectorAll(".summary-line b")[2].textContent =
      o.requestedDate || "Not specified";
    document.querySelectorAll(".summary-line b")[3].textContent =
      "Staff-created · " + o.channel;
    document.querySelector(".review-heading .pill").textContent = o.status;
    document.getElementById("deliveryFee").value = "0";
    const sp = document.getElementById("subProduct"),
      sv = document.getElementById("subVariant");
    if (sp) {
      const products = [
        ...new Set(
          inventoryRows()
            .filter(
              (r) => Number(r.dataset.onhand) - Number(r.dataset.reserved) > 0,
            )
            .map((r) => r.dataset.product),
        ),
      ];
      sp.innerHTML =
        '<option value="">Select an in-stock substitute</option>' +
        products
          .map((n) => `<option value="${esc(n)}">${esc(n)}</option>`)
          .join("");
    }
    if (sv) sv.innerHTML = '<option value="">Select variant</option>';
    document.getElementById("subQty").value = "1";
    document.getElementById("subPrice").value = "";
    document.getElementById("substitutionBox").hidden = true;
    recalcOffer();
    loadLiveOffer();
  }

  function appendRow(o) {
    if (
      document.querySelector(`#ordersTable tbody tr[data-order-ref="${o.ref}"]`)
    )
      return;
    const tr = document.createElement("tr");
    tr.dataset.orderRef = o.ref;
    tr.dataset.channel = "Preorders";
    tr.dataset.status = o.status;
    tr.dataset.division = o.division;
    tr.innerHTML = `<td class="ref">${esc(o.ref)}</td><td><strong>${esc(o.customer)}</strong><small class="cell-sub">${esc(o.email || o.phone)}</small></td><td><span class="channel wa">${o.customerRequestId ? "Website customer" : "Staff-created"}</span></td><td>${esc(o.division)}</td><td>${esc(o.requestedDate || "Not specified")}</td><td class="money">Pending review</td><td><label class="pill pending">${esc(o.status)}</label></td><td><span class="assignee">Current operator</span><small class="cell-sub"><button type="button" class="table-action" data-preorder-action="${esc(o.ref)}">Review & issue offer</button></small></td>`;
    document.querySelector("#ordersTable tbody").prepend(tr);
  }
  window.addEventListener("froventa:staff-ready", syncCustomerWebsitePreorders);
  $("saveWhatsAppOrder").addEventListener("click", () => {
    note("Staff-created preorder invitations are not connected to the database yet. No local request was saved.");
    return;
    const type = $("orderCustomerType").value,
      search = $("orderCustomerSearch").value.trim(),
      name = type === "new" ? $("waCustomerName").value.trim() : search;
    const rawPhone = $("waCustomerPhone").value.trim(),
      phone = rawPhone.replace(/\D/g, ""),
      email = $("orderCustomerEmail").value.trim();
    if (!name || phone.length < 10 || !items.length) {
      note(
        "Select or enter a customer, provide a valid WhatsApp number and add at least one catalogue item.",
      );
      return;
    }
    if (type === "new" && !email) {
      note("Enter the new customer email address for the account invitation.");
      return;
    }
    if (type === "existing" && !customerMatches(search).length) {
      note(
        "Choose an existing customer from the customer list, or switch Customer type to New customer.",
      );
      return;
    }
    const stockDemand = new Map();
    for (const item of items) {
      const row = stockFor(item.product, item.variant);
      if (!row) {
        note(
          `${item.product} · ${item.variant} is no longer linked to an inventory record. Refresh the form and try again.`,
        );
        populateProducts();
        return;
      }
      stockDemand.set(row, (stockDemand.get(row) || 0) + item.qty);
    }
    for (const [row, qty] of stockDemand) {
      const available =
        Number(row.dataset.onhand) - Number(row.dataset.reserved);
      if (qty > available) {
        note(
          `${row.dataset.product} · ${row.dataset.variant} has only ${Math.max(0, available)} available across the selected items. Reduce the quantities and try again.`,
        );
        populateProducts();
        return;
      }
    }
    const rows = [...document.querySelectorAll("#ordersTable tbody tr")],
      max = rows.reduce(
        (m, r) =>
          Math.max(
            m,
            Number(
              (r.querySelector(".ref")?.textContent || "").match(
                /(\d+)$/,
              )?.[1] || 0,
            ),
          ),
        248,
      ),
      ref = "FRV-" + String(max + 1).padStart(5, "0");
    const division = $("orderDivision").value,
      total = items.reduce((n, x) => n + x.price * x.qty, 0),
      token =
        (crypto.randomUUID
          ? crypto.randomUUID()
          : Date.now().toString(36) + Math.random().toString(36).slice(2)) +
        Math.random().toString(36).slice(2);
    const order = {
      ref,
      customer: name,
      phone: rawPhone,
      email,
      customerType: type,
      channel:
        type === "new"
          ? "New customer invitation"
          : "Existing customer · WhatsApp",
      division,
      requestedDate: $("waRequestedDate").value || "Not specified",
      fulfilment: $("waFulfilment").value,
      requestedItems: items.map((x) => ({
        product: x.product,
        variant: x.variant,
        qty: x.qty,
        price: x.price,
        division: x.division,
      })),
      items: items.map((x) => ({ ...x })),
      total,
      note: $("waOrderNote").value.trim(),
      status: "Awaiting review",
      token,
      createdAt: new Date().toISOString(),
      createdBy: "Current operator",
    };
    const all = read();
    all.unshift(order);
    save(all);
    appendRow(order);
    filterOrders();
    const link = new URL("customer-offer.html", location.href);
    link.searchParams.set("token", token);
    const message =
      type === "new"
        ? `Hello ${name} 👋\n\nWelcome to Froventa! Please use this secure invitation to create your account and review your preorder:\n${link.href}\n\nCreating an account does not accept the offer. You must review and accept it yourself.\n\nFroventa | Ice Cream & Beverage Solutions`
        : `Hello ${name} 👋\n\nYour Froventa preorder request (${ref}) has been recorded. Please open the link below, sign in to your account and review the offer when it is ready:\n${link.href}\n\nOnly you can accept or decline this offer.\n\nFroventa | Ice Cream & Beverage Solutions`;
    close();
    note(
      `Preorder ${ref} created. Preparing ${type === "new" ? "new-customer invitation" : "WhatsApp message"}; no stock has been reserved yet.`,
    );
    if (type === "existing") {
      const waPhone = phone.startsWith("0") ? "234" + phone.slice(1) : phone;
      const a = document.createElement("a");
      a.href =
        "https://wa.me/" + waPhone + "?text=" + encodeURIComponent(message);
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } else {
      const mail =
        "mailto:" +
        encodeURIComponent(email) +
        "?subject=" +
        encodeURIComponent(`Your Froventa invitation · ${ref}`) +
        "&body=" +
        encodeURIComponent(message);
      const a = document.createElement("a");
      a.href = mail;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  });
  document
    .querySelector("#ordersTable tbody")
    .addEventListener("click", (e) => {
      const b = e.target.closest("[data-preorder-action]");
      if (!b) return;
      const o = read().find((x) => x.ref === b.dataset.preorderAction);
      if (!o) return;
      if (o.status === "Awaiting review") {
        openStaffPreorderReview(o);
      } else if (o.token) {
        const u = new URL("customer-offer.html", location.href);
        u.searchParams.set("token", o.token);
        window.open(u.href, "_blank", "noopener");
      }
    });
})();

// Admin-managed payment accounts are stored in the CMS database.
(() => {
  const panel = document.getElementById("bankAccountsPanel");
  if (!panel) return;
  if (typeof isAdmin !== "undefined" && isAdmin) panel.hidden = false;
  else return;
  let accounts = [],
    bank = document.getElementById("bankName"),
    name = document.getElementById("bankAccountName"),
    number = document.getElementById("bankAccountNumber"),
    list = document.getElementById("bankAccountsList");
  const esc = (v) =>
    String(v ?? "").replace(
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
  async function load() {
    const client = window.froventaSupabase;
    if (!client) return;
    const { data, error } = await client.rpc("staff_cms_get_settings", { p_keys: ["payment_accounts"] });
    if (error) { note("Payment accounts need the latest CMS database migration."); return; }
    accounts = Array.isArray(data?.payment_accounts) ? data.payment_accounts : [];
    render();
  }
  function render() {
    const rows = accounts;
    list.innerHTML = rows.length
      ? rows
          .map(
            (a, i) =>
              `<div class="bank-account-row"><div><strong>${esc(a.bank)}</strong><small>${esc(a.accountName)} · ${esc(a.accountNumber)}</small><small>${a.active === false ? "Inactive" : "Active"}${a.isDefault ? " · Default" : ""}</small></div><div class="bank-account-actions"><button type="button" data-bank-default="${i}" ${a.active === false ? "disabled" : ""}>Set default</button><button type="button" data-bank-toggle="${i}">${a.active === false ? "Activate" : "Deactivate"}</button><button type="button" data-bank-delete="${i}">Delete</button></div></div>`,
          )
          .join("")
      : '<p class="form-hint">No payment accounts added yet. Add at least one account before sending payment instructions.</p>';
  }
  async function saveAccounts(rows) {
    const client = window.froventaSupabase;
    if (!client) { note("Sign in to save payment accounts."); return false; }
    const { error } = await client.rpc("staff_cms_save_settings", { p_values: { payment_accounts: rows } });
    if (error) { note(`Could not save payment accounts: ${error.message}`); return false; }
    accounts = rows;
    render();
    return true;
  }
  document.addEventListener("froventa:staff-ready", load, { once: true });
  document.getElementById("addBankAccount").addEventListener("click", async () => {
    const b = bank.value.trim(),
      n = name.value.trim(),
      a = number.value.trim();
    if (!b || !n || !/^\d{8,20}$/.test(a)) {
      note(
        "Enter a bank name, account name and a valid account number (8–20 digits).",
      );
      return;
    }
    const rows = [...accounts];
    rows.push({
      bank: b,
      accountName: n,
      accountNumber: a,
      active: true,
      isDefault: rows.length === 0,
      createdAt: new Date().toISOString(),
    });
    if (!(await saveAccounts(rows))) return;
    bank.value = "";
    name.value = "";
    number.value = "";
    note(
      "Payment account added. Active accounts will appear in immediate WhatsApp order messages.",
    );
  });
  list.addEventListener("click", async (e) => {
    const d = e.target.closest(
      "[data-bank-default],[data-bank-toggle],[data-bank-delete]",
    );
    if (!d) return;
    const rows = [...accounts],
      i = Number(
        d.dataset.bankDefault ?? d.dataset.bankToggle ?? d.dataset.bankDelete,
      );
    if (!rows[i]) return;
    if (d.hasAttribute("data-bank-delete")) {
      if (!confirm("Delete this payment account?")) return;
      rows.splice(i, 1);
    } else if (d.hasAttribute("data-bank-toggle")) {
      rows[i].active = rows[i].active === false;
      if (
        rows[i].active &&
        !rows.some((a, j) => j !== i && a.isDefault && a.active !== false)
      )
        rows[i].isDefault = true;
    } else {
      if (rows[i].active === false) return;
      rows.forEach((a, j) => (a.isDefault = j === i));
    }
    await saveAccounts(rows);
  });
  render();
})();

/* Staff & Permissions — account provisioning requires a trusted server workflow. */
(() => {
  const $ = (id) => document.getElementById(id);
  if (!$("staffPage")) return;
  const modules = [
    "Dashboard",
    "Orders & Preorders",
    "Products & Catalogue",
    "Inventory & Purchases",
    "Payments",
    "Customers",
    "Academy",
    "Delivery & Pickup",
    "Supplies & Equipment",
    "Reports & Analytics",
    "Staff & Permissions",
    "Website Management",
    "General Settings",
  ];
  const roles = [
    "Super Admin",
    "Owner",
    "Business Manager",
    "Accountant",
    "Operator",
  ];
  const defaults = {
    "Super Admin": modules.map(() => true),
    Owner: [
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      false,
      false,
      false,
    ],
    "Business Manager": [
      true,
      true,
      true,
      true,
      false,
      true,
      true,
      true,
      true,
      true,
      false,
      false,
      false,
    ],
    Accountant: [
      true,
      true,
      false,
      true,
      true,
      true,
      false,
      false,
      false,
      true,
      false,
      false,
      false,
    ],
    Operator: [
      true,
      true,
      false,
      false,
      false,
      true,
      true,
      true,
      false,
      false,
      false,
      false,
      false,
    ],
  };
  const $esc = (v) =>
    String(v ?? "").replace(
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
  let staffRecords = [], audit = [];
  const save = () => note("Staff invites and role changes require a trusted server workflow; no change was saved.");
  function log(action, detail) {
    audit.unshift({ at: new Date().toISOString(), action, detail });
    audit = audit.slice(0, 60);
    renderAudit();
  }
  function effective(r) {
    return Array.isArray(r.permissions)
      ? r.permissions
      : defaults[r.role] || defaults.Operator;
  }
  function render() {
    const q = $("staffSearch").value.toLowerCase(),
      f = $("staffStatusFilter").value;
    const rows = staffRecords.filter(
      (x) =>
        (f === "All" || x.status === f) &&
        [x.name, x.username, x.email, x.phone, x.role, x.division]
          .join(" ")
          .toLowerCase()
          .includes(q),
    );
    $("staffRows").innerHTML = rows.length
      ? rows
          .map(
            (x) =>
              `<tr><td><strong>${$esc(x.name)}</strong><small class="staff-subline">${$esc(x.email)}${x.phone ? " · " + $esc(x.phone) : ""}</small></td><td><code>${$esc(x.username || "Not set")}</code></td><td>${$esc(x.role)}</td><td>${$esc(x.division)}</td><td><span class="pill ${x.status === "Active" ? "paid" : x.status === "Inactive" ? "cancelled" : "pending"}">${$esc(x.status)}</span></td><td>${$esc(x.lastActive || "—")}</td><td><button class="text-action staff-edit" data-id="${$esc(x.id)}">Manage</button> <button class="text-action staff-toggle" data-id="${$esc(x.id)}">${x.status === "Inactive" ? "Activate" : "Deactivate"}</button></td></tr>`,
          )
          .join("")
      : '<tr><td colspan="7" class="empty-state">No staff members match this search.</td></tr>';
    $("staffTotal").textContent = staffRecords.length;
    $("staffActive").textContent = staffRecords.filter(
      (x) => x.status === "Active",
    ).length;
    $("staffInvited").textContent = staffRecords.filter(
      (x) => x.status === "Invited",
    ).length;
    $("staffInactive").textContent = staffRecords.filter(
      (x) => x.status === "Inactive",
    ).length;
  }
  const matrix = {
    "SUPER ADMIN": defaults["Super Admin"].map(() => "Full"),
    OWNER: [
      "View",
      "View",
      "View",
      "View",
      "View",
      "View",
      "View",
      "View",
      "View",
      "View",
      "No access",
      "No access",
      "No access",
    ],
    "BUSINESS MANAGER": [
      "View",
      "Process assigned",
      "Manage assigned",
      "Manage assigned",
      "No access",
      "Manage assigned",
      "Manage assigned",
      "Manage assigned",
      "Manage assigned",
      "View assigned",
      "No access",
      "No access",
      "No access",
    ],
    ACCOUNTANT: [
      "View",
      "View",
      "No access",
      "View",
      "Record / view",
      "View",
      "No access",
      "No access",
      "No access",
      "View financial",
      "No access",
      "No access",
      "No access",
    ],
    OPERATOR: [
      "View",
      "Process assigned",
      "No access",
      "No access",
      "No access",
      "View assigned",
      "Process assigned",
      "Update assigned",
      "No access",
      "No access",
      "No access",
      "No access",
      "No access",
    ],
  };
  $("permissionRows").innerHTML = modules
    .map(
      (m, i) =>
        `<tr><td><strong>${m}</strong></td>${["SUPER ADMIN", "OWNER", "BUSINESS MANAGER", "ACCOUNTANT", "OPERATOR"].map((r) => `<td>${matrix[r][i]}</td>`).join("")}</tr>`,
    )
    .join("");
  function permissionEditor(selected) {
    $("staffPermissionChoices").innerHTML = modules
      .map(
        (m, i) =>
          `<label class="staff-permission-choice"><input type="checkbox" data-staff-permission="${i}" ${selected[i] ? "checked" : ""}><span>${m}</span></label>`,
      )
      .join("");
  }
  function modal(record) {
    $("staffModalTitle").textContent = record
      ? "Manage staff account"
      : "Add staff member";
    $("staffEditId").value = record?.id || "";
    $("staffName").value = record?.name || "";
    $("staffUsername").value = record?.username || "";
    $("staffEmail").value = record?.email || "";
    $("staffPhone").value = record?.phone || "";
    $("staffRole").value = record?.role || "Operator";
    $("staffDivision").value = record?.division || "All";
    $("staffStatus").value = record?.status || "Invited";
    $("staffTempPasswordResult").hidden = true;
    $("staffTempPasswordResult").textContent = "";
    $("staffCredentialHint").textContent = record
      ? `Credential status: ${record.credentialStatus || "Setup required"}. Passwords are never stored in this browser workspace.`
      : "Generate a temporary password. It will be shown once and must be delivered securely.";
    permissionEditor(
      record ? effective(record) : defaults[$("staffRole").value],
    );
    $("staffModal").hidden = false;
  }
  function close() {
    $("staffModal").hidden = true;
  }
  function renderAudit() {
    $("staffAuditRows").innerHTML = audit.length
      ? audit
          .slice(0, 12)
          .map(
            (a) =>
              `<div class="staff-audit-row"><strong>${$esc(a.action)}</strong><span>${$esc(a.detail)}</span><small>${new Date(a.at).toLocaleString()}</small></div>`,
          )
          .join("")
      : '<p class="form-hint">No account changes recorded yet.</p>';
  }
  $("addStaffBtn").addEventListener("click", () => modal());
  $("closeStaffModal").addEventListener("click", close);
  $("cancelStaffModal").addEventListener("click", close);
  $("staffRole").addEventListener("change", () =>
    permissionEditor(defaults[$("staffRole").value]),
  );
  $("generateStaffPassword").addEventListener("click", () => note("Create or reset credentials through Supabase Auth. This screen cannot generate real staff credentials."));
  $("saveStaffBtn").addEventListener("click", () => {
    note("Staff invitations and role changes require a trusted server workflow. No change was saved.");
    return;
    const name = $("staffName").value.trim(),
      email = $("staffEmail").value.trim(),
      username = $("staffUsername").value.trim().toLowerCase();
    if (!name || !email || !email.includes("@") || !username) {
      note("Enter the staff name, valid email and username.");
      return;
    }
    if (!/^[a-z0-9._-]{3,30}$/.test(username)) {
      note(
        "Username must be 3–30 characters using letters, numbers, dots, underscores or hyphens.",
      );
      return;
    }
    const id = $("staffEditId").value;
    if (staffRecords.some((x) => x.username === username && x.id !== id)) {
      note("That username is already assigned. Choose another.");
      return;
    }
    const selected = [
      ...$("staffPermissionChoices").querySelectorAll(
        "[data-staff-permission]",
      ),
    ].map((c) => c.checked);
    const old = staffRecords.find((x) => x.id === id);
    const record = {
      id: id || "STF-" + String(Date.now()).slice(-7),
      name,
      username,
      email,
      phone: $("staffPhone").value.trim(),
      role: $("staffRole").value,
      division: $("staffDivision").value,
      status: $("staffStatus").value,
      lastActive: old?.lastActive || "—",
      permissions: selected,
      credentialStatus: old?.credentialStatus || "Setup required",
    };
    if (id) staffRecords = staffRecords.map((x) => (x.id === id ? record : x));
    else staffRecords.push(record);
    save();
    log(
      id ? "Staff account updated" : "Staff account created",
      `${name} (${username}) · ${record.role} · ${record.status}`,
    );
    render();
    close();
    note(
      id
        ? "Staff account updated."
        : "Staff account created. Sign-in must be connected before staff can log in.",
    );
  });
  $("staffRows").addEventListener("click", (e) => {
    const edit = e.target.closest(".staff-edit"),
      toggle = e.target.closest(".staff-toggle");
    if (edit) {
      const rec = staffRecords.find((x) => x.id === edit.dataset.id);
      if (rec) modal(rec);
    }
    if (toggle) {
      const rec = staffRecords.find((x) => x.id === toggle.dataset.id);
      if (rec) {
        rec.status = rec.status === "Inactive" ? "Active" : "Inactive";
        save();
        log(
          `Account ${rec.status.toLowerCase()}`,
          `${rec.name} (${rec.username})`,
        );
        render();
        note(`Staff status changed to ${rec.status} in this browser.`);
      }
    }
  });
  $("staffSearch").addEventListener("input", render);
  $("staffStatusFilter").addEventListener("change", render);
  document.querySelectorAll("[data-staff-tab]").forEach((btn) =>
    btn.addEventListener("click", () => {
      document
        .querySelectorAll("[data-staff-tab]")
        .forEach((b) => b.classList.toggle("selected", b === btn));
      $("staffDirectoryPane").hidden = btn.dataset.staffTab !== "directory";
      $("staffRolesPane").hidden = btn.dataset.staffTab !== "roles";
    }),
  );
  $("clearStaffAudit").addEventListener("click", () => {
    if (!confirm("Clear the activity log shown in this session?")) return;
    audit = [];
    renderAudit();
  });
  render();
  renderAudit();
})();

// Reports & Analytics currently has no connected database records.
const froventaReportData = {
  sales: [],
  orders: [],
  inventory: [],
  payments: [],
  products: [],
  academy: [],
  delivery: [],
};
const froventaReportDefs = {
  sales: {
    title: "Sales & revenue",
    headers: [
      "Order ref.",
      "Customer",
      "Division",
      "Date",
      "Sales amount (₦)",
      "Status",
    ],
    chart: "Revenue by order",
    notes:
      "No business records are loaded. Revenue reporting will follow finalized order status and the approved accounting policy.",
    k: [
      "Gross sales",
      "Completed orders",
      "Average order value",
      "Outstanding balance",
    ],
    kind: "money",
  },
  orders: {
    title: "Orders & preorders",
    headers: [
      "Order ref.",
      "Customer",
      "Division",
      "Requested date",
      "Order type",
      "Status",
      "Order value (₦)",
    ],
    chart: "Order value by record",
    notes:
      "Track immediate orders and preorders separately. Preorder requests are not sales until accepted, finalized and fulfilled according to the business workflow.",
    k: ["Total orders", "Preorders", "Immediate orders", "Awaiting review"],
    kind: "count",
  },
  inventory: {
    title: "Inventory & stock movement",
    headers: [
      "Product",
      "Variant",
      "Division",
      "On hand",
      "Reserved",
      "Reorder level",
    ],
    chart: "On-hand quantity",
    notes:
      "No inventory records are loaded. This report will cover saleable inventory and purchase-related stock movement.",
    k: [
      "Tracked variants",
      "Units on hand",
      "Units reserved",
      "Low-stock variants",
    ],
    kind: "stock",
  },
  payments: {
    title: "Payments & balances",
    headers: [
      "Payment ref.",
      "Order ref.",
      "Customer",
      "Date",
      "Amount received (₦)",
      "Order total (₦)",
      "Payment status",
    ],
    chart: "Received vs outstanding",
    notes:
      "Only funds physically verified against the actual payment account should count as verified receipts. Outstanding balance is order total less verified receipts.",
    k: [
      "Verified receipts",
      "Orders with balances",
      "Amount outstanding",
      "Unpaid orders",
    ],
    kind: "money",
  },
  products: {
    title: "Product performance",
    headers: [
      "Product",
      "Variant",
      "Division",
      "Units sold",
      "Sales value (₦)",
    ],
    chart: "Sales value by product",
    notes:
      "Product performance helps identify best-selling items. Production cost and margin reporting will require reliable cost records and should use the approved most-recent-purchase-cost basis.",
    k: ["Products tracked", "Units sold", "Sales value", "Top product"],
    kind: "product",
  },
  academy: {
    title: "Academy applications",
    headers: [
      "Application ref.",
      "Applicant",
      "Programme",
      "Date received",
      "Status",
    ],
    chart: "Applications by programme",
    notes:
      "This view tracks training applications, not course enrolments. Programme duration and fees should come from the Academy programme records.",
    k: ["Applications", "New applications", "Accepted", "Rejected"],
    kind: "count",
  },
  delivery: {
    title: "Delivery & fulfilment",
    headers: [
      "Delivery ref.",
      "Order ref.",
      "Customer",
      "Date",
      "Status",
      "Destination",
      "Delivery fee (₦)",
    ],
    chart: "Delivery fees by order",
    notes:
      "Delivery charges use configured distance-based route pricing, coverage rules and any authorized admin override.",
    k: ["Deliveries", "Delivered", "In transit", "Delivery fees"],
    kind: "delivery",
  },
};
function renderFroventaReports() {
  const $ = (id) => document.getElementById(id);
  if (!$("reportType")) return;
  const type = $("reportType").value,
    def = froventaReportDefs[type],
    period = $("reportPeriod").value,
    division = $("reportDivision").value,
    q = $("reportSearch").value.trim().toLowerCase();
  let rows = froventaReportData[type].slice();
  if (division !== "All") rows = rows.filter((r) => r.includes(division));
  if (period !== "all") {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - Number(period));
    rows = rows.filter((r) => {
      const d = r.find(
        (v) => typeof v === "string" && /^2026-\d\d-\d\d$/.test(v),
      );
      return !d || new Date(d + "T12:00:00") >= cutoff;
    });
  }
  if (q) rows = rows.filter((r) => r.join(" ").toLowerCase().includes(q));
  $("reportTableTitle").textContent = def.title + " records";
  $("reportChartTitle").textContent = def.chart;
  $("reportTableHead").innerHTML =
    "<tr>" + def.headers.map((h) => "<th>" + h + "</th>").join("") + "</tr>";
  $("reportTableBody").innerHTML =
    rows
      .map(
        (r) =>
          "<tr>" +
          r
            .map(
              (v) =>
                "<td>" +
                String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;") +
                "</td>",
            )
            .join("") +
          "</tr>",
      )
      .join("") ||
    `<tr><td colspan="${def.headers.length}" class="empty-state">No records match these filters.</td></tr>`;
  $("reportRowCount").textContent = rows.length + " records";
  $("reportInsights").textContent = def.notes;
  let labels = [],
    values = [];
  if (type === "sales") {
    labels = rows.map((r) => r[0]);
    values = rows.map((r) => r[4]);
  } else if (type === "orders") {
    labels = rows.map((r) => r[0]);
    values = rows.map((r) => r[6]);
  } else if (type === "inventory") {
    labels = rows.map((r) => r[0]);
    values = rows.map((r) => r[3]);
  } else if (type === "payments") {
    labels = rows.map((r) => r[0]);
    values = rows.map((r) => r[4]);
  } else if (type === "products") {
    labels = rows.map((r) => r[0]);
    values = rows.map((r) => r[4]);
  } else if (type === "academy") {
    const counts = {};
    rows.forEach((r) => (counts[r[2]] = (counts[r[2]] || 0) + 1));
    labels = Object.keys(counts);
    values = Object.values(counts);
  } else {
    labels = rows.map((r) => r[0]);
    values = rows.map((r) => r[6]);
  }
  const max = Math.max(1, ...values);
  $("reportChart").innerHTML = values.length
    ? values
        .map(
          (v, i) =>
            `<div class="report-bar-row"><span title="${labels[i]}">${labels[i]}</span><div class="report-bar-track"><i style="width:${Math.max(3, (v / max) * 100)}%"></i></div><b>${type === "inventory" || type === "academy" ? v : Number(v).toLocaleString("en-NG")}</b></div>`,
        )
        .join("")
    : '<p class="form-hint">No chart data for this selection.</p>';
  const sum = (arr, i) => arr.reduce((n, r) => n + (Number(r[i]) || 0), 0);
  let k = [];
  if (type === "sales") {
    k = [
      ["Gross sales", "₦" + sum(rows, 4).toLocaleString("en-NG")],
      ["Completed orders", rows.length],
      [
        "Average order value",
        "₦" +
          Math.round(sum(rows, 4) / (rows.length || 1)).toLocaleString("en-NG"),
      ],
      ["Outstanding balance", "₦0"],
    ];
  } else if (type === "orders") {
    k = [
      ["Total orders", rows.length],
      ["Preorders", rows.filter((r) => r[4] === "Preorder").length],
      ["Immediate orders", rows.filter((r) => r[4] === "Immediate").length],
      [
        "Awaiting review",
        rows.filter((r) => r[5] === "Awaiting review").length,
      ],
    ];
  } else if (type === "inventory") {
    k = [
      ["Tracked variants", rows.length],
      ["Units on hand", sum(rows, 3)],
      ["Units reserved", sum(rows, 4)],
      ["Low-stock variants", rows.filter((r) => r[3] <= r[5]).length],
    ];
  } else if (type === "payments") {
    k = [
      [
        "Verified receipts",
        "₦" +
          rows
            .filter((r) => r[6] === "Verified")
            .reduce((n, r) => n + r[4], 0)
            .toLocaleString("en-NG"),
      ],
      ["Orders with balances", rows.filter((r) => r[5] > r[4]).length],
      [
        "Amount outstanding",
        "₦" +
          rows
            .reduce((n, r) => n + Math.max(0, r[5] - r[4]), 0)
            .toLocaleString("en-NG"),
      ],
      ["Unpaid orders", rows.filter((r) => r[6] === "Unpaid").length],
    ];
  } else if (type === "products") {
    k = [
      ["Products tracked", rows.length],
      ["Units sold", sum(rows, 3)],
      ["Sales value", "₦" + sum(rows, 4).toLocaleString("en-NG")],
      ["Top product", rows.slice().sort((a, b) => b[4] - a[4])[0]?.[0] || "—"],
    ];
  } else if (type === "academy") {
    k = [
      ["Applications", rows.length],
      ["New applications", rows.filter((r) => r[4] === "New").length],
      ["Accepted", rows.filter((r) => r[4] === "Accepted").length],
      ["Rejected", rows.filter((r) => r[4] === "Rejected").length],
    ];
  } else {
    k = [
      ["Deliveries", rows.length],
      ["Delivered", rows.filter((r) => r[4] === "Delivered").length],
      ["In transit", rows.filter((r) => r[4] === "Out for dispatch").length],
      ["Delivery fees", "₦" + sum(rows, 6).toLocaleString("en-NG")],
    ];
  }
  k.forEach((v, i) => {
    $("reportKpi" + (i + 1) + "Label").textContent = v[0];
    $("reportKpi" + (i + 1)).textContent = v[1];
    $("reportKpi" + (i + 1) + "Note").textContent =
      "No connected database records";
  });
  window.froventaCurrentReport = { type, headers: def.headers, rows };
}
(function initFroventaReports() {
  const ids = ["reportType", "reportPeriod", "reportDivision", "reportSearch"];
  ids.forEach((id) =>
    document
      .getElementById(id)
      ?.addEventListener(
        id === "reportSearch" ? "input" : "change",
        renderFroventaReports,
      ),
  );
  document
    .getElementById("resetReportFilters")
    ?.addEventListener("click", () => {
      document.getElementById("reportType").value = "sales";
      document.getElementById("reportPeriod").value = "30";
      document.getElementById("reportDivision").value = "All";
      document.getElementById("reportSearch").value = "";
      renderFroventaReports();
    });
  document.getElementById("exportReport")?.addEventListener("click", () => {
    const r = window.froventaCurrentReport;
    if (!r) return;
    const csv = [r.headers, ...r.rows]
      .map((row) =>
        row
          .map((v) => '"' + String(v ?? "").replace(/"/g, '""') + '"')
          .join(","),
      )
      .join("\r\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }),
      url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = "froventa-" + r.type + "-report.csv";
    a.click();
    URL.revokeObjectURL(url);
    note("CSV report exported.");
  });
  document
    .getElementById("printReport")
    ?.addEventListener("click", () => window.print());
})();

/* Website Management — content draft saved in the CMS database. */
(() => {
  const $ = (id) => document.getElementById(id);
  if (!$("websitePage")) return;
  const divisionDefaults = {
    creamery: {
      headline: "Ice cream moments worth sharing.",
      description:
        "Explore Froventa ice cream, beverages and café favourites, made to bring people together.",
      button: "Explore the menu",
      link: "/shop",
    },
    supplies: {
      headline: "The supplies behind better creations.",
      description:
        "Source ingredients, mixes, packaging and production essentials through Froventa Supplies.",
      button: "Explore supplies",
      link: "/supplies",
    },
    equipment: {
      headline: "The right tools for your next batch.",
      description:
        "Find practical equipment and tools for ice cream and beverage production.",
      button: "Explore equipment",
      link: "/equipment",
    },
    academy: {
      headline: "Build skills. Create with confidence.",
      description:
        "Apply for practical ice cream and drinks production training with Froventa Academy.",
      button: "Explore training",
      link: "/academy",
    },
  };
  const ids = [
    "webEyebrow",
    "webHeadline",
    "webIntro",
    "webPrimaryLabel",
    "webPrimaryLink",
    "webSecondaryLabel",
    "webSecondaryLink",
    "webHeroImage",
    "webHeroAlt",
    "webAnnouncement",
    "webAnnouncementLink",
    "webAnnouncementActive",
    "webBrand",
    "webDescriptor",
    "webEmail",
    "webWhatsApp",
    "webInstagram",
    "webTikTok",
    "webAddress",
    "webFooterNote",
    "navShop",
    "navSupplies",
    "navEquipment",
    "navAcademy",
    "navAbout",
    "navContact",
    "webSeoTitle",
    "webSeoDescription",
    "webSocialImage",
    "webCanonical",
    "webIndexing",
  ];
  let data = {};
  function val(id) {
    const el = $(id);
    return el.type === "checkbox" ? el.checked : el.value;
  }
  function set(id, v) {
    if (v === undefined || !$(id)) return;
    if ($(id).type === "checkbox") $(id).checked = !!v;
    else $(id).value = v;
  }
  function readDivision() {
    const k = $("webDivisionSelect").value;
    return data.divisions?.[k] || divisionDefaults[k];
  }
  function loadDivision() {
    const d = readDivision();
    $("webDivisionHeadline").value = d.headline || "";
    $("webDivisionDescription").value = d.description || "";
    $("webDivisionButton").value = d.button || "";
    $("webDivisionLink").value = d.link || "";
    $("webDivisionImage").value = d.image || "";
    $("webDivisionAlt").value = d.alt || "";
  }
  function refreshPreview() {
    $("webPreviewEyebrow").textContent = $("webEyebrow").value;
    $("webPreviewHeadline").textContent = $("webHeadline").value;
    $("webPreviewIntro").textContent = $("webIntro").value;
    $("webPreviewButton").textContent =
      $("webPrimaryLabel").value || "Explore Froventa";
    $("seoPreviewTitle").textContent = $("webSeoTitle").value;
    $("seoPreviewUrl").textContent =
      $("webCanonical").value || "Your website address";
    $("seoPreviewDescription").textContent =
      $("webSeoDescription").value ||
      "Your homepage description will appear here.";
    $("seoDescriptionCount").textContent =
      $("webSeoDescription").value.length + " / 160 characters";
  }
  ids.forEach((id) => set(id, data[id]));
  loadDivision();
  refreshPreview();
  async function loadWebsiteDraft() {
    const client = window.froventaSupabase;
    if (!client) return;
    const { data: settings, error } = await client.rpc("staff_cms_get_settings", { p_keys: ["website"] });
    if (error) { note("Website content needs the latest CMS database migration."); return; }
    data = settings?.website || {};
    ids.forEach((id) => set(id, data[id]));
    loadDivision();
    refreshPreview();
  }
  document.addEventListener("froventa:staff-ready", loadWebsiteDraft, { once: true });
  document.querySelectorAll("[data-web-tab]").forEach((btn) =>
    btn.addEventListener("click", () => {
      document
        .querySelectorAll("[data-web-tab]")
        .forEach((b) => b.classList.toggle("selected", b === btn));
      ["home", "divisions", "navigation", "seo"].forEach((k) => {
        $("web" + k[0].toUpperCase() + k.slice(1)).hidden =
          k !== btn.dataset.webTab;
      });
    }),
  );
  $("webDivisionSelect").addEventListener("change", loadDivision);
  [
    "webEyebrow",
    "webHeadline",
    "webIntro",
    "webPrimaryLabel",
    "webSeoTitle",
    "webSeoDescription",
    "webCanonical",
  ].forEach((id) => $(id).addEventListener("input", refreshPreview));
  $("saveWebsite").addEventListener("click", async () => {
    ids.forEach((id) => (data[id] = val(id)));
    const k = $("webDivisionSelect").value;
    data.divisions = data.divisions || {};
    data.divisions[k] = {
      headline: $("webDivisionHeadline").value,
      description: $("webDivisionDescription").value,
      button: $("webDivisionButton").value,
      link: $("webDivisionLink").value,
      image: $("webDivisionImage").value,
      alt: $("webDivisionAlt").value,
    };
    const client = window.froventaSupabase;
    if (!client) { note("Sign in to save website content."); return; }
    const { error } = await client.rpc("staff_cms_save_settings", { p_values: { website: data } });
    if (!error) {
      $("websitePublishState").textContent = "Saved draft";
      $("websitePublishState").className = "pill paid";
      note("Website draft saved to the database. Publishing still needs a deployment workflow.");
    } else note("Could not save website content: " + error.message);
  });
})();
