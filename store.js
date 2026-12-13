/* =========================================================
 * DAPURIN - Penyimpanan Data (Stok, Akun, Pesanan, Ulasan, Area)
 * Data disimpan di localStorage browser (mode demo tanpa server).
 * Untuk produksi, pindahkan ke database/backend.
 * ========================================================= */
const KEYS = {
  stock: "dapurin_stock_v1", users: "dapurin_users_v1", session: "dapurin_session_v1",
  orders: "dapurin_orders_v1", reviews: "dapurin_reviews_v1", areas: "dapurin_areas_v1",
};
const DEFAULT_STOCK = 25;
const DEFAULT_AREAS = [
  { name: "Sawangan", fee: 0, active: true },
  { name: "Pancoran Mas", fee: 5000, active: true },
  { name: "Bojongsari", fee: 5000, active: true },
  { name: "Limo", fee: 7000, active: true },
  { name: "Cinere", fee: 8000, active: true },
  { name: "Beji", fee: 8000, active: true },
];
const ADMIN_SEED = { name: "Admin DAPURIN", email: "admin@dapurin.id", phone: "081234567890", password: "admin123", role: "admin" };

function dbGet(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch (e) { return fallback; }
}
function dbSet(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { console.error(e); }
}
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---- Stok ---- */
function getStock(id) {
  const map = dbGet(KEYS.stock, {});
  if (map[id] !== undefined) return Number(map[id]);
  const p = typeof getProductById === "function" ? getProductById(id) : null;
  return p && p.stock !== undefined ? Number(p.stock) : DEFAULT_STOCK;
}
function setStock(id, qty) {
  const map = dbGet(KEYS.stock, {});
  map[id] = Math.max(0, parseInt(qty, 10) || 0);
  dbSet(KEYS.stock, map);
}
function stockLabel(id) {
  const s = getStock(id);
  if (s <= 0) return { text: "Stok habis", cls: "is-out" };
  if (s <= 5) return { text: `Sisa ${s} porsi`, cls: "is-low" };
  return { text: `Stok: ${s} porsi`, cls: "is-ok" };
}

/* ---- Area jangkauan ---- */
function getAreas() { return dbGet(KEYS.areas, DEFAULT_AREAS); }
function saveAreas(a) { dbSet(KEYS.areas, a); }

/* ---- Akun ---- */
async function hashPw(pw) {
  try {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("dapurin:" + pw));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  } catch (e) { return btoa(unescape(encodeURIComponent("dapurin:" + pw))); }
}
async function getUsers() {
  const users = dbGet(KEYS.users, []);
  if (!users.some((u) => u.role === "admin")) {
    users.push({ ...ADMIN_SEED, password: await hashPw(ADMIN_SEED.password) });
    dbSet(KEYS.users, users);
  }
  return users;
}
function getSession() { return dbGet(KEYS.session, null); }
function logout() { localStorage.removeItem(KEYS.session); location.href = "index.html"; }
async function registerUser({ name, email, phone, password }) {
  const users = await getUsers();
  email = email.trim().toLowerCase();
  if (users.some((u) => u.email === email)) return { ok: false, msg: "Email sudah terdaftar." };
  users.push({ name: name.trim(), email, phone: phone.replace(/\D/g, ""), password: await hashPw(password), role: "customer" });
  dbSet(KEYS.users, users);
  dbSet(KEYS.session, { name: name.trim(), email, role: "customer" });
  return { ok: true };
}
async function loginUser(email, password) {
  const users = await getUsers();
  const u = users.find((x) => x.email === email.trim().toLowerCase());
  if (!u || u.password !== (await hashPw(password))) return { ok: false, msg: "Email atau kata sandi salah." };
  dbSet(KEYS.session, { name: u.name, email: u.email, role: u.role });
  return { ok: true, role: u.role };
}
async function resetPassword(email, phone, newPassword) {
  const users = await getUsers();
  const u = users.find((x) => x.email === email.trim().toLowerCase() && x.phone === phone.replace(/\D/g, ""));
  if (!u) return { ok: false, msg: "Email dan nomor WhatsApp tidak cocok dengan akun mana pun." };
  u.password = await hashPw(newPassword);
  dbSet(KEYS.users, users);
  return { ok: true };
}

/* ---- Pesanan ---- */
function getOrders() { return dbGet(KEYS.orders, []); }
function saveOrder(order) {
  const orders = getOrders();
  order.id = "DPR-" + Date.now().toString(36).toUpperCase();
  order.date = new Date().toISOString();
  order.status = "Baru";
  orders.unshift(order);
  dbSet(KEYS.orders, orders);
  return order;
}
function hasPurchased(email, productId) {
  return getOrders().some((o) => o.email === email && o.items.some((i) => i.id === productId));
}

/* ---- Ulasan ---- */
function getReviews(productId) {
  const all = dbGet(KEYS.reviews, []);
  return productId ? all.filter((r) => r.productId === productId) : all;
}
function addReview(r) {
  const all = dbGet(KEYS.reviews, []);
  const idx = all.findIndex((x) => x.productId === r.productId && x.email === r.email);
  r.date = new Date().toISOString();
  if (idx >= 0) all[idx] = r; else all.unshift(r);
  dbSet(KEYS.reviews, all);
}
function deleteReview(productId, email) {
  dbSet(KEYS.reviews, dbGet(KEYS.reviews, []).filter((x) => !(x.productId === productId && x.email === email)));
}

/* ---- Navbar akun & logo ---- */
document.addEventListener("DOMContentLoaded", () => {
  const actions = document.querySelector(".nav-actions");
  if (!actions) return;
  const s = getSession();
  const el = document.createElement("div");
  el.className = "nav-account";
  el.innerHTML = s
    ? `${s.role === "admin" ? '<a href="admin.html" class="nav-login">Admin</a>' : ""}<span class="nav-user" title="${esc(s.email)}">Hai, ${esc(s.name.split(" ")[0])}</span><button type="button" class="nav-login js-logout">Keluar</button>`
    : '<a href="login.html" class="nav-login">Masuk</a>';
  actions.insertBefore(el, actions.firstChild);
  const out = el.querySelector(".js-logout");
  if (out) out.addEventListener("click", logout);
});
