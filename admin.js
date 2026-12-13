/* DAPURIN - Panel Admin (data tersimpan di browser ini) */
document.addEventListener("DOMContentLoaded", async () => {
  await getUsers();
  const s = getSession();
  if (!s || s.role !== "admin") { document.getElementById("admin-denied").hidden = false; return; }
  document.getElementById("admin-app").hidden = false;
  document.querySelector(".js-logout").addEventListener("click", logout);
  const box = document.getElementById("admin-content");
  const title = document.getElementById("admin-title");
  const date = (d) => new Date(d).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
  const STATUS = ["Baru", "Diproses", "Selesai", "Dibatalkan"];

  const views = {
    ringkasan() {
      const o = getOrders(), done = o.filter((x) => x.status !== "Dibatalkan");
      const rev = done.reduce((a, x) => a + x.total, 0);
      const low = PRODUCTS.filter((p) => getStock(p.id) <= 5);
      box.innerHTML = `<div class="stat-grid">
        <div class="stat"><span>Total pesanan</span><strong>${o.length}</strong></div>
        <div class="stat"><span>Pesanan baru</span><strong>${o.filter((x) => x.status === "Baru").length}</strong></div>
        <div class="stat"><span>Pendapatan</span><strong>${formatRupiah(rev)}</strong></div>
        <div class="stat"><span>Ulasan</span><strong>${getReviews().length}</strong></div></div>
        <h2>Stok menipis / habis</h2>
        ${low.length ? `<ul class="admin-list">${low.map((p) => `<li>${esc(p.name)} <span class="stock-tag ${stockLabel(p.id).cls}">${stockLabel(p.id).text}</span></li>`).join("")}</ul>` : "<p>Semua stok aman.</p>"}`;
    },
    pesanan() {
      const o = getOrders();
      box.innerHTML = o.length ? `<div class="table-wrap"><table class="admin-table"><thead><tr><th>ID</th><th>Pelanggan</th><th>Menu</th><th>Metode</th><th>Total</th><th>Status</th></tr></thead><tbody>${o.map((x) => `
        <tr><td>${esc(x.id)}<br><small>${date(x.date)}</small></td>
        <td>${esc(x.customerName)}<br><small>${esc(x.customerPhone)}</small></td>
        <td>${x.items.map((i) => `${esc(i.name)} ×${i.qty}`).join("<br>")}</td>
        <td>${esc(x.deliveryType)}${x.area ? `<br><small>${esc(x.area)}</small>` : ""}</td>
        <td>${formatRupiah(x.total)}</td>
        <td><select data-order="${esc(x.id)}">${STATUS.map((st) => `<option ${st === x.status ? "selected" : ""}>${st}</option>`).join("")}</select></td></tr>`).join("")}</tbody></table></div>` : "<p>Belum ada pesanan.</p>";
      box.querySelectorAll("[data-order]").forEach((sel) => sel.addEventListener("change", () => {
        const all = getOrders(); const ord = all.find((x) => x.id === sel.dataset.order);
        if (!ord) return;
        // Pembatalan mengembalikan stok; pembatalan dibatalkan tidak diizinkan agar stok tidak ganda.
        if (sel.value === "Dibatalkan" && ord.status !== "Dibatalkan") ord.items.forEach((i) => setStock(i.id, getStock(i.id) + i.qty));
        ord.status = sel.value; dbSet(KEYS.orders, all); showToast("Status diperbarui.");
      }));
    },
    stok() {
      box.innerHTML = `<div class="table-wrap"><table class="admin-table"><thead><tr><th>Produk</th><th>Kategori</th><th>Stok</th></tr></thead><tbody>${PRODUCTS.map((p) => `
        <tr><td>${esc(p.name)}</td><td>${esc(p.category)}</td><td><input type="number" min="0" value="${getStock(p.id)}" data-stock="${p.id}" /></td></tr>`).join("")}</tbody></table></div>`;
      box.querySelectorAll("[data-stock]").forEach((i) => i.addEventListener("change", () => { setStock(i.dataset.stock, i.value); showToast("Stok disimpan."); }));
    },
    area() {
      const a = getAreas();
      box.innerHTML = `<div class="table-wrap"><table class="admin-table"><thead><tr><th>Aktif</th><th>Daerah</th><th>Ongkir (Rp)</th><th></th></tr></thead><tbody>${a.map((x, i) => `
        <tr><td><input type="checkbox" data-act="${i}" ${x.active ? "checked" : ""} /></td><td>${esc(x.name)}</td>
        <td><input type="number" min="0" step="500" value="${x.fee}" data-fee="${i}" /></td><td><button class="link-btn" data-del="${i}">Hapus</button></td></tr>`).join("")}</tbody></table></div>
        <form id="area-add" class="inline-form"><input id="an" placeholder="Nama daerah baru" required /><input id="af" type="number" min="0" step="500" placeholder="Ongkir" value="0" /><button class="btn btn-primary btn-sm">Tambah</button></form>`;
      const save = () => { saveAreas(a); showToast("Area disimpan."); };
      box.querySelectorAll("[data-act]").forEach((c) => c.addEventListener("change", () => { a[c.dataset.act].active = c.checked; save(); }));
      box.querySelectorAll("[data-fee]").forEach((c) => c.addEventListener("change", () => { a[c.dataset.fee].fee = Math.max(0, +c.value || 0); save(); }));
      box.querySelectorAll("[data-del]").forEach((c) => c.addEventListener("click", () => { a.splice(+c.dataset.del, 1); save(); views.area(); }));
      document.getElementById("area-add").addEventListener("submit", (e) => { e.preventDefault(); a.push({ name: an.value.trim(), fee: Math.max(0, +af.value || 0), active: true }); save(); views.area(); });
    },
    ulasan() {
      const r = getReviews();
      box.innerHTML = r.length ? `<div class="review-list">${r.map((x) => `<article class="review-item"><div class="review-head"><strong>${esc(x.name)}</strong><span class="stars">${"★".repeat(x.rating)}${"☆".repeat(5 - x.rating)}</span></div>
        <p>${esc(x.text)}</p><small>${esc((getProductById(x.productId) || {}).name || x.productId)} • ${date(x.date)}</small>
        <button class="link-btn" data-rp="${esc(x.productId)}" data-re="${esc(x.email)}">Hapus</button></article>`).join("")}</div>` : "<p>Belum ada ulasan.</p>";
      box.querySelectorAll("[data-rp]").forEach((b) => b.addEventListener("click", () => { deleteReview(b.dataset.rp, b.dataset.re); views.ulasan(); }));
    },
  };
  const go = (v) => {
    document.querySelectorAll(".admin-nav button").forEach((b) => b.classList.toggle("is-active", b.dataset.view === v));
    title.textContent = { ringkasan: "Ringkasan", pesanan: "Pesanan", stok: "Stok Produk", area: "Area Jangkauan", ulasan: "Ulasan Pelanggan" }[v];
    views[v]();
  };
  document.querySelectorAll(".admin-nav button").forEach((b) => b.addEventListener("click", () => go(b.dataset.view)));
  go("ringkasan");
});
