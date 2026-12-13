/* =========================================================
 * DAPURIN - JavaScript Utama & Pembantu (Helpers)
 * ---------------------------------------------------------
 * File ini dimuat di SEMUA halaman.
 * Menyediakan:
 *  1. Format rupiah & URL
 *  2. Operasi keranjang belanja (localStorage)
 *  3. Pembuat pesan & tautan WhatsApp otomatis
 *  4. Interaksi navbar (sticky, mobile toggle, badge keranjang)
 *  5. Komponen kartu produk reusable
 *  6. Notifikasi toast
 * ========================================================= */
// Wajib login terlebih dahulu sebelum mengakses halaman & melihat menu atas
(function wajibLogin() {
  const halamanSekarang = window.location.pathname.split("/").pop() || "index.html";
  const halamanBebas = ["login.html", "login", "admin.html", "admin"];

  // Bersihkan tampilan URL saat berada di halaman login agar tetap "/"
  if (halamanSekarang === "login.html" || halamanSekarang === "login") {
    const params = new URLSearchParams(window.location.search);
    const nextTarget = params.get("next");
    if (!nextTarget || nextTarget === "index.html") {
      window.history.replaceState(null, "", "./");
    }
    return;
  }

  let sudahLogin = false;
  if (window.Store) {
    if (typeof Store.getCurrentUser === "function") sudahLogin = !!Store.getCurrentUser();
    else if (typeof Store.currentUser === "function") sudahLogin = !!Store.currentUser();
    else if (typeof Store.getSession === "function") sudahLogin = !!Store.getSession();
    else if (typeof Store.getUser === "function") sudahLogin = !!Store.getUser();
    else if (Store.session || Store.user || Store.currentUser) sudahLogin = true;
  }
  if (!sudahLogin) {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("dapurin_") && !k.includes("users") && (k.includes("session") || k.includes("current") || k.includes("auth") || k === "dapurin_user" || k === "dapurin_user_v1")) {
        const val = localStorage.getItem(k);
        if (val && val !== "null" && val !== "{}" && val !== "[]") {
          sudahLogin = true;
          break;
        }
      }
    }
  }

  if (!halamanBebas.includes(halamanSekarang) && !sudahLogin) {
    window.location.replace("login.html");
  }
})();
// Kunci penyimpanan di browser
const CART_STORAGE_KEY = "dapurin_cart_v1";

/* ---------------------------------------------------------
 * 1. Format Rupiah & Utilitas
 * --------------------------------------------------------- */

/**
 * Mengubah angka menjadi format mata uang Indonesia: Rp 28.000
 * @param {number} amount
 * @returns {string}
 */
function formatRupiah(amount) {
  const number = Number(amount) || 0;
  return "Rp " + number.toLocaleString("id-ID");
}

/**
 * Mencari produk berdasarkan ID dari array PRODUCTS (data.js)
 * @param {string} id
 * @returns {object|null}
 */
function getProductById(id) {
  if (typeof PRODUCTS === "undefined") return null;
  return PRODUCTS.find((p) => p.id === id) || null;
}

/**
 * Membaca parameter dari query string URL saat ini
 * Contoh: detail.html?id=nasi-bakar-ayam-kemangi
 * @param {string} key
 * @returns {string|null}
 */
function getQueryParam(key) {
  const params = new URLSearchParams(window.location.search);
  return params.get(key);
}

/* ---------------------------------------------------------
 * 2. Operasi Keranjang Belanja (localStorage)
 * --------------------------------------------------------- */

/**
 * Mengambil isi keranjang dari localStorage.
 * Format item: [{ id: "...", qty: 2 }]
 * @returns {Array<{ id: string, qty: number }>}
 */
function getCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Gagal membaca keranjang:", err);
    return [];
  }
}

/**
 * Menyimpan array keranjang ke localStorage dan mengupdate badge navbar
 * @param {Array<{ id: string, qty: number }>} cart
 */
function saveCart(cart) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (err) {
    console.error("Gagal menyimpan keranjang:", err);
  }
  updateCartBadge();
  // Beritahu tab / halaman lain jika ada perubahan
  window.dispatchEvent(new CustomEvent("dapurin:cart-updated", { detail: { cart } }));
}

/**
 * Menghitung total jumlah seluruh barang di keranjang
 * @returns {number}
 */
function getCartCount() {
  const cart = getCart();
  return cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
}

/**
 * Menambahkan produk ke keranjang belanja
 * @param {string} productId
 * @param {number} qty - jumlah yang ditambah (default 1)
 */
function addToCart(productId, qty = 1) {
  const product = getProductById(productId);
  if (!product) {
    showToast("Produk tidak ditemukan.");
    return false;
  }

  let quantity = Math.max(1, parseInt(qty, 10) || 1);
  const cart = getCart();
  const existing = cart.find((item) => item.id === productId);
  const stock = getStock(productId);
  const inCart = existing ? existing.qty : 0;
  if (stock <= 0) { showToast(`${product.name} sedang habis.`); return false; }
  if (inCart + quantity > stock) {
    quantity = stock - inCart;
    if (quantity <= 0) { showToast(`Stok ${product.name} hanya ${stock} porsi.`); return false; }
    showToast(`Stok terbatas, ditambahkan ${quantity} porsi saja.`);
  }

  if (existing) {
    existing.qty += quantity;
  } else {
    cart.push({ id: productId, qty: quantity });
  }

  saveCart(cart);
  showToast(`${product.name} (+${quantity}) masuk ke keranjang`);
  return true;
}

/**
 * Memperbarui jumlah produk tertentu di keranjang
 * @param {string} productId
 * @param {number} newQty
 */
function updateCartQty(productId, newQty) {
  const quantity = parseInt(newQty, 10);
  let cart = getCart();

  if (quantity <= 0) {
    cart = cart.filter((item) => item.id !== productId);
  } else {
    const item = cart.find((it) => it.id === productId);
    if (item) {
      const stock = getStock(productId);
      if (quantity > stock) { showToast(`Stok tersedia hanya ${stock} porsi.`); }
      item.qty = Math.min(quantity, Math.max(stock, 1));
    }
  }

  saveCart(cart);
}

/**
 * Menghapus satu produk dari keranjang
 * @param {string} productId
 */
function removeFromCart(productId) {
  const cart = getCart().filter((item) => item.id !== productId);
  saveCart(cart);
  showToast("Produk dihapus dari keranjang.");
}

/**
 * Mengosongkan seluruh keranjang belanja (misal setelah checkout)
 */
function clearCart() {
  saveCart([]);
}

/**
 * Menghitung rincian produk keranjang lengkap dengan data produknya
 * @returns {{ items: Array, subtotal: number, total: number }}
 */
function getCartDetails() {
  const cart = getCart();
  let subtotal = 0;

  const items = cart
    .map((item) => {
      const product = getProductById(item.id);
      if (!product) return null;
      const lineTotal = product.price * item.qty;
      subtotal += lineTotal;
      return {
        ...product,
        qty: item.qty,
        lineTotal,
      };
    })
    .filter(Boolean);

  return {
    items,
    subtotal,
    total: subtotal, // Saat ini sama dengan subtotal (belum ada ongkir)
  };
}

/* ---------------------------------------------------------
 * 3. Pembuat Pesan & Tautan WhatsApp Otomatis
 * --------------------------------------------------------- */

/**
 * Membuat pesan berformat WhatsApp dari data pesanan pelanggan.
 * @param {object} order
 * @param {string} order.customerName
 * @param {string} order.customerPhone
 * @param {string} order.deliveryType - "Ambil di Tempat" / "Pesan Antar"
 * @param {string} order.address
 * @param {string} order.notes
 * @param {Array}  order.items - daftar barang dari getCartDetails().items
 * @param {number} order.total
 * @returns {string} teks pesan
 */
function buildWhatsAppMessage(order) {
  const dateStr = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const lines = [
    `Halo *${CONFIG.brandName}*, saya ingin memesan menu kuliner berikut:`,
    "",
    "--- RINCIAN PEMESANAN ---",
    `*Nama:* ${order.customerName}`,
    `*No. WhatsApp:* ${order.customerPhone}`,
    `*Metode:* ${order.deliveryType}`,
  ];

  if (order.deliveryType === "Pesan Antar") {
    lines.push(`*Area:* ${order.area || "-"}`);
    lines.push(`*Alamat Antar:* ${order.address}`);
  }

  if (order.notes && order.notes.trim()) {
    lines.push(`*Catatan:* ${order.notes.trim()}`);
  }

  lines.push("");
  lines.push("--- DAFTAR MENU ---");
  order.items.forEach((item, idx) => {
    lines.push(
      `${idx + 1}. ${item.name} (${item.qty}x) = ${formatRupiah(item.lineTotal)}`
    );
  });

  lines.push("");
  if (order.shipping) lines.push(`*Ongkir (${order.area}):* ${formatRupiah(order.shipping)}`);
  lines.push(`*TOTAL PESANAN:* ${formatRupiah(order.total)}`);
  lines.push("");
  lines.push(`_Dipesan melalui website DAPURIN pada ${dateStr}_`);
  lines.push("Mohon info konfirmasi ketersediaan dan nomor rekening ya. Terima kasih!");

  return lines.join("\n");
}

/**
 * Membuat URL lengkap ke WhatsApp Web / Aplikasi
 * @param {string} phone - nomor tujuan format internasional tanpa "+"
 * @param {string} message - teks pesan mentah (akan di-encode)
 * @returns {string} URL
 */
function createWhatsAppUrl(phone, message) {
  const cleanPhone = (phone || CONFIG.sellerWhatsApp).replace(/[^0-9]/g, "");
  const encodedText = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedText}`;
}

/* ---------------------------------------------------------
 * 4. Validasi Formulir (dipakai checkout.js & contact.js)
 * --------------------------------------------------------- */

/**
 * Menampilkan pesan error pada satu field.
 * Teks dimasukkan lewat textContent agar aman dari HTML injection.
 * @param {HTMLElement} input
 * @param {string} message
 */
function setFieldError(input, message) {
  const field = input.closest(".field");
  if (!field) return;
  field.classList.add("has-error");
  input.setAttribute("aria-invalid", "true");
  const error = field.querySelector(".field-error");
  if (error) error.textContent = message;
}

/** Menghapus status error pada satu field. */
function clearFieldError(input) {
  const field = input.closest(".field");
  if (!field) return;
  field.classList.remove("has-error");
  input.removeAttribute("aria-invalid");
  const error = field.querySelector(".field-error");
  if (error) error.textContent = "";
}

/** Membersihkan error di semua field milik sebuah formulir. */
function clearAllFieldErrors(form) {
  form.querySelectorAll(".field").forEach((field) => {
    field.classList.remove("has-error");
    const input = field.querySelector("input, textarea");
    if (input) input.removeAttribute("aria-invalid");
    const error = field.querySelector(".field-error");
    if (error) error.textContent = "";
  });
}

/* ---------------------------------------------------------
 * 5. Kartu Produk Reusable (HTML)
 * --------------------------------------------------------- */

/**
 * Menghasilkan markup HTML kartu produk yang seragam di seluruh halaman
 * @param {object} p - objek produk dari PRODUCTS
 * @returns {string}
 */
function renderProductCard(p) {
  const badgeHtml = p.badge
    ? `<span class="product-badge">${p.badge}</span>`
    : "";

  const st = stockLabel(p.id);
  const soldOut = getStock(p.id) <= 0;
  return `
    <article class="product-card" data-category="${p.category}" data-id="${p.id}">
      <a class="product-media" href="detail.html?id=${p.id}" aria-label="Lihat detail ${p.name}">
        <img src="${p.image}" alt="${p.name}" loading="lazy" width="400" height="300" />
        ${badgeHtml}
      </a>
      <div class="product-body">
        <span class="product-cat">${p.category}</span>
        <h3 class="product-name">
          <a href="detail.html?id=${p.id}">${p.name}</a>
        </h3>
        <p class="product-desc">${p.description}</p>
        <span class="stock-tag ${st.cls}">${st.text}</span>
        <div class="product-foot">
          <p class="price">
            ${formatRupiah(p.price)}
          </p>
          <button
            type="button"
            class="add-btn js-add-to-cart"
            data-id="${p.id}"
            ${soldOut ? "disabled" : ""}
            aria-label="Tambah ${p.name} ke keranjang"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span>+ Pesan</span>
          </button>
        </div>
      </div>
    </article>
  `;
}

/**
 * Memasang event delegasi untuk tombol "+ Pesan"
 * Berfungsi untuk elemen yang di-render dinamis
 */
function bindAddToCartButtons(container = document) {
  container.addEventListener("click", (e) => {
    const btn = e.target.closest(".js-add-to-cart");
    if (!btn) return;
    e.preventDefault();
    const id = btn.getAttribute("data-id");
    if (!id) return;

    addToCart(id, 1);

    // Animasi visual tombol
    btn.classList.add("is-added");
    const label = btn.querySelector("span");
    const originalText = label ? label.textContent : "";
    if (label) label.textContent = "Ditambah ✓";

    setTimeout(() => {
      btn.classList.remove("is-added");
      if (label) label.textContent = originalText;
    }, 1200);
  });
}

/* ---------------------------------------------------------
 * 5. Notifikasi Toast
 * --------------------------------------------------------- */
let toastTimeout = null;

function showToast(message) {
  let toast = document.getElementById("site-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "site-toast";
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("is-visible");

  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2600);
}

/* ---------------------------------------------------------
 * 6. Interaksi Navbar & Inisialisasi Global
 * --------------------------------------------------------- */

function updateCartBadge() {
  const count = getCartCount();
  const badges = document.querySelectorAll(".js-cart-count");
  badges.forEach((badge) => {
    badge.textContent = count;
    badge.classList.remove("bump");
    // paksa reflow agar animasi terpicu ulang
    void badge.offsetWidth;
    badge.classList.add("bump");
  });
}

function initNavbar() {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");

  // Sticky border saat di-scroll
  if (header) {
    const onScroll = () => {
      if (window.scrollY > 20) {
        header.classList.add("is-scrolled");
      } else {
        header.classList.remove("is-scrolled");
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Hamburger toggle di mobile
  if (toggle && navLinks) {
    toggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    // Tutup menu jika klik di luar
    document.addEventListener("click", (e) => {
      if (!navLinks.contains(e.target) && !toggle.contains(e.target)) {
        navLinks.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Tandai link aktif berdasarkan URL saat ini
  const currentPath = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((a) => {
    const href = a.getAttribute("href");
    if (href === currentPath || (currentPath === "" && href === "index.html")) {
      a.classList.add("is-active");
    }
  });

  // Tampilkan jumlah keranjang awal
  updateCartBadge();

  // Sinkronkan seluruh tautan WhatsApp & kontak dengan CONFIG (Single Source of Truth)
  hydrateContactLinks();
}

/**
 * Memastikan semua tautan kontak di footer & halaman kontak otomatis
 * mengikuti nilai terbaru dari config.js tanpa perlu mengedit HTML.
 * Mengubah CONFIG di config.js adalah satu-satunya langkah yang dibutuhkan.
 */
function hydrateContactLinks() {
  if (typeof CONFIG === "undefined") return;

  const waNumber = CONFIG.sellerWhatsApp || "";
  const waUrl = `https://wa.me/${waNumber}`;
  const contact = CONFIG.contact || {};

  // 1. Perbarui semua link WhatsApp yang mengarah ke wa.me
  document.querySelectorAll('a[href*="wa.me"], a[data-whatsapp]').forEach((a) => {
    const href = a.getAttribute("href") || "";
    // Jangan menimpa link kirim formulir yang sudah punya draf pesan (?text=...)
    if (!href.includes("?text=")) {
      a.href = waUrl;
    }
  });

  // 2. Perbarui nomor teks WhatsApp yang terbaca manusia (+62 812-3456-7890)
  document.querySelectorAll(".footer-col address a, .contact-card a[data-whatsapp]").forEach((a) => {
    const href = a.getAttribute("href") || "";
    if (href.startsWith("https://wa.me/")) {
      const formatted = "+" + waNumber.replace(/^(\d{2})(\d{3})(\d{4})(\d+.*)$/, "$1 $2-$3-$4");
      // Hanya ubah jika teksnya memang nomor (bukan link panah polos atau tombol)
      const clean = a.textContent.trim().replace("→", "").trim();
      if (/^\+?\d[\d\s\-]+$/.test(clean)) {
        a.innerHTML = `${formatted} <span aria-hidden="true">→</span>`;
      }
    }
  });

  // 3. Tautan & teks email
  if (contact.email) {
    document.querySelectorAll("a[data-email-link]").forEach((a) => {
      a.href = `mailto:${contact.email}`;
    });
    document.querySelectorAll("[data-business-email]").forEach((el) => {
      el.textContent = contact.email;
    });
  }

  // 4. Alamat & Google Maps (memakai tautan resmi dari config bila ada)
  if (contact.address) {
    document.querySelectorAll("[data-business-address]").forEach((el) => {
      el.textContent = contact.address;
    });
  }
  document.querySelectorAll("a[data-map-link]").forEach((a) => {
    a.href = contact.mapUrl || `https://maps.google.com/?q=${encodeURIComponent(contact.address || "")}`;
  });

  // 5. Jam buka
  if (contact.openHours) {
    document.querySelectorAll("[data-business-hours]").forEach((el) => {
      el.textContent = contact.openHours;
    });
  }

  // 6. Media sosial (Instagram & TikTok)
  if (contact.instagram) {
    document.querySelectorAll('a[data-social="instagram"], .footer-social a[href*="instagram"]').forEach((a) => {
      a.href = contact.instagram;
    });
  }
  if (contact.tiktok) {
    document.querySelectorAll('a[data-social="tiktok"], .footer-social a[href*="tiktok"]').forEach((a) => {
      a.href = contact.tiktok;
    });
  }
}

// Jalankan fungsi dasar segera setelah DOM siap
document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  bindAddToCartButtons(document);

  // Perbarui tahun copyright jika ada elemen .js-year
  document.querySelectorAll(".js-year").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
});
