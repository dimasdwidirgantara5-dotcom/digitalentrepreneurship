/* =========================================================
 * DAPURIN - Checkout & Pemesanan WhatsApp
 * ---------------------------------------------------------
 * Memvalidasi data pelanggan, membuat ringkasan pesanan, dan
 * membuka draf pesan WhatsApp yang siap ditinjau pelanggan.
 * Website ini tidak memproses pembayaran dan tidak mengonfirmasi
 * pesanan secara otomatis.
 * ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("checkout-form");
  const emptyState = document.getElementById("checkout-empty");
  const formLayout = document.getElementById("checkout-layout");
  const itemsContainer = document.getElementById("checkout-items");
  const totalElement = document.getElementById("checkout-total");
  const subtotalElement = document.getElementById("checkout-subtotal");
  const addressField = document.getElementById("address-field");
  const addressInput = document.getElementById("customer-address");
  const deliveryRadios = document.querySelectorAll('input[name="deliveryType"]');
  const confirmation = document.getElementById("checkout-confirmation");
  const areaField = document.getElementById("area-field");
  const areaSelect = document.getElementById("customer-area");
  const session = getSession();
  const areas = getAreas().filter((a) => a.active);
  const feeFor = () => (areas.find((a) => a.name === areaSelect.value) || {}).fee || 0;

  if (!form || !formLayout) return;

  const details = getCartDetails();

  if (!details.items.length) {
    formLayout.hidden = true;
    emptyState.hidden = false;
    return;
  }

  // Render ringkasan item yang akan dipesan.
  itemsContainer.innerHTML = details.items
    .map(
      (item) => `
      <div class="summary-item">
        <div class="summary-item-info">
          <strong>${item.name}</strong>
          <span>${item.qty} × ${formatRupiah(item.price)}</span>
        </div>
        <strong>${formatRupiah(item.lineTotal)}</strong>
      </div>
    `
    )
    .join("");

  areaSelect.innerHTML = '<option value="">— Pilih daerah —</option>' +
    areas.map((a) => `<option value="${esc(a.name)}">${esc(a.name)} (${a.fee ? "ongkir " + formatRupiah(a.fee) : "gratis ongkir"})</option>`).join("");
  document.getElementById("area-hint").textContent = "Jangkauan: " + (areas.map((a) => a.name).join(", ") || "belum ada area aktif") + ". Di luar daerah ini, pilih Ambil di Tempat.";
  if (session) {
    document.getElementById("customer-name").value = session.name;
  }
  function refreshTotals() {
    const isDelivery = (document.querySelector('input[name="deliveryType"]:checked') || {}).value === "Pesan Antar";
    const fee = isDelivery ? feeFor() : 0;
    subtotalElement.textContent = formatRupiah(details.subtotal);
    totalElement.textContent = formatRupiah(details.subtotal + fee);
  }
  areaSelect.addEventListener("change", refreshTotals);
  refreshTotals();

  // Tampilkan alamat hanya bila pelanggan memilih pengantaran.
  function updateDeliveryFields() {
    const selected = document.querySelector('input[name="deliveryType"]:checked');
    const isDelivery = selected && selected.value === "Pesan Antar";
    addressField.hidden = !isDelivery;
    areaField.hidden = !isDelivery;
    if (!isDelivery) clearFieldError(areaSelect);
    refreshTotals();
    addressInput.required = Boolean(isDelivery);
    if (!isDelivery) clearFieldError(addressInput);
  }

  deliveryRadios.forEach((radio) => radio.addEventListener("change", updateDeliveryFields));
  updateDeliveryFields();

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearAllFieldErrors(form);

    const nameInput = document.getElementById("customer-name");
    const phoneInput = document.getElementById("customer-phone");
    const notesInput = document.getElementById("customer-notes");
    const selectedMethod = document.querySelector('input[name="deliveryType"]:checked');
    const customerName = nameInput.value.trim().replace(/\s+/g, " ");
    const customerPhone = phoneInput.value.trim();
    const phoneDigits = customerPhone.replace(/\D/g, "");
    const deliveryType = selectedMethod ? selectedMethod.value : "";
    const address = addressInput.value.trim().replace(/\s+/g, " ");
    let firstInvalid = null;

    if (customerName.length < 2 || customerName.length > 80) {
      setFieldError(nameInput, "Nama harus terdiri dari 2–80 karakter.");
      firstInvalid = firstInvalid || nameInput;
    }

    // Menerima nomor lokal (08...) atau internasional (628... / +628...).
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      setFieldError(phoneInput, "Masukkan nomor WhatsApp aktif (10–15 digit).");
      firstInvalid = firstInvalid || phoneInput;
    } else if (!/^(0|62|8)/.test(phoneDigits)) {
      setFieldError(phoneInput, "Masukkan nomor WhatsApp dengan format Indonesia.");
      firstInvalid = firstInvalid || phoneInput;
    }

    if (!deliveryType) {
      document.getElementById("delivery-error").textContent = "Pilih metode pengambilan atau pengantaran.";
      document.getElementById("delivery-error").hidden = false;
      firstInvalid = firstInvalid || document.querySelector('input[name="deliveryType"]');
    } else {
      document.getElementById("delivery-error").hidden = true;
    }

    if (deliveryType === "Pesan Antar" && address.length < 8) {
      setFieldError(addressInput, "Alamat pengantaran harus diisi (minimal 8 karakter).");
      firstInvalid = firstInvalid || addressInput;
    }

    if (deliveryType === "Pesan Antar" && !areaSelect.value) {
      setFieldError(areaSelect, "Pilih daerah pengantaran yang termasuk jangkauan.");
      firstInvalid = firstInvalid || areaSelect;
    }

    // Validasi stok terbaru sebelum pesanan dibuat.
    const shortage = details.items.find((it) => it.qty > getStock(it.id));
    if (shortage) {
      showToast(`Stok ${shortage.name} tersisa ${getStock(shortage.id)} porsi. Perbarui keranjang.`);
      return;
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const order = {
      customerName,
      customerPhone,
      deliveryType,
      address: deliveryType === "Pesan Antar" ? address : "",
      notes: notesInput.value.trim(),
      items: details.items,
      area: deliveryType === "Pesan Antar" ? areaSelect.value : "",
      shipping: deliveryType === "Pesan Antar" ? feeFor() : 0,
    };
    order.total = details.subtotal + order.shipping;

    const message = buildWhatsAppMessage(order);
    const whatsappUrl = createWhatsAppUrl(CONFIG.sellerWhatsApp, message);

    // Buka WhatsApp saat aksi pengguna agar tidak diblokir popup blocker.
    const whatsappWindow = window.open(whatsappUrl, "_blank", "noopener,noreferrer");

    // Simpan pesanan, kurangi stok, lalu kosongkan keranjang.
    saveOrder({
      email: session ? session.email : "",
      customerName, customerPhone, deliveryType, area: order.area, address: order.address,
      notes: order.notes, shipping: order.shipping, total: order.total,
      items: details.items.map((i) => ({ id: i.id, name: i.name, qty: i.qty, price: i.price })),
    });
    details.items.forEach((i) => setStock(i.id, getStock(i.id) - i.qty));
    clearCart();

    // Tampilkan catatan transparan. Ini baru draf pesan; pesanan belum dikonfirmasi.
    form.hidden = true;
    confirmation.hidden = false;
    document.getElementById("confirmation-name").textContent = customerName;
    const fallbackLink = document.getElementById("whatsapp-fallback");
    fallbackLink.href = whatsappUrl;

    if (whatsappWindow) {
      document.getElementById("whatsapp-status").textContent =
        "Draf pesan WhatsApp telah dibuka di tab baru. Tinjau lalu tekan tombol kirim di WhatsApp untuk menghubungi penjual.";
    } else {
      document.getElementById("whatsapp-status").textContent =
        "Browser mungkin memblokir tab baru. Tekan tombol di bawah untuk membuka draf pesan WhatsApp.";
    }

    confirmation.scrollIntoView({ behavior: "smooth", block: "center" });
  });
});

/* Catatan: setFieldError, clearFieldError, dan clearAllFieldErrors
 * didefinisikan di main.js agar bisa dipakai juga oleh contact.js. */
