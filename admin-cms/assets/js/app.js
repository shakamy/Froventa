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
document
  .getElementById("saveDraft")
  .addEventListener("click", () =>
    note("Draft saved."),
  );
const preorderOfferKey = "froventaPreorderOffers_v1";
function readPreorderOffers() {
  try {
    return JSON.parse(localStorage.getItem(preorderOfferKey) || "{}");
  } catch (e) {
    return {};
  }
}
function writePreorderOffers(data) {
  localStorage.setItem(preorderOfferKey, JSON.stringify(data));
}
function setReviewOrderStatus(status) {
  const row =
    document.querySelector(
      `#ordersTable tbody tr[data-order-ref="${activeReviewRef}"]`,
    ) || document.querySelector("#ordersTable tbody tr.open-review-row");
  if (row) {
    row.dataset.status = status;
    const pill = row.querySelector(".pill");
    if (pill) {
      pill.textContent = status;
      pill.className =
        "pill " +
        (status === "Offer sent"
          ? "offer"
          : status === "Awaiting payment"
            ? "pending"
            : status === "Declined"
              ? "delivery"
              : "pending");
    }
  }
  try {
    const staff = JSON.parse(
        localStorage.getItem("froventaStaffPreorders_v1") || "[]",
      ),
      o = staff.find((x) => x.ref === activeReviewRef);
    if (o?.customerRequestId) {
      const requests = JSON.parse(
          localStorage.getItem("froventaCustomerPreorders_preview_v1") || "[]",
        ),
        r = requests.find((x) => x.id === o.customerRequestId);
      if (r) {
        r.status = status;
        r.staffReference = o.ref;
        r.statusHistory = r.statusHistory || [];
        r.statusHistory.push({
          status,
          at: new Date().toISOString(),
          note: "Updated by Froventa staff.",
        });
        localStorage.setItem(
          "froventaCustomerPreorders_preview_v1",
          JSON.stringify(requests),
        );
      }
    }
  } catch (e) {}
}

function releasePreorderOffer(offer, status) {
  offer.reservationIds.forEach((id) => {
    const r = stockReservations.find((x) => x.id === id);
    if (!r || r.status !== "Reserved") return;
    const row = inventoryRows().find(
      (x) => x.dataset.product === r.product && x.dataset.variant === r.variant,
    );
    if (!row) return;
    const previous = Number(row.dataset.onhand);
    row.dataset.reserved = String(
      Math.max(0, Number(row.dataset.reserved) - r.qty),
    );
    r.status = "Released";
    r.completedAt = new Date().toISOString();
    writeInventoryMovement(
      row,
      "Order reservation released",
      -r.qty,
      previous,
      previous,
      offer.orderRef,
      Number(row.dataset.cost) || 0,
      { reservationId: r.id, reason: status },
    );
    updateInventoryRow(row);
  });
  offer.status = status;
  offer.respondedAt = new Date().toISOString();
  const staffRows = JSON.parse(
    localStorage.getItem("froventaStaffPreorders_v1") || "[]",
  );
  const staffOrder = staffRows.find((x) => x.ref === offer.orderRef);
  if (staffOrder) {
    staffOrder.status = status;
    staffOrder.respondedAt = offer.respondedAt;
    localStorage.setItem(
      "froventaStaffPreorders_v1",
      JSON.stringify(staffRows),
    );
    const orderRow = document.querySelector(
      `#ordersTable tbody tr[data-order-ref="${offer.orderRef}"]`,
    );
    if (orderRow) {
      orderRow.dataset.status = status;
      const pill = orderRow.querySelector(".pill");
      if (pill) pill.textContent = status;
    }
  }
  saveReservations();
  saveInventorySnapshot();
  saveInventoryHistory();
  renderReservations();
  refreshReservationProducts();
  updateInventoryMetrics();
  filterInventory();
}
function expireLocalOffers() {
  const offers = readPreorderOffers(),
    now = Date.now();
  Object.values(offers).forEach((o) => {
    if (o.status === "Offer sent" && new Date(o.expiresAt).getTime() <= now)
      releasePreorderOffer(o, "Expired");
  });
  writePreorderOffers(offers);
}
let activeReviewRef = "";
function recordCustomerOfferResponse(accept) {
  const offers = readPreorderOffers(),
    offer = offers[activeReviewRef];
  if (!offer || offer.status !== "Offer sent") {
    note("There is no active offer awaiting a response.");
    return;
  }
  if (Date.now() >= new Date(offer.expiresAt).getTime()) {
    releasePreorderOffer(offer, "Expired");
    offers[activeReviewRef] = offer;
    writePreorderOffers(offers);
    renderOfferResponse();
    note("The offer has expired and its reservations were released.");
    return;
  }
  if (accept) {
    for (const id of offer.reservationIds) {
      const r = stockReservations.find((x) => x.id === id),
        row =
          r &&
          inventoryRows().find(
            (x) =>
              x.dataset.product === r.product &&
              x.dataset.variant === r.variant,
          );
      if (
        !r ||
        r.status !== "Reserved" ||
        !row ||
        Number(row.dataset.reserved) < r.qty ||
        (!r.backorderApproved && Number(row.dataset.onhand) < r.qty)
      ) {
        note("A reservation is inconsistent. Acceptance was not processed.");
        return;
      }
    }
    offer.reservationIds.forEach((id) => {
      const r = stockReservations.find((x) => x.id === id),
        row = inventoryRows().find(
          (x) =>
            x.dataset.product === r.product && x.dataset.variant === r.variant,
        ),
        previous = Number(row.dataset.onhand);
      row.dataset.onhand = String(previous - r.qty);
      row.dataset.reserved = String(Number(row.dataset.reserved) - r.qty);
      r.status = "Fulfilled";
      r.completedAt = new Date().toISOString();
      writeInventoryMovement(
        row,
        "Confirmed order deduction",
        -r.qty,
        previous,
        previous - r.qty,
        offer.orderRef,
        Number(row.dataset.cost) || 0,
        { reservationId: r.id },
      );
    });
    offer.status = "Accepted";
    offer.respondedAt = new Date().toISOString();
    setReviewOrderStatus("Awaiting payment");
    note(
      "Customer acceptance simulated. Reserved quantities have been deducted from stock.",
    );
  } else {
    releasePreorderOffer(offer, "Declined");
    setReviewOrderStatus("Declined");
    note("Customer decline simulated. Reserved stock has been released.");
  }
  offers[activeReviewRef] = offer;
  writePreorderOffers(offers);
  const staff = JSON.parse(
    localStorage.getItem("froventaStaffPreorders_v1") || "[]",
  );
  const so = staff.find((x) => x.ref === activeReviewRef);
  if (so) {
    so.status = offer.status;
    so.respondedAt = offer.respondedAt;
    localStorage.setItem("froventaStaffPreorders_v1", JSON.stringify(staff));
    const tr = document.querySelector(
      `#ordersTable tbody tr[data-order-ref="${activeReviewRef}"]`,
    );
    if (tr) {
      tr.dataset.status = offer.status;
      const pill = tr.querySelector(".pill");
      if (pill) pill.textContent = offer.status;
    }
  }
  saveReservations();
  saveInventorySnapshot();
  saveInventoryHistory();
  renderReservations();
  refreshReservationProducts();
  updateInventoryMetrics();
  filterInventory();
  renderOfferResponse();
}
function renderOfferResponse() {
  const panel = document.getElementById("offerResponsePanel"),
    offer = readPreorderOffers()[activeReviewRef];
  if (!offer) {
    panel.hidden = true;
    return;
  }
  panel.hidden = false;
  document.getElementById("offerResponseTitle").textContent =
    offer.status === "Offer sent"
      ? "Offer sent — awaiting customer"
      : offer.status === "Accepted"
        ? "Customer accepted — payment due"
        : `Offer ${offer.status.toLowerCase()}`;
  let message =
    offer.status === "Offer sent"
      ? `Reserved stock is held until ${new Date(offer.expiresAt).toLocaleString()}. The customer must respond before expiry.`
      : `Offer ${offer.status.toLowerCase()} on ${new Date(offer.respondedAt || offer.expiresAt).toLocaleString()}.`;
  if (offer.status === "Accepted") {
    let accounts = [];
    try {
      accounts = JSON.parse(
        localStorage.getItem("froventaPaymentAccounts_v1") || "[]",
      );
    } catch (e) {}
    accounts = accounts.filter((a) => a.active !== false);
    message +=
      "\n\nPAYMENT INSTRUCTIONS\nUse order reference " +
      offer.orderRef +
      " as payment narration.\n" +
      (accounts.length
        ? accounts
            .map((a) => `${a.bank}\n${a.accountName}\n${a.accountNumber}`)
            .join("\n\n")
        : "No active bank account is configured. Add an account in Payment Settings before sending instructions.") +
      "\n\nStaff must verify funds in the actual bank account before marking payment verified.";
  }
  document.getElementById("offerResponseText").textContent = message;
  document.getElementById("acceptCustomerOffer").disabled = true;
  document.getElementById("declineCustomerOffer").disabled = true;
  document.getElementById("acceptCustomerOffer").hidden = true;
  document.getElementById("declineCustomerOffer").hidden = true;
  let sendBtn = document.getElementById("sendPreorderPaymentInstructions");
  if (!sendBtn) {
    sendBtn = document.createElement("button");
    sendBtn.type = "button";
    sendBtn.id = "sendPreorderPaymentInstructions";
    sendBtn.className = "primary";
    sendBtn.textContent = "Prepare payment instructions";
    panel.appendChild(sendBtn);
    sendBtn.addEventListener("click", () => {
      const current = readPreorderOffers()[activeReviewRef];
      if (!current || current.status !== "Accepted") {
        note(
          "Payment instructions are available only after customer acceptance.",
        );
        return;
      }
      const rows = JSON.parse(
          localStorage.getItem("froventaStaffPreorders_v1") || "[]",
        ),
        customer = rows.find((x) => x.ref === activeReviewRef);
      if (!customer || (!customer.phone && !customer.email)) {
        note(
          "Add a customer WhatsApp number or email before sending payment instructions.",
        );
        return;
      }
      let accounts = [];
      try {
        accounts = JSON.parse(
          localStorage.getItem("froventaPaymentAccounts_v1") || "[]",
        );
      } catch (e) {}
      accounts = accounts.filter((a) => a.active !== false);
      if (!accounts.length) {
        note(
          "Add at least one active payment account before sending instructions.",
        );
        return;
      }
      const details = accounts
        .map((a) => `${a.bank}\n${a.accountName}\n${a.accountNumber}`)
        .join("\n\n");
      const msg = `Hello ${customer.customer}, thank you for accepting Froventa preorder ${current.orderRef}.\n\nOffer total: ${money(current.total)}\n\nPAYMENT DETAILS\nPlease pay to any account below and use ${current.orderRef} as payment narration.\n\n${details}\n\nPlease send your payment receipt to this chat. Froventa staff will verify the payment against the actual account before confirming it.\n\nFroventa | Ice Cream & Beverage Solutions`;
      if (customer.phone) {
        const digits = customer.phone.replace(/\D/g, "");
        const wa = digits.startsWith("0") ? "234" + digits.slice(1) : digits;
        window.open(
          "https://wa.me/" + wa + "?text=" + encodeURIComponent(msg),
          "_blank",
          "noopener",
        );
      } else {
        location.href =
          "mailto:" +
          encodeURIComponent(customer.email) +
          "?subject=" +
          encodeURIComponent("Payment instructions for " + current.orderRef) +
          "&body=" +
          encodeURIComponent(msg);
      }
      note("Payment message prepared. Review it and tap Send.");
    });
  }
  sendBtn.hidden = offer.status !== "Accepted";
}
document.getElementById("issueOffer").addEventListener("click", () => {
  const hasSub = [...document.querySelectorAll(".decision")].some(
    (x) => x.value === "Substituted",
  );
  if (
    hasSub &&
    document.querySelectorAll(".decision option:checked").length &&
    [...document.querySelectorAll(".review-item .decision")].filter(
      (x) => x.value === "Substituted",
    ).length > 1
  ) {
    note(
      "Only one proposed substitution can be included in an offer. Handle additional substitutions in separate customer-approved revisions.",
    );
    return;
  }
  if (
    hasSub &&
    (!document.getElementById("subProduct").value ||
      !document.getElementById("subVariant").value ||
      !document.getElementById("subPrice").value)
  ) {
    note(
      "Select an available substitute product and variant, then confirm its price and quantity.",
    );
    return;
  }
  const existing = readPreorderOffers()[activeReviewRef];
  if (existing && existing.status === "Offer sent") {
    note("This order already has an active offer.");
    return;
  }
  if (
    existing &&
    existing.status === "Change request review" &&
    localStorage.getItem("froventaChangeRequests_v1")
  ) {
    const req = JSON.parse(
      localStorage.getItem("froventaChangeRequests_v1") || "{}",
    );
    if (req[activeReviewRef] !== "Approved") {
      note(
        "Approve the customer change request before issuing a revised offer.",
      );
      return;
    }
  }
  const nextVersion = existing ? (Number(existing.version) || 1) + 1 : 1;
  const requested = [];
  let total = 0;
  document.querySelectorAll(".review-item").forEach((item) => {
    const decision = item.querySelector(".decision").value,
      qty = Number(item.querySelector(".approved").value) || 0,
      price = Number(item.querySelector(".unit-price").dataset.price) || 0;
    if (decision !== "Rejected" && qty > 0) {
      let name = item.querySelector(".item-info strong").textContent,
        variant = item
          .querySelector(".item-info small")
          .textContent.split(" · ")[0]
          .trim(),
        finalQty = qty,
        finalPrice = price;
      if (decision === "Substituted") {
        name = document.getElementById("subProduct").value;
        variant = document.getElementById("subVariant").value;
        finalQty = Number(document.getElementById("subQty").value) || qty;
        finalPrice = Number(document.getElementById("subPrice").value);
        if (
          !name ||
          !variant ||
          !Number.isFinite(finalPrice) ||
          finalPrice < 0
        ) {
          note("Select a valid substitute product and variant.");
          return;
        }
      }
      requested.push({
        name,
        variant,
        qty: finalQty,
        price: finalPrice,
        decision,
        reason: item.querySelector(".reason")?.value.trim() || "",
      });
      total += finalQty * finalPrice;
    }
  });
  if (!requested.length) {
    note("Approve at least one item before issuing an offer.");
    return;
  }
  const grouped = new Map();
  for (const item of requested) {
    const row = inventoryRows().find(
      (r) =>
        r.dataset.product === item.name &&
        r.dataset.variant.toLowerCase() === item.variant.toLowerCase(),
    );
    if (!row) {
      note(
        `Inventory record not found for ${item.name} · ${item.variant}. No offer was issued.`,
      );
      return;
    }
    const key = item.name + "\u0000" + item.variant.toLowerCase(),
      entry = grouped.get(key) || { item: { ...item, qty: 0 }, row };
    entry.item.qty += item.qty;
    grouped.set(key, entry);
  }
  const prepared = [...grouped.values()];
  for (const { item, row } of prepared) {
    const available = Number(row.dataset.onhand) - Number(row.dataset.reserved);
    if (item.qty > available) {
      note(
        `Only ${available} units of ${item.name} · ${item.variant} are available across this offer. Reduce the approved quantity before issuing.`,
      );
      return;
    }
  }
  if (
    !confirm(
      "Issue this revised offer and temporarily reserve the approved quantities for 24 hours?",
    )
  )
    return;
  const now = new Date(),
    orderRef = activeReviewRef,
    reservationIds = [];
  prepared.forEach(({ item, row }, i) => {
    const previous = Number(row.dataset.onhand),
      id = "RSV-" + Date.now().toString(36).toUpperCase() + "-" + i;
    row.dataset.reserved = String(Number(row.dataset.reserved) + item.qty);
    updateInventoryRow(row);
    const r = {
      id,
      orderRef,
      product: item.name,
      variant: item.variant,
      qty: item.qty,
      status: "Reserved",
      backorderApproved: false,
      createdAt: now.toISOString(),
      offerVersion: nextVersion,
    };
    stockReservations.unshift(r);
    reservationIds.push(id);
    writeInventoryMovement(
      row,
      "Order stock reserved",
      item.qty,
      previous,
      previous,
      orderRef,
      Number(row.dataset.cost) || 0,
      { reservationId: id },
    );
  });
  const fee = Number(document.getElementById("deliveryFee").value) || 0,
    offers = readPreorderOffers();
  if (existing) {
    const h = JSON.parse(
      localStorage.getItem("froventaOfferHistory_v1") || "{}",
    );
    h[orderRef] = h[orderRef] || [];
    h[orderRef].push({
      version: existing.version || 1,
      status: existing.status,
      issuedAt: existing.issuedAt,
      expiresAt: existing.expiresAt,
      total: existing.total,
    });
    localStorage.setItem("froventaOfferHistory_v1", JSON.stringify(h));
  }
  offers[orderRef] = {
    orderRef,
    status: "Offer sent",
    version: nextVersion,
    items: requested,
    subtotal: total,
    deliveryFee: fee,
    total: total + fee,
    issuedAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString(),
    reservationIds,
  };
  writePreorderOffers(offers);
  saveReservations();
  saveInventorySnapshot();
  saveInventoryHistory();
  renderReservations();
  refreshReservationProducts();
  updateInventoryMetrics();
  filterInventory();
  setReviewOrderStatus("Offer sent");
  renderOfferResponse();
  note("Offer issued locally. Approved quantities are reserved for 24 hours.");
  const staff = JSON.parse(
      localStorage.getItem("froventaStaffPreorders_v1") || "[]",
    ),
    o = staff.find((x) => x.ref === orderRef);
  if (o) {
    const token =
      o.token ||
      (crypto.randomUUID
        ? crypto.randomUUID()
        : "FRV-" +
          Date.now().toString(36) +
          "-" +
          Math.random().toString(36).slice(2)
      ).replace(/[^a-zA-Z0-9-]/g, "");
    o.status = "Offer sent";
    o.offerTotal = total + fee;
    o.offerItems = requested;
    o.offerSubtotal = total;
    o.deliveryFee = fee;
    o.token = token;
    o.expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
    o.offerIssuedAt = now.toISOString();
    localStorage.setItem("froventaStaffPreorders_v1", JSON.stringify(staff));
    if (o.customerRequestId) {
      const requests = JSON.parse(
          localStorage.getItem("froventaCustomerPreorders_preview_v1") || "[]",
        ),
        r = requests.find((x) => x.id === o.customerRequestId);
      if (r) {
        r.status = "Offer sent";
        r.staffReference = o.ref;
        r.offerTotal = total + fee;
        r.offerExpiresAt = o.expiresAt;
        r.offerItems = requested;
        r.statusHistory = r.statusHistory || [];
        r.statusHistory.push({
          status: "Offer sent",
          at: new Date().toISOString(),
          note: "A revised offer is ready for customer review.",
        });
        localStorage.setItem(
          "froventaCustomerPreorders_preview_v1",
          JSON.stringify(requests),
        );
      }
    }
    const url = new URL("customer-offer.html", location.href);
    url.searchParams.set("token", token);
    const link = url.href;
    const msg = `Hello ${o.customer}, Froventa has reviewed your preorder ${o.ref}. Your offer total is ${money(total + fee)}. Review and accept or decline here: ${link}\n\nThis offer expires in 24 hours.`;
    if (o.phone) {
      const digits = o.phone.replace(/\D/g, "");
      const wa = digits.startsWith("0") ? "234" + digits.slice(1) : digits;
      window.open(
        "https://wa.me/" + wa + "?text=" + encodeURIComponent(msg),
        "_blank",
        "noopener",
      );
    } else if (o.email) {
      window.location.href =
        "mailto:" +
        encodeURIComponent(o.email) +
        "?subject=" +
        encodeURIComponent("Your Froventa preorder offer " + o.ref) +
        "&body=" +
        encodeURIComponent(msg);
    }
    const tr = document.querySelector(
      `#ordersTable tbody tr[data-order-ref=\"${orderRef}\"]`,
    );
    if (tr) {
      tr.dataset.status = "Offer sent";
      const pill = tr.querySelector(".pill");
      if (pill) pill.textContent = "Offer sent";
      const action = tr.querySelector("[data-preorder-action]");
      if (action) action.textContent = "View invitation";
    }
  }
});
document
  .getElementById("acceptCustomerOffer")
  .addEventListener("click", () => recordCustomerOfferResponse(true));
document
  .getElementById("declineCustomerOffer")
  .addEventListener("click", () => recordCustomerOfferResponse(false));
// Reconcile customer decisions made on the invitation page when the CMS is reopened.
function reconcileCustomerPreorderResponses() {
  let staff = [];
  try {
    staff = JSON.parse(
      localStorage.getItem("froventaStaffPreorders_v1") || "[]",
    );
  } catch (e) {}
  const offers = readPreorderOffers();
  let changed = false;
  staff.forEach((o) => {
    const offer = offers[o.ref];
    if (
      offer &&
      offer.status === "Offer sent" &&
      (o.status === "Accepted" || o.status === "Declined") &&
      o.customerAcceptedByCustomer === true
    ) {
      activeReviewRef = o.ref;
      recordCustomerOfferResponse(o.status === "Accepted");
      changed = true;
    }
  });
  return changed;
}
renderOfferResponse();
document.querySelectorAll(".decision").forEach((el) =>
  el.addEventListener("change", () => {
    const row = el.closest(".review-item");
    const reason = row.querySelector(".reason");
    if (el.value === "Rejected") {
      row.querySelector(".approved").value = 0;
      if (!reason) {
        const input = document.createElement("input");
        input.className = "reason";
        input.placeholder = "Reason for rejection";
        el.parentElement.appendChild(input);
      }
    } else if (reason) reason.remove();
    document.getElementById("substitutionBox").hidden = ![
      ...document.querySelectorAll(".decision"),
    ].some((x) => x.value === "Substituted");
    recalcOffer();
  }),
);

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

// Products & Catalogue: local-only interactive prototype with saved product/variant records.
const productModal = document.getElementById("productModal");
let editingProductRow = null,
  productTab = "All";
let nextProductId = 5;
function generateProductId() {
  return "FRV-P" + String(nextProductId++).padStart(5, "0");
}
const productStorageKey = "froventaCreameryProducts_v2";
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
  try {
    localStorage.setItem(productStorageKey, JSON.stringify(productRecords));
    window.dispatchEvent(new Event("froventa:products-updated"));
    return true;
  } catch (e) {
    note("Could not save product data in this browser.");
    return false;
  }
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
  .addEventListener("click", (e) => {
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
      const index = productRecords.indexOf(product);
      productRecords.splice(index, 1);
      if (!persistProducts()) {
        productRecords.splice(index, 0, product);
        renderProductRecords();
        return;
      }
      inventoryRows()
        .filter(
          (stockRow) =>
            stockRow.children[1]?.textContent === id ||
            stockRow.dataset.product === product.name,
        )
        .forEach((stockRow) => stockRow.remove());
      saveInventorySnapshot();
      updateInventoryMetrics();
      refreshStockInProductOptions();
      Object.keys(masterVariantPrices).forEach((key) => {
        if (key.startsWith(product.name + "|")) delete masterVariantPrices[key];
      });
      renderProductRecords();
      filterProducts();
      note(`${product.name} deleted from the catalogue.`);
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
  let imageData = existing?.imageData || "",
    imageName = existing?.imageName || "";
  if (file) {
    if (file.size > 1500000) {
      note("Product image must be 1.5 MB or smaller.");
      return;
    }
    imageData = await new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = () => resolve("");
      r.readAsDataURL(file);
    });
    imageName = file.name;
  }
  if (status === "Published" && !imageData) {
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
    imageData,
    imageName,
    updatedAt: new Date().toISOString(),
  };
  if (existing) Object.assign(existing, record);
  else productRecords.unshift(record);
  if (!persistProducts()) return;
  renderProductRecords();
  closeProductModal();
  filterProducts();
  variants.forEach((v) => {
    const key = name + "|" + v.name;
    masterVariantPrices[key] = { cost: v.cost, selling: v.price };
  });
  refreshStockInProductOptions();
  note("Product and variants saved locally.");
});
// Load locally saved product records; no demo products are seeded.
const seededProducts = readSeedProducts();
let savedProducts = [];
try {
  const raw = JSON.parse(localStorage.getItem(productStorageKey) || "[]");
  if (Array.isArray(raw))
    savedProducts = raw.filter((x) => x && x.id && Array.isArray(x.variants));
} catch (e) {}
for (const seed of seededProducts) {
  const saved = savedProducts.find((x) => x.id === seed.id);
  const merged = saved ? { ...seed, ...saved } : seed;
  merged.variants = merged.variants.map((v) => ({
    ...v,
    availability: v.availability || "Available",
  }));
  productRecords.push(merged);
}
for (const saved of savedProducts) {
  if (!productRecords.some((x) => x.id === saved.id)) {
    saved.variants = saved.variants.map((v) => ({
      ...v,
      availability: v.availability || "Available",
    }));
    productRecords.push(saved);
  }
}
nextProductId = Math.max(
  5,
  ...productRecords.map(
    (p) => Number(String(p.id).match(/(\d+)$/)?.[1] || 0) + 1,
  ),
);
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
try {
  const storedAudit = JSON.parse(
    localStorage.getItem(inventoryAuditKey) || "[]",
  );
  if (Array.isArray(storedAudit)) inventoryAudit = storedAudit;
} catch (e) {
  inventoryAudit = [];
}
let inventoryAuditSequence = inventoryAudit.reduce(
  (m, x) => Math.max(m, Number(x.sequence) || 0),
  0,
);
function persistInventoryAudit() {
  try {
    localStorage.setItem(inventoryAuditKey, JSON.stringify(inventoryAudit));
  } catch (e) {
    note("Could not save inventory audit in this browser.");
  }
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
  try {
    localStorage.setItem(
      inventoryHistoryKey,
      JSON.stringify({
        purchases: document.getElementById("purchaseRows").innerHTML,
        adjustments: document.getElementById("adjustmentRows").innerHTML,
        movements: document.getElementById("movementRows").innerHTML,
      }),
    );
  } catch (e) {
    note("Could not save inventory history in this browser.");
  }
}
function restoreInventoryHistory() {
  try {
    const h = JSON.parse(localStorage.getItem(inventoryHistoryKey) || "null");
    if (!h) return;
    if (typeof h.purchases === "string")
      document.getElementById("purchaseRows").innerHTML = h.purchases;
    if (typeof h.adjustments === "string")
      document.getElementById("adjustmentRows").innerHTML = h.adjustments;
    if (typeof h.movements === "string")
      document.getElementById("movementRows").innerHTML = h.movements;
  } catch (e) {
    console.warn("Inventory history could not be restored", e);
  }
}
restoreInventoryHistory();
function inventoryRows() {
  return [...document.querySelectorAll("#stockTable tbody tr")];
}
const inventoryStorageKey = "froventaInventoryBalances_v1";
function saveInventorySnapshot() {
  try {
    localStorage.setItem(
      inventoryStorageKey,
      JSON.stringify(
        inventoryRows().map((r) => ({
          product: r.dataset.product,
          variant: r.dataset.variant,
          productId: r.children[1]?.textContent || "",
          onHand: Number(r.dataset.onhand) || 0,
          reserved: Number(r.dataset.reserved) || 0,
          min: Number(r.dataset.min) || 0,
          cost: Number(r.dataset.cost) || 0,
        })),
      ),
    );
  } catch (e) {
    note("Could not save inventory balances in this browser.");
  }
}
function restoreInventorySnapshot() {
  try {
    const saved = JSON.parse(localStorage.getItem(inventoryStorageKey) || "[]");
    if (!Array.isArray(saved)) return;
    saved.forEach((x) => {
      if (!x || !x.product || !x.variant) return;
      let r = inventoryRows().find(
        (row) =>
          row.dataset.product === x.product &&
          row.dataset.variant === x.variant,
      );
      if (!r) {
        r = document.createElement("tr");
        r.dataset.product = x.product;
        r.dataset.variant = x.variant;
        r.innerHTML = `<td><strong></strong><small class="cell-sub"></small></td><td></td><td>0</td><td>0</td><td>0</td><td><span class="min-stock-value">0</span> <button class="edit-min-stock" type="button" title="Edit minimum stock" aria-label="Edit minimum stock">Edit</button></td><td class="money"></td><td class="money"></td>`;
        document.querySelector("#stockTable tbody").appendChild(r);
      }
      r.dataset.onhand = String(Number(x.onHand) || 0);
      r.dataset.reserved = String(Number(x.reserved) || 0);
      r.dataset.min = String(Number(x.min) || 0);
      r.dataset.cost = String(Number(x.cost) || 0);
      const c = r.children;
      c[0].querySelector("strong").textContent = x.product;
      c[0].querySelector("small").textContent = x.variant;
      c[1].textContent = x.productId;
      c[2].textContent = r.dataset.onhand;
      c[3].textContent = r.dataset.reserved;
      c[4].textContent = Number(r.dataset.onhand) - Number(r.dataset.reserved);
      c[5].querySelector(".min-stock-value").textContent = r.dataset.min;
      c[6].textContent = moneyFmt(Number(r.dataset.cost));
      c[7].textContent = moneyFmt(
        Number(r.dataset.onhand) * Number(r.dataset.cost),
      );
    });
  } catch (e) {
    console.warn("Inventory snapshot could not be restored", e);
  }
}
restoreInventorySnapshot();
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
function saveMinimumStock(row, input) {
  const current = Number(row.dataset.min),
    value = Number(input.value);
  if (!Number.isInteger(value) || value < 0) {
    note("Minimum stock must be a whole number of zero or more.");
    input.focus();
    return;
  }
  const cell = input.closest("td");
  row.dataset.min = String(value);
  renderMinimumStockCell(cell, value);
  auditInventory({
    type: "Minimum stock threshold changed",
    product: row.dataset.product,
    variant: row.dataset.variant,
    previous: current,
    next: value,
    reference: row.children[1]?.textContent || "",
  });
  saveInventorySnapshot();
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
try {
  const savedLatest = JSON.parse(
    localStorage.getItem(latestPurchaseCostKey) || "{}",
  );
  if (savedLatest && typeof savedLatest === "object")
    latestPurchaseCosts = savedLatest;
} catch (e) {
  latestPurchaseCosts = {};
}
function saveLatestPurchaseCosts() {
  try {
    localStorage.setItem(
      latestPurchaseCostKey,
      JSON.stringify(latestPurchaseCosts),
    );
  } catch (e) {
    note("Could not save latest purchase costs in this browser.");
  }
}
const purchaseCostHistoryKey = "froventaPurchaseCostHistory_v1";
let purchaseCostHistory = [];
try {
  const h = JSON.parse(localStorage.getItem(purchaseCostHistoryKey) || "[]");
  if (Array.isArray(h)) purchaseCostHistory = h;
} catch (e) {
  purchaseCostHistory = [];
}
function savePurchaseCostHistory() {
  try {
    localStorage.setItem(
      purchaseCostHistoryKey,
      JSON.stringify(purchaseCostHistory),
    );
  } catch (e) {
    note("Could not save purchase cost history in this browser.");
  }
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
        value: [p.name, label, p.id, v.cost, v.price].join("|"),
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
        value: [name, variant, id, cost, 0].join("|"),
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
  const [name, variant, id, cost, selling] = document
    .getElementById("stockInProduct")
    .value.split("|");
  return {
    name,
    variant,
    id,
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
const purchaseRecordsKey = "froventaPurchaseRecords_v2";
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
  try {
    localStorage.setItem(purchaseRecordsKey, JSON.stringify(purchaseRecords));
    saveInventoryHistory();
  } catch (e) {
    note("Could not save purchase records in this browser.");
  }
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
function loadPurchaseRecords() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(purchaseRecordsKey) || "null",
    );
    if (Array.isArray(saved)) {
      purchaseRecords = saved;
    } else {
      purchaseRecords = [...document.querySelectorAll("#purchaseRows tr")].map(
        (tr, i) => {
          const c = tr.children;
          return {
            ref: c[0]?.textContent || `PIN-LEGACY-${i}`,
            date: c[1]?.textContent || "",
            summary: c[2]?.textContent || "",
            supplier: c[3]?.textContent || "",
            total:
              Number((c[4]?.textContent || "").replace(/[^0-9.]/g, "")) || 0,
            status: (c[5]?.textContent || "Received").trim(),
            items: [],
            legacy: true,
            createdAt: `2026-12-0${i + 1}T00:00:00`,
          };
        },
      );
      savePurchaseRecords();
    }
    const nums = purchaseRecords.map((r) =>
      Number((r.ref || "").match(/(\d+)$/)?.[1] || 0),
    );
    purchaseSequence = Math.max(purchaseSequence, ...nums.map((n) => n + 1));
    renderPurchaseRecords();
  } catch (e) {
    console.warn("Purchase records could not be loaded", e);
  }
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
function savePurchaseDraft() {
  const data = collectPurchaseForm();
  if (!data) return;
  let record = editingPurchaseRef
    ? purchaseRecords.find((r) => r.ref === editingPurchaseRef)
    : null;
  if (record && record.status !== "Draft") {
    note("Only draft purchases can be edited.");
    return;
  }
  if (!record) {
    record = {
      ref: "PIN-" + String(purchaseSequence++).padStart(5, "0"),
      status: "Draft",
      createdAt: new Date().toISOString(),
    };
    purchaseRecords.unshift(record);
  }
  Object.assign(record, data, {
    status: "Draft",
    updatedAt: new Date().toISOString(),
  });
  auditInventory({
    type: "Purchase draft saved",
    reference: record.ref,
    details: `${record.items.length} line(s), ${record.supplier}, total ${record.total}`,
  });
  savePurchaseRecords();
  renderPurchaseRecords();
  clearPurchaseForm();
  closeStockIn();
  note(`${record.ref} saved as Draft. Stock has not changed.`);
}
function applyPurchaseReceipt(record) {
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
  for (const item of record.items) {
    if (item.cost !== item.masterCost) {
      const update =
        confirm(`${item.name} · ${item.variant}: Unit Cost differs from the saved master value.

OK = update the product master.
Cancel = use this cost for this purchase only.`);
      if (update) {
        masterVariantPrices[item.key].cost = item.cost;
        const product = productRecords.find((p) => p.name === item.name),
          variant = product?.variants.find((v) => v.name === item.variant);
        if (variant) variant.cost = item.cost;
      }
    }
    if (item.selling !== item.masterSelling) {
      const update =
        confirm(`${item.name} · ${item.variant}: Selling Price differs from the saved master value.

OK = update the product master.
Cancel = use this price for this purchase only.`);
      if (update) {
        masterVariantPrices[item.key].selling = item.selling;
        const product = productRecords.find((p) => p.name === item.name),
          variant = product?.variants.find((v) => v.name === item.variant);
        if (variant) variant.price = item.selling;
      }
    }
  }
  persistProducts();
  record.receivedAt = new Date().toISOString();
  const date = record.date;
  record.items.forEach((item) => {
    let row = inventoryRows().find(
      (r) =>
        r.dataset.product === item.name && r.dataset.variant === item.variant,
    );
    if (!row) {
      row = document.createElement("tr");
      row.dataset.product = item.name;
      row.dataset.variant = item.variant;
      row.dataset.onhand = "0";
      row.dataset.reserved = "0";
      row.dataset.min = "0";
      row.dataset.cost = String(item.cost);
      row.innerHTML = `<td><strong>${escAcademy(item.name)}</strong><small class="cell-sub">${escAcademy(item.variant)}</small></td><td>${escAcademy(item.id)}</td><td>0</td><td>0</td><td>0</td><td><span class="min-stock-value">0</span> <button class="edit-min-stock" type="button" title="Edit minimum stock" aria-label="Edit minimum stock">Edit</button></td><td class="money"></td><td class="money"></td>`;
      document.querySelector("#stockTable tbody").appendChild(row);
    }
    const previous = Number(row.dataset.onhand),
      next = previous + Number(item.qty);
    row.dataset.onhand = String(next);
    row.dataset.cost = String(item.cost);
    latestPurchaseCosts[item.key] = Number(item.cost);
    const cells = row.children;
    cells[2].textContent = next;
    cells[4].textContent = next - Number(row.dataset.reserved);
    cells[6].textContent = moneyFmt(item.cost);
    cells[7].textContent = moneyFmt(next * Number(row.dataset.cost));
    writeInventoryMovement(
      row,
      "Purchase received",
      Number(item.qty),
      previous,
      next,
      record.ref,
      Number(item.cost),
    );
    item.receivedUnitCost = Number(item.cost);
    item.receivedAt = record.receivedAt;
    purchaseCostHistory.unshift({
      purchaseRef: record.ref,
      product: item.name,
      variant: item.variant,
      quantity: Number(item.qty),
      unitCost: Number(item.cost),
      lineTotal: Number(item.qty) * Number(item.cost),
      supplier: record.supplier,
      receivedAt: record.receivedAt,
    });
  });
  record.status = "Received";
  auditInventory({
    type: "Purchase received",
    reference: record.ref,
    details: `${record.items.length} line(s), ${record.supplier}, total ${record.total}`,
  });
  savePurchaseCostHistory();
  saveLatestPurchaseCosts();
  saveInventorySnapshot();
  saveInventoryHistory();
  savePurchaseRecords();
  renderPurchaseRecords();
  updateInventoryMetrics();
  filterInventory();
  refreshStockInProductOptions();
  refreshReservationProducts();
  note(`${record.ref} received. Stock balances have been updated.`);
}
document
  .getElementById("saveStockInDraft")
  .addEventListener("click", savePurchaseDraft);
document.getElementById("confirmStockIn").addEventListener("click", () => {
  const data = collectPurchaseForm();
  if (!data) return;
  let record = editingPurchaseRef
    ? purchaseRecords.find((r) => r.ref === editingPurchaseRef)
    : null;
  if (record && record.status !== "Draft") {
    note("Only a draft purchase can be received from this form.");
    return;
  }
  if (!record) {
    record = {
      ref: "PIN-" + String(purchaseSequence++).padStart(5, "0"),
      createdAt: new Date().toISOString(),
    };
    purchaseRecords.unshift(record);
  }
  Object.assign(record, data, {
    status: "Draft",
    updatedAt: new Date().toISOString(),
  });
  applyPurchaseReceipt(record);
  clearPurchaseForm();
  closeStockIn();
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
    record.status = "Cancelled";
    record.cancelledAt = new Date().toISOString();
    auditInventory({
      type: "Purchase draft cancelled",
      reference: record.ref,
      details: `${record.supplier} · ${record.total}`,
    });
    savePurchaseRecords();
    renderPurchaseRecords();
    note(`${record.ref} cancelled. No stock was added.`);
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
  try {
    localStorage.setItem(
      reservationStorageKey,
      JSON.stringify(stockReservations),
    );
  } catch (e) {
    note("Could not save reservations in this browser.");
  }
}
function loadReservations() {
  try {
    const data = JSON.parse(
      localStorage.getItem(reservationStorageKey) || "[]",
    );
    if (Array.isArray(data)) stockReservations = data;
  } catch (e) {
    stockReservations = [];
  }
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
document.getElementById("saveAdjustment").addEventListener("click", () => {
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
  const previous = Number(row.dataset.onhand),
    next = previous + (type === "add" ? qty : -qty);
  if (next < 0) {
    note("Adjustment cannot create negative physical stock.");
    return;
  }
  row.dataset.onhand = String(next);
  const cells = row.children;
  cells[2].textContent = next;
  cells[4].textContent = next - Number(row.dataset.reserved);
  cells[7].textContent = moneyFmt(next * Number(row.dataset.cost));
  const delta = type === "add" ? qty : -qty,
    date = new Date().toLocaleDateString();
  document
    .getElementById("adjustmentRows")
    .insertAdjacentHTML(
      "afterbegin",
      `<tr><td>${date}</td><td>${escAcademy(name)} · ${escAcademy(variant)}</td><td class="${delta > 0 ? "green-text" : "orange-text"}">${delta > 0 ? "+" : ""}${delta}</td><td>${escAcademy(reason)}</td><td>Admin</td></tr>`,
    );
  writeInventoryMovement(
    row,
    "Stock adjustment",
    delta,
    previous,
    next,
    "ADJ-" + Date.now().toString().slice(-5),
    Number(row.dataset.cost) || 0,
    { reason },
  );
  document.getElementById("adjustQty").value = "";
  document.getElementById("adjustReason").value = "";
  saveInventorySnapshot();
  saveInventoryHistory();
  hideModal("adjustmentModal");
  refreshReservationProducts();
  updateInventoryMetrics();
  filterInventory();
  note("Stock adjustment recorded with reason.");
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
document
  .getElementById("importInventoryBackup")
  .addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (
        data.app !== "Froventa CMS" ||
        data.module !== "Products & Inventory" ||
        data.schemaVersion !== 1 ||
        !Array.isArray(data.balances) ||
        !Array.isArray(data.purchases) ||
        !Array.isArray(data.reservations) ||
        !Array.isArray(data.audit) ||
        !Array.isArray(data.purchaseCostHistory)
      )
        throw new Error("This is not a supported Froventa inventory backup.");
      if (
        !confirm(
          "Import this inventory backup? It will replace the current local Products & Inventory data in this browser. Export a backup first if you need to keep the current data.",
        )
      )
        return;
      const put = (key, value) =>
        localStorage.setItem(key, JSON.stringify(value));
      put(inventoryStorageKey, data.balances);
      put(purchaseRecordsKey, data.purchases);
      put(reservationStorageKey, data.reservations);
      put(inventoryAuditKey, data.audit);
      put(purchaseCostHistoryKey, data.purchaseCostHistory);
      put(latestPurchaseCostKey, data.latestPurchaseCosts || {});
      if (typeof data.adjustmentHistory === "string")
        localStorage.setItem(
          inventoryHistoryKey,
          JSON.stringify({
            purchases: "",
            adjustments: data.adjustmentHistory,
            movements: data.movementHistory || "",
          }),
        );
      note("Inventory backup imported. Reloading.");
      setTimeout(() => location.reload(), 400);
    } catch (err) {
      note(err.message || "Could not import this backup.");
    } finally {
      e.target.value = "";
    }
  });
document
  .getElementById("clearInventoryLocalData")
  .addEventListener("click", () => {
    if (
      !confirm(
        "Delete all local Products & Inventory data from this browser? This includes stock balances, purchases, reservations, movements and cost history. This cannot be undone unless you have exported a backup.",
      )
    )
      return;
    [
      inventoryStorageKey,
      inventoryHistoryKey,
      inventoryAuditKey,
      purchaseRecordsKey,
      reservationStorageKey,
      purchaseCostHistoryKey,
      latestPurchaseCostKey,
    ].forEach((k) => localStorage.removeItem(k));
    note("Inventory data deleted. Reloading.");
    setTimeout(() => location.reload(), 400);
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
  const o = paymentOrderValues();
  document.getElementById("paymentModalTitle").textContent =
    "Record customer payment";
  document.getElementById("paymentOrderTotal").value = o.total;
  document.getElementById("paymentPrevious").value = o.paid;
  document.getElementById("paymentStage").value = o.paid > 0 ? "2" : "1";
  document.getElementById("paymentAmount").value = "";
  document.getElementById("paymentReference").value = "";
  document.getElementById("paymentValidation").textContent =
    `First payment must be at least ${firstPaymentMinimum}% of the order total. Maximum two payments per order. Only enter a payment after confirming that the funds have arrived.`;
  paymentModal.hidden = false;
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
  const { o, amount, reference, stage, method, date } = pendingPayment;
  const verifiedAt = new Date().toISOString(),
    verifiedBy = "Current operator";
  paymentRecords.push({
    ref: o.ref,
    customer: o.customer,
    amount,
    reference,
    method,
    date,
    status: "Verified",
    stage,
    verifiedBy,
    verifiedAt,
  });
  const newPaid = o.paid + amount,
    balance = Math.max(0, o.total - newPaid),
    status = balance === 0 ? "Paid" : "Partially paid";
  const option = [...paymentOrder.options].find((x) =>
    x.value.startsWith(o.ref + "|"),
  );
  if (option) option.value = `${o.ref}|${o.customer}|${o.total}|${newPaid}`;
  let row = [...document.querySelectorAll("#paymentsTable tbody tr")].find(
    (r) => r.querySelector(".ref")?.textContent.trim() === o.ref,
  );
  if (row) {
    row.dataset.status = status;
    row.children[3].textContent = moneyFmt(newPaid);
    row.children[4].textContent = moneyFmt(balance);
    row.children[5].innerHTML = `<label class="pill ${status === "Paid" ? "paid" : "offer"}">${status}</label>`;
    row.children[6].textContent = new Date(date).toLocaleDateString("en-GB");
    row.children[7].innerHTML = `<span class="verified-by">Verified</span><small class="cell-sub">${verifiedBy} · ${new Date(verifiedAt).toLocaleString("en-GB")}</small>`;
  } else {
    row = document.createElement("tr");
    row.dataset.status = status;
    row.innerHTML = `<td class="ref">${o.ref}</td><td><strong>${o.customer}</strong><small class="cell-sub">New local entry</small></td><td>${moneyFmt(o.total)}</td><td>${moneyFmt(newPaid)}</td><td>${moneyFmt(balance)}</td><td><label class="pill ${status === "Paid" ? "paid" : "offer"}">${status}</label></td><td>${new Date(date).toLocaleDateString("en-GB")}</td><td><span class="verified-by">Verified</span></td>`;
    document.querySelector("#paymentsTable tbody").prepend(row);
  }
  paymentConfirmModal.hidden = true;
  paymentModal.hidden = true;
  pendingPayment = null;
  receiptCheck.checked = false;
  filterPayments();
  note(
    `Payment recorded as Verified by ${verifiedBy}. Outstanding balance: ${moneyFmt(balance)}.`,
  );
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

// Customers directory — local-only prototype interactions.
let customerSequence = 129,
  editingCustomerRow = null;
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
  .addEventListener("click", () => openCustomerModal());
document
  .getElementById("closeCustomer")
  .addEventListener("click", closeCustomerModal);
document
  .getElementById("cancelCustomer")
  .addEventListener("click", closeCustomerModal);
document.getElementById("saveCustomer").addEventListener("click", () => {
  const name = document.getElementById("customerName").value.trim(),
    phone = document.getElementById("customerPhone").value.trim(),
    email = document.getElementById("customerEmail").value.trim(),
    memo = document.getElementById("customerNote").value.trim();
  if (!name || !phone) {
    note("Customer name and phone number are required.");
    return;
  }
  const duplicate = customerRows().find(
    (r) =>
      r !== editingCustomerRow &&
      (r.dataset.phone.replace(/\D/g, "") === phone.replace(/\D/g, "") ||
        (email && r.dataset.email.toLowerCase() === email.toLowerCase())),
  );
  if (duplicate) {
    note("A customer with this phone number or email already exists.");
    return;
  }
  const row = editingCustomerRow || document.createElement("tr");
  if (!editingCustomerRow) {
    const id = "CUS-" + String(customerSequence++).padStart(5, "0");
    row.dataset.customerId = id;
    row.dataset.orders = "0";
    row.dataset.spend = "0";
    row.dataset.last = "—";
    row.dataset.joined = new Date().toISOString().slice(0, 10);
  }
  row.dataset.customer = name;
  row.dataset.phone = phone;
  row.dataset.email = email;
  row.dataset.note = memo;
  row.innerHTML = `<td><strong></strong><small class="cell-sub">Customer ID · ${row.dataset.customerId || "Existing record"}</small></td><td></td><td></td><td>${row.dataset.orders || 0}</td><td class="money">${moneyFmt(Number(row.dataset.spend) || 0)}</td><td>${row.dataset.last || "—"}</td><td><span class="pill ${Number(row.dataset.orders) > 1 ? "paid" : "pending"}">${Number(row.dataset.orders) > 1 ? "Repeat" : "New"}</span></td><td><button class="table-action" data-customer-view>View</button></td>`;
  row.children[0].querySelector("strong").textContent = name;
  row.children[1].textContent = phone;
  row.children[2].textContent = email || "—";
  if (!editingCustomerRow)
    document.querySelector("#customersTable tbody").prepend(row);
  closeCustomerModal();
  filterCustomers();
  document.getElementById("customerTotal").textContent =
    128 + Math.max(0, customerRows().length - 6);
  note("Customer saved.");
});
document.getElementById("customersTable").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-customer-view]");
  if (!btn) return;
  const row = btn.closest("tr");
  document.getElementById("customerDetailName").textContent =
    row.dataset.customer;
  document.getElementById("customerDetailBody").innerHTML =
    `<div class="customer-detail-grid"><div><small>PHONE</small><strong>${row.dataset.phone}</strong></div><div><small>EMAIL</small><strong>${row.dataset.email || "Not provided"}</strong></div><div><small>TOTAL ORDERS</small><strong>${row.dataset.orders || 0}</strong></div><div><small>TOTAL SPEND</small><strong>${moneyFmt(Number(row.dataset.spend) || 0)}</strong></div><div><small>LAST ORDER</small><strong>${row.dataset.last || "—"}</strong></div><div><small>CUSTOMER SINCE</small><strong>${row.dataset.joined || "—"}</strong></div></div><div class="customer-detail-actions"><button class="secondary" id="editCustomerFromDetail">Edit customer details</button><button class="secondary" id="viewCustomerOrders">View orders</button></div><p class="form-hint">Order and payment details will appear after database integration. Payment records are managed in the Payments workspace.</p>`;
  customerDetailModal.hidden = false;
  document.getElementById("editCustomerFromDetail").addEventListener(
    "click",
    () => {
      customerDetailModal.hidden = true;
      openCustomerModal(row);
    },
    { once: true },
  );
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
let academyProgrammeData = {
  ice: {
    id: "ice",
    name: "Ice Cream Production Training",
    description:
      "Practical training covering ice cream production techniques and essential handling practices.",
    duration: "",
    feeMode: "Quotation",
    fee: "",
    payment: "Full payment or registration deposit",
    deposit: "",
    deadline: "Before training begins",
    publication: "Published",
    terms: "",
  },
  drinks: {
    id: "drinks",
    name: "Drinks Production Training",
    description:
      "Training focused on drinks production methods, preparation standards and practical skills.",
    duration: "",
    feeMode: "Quotation",
    fee: "",
    payment: "Full payment or registration deposit",
    deposit: "",
    deadline: "Before training begins",
    publication: "Published",
    terms: "",
  },
};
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
      delete academyProgrammeData[key];
      refreshAcademyProgrammeUI();
      note("Programme deleted locally.");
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
  if (!activeFulfilmentRow) return;
  const st = document.getElementById("fulfilmentStatusSelect").value;
  activeFulfilmentRow.dataset.status = st;
  const pillClass =
    st === "Completed"
      ? "paid"
      : st === "Failed / returned"
        ? "cancelled"
        : st === "Out for dispatch"
          ? "delivery"
          : "pending";
  activeFulfilmentRow.children[5].innerHTML = `<span class="pill ${pillClass}">${st}</span>`;
  closeFulfilment();
  filterFulfilment();
  note("Fulfilment status updated locally.");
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
try {
  const saved = JSON.parse(
    localStorage.getItem("froventaDeliverySettings") || "null",
  );
  if (saved) applyDeliverySettings(saved);
} catch (e) {}
const deliverySaveState = document.getElementById("deliverySaveState");
deliverySettingIds.forEach((id) =>
  document.getElementById(id).addEventListener("input", () => {
    if (deliverySaveState) deliverySaveState.textContent = "Unsaved changes";
  }),
);
document
  .getElementById("saveDeliverySettings")
  .addEventListener("click", () => {
    const data = readDeliverySettings();
    try {
      localStorage.setItem("froventaDeliverySettings", JSON.stringify(data));
      if (deliverySaveState) deliverySaveState.textContent = "Saved";
      note("Delivery pricing saved.");
    } catch (e) {
      note("Could not save settings in this browser.");
    }
  });
document.getElementById("addPickupLocation").addEventListener("click", () => {
  const name = prompt("Pickup location name");
  if (!name || !name.trim()) return;
  const address = prompt("Pickup address or area");
  if (address === null) return;
  const card = document.createElement("article");
  card.className = "panel pickup-location-card";
  card.innerHTML = `<span class="pill paid">Active</span><h2>${escAcademy(name.trim())}</h2><p>${escAcademy(address.trim())}</p><small>Customer collection point · Contact details to be configured</small><button class="secondary" data-location-edit>Manage location</button>`;
  document.getElementById("pickupLocationGrid").append(card);
  note("Pickup location added locally.");
});
document.getElementById("pickupLocationGrid").addEventListener("click", (e) => {
  if (!e.target.closest("[data-location-edit]")) return;
  const card = e.target.closest(".pickup-location-card"),
    name = prompt(
      "Edit pickup location name",
      card.querySelector("h2").textContent,
    );
  if (name === null) return;
  const address = prompt(
    "Edit pickup address",
    card.querySelector("p").textContent,
  );
  if (address === null) return;
  card.querySelector("h2").textContent = name.trim();
  card.querySelector("p").textContent = address.trim();
  note("Pickup location updated locally.");
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && deliveryModal && !deliveryModal.hidden)
    closeFulfilment();
});

// General Settings — local preview configuration; live CMS/API integration is a later backend step.
(() => {
  const $ = (id) => document.getElementById(id);
  if (!$("generalSettingsPage")) return;
  const KEY = "froventaGeneralSettings_v1";
  const defaults = {
    whatsappNumber: "",
    emailOrderReceived: true,
    emailOrderApproved: true,
    staffCustomerMessage: true,
  };
  let cfg = { ...defaults };
  try {
    cfg = { ...cfg, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch (e) {}
  $("settingsWhatsApp").value = cfg.whatsappNumber || defaults.whatsappNumber;
  $("emailOrderReceived").checked = cfg.emailOrderReceived !== false;
  $("emailOrderApproved").checked = cfg.emailOrderApproved !== false;
  $("staffCustomerMessage").checked = cfg.staffCustomerMessage !== false;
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
  $("saveContactSettings").addEventListener("click", () => {
    const data = read();
    if (!/^234\d{10}$/.test(data.whatsappNumber)) {
      note("Enter a valid Nigerian WhatsApp number with country code.");
      return;
    }
    cfg = { ...cfg, ...data };
    localStorage.setItem(KEY, JSON.stringify(cfg));
    window.dispatchEvent(new Event("froventa:settings-updated"));
    $("contactSettingsState").textContent = "Saved locally";
    note("WhatsApp contact saved.");
  });
  $("saveNotificationSettings").addEventListener("click", () => {
    cfg = { ...cfg, ...read() };
    localStorage.setItem(KEY, JSON.stringify(cfg));
    window.dispatchEvent(new Event("froventa:settings-updated"));
    $("notificationSettingsState").textContent = "Saved locally";
    note("Notification preferences saved.");
  });
  $("goProductsFromSettings").addEventListener("click", () =>
    go("Products & Catalogue"),
  );
})();

// Media Library — local browser preview. Files are stored in this browser only.
const mediaStoreKey = "froventaMediaLibraryPreview";
let mediaFiles = [];
try {
  mediaFiles = JSON.parse(localStorage.getItem(mediaStoreKey) || "[]");
} catch (e) {
  mediaFiles = [];
}
let activeMediaId = null;
const mediaGrid = document.getElementById("mediaGrid"),
  mediaDetail = document.getElementById("mediaDetailModal");
function saveMediaFiles() {
  try {
    localStorage.setItem(mediaStoreKey, JSON.stringify(mediaFiles));
    return true;
  } catch (e) {
    note("Browser storage is full. Remove a large file and try again.");
    return false;
  }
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
          `<article class="media-card" data-media-id="${f.id}"><button class="media-thumb" data-media-open="${f.id}">${f.kind === "image" ? `<img src="${f.data}" alt="">` : `<span class="media-file-icon">${f.type === "application/pdf" ? "PDF" : "FILE"}</span>`}</button><div class="media-card-meta"><strong title="${escAcademy(f.name)}">${escAcademy(f.name)}</strong><small>${mediaBytes(f.size)}</small></div><button class="media-view" data-media-open="${f.id}">Details</button></article>`,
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
      ? `<img src="${f.data}" alt="">`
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
    const data = await new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = () => resolve(null);
      r.readAsDataURL(file);
    });
    if (!data) continue;
    mediaFiles.unshift({
      id: "media_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
      name: file.name,
      type: file.type || "image/svg+xml",
      kind:
        file.type.startsWith("image/") ||
        file.name.toLowerCase().endsWith(".svg")
          ? "image"
          : "document",
      size: file.size,
      data,
      alt: "",
    });
  }
  if (saveMediaFiles()) {
    renderMedia();
    note("Files added to the local media library.");
  }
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
document.getElementById("saveMediaDetail").addEventListener("click", () => {
  const f = mediaFiles.find((x) => x.id === activeMediaId);
  if (!f) return;
  f.alt = document.getElementById("mediaAltText").value.trim();
  if (saveMediaFiles()) {
    closeMediaDetails();
    renderMedia();
    note("Media details saved.");
  }
});
document.getElementById("deleteMedia").addEventListener("click", () => {
  const f = mediaFiles.find((x) => x.id === activeMediaId);
  if (!f || !confirm(`Delete “${f.name}” from the local media library?`))
    return;
  mediaFiles = mediaFiles.filter((x) => x.id !== activeMediaId);
  saveMediaFiles();
  closeMediaDetails();
  renderMedia();
  note("File deleted locally.");
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && mediaDetail && !mediaDetail.hidden)
    closeMediaDetails();
});
renderMedia();

// Supplies and Equipment — third-party sourcing workspaces (local preview only).
const divisionSeed = {
  Supplies: { items: [], suppliers: [], orders: [] },
  Equipment: { items: [], suppliers: [], orders: [] },
};
const divisionData = {};
// Recover safely from incomplete or older browser-local records. A partial saved
// object must never prevent either division page from opening.
for (const key of Object.keys(divisionSeed)) {
  try {
    const stored = JSON.parse(
      localStorage.getItem("froventaDivision_" + key) || "null",
    );
    divisionData[key] = {
      items: Array.isArray(stored?.items)
        ? stored.items
        : divisionSeed[key].items.map((x) => ({ ...x })),
      suppliers: Array.isArray(stored?.suppliers)
        ? stored.suppliers
        : divisionSeed[key].suppliers.map((x) => ({ ...x })),
      orders: Array.isArray(stored?.orders)
        ? stored.orders
        : divisionSeed[key].orders.map((x) => ({ ...x })),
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
  try {
    localStorage.setItem(
      "froventaDivision_" + key,
      JSON.stringify(divisionData[key]),
    );
  } catch (e) {
    note("Could not save this change in the browser.");
  }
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
    saveDivision(key);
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
        saveDivision(key);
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
        saveDivision(key);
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

// Local prototype: order assignment, customer change requests and offer version history.
(() => {
  const assignmentKey = "froventaOrderAssignments_v1",
    requestKey = "froventaChangeRequests_v1";
  const staff = (() => {
    try {
      return JSON.parse(
        localStorage.getItem("froventaStaffDirectory_v2") || "[]",
      )
        .filter((x) => x && x.status === "Active")
        .map((x) => x.name);
    } catch {
      return [];
    }
  })();
  const divisionAccess = {};
  const get = (k, d = {}) => {
    try {
      return JSON.parse(localStorage.getItem(k) || "null") || d;
    } catch (e) {
      return d;
    }
  };
  const put = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const assignments = get(assignmentKey, {});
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
    put(assignmentKey, assignments);
  }
  function assign(ref, name, manual = true) {
    if (!rowFor(ref)) {
      note("Order not found.");
      return;
    }
    if (!(divisionAccess[name] || []).includes(divisionFor(ref))) {
      note(`${name} is not assigned to the ${divisionFor(ref)} division.`);
      return;
    }
    assignments[ref] = name;
    renderAssignments();
    document.getElementById("assignmentStatus").textContent =
      `${ref} assigned to ${name}${manual ? " manually." : " automatically."}`;
    note(` ${ref} assigned to ${name}.`);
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
    const counts = Object.fromEntries(staff.map((x) => [x, 0]));
    Object.values(assignments).forEach((x) => {
      if (counts[x] !== undefined) counts[x]++;
    });
    let done = 0;
    [...document.querySelectorAll("#ordersTable tbody tr")].forEach((row) => {
      const ref = row.querySelector(".ref")?.textContent.trim();
      if (!ref || assignments[ref]) return;
      const div = row.dataset.division;
      const eligible = staff
        .filter((x) => (divisionAccess[x] || []).includes(div))
        .sort((a, b) => counts[a] - counts[b]);
      if (eligible.length) {
        assignments[ref] = eligible[0];
        counts[eligible[0]]++;
        done++;
      }
    });
    renderAssignments();
    document.getElementById("assignmentStatus").textContent =
      `Automatically assigned ${done} unassigned order(s) using eligible staff workload.`;
    note(`Auto-assigned ${done} unassigned orders.`);
  });
  renderAssignments();
})();

// Staff-created preorder creation is unified in the Create Order modal below.

// Unified staff Create Order workflow — local preview only.
(() => {
  const modal = document.getElementById("whatsAppOrderModal");
  if (!modal) return;
  const items = [],
    key = "froventaStaffPreorders_v1",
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
  const read = () => {
    try {
      const x = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(x) ? x : [];
    } catch (e) {
      return [];
    }
  };
  const save = (x) => localStorage.setItem(key, JSON.stringify(x));
  const customerRequestKey = "froventaCustomerPreorders_preview_v1";
  function syncCustomerWebsitePreorders() {
    let incoming = [];
    try {
      incoming = JSON.parse(localStorage.getItem(customerRequestKey) || "[]");
    } catch (e) {}
    if (!Array.isArray(incoming)) incoming = [];
    const staff = read();
    let added = 0;
    incoming.forEach((r) => {
      if (!r || !r.id || staff.some((x) => x.customerRequestId === r.id))
        return;
      const entry = {
        ref: r.id,
        customerRequestId: r.id,
        customerId: r.customerId,
        customer: r.customerName || "Website customer",
        phone: r.customerPhone || "",
        email: r.customerEmail || "",
        customerType: "registered",
        channel: "Customer website",
        division: "Creamery & Café",
        requestedDate: r.preferredDate || "Not specified",
        requestedItems: [
          {
            product: r.productName,
            variant: r.variant,
            qty: Number(r.quantity) || 1,
            price: 0,
            division: "Creamery & Café",
          },
        ],
        items: [],
        total: 0,
        note: "Customer-submitted website preorder request.",
        status: r.status || "Awaiting review",
        createdAt: r.submittedAt || new Date().toISOString(),
        createdBy: "Customer website",
      };
      staff.unshift(entry);
      added++;
    });
    if (added) {
      save(staff);
      incoming.forEach((r) => {
        const entry = staff.find((x) => x.customerRequestId === r.id);
        if (entry) r.staffReference = entry.ref;
      });
      localStorage.setItem(customerRequestKey, JSON.stringify(incoming));
    }
    staff.filter((x) => x.customerRequestId).forEach((o) => appendRow(o));
    return added;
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
    renderOfferResponse();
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
  syncCustomerWebsitePreorders();
  window.addEventListener("storage", (e) => {
    if (e.key === customerRequestKey) {
      syncCustomerWebsitePreorders();
      filterOrders();
    }
  });
  window.addEventListener("focus", () => {
    const added = syncCustomerWebsitePreorders();
    if (added) filterOrders();
  });
  $("saveWhatsAppOrder").addEventListener("click", () => {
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

// Admin-managed payment accounts used in WhatsApp immediate-order instructions (local preview only).
(() => {
  const panel = document.getElementById("bankAccountsPanel");
  if (!panel) return;
  if (typeof isAdmin !== "undefined" && isAdmin) panel.hidden = false;
  else return;
  const key = "froventaPaymentAccounts_v1",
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
  function read() {
    try {
      const x = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(x) ? x : [];
    } catch (e) {
      return [];
    }
  }
  function save(x) {
    localStorage.setItem(key, JSON.stringify(x));
    render();
  }
  function render() {
    const rows = read();
    list.innerHTML = rows.length
      ? rows
          .map(
            (a, i) =>
              `<div class="bank-account-row"><div><strong>${esc(a.bank)}</strong><small>${esc(a.accountName)} · ${esc(a.accountNumber)}</small><small>${a.active === false ? "Inactive" : "Active"}${a.isDefault ? " · Default" : ""}</small></div><div class="bank-account-actions"><button type="button" data-bank-default="${i}" ${a.active === false ? "disabled" : ""}>Set default</button><button type="button" data-bank-toggle="${i}">${a.active === false ? "Activate" : "Deactivate"}</button><button type="button" data-bank-delete="${i}">Delete</button></div></div>`,
          )
          .join("")
      : '<p class="form-hint">No payment accounts added yet. Add at least one account before sending payment instructions.</p>';
  }
  document.getElementById("addBankAccount").addEventListener("click", () => {
    const b = bank.value.trim(),
      n = name.value.trim(),
      a = number.value.trim();
    if (!b || !n || !/^\d{8,20}$/.test(a)) {
      note(
        "Enter a bank name, account name and a valid account number (8–20 digits).",
      );
      return;
    }
    const rows = read();
    rows.push({
      bank: b,
      accountName: n,
      accountNumber: a,
      active: true,
      isDefault: rows.length === 0,
      createdAt: new Date().toISOString(),
    });
    save(rows);
    bank.value = "";
    name.value = "";
    number.value = "";
    note(
      "Payment account added. Active accounts will appear in immediate WhatsApp order messages.",
    );
  });
  list.addEventListener("click", (e) => {
    const d = e.target.closest(
      "[data-bank-default],[data-bank-toggle],[data-bank-delete]",
    );
    if (!d) return;
    const rows = read(),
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
    save(rows);
  });
  render();
})();

/* Staff & Permissions — local account and permission administration preview */
(() => {
  const $ = (id) => document.getElementById(id);
  if (!$("staffPage")) return;
  const KEY = "froventaStaffDirectory_v2",
    AUDIT = "froventaStaffAudit_v1";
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
  let staffRecords = [],
    audit = [];
  try {
    staffRecords = JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch (e) {}
  try {
    audit = JSON.parse(localStorage.getItem(AUDIT) || "[]");
  } catch (e) {}
  // Staff records start empty and are added through the staff workspace.
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(staffRecords));
    } catch (e) {
      note("Could not save staff changes in this browser.");
    }
  };
  function log(action, detail) {
    audit.unshift({ at: new Date().toISOString(), action, detail });
    audit = audit.slice(0, 60);
    try {
      localStorage.setItem(AUDIT, JSON.stringify(audit));
    } catch (e) {}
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
  $("generateStaffPassword").addEventListener("click", () => {
    const alphabet =
      "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
    let password = "";
    const bytes = new Uint8Array(16);
    if (window.crypto?.getRandomValues) crypto.getRandomValues(bytes);
    else
      for (let i = 0; i < bytes.length; i++)
        bytes[i] = Math.floor(Math.random() * 256);
    for (const b of bytes) password += alphabet[b % alphabet.length];
    $("staffTempPasswordResult").textContent =
      "Temporary password (copy it now): " + password;
    $("staffTempPasswordResult").hidden = false;
    $("staffCredentialHint").textContent =
      "This password is displayed once only. It is not stored in the browser and does not authenticate a real account.";
  });
  $("saveStaffBtn").addEventListener("click", () => {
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
    if (!confirm("Clear the local staff activity log?")) return;
    audit = [];
    localStorage.removeItem(AUDIT);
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

/* Website Management — editable public-content draft (local preview only) */
(() => {
  const $ = (id) => document.getElementById(id);
  if (!$("websitePage")) return;
  const KEY = "froventaWebsiteContent_v1";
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
  try {
    data = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
  } catch (e) {
    data = {};
  }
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
  if (data.divisions) {
    $("webDivisionSelect").value = "creamery";
  }
  loadDivision();
  refreshPreview();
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
  $("saveWebsite").addEventListener("click", () => {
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
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      $("websitePublishState").textContent = "Saved draft";
      $("websitePublishState").className = "pill paid";
      note("Website content saved in this browser. It has not been published.");
    } catch (e) {
      note("Could not save website content in this browser.");
    }
  });
})();
