/* Cart persists in the browser only (localStorage) — there is no backend.
   Orders are confirmed manually by you after checking payment. */

const CART_KEY = "bench_cart_v1";

function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; }
  catch (e) { return {}; }
}
function saveCart(cart) { localStorage.setItem(CART_KEY, JSON.stringify(cart)); }

function addToCart(id) {
  const cart = getCart();
  cart[id] = (cart[id] || 0) + 1;
  saveCart(cart);
  renderCartDrawer();
  openCart();
}
function removeFromCart(id) {
  const cart = getCart();
  delete cart[id];
  saveCart(cart);
  renderCartDrawer();
}
function cartCount() {
  return Object.values(getCart()).reduce((a, b) => a + b, 0);
}
function cartLines() {
  const cart = getCart();
  return Object.entries(cart).map(([id, qty]) => {
    const product = PRODUCTS.find(p => p.id === id);
    return product ? { product, qty } : null;
  }).filter(Boolean);
}
function cartTotal() {
  return cartLines().reduce((sum, l) => sum + l.product.price * l.qty, 0);
}
function cartTotalWithShipping() {
  return cartLines().length ? cartTotal() + (SITE_CONFIG.shippingFlatRate || 0) : 0;
}

function getQueryParam(key) {
  return new URLSearchParams(window.location.search).get(key);
}

/* ---------- product grid (store.html) ---------- */
function renderProductGrid(targetId) {
  const el = document.getElementById(targetId);
  if (!el) return;
  el.innerHTML = PRODUCTS.map(p => {
    const thumb = p.images && p.images.length ? p.images[0] : "";
    return `
    <div class="product-card">
      <a href="product.html?id=${p.id}" class="product-media-link">
        <div class="product-media">
          ${thumb ? `<img src="${thumb}" alt="${p.name}">` : "PHOTO — add assets/img/" + p.id + "-1.jpg"}
        </div>
      </a>
      <div class="product-body">
        <a href="product.html?id=${p.id}" class="product-title-link"><h3>${p.name}</h3></a>
        <div class="label" style="font-size:0.72rem">${p.tagline}</div>
        <p class="product-desc">${p.desc}</p>
        <div class="product-foot">
          <span class="price">${p.currency}${p.price.toLocaleString()}</span>
          <span class="stock-tag ${p.stock}">${p.stock === "in" ? "In stock" : p.stock === "low" ? "Low stock" : "Out of stock"}</span>
        </div>
        <a href="product.html?id=${p.id}" class="btn btn-ghost" style="width:100%; justify-content:center; margin-top:10px">View details</a>
        <button class="add-btn" ${p.stock === "out" ? "disabled" : ""} onclick="addToCart('${p.id}')">
          ${p.stock === "out" ? "Unavailable" : "Add to order"}
        </button>
      </div>
    </div>
  `;
  }).join("");
}

/* ---------- product detail page (product.html) ---------- */
let currentProduct = null;

function renderProductPage() {
  const id = getQueryParam("id");
  currentProduct = PRODUCTS.find(p => p.id === id);

  const notFoundEl = document.getElementById("product-not-found");
  const contentEl = document.getElementById("product-content");
  if (!currentProduct) {
    if (notFoundEl) notFoundEl.style.display = "block";
    if (contentEl) contentEl.style.display = "none";
    return;
  }
  if (notFoundEl) notFoundEl.style.display = "none";
  if (contentEl) contentEl.style.display = "grid";

  const p = currentProduct;
  document.title = `${p.name} — BENCH`;

  const pageUrl = `https://www.thortech.in/product.html?id=${p.id}`;
  const firstImage = (p.images && p.images.length) ? `https://www.thortech.in/${p.images[0]}` : "";
  const setMeta = (id, attr, value) => { const el = document.getElementById(id); if (el) el.setAttribute(attr, value); };
  setMeta("meta-description", "content", p.desc || p.name);
  setMeta("og-title", "content", p.name);
  setMeta("og-description", "content", p.desc || p.name);
  setMeta("og-image", "content", firstImage);
  setMeta("og-url", "content", pageUrl);
  setMeta("canonical-link", "href", pageUrl);

  // Structured data — tells Google the price, availability, and identity
  // of this product, separately from (but consistent with) the Merchant
  // Center feed. Kept in sync automatically since it reads products.js.
  const availabilityMap = {
    in: "https://schema.org/InStock",
    low: "https://schema.org/LimitedAvailability",
    out: "https://schema.org/OutOfStock"
  };
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": p.name,
    "description": p.desc || p.name,
    "image": firstImage ? [firstImage] : undefined,
    "brand": { "@type": "Brand", "name": SITE_CONFIG.businessName },
    "offers": {
      "@type": "Offer",
      "url": pageUrl,
      "priceCurrency": "INR",
      "price": p.price,
      "availability": availabilityMap[p.stock] || "https://schema.org/InStock"
    }
  };
  let ldScript = document.getElementById("product-jsonld");
  if (!ldScript) {
    ldScript = document.createElement("script");
    ldScript.type = "application/ld+json";
    ldScript.id = "product-jsonld";
    document.head.appendChild(ldScript);
  }
  ldScript.textContent = JSON.stringify(jsonLd);

  // gallery
  const images = (p.images && p.images.length) ? p.images : [];
  const mainImgEl = document.getElementById("gallery-main");
  const thumbsEl = document.getElementById("gallery-thumbs");
  if (images.length) {
    mainImgEl.innerHTML = `<img src="${images[0]}" alt="${p.name}" id="gallery-main-img">`;
    thumbsEl.innerHTML = images.map((src, i) => `
      <div class="thumb ${i === 0 ? "selected" : ""}" data-src="${src}" onclick="selectGalleryImage('${src}', this)">
        <img src="${src}" alt="${p.name} photo ${i + 1}">
      </div>`).join("");
    thumbsEl.style.display = images.length > 1 ? "flex" : "none";
  } else {
    mainImgEl.innerHTML = `PHOTOS — add files under assets/img/ and list them in this product's "images" array in products.js`;
    thumbsEl.innerHTML = "";
    thumbsEl.style.display = "none";
  }

  document.getElementById("product-name").textContent = p.name;
  document.getElementById("product-tagline").textContent = p.tagline;
  document.getElementById("product-price").textContent = p.currency + p.price.toLocaleString();
  const stockEl = document.getElementById("product-stock");
  stockEl.className = "stock-tag " + p.stock;
  stockEl.textContent = p.stock === "in" ? "In stock" : p.stock === "low" ? "Low stock" : "Out of stock";

  document.getElementById("product-fulldesc").innerHTML =
    (p.fullDesc || p.desc).split("\n\n").map(para => `<p>${para}</p>`).join("");

  const specsEl = document.getElementById("product-specs");
  if (p.specs && p.specs.length) {
    specsEl.innerHTML = p.specs.map(s => `<div class="spec-row"><span>${s.label}</span><span>${s.value}</span></div>`).join("");
  } else {
    specsEl.innerHTML = "";
  }

  const addBtn = document.getElementById("product-add-btn");
  addBtn.disabled = p.stock === "out";
  addBtn.textContent = p.stock === "out" ? "Unavailable" : "Add to order";
  addBtn.onclick = () => addToCart(p.id);
}

function selectGalleryImage(src, thumbEl) {
  document.getElementById("gallery-main-img").src = src;
  document.querySelectorAll("#gallery-thumbs .thumb").forEach(t => t.classList.remove("selected"));
  thumbEl.classList.add("selected");
}

/* ---------- cart drawer (present on every page) ---------- */
function renderCartDrawer() {
  const badge = document.getElementById("cart-count");
  if (badge) badge.textContent = cartCount();
  const itemsEl = document.getElementById("cart-items");
  if (itemsEl) {
    const lines = cartLines();
    itemsEl.innerHTML = lines.length ? lines.map(l => `
      <div class="cart-item">
        <div>
          <div>${l.product.name}</div>
          <div style="color:var(--text-dim); font-family:var(--font-data); font-size:0.78rem">
            ${l.qty} × ${l.product.currency}${l.product.price.toLocaleString()}
          </div>
        </div>
        <button onclick="removeFromCart('${l.product.id}')">remove</button>
      </div>
    `).join("") : `<p style="color:var(--text-dim)">Your order is empty.</p>`;
  }
  const totalEl = document.getElementById("cart-total-amount");
  if (totalEl) {
    const currency = cartLines()[0]?.product.currency || "₹";
    totalEl.textContent = currency + cartTotal().toLocaleString();
  }
}

function openCart() { document.getElementById("cart-overlay")?.classList.add("open"); document.getElementById("cart-drawer")?.classList.add("open"); }
function closeCart() { document.getElementById("cart-overlay")?.classList.remove("open"); document.getElementById("cart-drawer")?.classList.remove("open"); }

/* ---------- checkout (checkout.html) ---------- */
function generateOrderRef() {
  const stamp = Date.now().toString(36).toUpperCase().slice(-6);
  return `${SITE_CONFIG.orderPrefix}-${stamp}`;
}

function renderCheckout() {
  const lines = cartLines();
  const summaryEl = document.getElementById("checkout-summary");
  const currency = lines[0]?.product.currency || "₹";
  if (summaryEl) {
    summaryEl.innerHTML = lines.length ? lines.map(l => `
      <div class="spec-row"><span>${l.product.name} × ${l.qty}</span><span>${l.product.currency}${(l.product.price * l.qty).toLocaleString()}</span></div>
    `).join("")
      + `<div class="spec-row"><span>Subtotal</span><span>${currency}${cartTotal().toLocaleString()}</span></div>`
      + `<div class="spec-row"><span>Shipping</span><span>${SITE_CONFIG.shippingFlatRate ? currency + SITE_CONFIG.shippingFlatRate.toLocaleString() : "Free"}</span></div>`
      + `<div class="spec-row" style="border-top:1px solid var(--line); margin-top:6px; font-size:1rem; color:var(--amber)"><span>Total</span><span>${currency}${cartTotalWithShipping().toLocaleString()}</span></div>`
      : `<p>Your order is empty. <a href="store.html">Browse products</a>.</p>`;
  }

  // order reference, generated once per checkout visit and kept in sessionStorage
  let ref = sessionStorage.getItem("bench_order_ref");
  if (!ref) { ref = generateOrderRef(); sessionStorage.setItem("bench_order_ref", ref); }
  const refEl = document.getElementById("order-ref");
  if (refEl) refEl.textContent = ref;

  const shippingLineEl = document.getElementById("shipping-line");
  if (shippingLineEl) shippingLineEl.textContent = SITE_CONFIG.shippingFlatRate ? currency + SITE_CONFIG.shippingFlatRate.toLocaleString() : "Free";
  const amountToPayEl = document.getElementById("amount-to-pay");
  if (amountToPayEl) amountToPayEl.textContent = currency + cartTotalWithShipping().toLocaleString();

  // populate config-driven fields
  const bank = SITE_CONFIG.bank;
  const bankEl = document.getElementById("bank-details");
  if (bankEl) {
    bankEl.innerHTML = `
      <div class="row"><span>Account name</span><span>${bank.accountName}</span></div>
      <div class="row"><span>Account number</span><span>${bank.accountNumber}</span></div>
      <div class="row"><span>IFSC</span><span>${bank.ifsc}</span></div>
      <div class="row"><span>Bank</span><span>${bank.bankName}</span></div>
      <div class="row"><span>UPI ID</span><span>${bank.upiId}</span></div>
    `;
  }
  const qrImg = document.getElementById("qr-image");
  if (qrImg) qrImg.src = SITE_CONFIG.qrImagePath;
}

function selectPayMethod(method) {
  document.querySelectorAll(".pay-method").forEach(el => el.classList.remove("selected"));
  document.getElementById(`method-${method}`)?.classList.add("selected");
  document.getElementById("qr-panel").style.display = method === "qr" ? "block" : "none";
  document.getElementById("bank-panel").style.display = method === "bank" ? "block" : "none";
}

/* Shared submission helper: POSTs to Formspree if configured, otherwise
   falls back to a mailto: link (which needs the visitor to have an email
   app set up on that device). Returns a promise that resolves once the
   message is on its way (or the mailto link has been triggered). */
async function sendFormEmail({ subject, plainTextBody, fields }) {
  if (SITE_CONFIG.formspreeEndpoint) {
    const res = await fetch(SITE_CONFIG.formspreeEndpoint, {
      method: "POST",
      headers: { "Accept": "application/json" },
      body: (() => {
        const fd = new FormData();
        fd.append("_subject", subject);
        fd.append("message", plainTextBody);
        Object.entries(fields).forEach(([k, v]) => fd.append(k, v));
        return fd;
      })()
    });
    if (!res.ok) throw new Error("Formspree submission failed");
    return "formspree";
  } else {
    const body = encodeURIComponent(plainTextBody);
    window.location.href = `mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(subject)}&body=${body}`;
    return "mailto";
  }
}

async function submitOrderNotice(e) {
  e.preventDefault();
  const name = document.getElementById("buyer-name").value.trim();
  const email = document.getElementById("buyer-email").value.trim();
  const notes = document.getElementById("buyer-notes").value.trim();
  const ref = document.getElementById("order-ref").textContent;
  const currency = cartLines()[0]?.product.currency || "₹";

  const lines = cartLines().map(l => `- ${l.product.name} x${l.qty} (${l.product.currency}${l.product.price * l.qty})`).join("\n");
  const subject = `New order ${ref} — payment sent`;
  const plainTextBody =
    `Order reference: ${ref}\n` +
    `Name: ${name}\n` +
    `Email: ${email}\n\n` +
    `Items:\n${lines}\n\n` +
    `Subtotal: ${currency}${cartTotal().toLocaleString()}\n` +
    `Shipping: ${SITE_CONFIG.shippingFlatRate ? currency + SITE_CONFIG.shippingFlatRate.toLocaleString() : "Free"}\n` +
    `Total: ${currency}${cartTotalWithShipping().toLocaleString()}\n\n` +
    `Notes: ${notes}\n\n` +
    (SITE_CONFIG.formspreeEndpoint
      ? `(Ask the buyer for their payment screenshot separately — this form can't attach files.)`
      : `(Attach your payment screenshot to this email before sending.)`);

  const submitBtn = e.target.querySelector("button[type=submit]");
  if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Sending…"; }

  try {
    const via = await sendFormEmail({ subject, plainTextBody, fields: { name, email, order_reference: ref, notes, total: `${currency}${cartTotalWithShipping().toLocaleString()}` } });
    document.getElementById("checkout-form-wrap").style.display = "none";
    document.getElementById("checkout-done").style.display = "block";
    const screenshotNote = document.getElementById("screenshot-note");
    const mailtoNote = document.getElementById("mailto-note");
    if (screenshotNote) screenshotNote.style.display = via === "formspree" ? "block" : "none";
    if (mailtoNote) mailtoNote.style.display = via === "formspree" ? "none" : "block";
    const link = document.getElementById("screenshot-email-link");
    if (link) { link.href = `mailto:${SITE_CONFIG.contactEmail}`; link.textContent = SITE_CONFIG.contactEmail; }
  } catch (err) {
    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "I've paid — send order details"; }
    alert("Couldn't send automatically — please email your order reference and payment screenshot to " + SITE_CONFIG.contactEmail + " directly.");
  }
}

function clearCartAfterOrder() {
  saveCart({});
  sessionStorage.removeItem("bench_order_ref");
}

/* ---------- service inquiry form (services.html) ---------- */
async function submitInquiry(e) {
  e.preventDefault();
  const name = document.getElementById("inq-name").value.trim();
  const email = document.getElementById("inq-email").value.trim();
  const project = document.getElementById("inq-project").value.trim();
  const budget = document.getElementById("inq-budget").value.trim();
  const timeline = document.getElementById("inq-timeline").value.trim();

  const subject = `New service inquiry from ${name}`;
  const plainTextBody =
    `Name: ${name}\n` +
    `Email: ${email}\n` +
    `Budget: ${budget || "not specified"}\n` +
    `Timeline: ${timeline || "not specified"}\n\n` +
    `Project details:\n${project}`;

  const submitBtn = e.target.querySelector("button[type=submit]");
  if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Sending…"; }

  try {
    await sendFormEmail({ subject, plainTextBody, fields: { name, email, budget, timeline, project } });
    document.getElementById("inquiry-form-wrap").style.display = "none";
    document.getElementById("inquiry-done").style.display = "block";
  } catch (err) {
    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Send inquiry"; }
    alert("Couldn't send automatically — please email " + SITE_CONFIG.contactEmail + " directly with your project details.");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderCartDrawer();
  document.getElementById("cart-open-btn")?.addEventListener("click", openCart);
  document.getElementById("cart-close-btn")?.addEventListener("click", closeCart);
  document.getElementById("cart-overlay")?.addEventListener("click", closeCart);
});
