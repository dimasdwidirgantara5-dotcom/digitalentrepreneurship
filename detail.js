/* =========================================================
 * DAPURIN - Detail Produk
 * Membaca ?id=... dari URL, menampilkan data produk,
 * dan mengelola jumlah serta tombol tambah keranjang.
 * ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const detailContainer = document.getElementById("product-detail");
  const notFound = document.getElementById("detail-not-found");
  if (!detailContainer) return;

  const productId = getQueryParam("id");
  const product = getProductById(productId);

  if (!product) {
    detailContainer.hidden = true;
    notFound.hidden = false;
    return;
  }

  document.title = `${product.name} — DAPURIN`;
  document.getElementById("detail-breadcrumb-name").textContent = product.name;

  // Tampilkan wadah detail setelah data produk ditemukan.
  detailContainer.hidden = false;

  detailContainer.innerHTML = `
    <div class="detail-grid">
      <div class="detail-media">
        <img src="${product.image}" alt="${product.name}" width="720" height="640" />
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
      </div>
      <div class="detail-info">
        <span class="eyebrow">${product.category}</span>
        <h1>${product.name}</h1>
        <p class="detail-price">${formatRupiah(product.price)} <span>/ porsi</span></p>
        <p class="detail-desc">${product.description}</p>
        <p><span class="stock-tag ${stockLabel(product.id).cls}">${stockLabel(product.id).text}</span></p>
        <ul class="detail-points">
          <li>Dimasak segar setelah pesanan diterima.</li>
          <li>Bahan pilihan dan bumbu diracik setiap hari.</li>
          <li>Siap diambil atau dikirim di area layanan DAPURIN.</li>
        </ul>

        <div class="buy-box">
          <div class="qty-row">
            <span class="qty-label">Jumlah pesanan</span>
            <div class="qty" aria-label="Pilih jumlah produk">
              <button type="button" class="js-qty-minus" aria-label="Kurangi jumlah">−</button>
              <input type="number" id="detail-qty" min="1" max="99" value="1" inputmode="numeric" aria-label="Jumlah" />
              <button type="button" class="js-qty-plus" aria-label="Tambah jumlah">+</button>
            </div>
          </div>
          <div class="buy-actions">
            <button type="button" class="btn btn-primary js-detail-add" ${getStock(product.id) <= 0 ? "disabled" : ""}>${iconForDetail("bag")} Tambah ke Keranjang</button>
            <a href="cart.html" class="btn btn-ghost">Lihat Keranjang</a>
          </div>
          <p class="detail-note">Harga yang tertera adalah harga menu; biaya pengantaran, jika ada, dikonfirmasi langsung oleh admin.</p>
        </div>

        <div class="detail-meta">
          <div><strong>Kategori</strong>${product.category}</div>
          <div><strong>Waktu persiapan</strong>± 20–30 menit</div>
          <div><strong>Pemesanan</strong>Melalui WhatsApp</div>
        </div>
      </div>
    </div>
    <section class="reviews" id="reviews" aria-labelledby="reviews-title">
      <h2 id="reviews-title">Ulasan Pelanggan</h2>
      <div id="review-summary" class="review-summary"></div>
      <div id="review-form-wrap"></div>
      <div id="review-list" class="review-list"></div>
    </section>`;
  renderReviews(product);

  const quantityInput = document.getElementById("detail-qty");
  const normalizeQuantity = () => {
    const value = Math.min(Math.max(1, getStock(product.id)), 99, Math.max(1, Number.parseInt(quantityInput.value, 10) || 1));
    quantityInput.value = value;
    return value;
  };

  detailContainer.addEventListener("click", (event) => {
    if (event.target.closest(".js-qty-minus")) {
      quantityInput.value = Math.max(1, normalizeQuantity() - 1);
    }
    if (event.target.closest(".js-qty-plus")) {
      quantityInput.value = Math.min(Math.max(1, getStock(product.id)), normalizeQuantity() + 1);
    }
    if (event.target.closest(".js-detail-add")) {
      addToCart(product.id, normalizeQuantity());
    }
  });

  quantityInput.addEventListener("change", normalizeQuantity);

  // Tampilkan rekomendasi lain dari kategori yang sama.
  const relatedGrid = document.getElementById("related-products");
  const related = PRODUCTS.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4);
  if (relatedGrid && related.length) {
    relatedGrid.innerHTML = related.map(renderProductCard).join("");
    document.getElementById("related-section").hidden = false;
  }
});

function iconForDetail(name) {
  if (name === "bag") {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3 3 7v13h18V7l-3-4Z"/><path d="M3 7h18m-5 4a4 4 0 0 1-8 0"/></svg>';
  }
  return "";
}

/* ---- Ulasan pelanggan (hanya untuk yang sudah membeli) ---- */
function stars(n) { return "★".repeat(n) + "☆".repeat(5 - n); }
function renderReviews(product) {
  const list = getReviews(product.id);
  const avg = list.length ? list.reduce((a, r) => a + r.rating, 0) / list.length : 0;
  document.getElementById("review-summary").innerHTML = list.length
    ? `<strong>${avg.toFixed(1)}</strong> <span class="stars">${stars(Math.round(avg))}</span> <span>${list.length} ulasan</span>`
    : "<span>Belum ada ulasan untuk menu ini.</span>";
  document.getElementById("review-list").innerHTML = list.map((r) => `
    <article class="review-item">
      <div class="review-head"><strong>${esc(r.name)}</strong><span class="stars">${stars(r.rating)}</span></div>
      <p>${esc(r.text)}</p>
      <small>${new Date(r.date).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })} • Pembeli terverifikasi</small>
    </article>`).join("");

  const wrap = document.getElementById("review-form-wrap");
  const session = getSession();
  if (!session) {
    wrap.innerHTML = `<p class="review-note">Sudah pernah membeli? <a href="login.html?next=${encodeURIComponent(location.pathname.split("/").pop() + location.search)}">Masuk</a> untuk menulis ulasan.</p>`;
    return;
  }
  if (!hasPurchased(session.email, product.id)) {
    wrap.innerHTML = '<p class="review-note">Ulasan hanya bisa ditulis oleh pelanggan yang sudah memesan menu ini.</p>';
    return;
  }
  const mine = list.find((r) => r.email === session.email);
  wrap.innerHTML = `
    <form class="review-form" id="review-form">
      <h3>${mine ? "Ubah ulasanmu" : "Tulis ulasanmu"}</h3>
      <label for="rv-rating">Rating</label>
      <select id="rv-rating">${[5,4,3,2,1].map((n) => `<option value="${n}" ${mine && mine.rating === n ? "selected" : ""}>${stars(n)} (${n})</option>`).join("")}</select>
      <label for="rv-text">Ulasan</label>
      <textarea id="rv-text" rows="3" maxlength="400" required placeholder="Ceritakan rasa, porsi, dan pengalamanmu">${mine ? esc(mine.text) : ""}</textarea>
      <button class="btn btn-primary" type="submit">Kirim Ulasan</button>
    </form>`;
  document.getElementById("review-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const text = document.getElementById("rv-text").value.trim();
    if (text.length < 5) return showToast("Ulasan minimal 5 karakter.");
    addReview({ productId: product.id, email: session.email, name: session.name, rating: Number(document.getElementById("rv-rating").value), text });
    showToast("Terima kasih atas ulasanmu!");
    renderReviews(product);
  });
}
