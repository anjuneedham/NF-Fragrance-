/* ============================================================
   NF Fragrance — shared UI + cart (localStorage)
   Requires data.js to be loaded first.
   ============================================================ */

const CART_KEY = "nf-cart-v1";
const FREE_SHIP = 75;
const TAX_RATE = 0.0825;

/* ---------------- cart store ---------------- */
const Cart = {
  read() {
    try {
      const raw = JSON.parse(localStorage.getItem(CART_KEY));
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  },
  write(items) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      /* private mode — cart just won't persist */
    }
    Cart.paintCount();
    document.dispatchEvent(new CustomEvent("cart:change"));
  },
  add(id, size, qty = 1) {
    const items = Cart.read();
    const hit = items.find((i) => i.id === id && i.size === size);
    const cap = Cart.stockFor(id, size);
    if (hit) hit.qty = Math.min(hit.qty + qty, cap);
    else items.push({ id, size, qty: Math.min(qty, cap) });
    Cart.write(items);
  },
  setQty(id, size, qty) {
    const items = Cart.read();
    const hit = items.find((i) => i.id === id && i.size === size);
    if (!hit) return;
    hit.qty = Math.max(1, Math.min(qty, Cart.stockFor(id, size)));
    Cart.write(items);
  },
  remove(id, size) {
    Cart.write(Cart.read().filter((i) => !(i.id === id && i.size === size)));
  },
  stockFor(id, size) {
    const v = NF.find(id)?.variants.find((x) => x.size === size);
    return v ? v.stock : 0;
  },
  /* resolves stored lines against the live catalog, dropping anything gone */
  detailed() {
    return Cart.read()
      .map((line) => {
        const product = NF.find(line.id);
        const variant = product?.variants.find((v) => v.size === line.size);
        if (!product || !variant || variant.stock === 0) return null;
        const qty = Math.min(line.qty, variant.stock);
        return { ...line, qty, product, variant, lineTotal: variant.price * qty };
      })
      .filter(Boolean);
  },
  totals() {
    const lines = Cart.detailed();
    const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
    const shipping = subtotal === 0 || subtotal >= FREE_SHIP ? 0 : 7.95;
    const tax = subtotal * TAX_RATE;
    return { lines, subtotal, shipping, tax, total: subtotal + shipping + tax };
  },
  count() {
    return Cart.detailed().reduce((s, l) => s + l.qty, 0);
  },
  paintCount() {
    const n = Cart.count();
    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      el.textContent = n;
      el.style.display = n ? "" : "none";
    });
  }
};

/* ---------------- small helpers ---------------- */
function stars(rating) {
  const full = Math.round(rating);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function stockLabel(stock) {
  if (stock === 0) return { cls: "out", text: "Sold out" };
  if (stock <= 8) return { cls: "low", text: `Only ${stock} left` };
  return { cls: "in", text: "In stock" };
}

function toast(msg) {
  let el = document.querySelector(".toast");
  if (!el) {
    el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    document.body.appendChild(el);
  }
  el.textContent = msg;
  requestAnimationFrame(() => el.classList.add("show"));
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), 2600);
}

/* ---------------- product card ---------------- */
function cardHTML(p) {
  const total = NF.totalStock(p);
  const s = stockLabel(total);
  const low = NF.lowest(p);
  const variant = p.variants.find((v) => v.price === low);
  const badge = total === 0
    ? '<span class="badge out">Sold out</span>'
    : p.badge
      ? `<span class="badge">${p.badge}</span>`
      : "";
  return `
  <article class="card">
    <a class="card-media" href="product.html?id=${p.id}" aria-label="${p.brand} ${p.name}">
      ${badge}
      <img src="${p.image}" alt="${p.brand} ${p.name} bottle" loading="lazy" width="400" height="520">
    </a>
    <div class="card-body">
      <span class="card-brand">${p.brand}</span>
      <h3 class="card-name"><a href="product.html?id=${p.id}">${p.name}</a></h3>
      <span class="card-family">${p.family} · ${p.gender}</span>
      <div class="stars"><span class="s">${stars(p.rating)}</span> ${p.rating} (${p.reviews.toLocaleString()})</div>
      <div class="card-foot">
        <span class="price"><span class="from">from</span>${NF.money(low)}<span class="retail">${NF.money(variant.retail)}</span></span>
        <span class="stock ${s.cls}">${s.text}</span>
      </div>
    </div>
  </article>`;
}

/* ---------------- header wiring ---------------- */
document.addEventListener("DOMContentLoaded", () => {
  Cart.paintCount();

  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  /* mark the active nav link */
  const here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav a").forEach((a) => {
    const href = a.getAttribute("href");
    if (href.includes("#")) return; // section links are never the "current page"
    if (href === here) a.setAttribute("aria-current", "page");
  });

  const year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
});

document.addEventListener("cart:change", Cart.paintCount);
