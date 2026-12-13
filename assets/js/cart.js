/* =========================================================
 * DAPURIN - Halaman Keranjang Belanja
 * ---------------------------------------------------------
 * Fitur:
 *  1. Render daftar produk dari localStorage (getCartDetails)
 *  2. Tambah / kurangi kuantitas
 *  3. Hapus per item
 *  4. Kosongkan keranjang
 *  5. Hitung subtotal dan total secara otomatis
 *  6. Tampilkan empty state jika keranjang kosong
 * ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const cartContent = document.getElementById("cart-content");
  const cartEmpty = document.getElementById("cart-empty");
  const itemsContainer = document.getElementById("cart-items");
  const subtotalEl = document.getElementById("cart-subtotal");
  const totalEl = document.getElementById("cart-total");
  const countLabel = document.getElementById("cart-items-count");
  const clearBtn = document.getElementById("btn-clear-cart");

  if (!cartContent || !cartEmpty) return;

  function renderCart() {
    const details = getCartDetails();

    if (details.items.length === 0) {
      cartContent.hidden = true;
      cartEmpty.hidden = false;
      return;
    }

    cartEmpty.hidden = true;
    cartContent.hidden = false;

    // Hitung total kuantitas porsi
    const totalQty = details.items.reduce((sum, item) => sum + item.qty, 0);
    if (countLabel) {
      countLabel.textContent = `${totalQty} porsi (${details.items.length} menu)`;
    }

    if (subtotalEl) subtotalEl.textContent = formatRupiah(details.subtotal);
    if (totalEl) totalEl.textContent = formatRupiah(details.total);

    // Render daftar item
    itemsContainer.innerHTML = details.items
      .map(
        (item) => `
        <article class="cart-item" data-id="${item.id}">
          <a href="detail.html?id=${item.id}" class="cart-thumb" aria-label="Lihat detail ${item.name}">
            <img src="${item.image}" alt="${item.name}" loading="lazy" width="96" height="96" />
          </a>
          <div class="cart-info">
            <span class="cart-cat">${item.category}</span>
            <h3>
              <a href="detail.html?id=${item.id}">${item.name}</a>
            </h3>
            <p class="cart-unit">${formatRupiah(item.price)} / porsi</p>

            <div class="cart-item-actions">
              <div class="qty" aria-label="Ubah jumlah pesanan">
                <button
                  type="button"
                  class="js-cart-minus"
                  data-id="${item.id}"
                  aria-label="Kurangi satu porsi"
                >−</button>
                <input
                  type="number"
                  class="js-cart-qty-input"
                  data-id="${item.id}"
                  value="${item.qty}"
                  min="1"
                  max="99"
                  inputmode="numeric"
                  aria-label="Jumlah porsi"
                />
                <button
                  type="button"
                  class="js-cart-plus"
                  data-id="${item.id}"
                  aria-label="Tambah satu porsi"
                >+</button>
              </div>

              <button
                type="button"
                class="remove-btn js-cart-remove"
                data-id="${item.id}"
                aria-label="Hapus ${item.name} dari keranjang"
              >
                Hapus
              </button>
            </div>
          </div>

          <div class="cart-line-total">
            ${formatRupiah(item.lineTotal)}
          </div>
        </article>
      `
      )
      .join("");
  }

  // Event delegasi pada kontainer item keranjang
  itemsContainer.addEventListener("click", (e) => {
    const minusBtn = e.target.closest(".js-cart-minus");
    if (minusBtn) {
      const id = minusBtn.getAttribute("data-id");
      const current = getCart().find((it) => it.id === id);
      if (current) {
        if (current.qty <= 1) {
          if (confirm(`Hapus "${getProductById(id)?.name || "produk"}" dari keranjang?`)) {
            removeFromCart(id);
            renderCart();
          }
        } else {
          updateCartQty(id, current.qty - 1);
          renderCart();
        }
      }
      return;
    }

    const plusBtn = e.target.closest(".js-cart-plus");
    if (plusBtn) {
      const id = plusBtn.getAttribute("data-id");
      const current = getCart().find((it) => it.id === id);
      if (current) {
        updateCartQty(id, Math.min(99, current.qty + 1));
        renderCart();
      }
      return;
    }

    const removeBtn = e.target.closest(".js-cart-remove");
    if (removeBtn) {
      const id = removeBtn.getAttribute("data-id");
      const product = getProductById(id);
      const name = product ? product.name : "produk ini";
      if (confirm(`Hapus "${name}" dari keranjang?`)) {
        removeFromCart(id);
        renderCart();
      }
      return;
    }
  });

  // Event saat pengguna mengetik angka jumlah secara langsung
  itemsContainer.addEventListener("change", (e) => {
    const input = e.target.closest(".js-cart-qty-input");
    if (!input) return;
    const id = input.getAttribute("data-id");
    let val = parseInt(input.value, 10);
    if (isNaN(val) || val < 1) val = 1;
    if (val > 99) val = 99;
    input.value = val;
    updateCartQty(id, val);
    renderCart();
  });

  // Kosongkan seluruh keranjang
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (confirm("Kosongkan seluruh isi keranjang belanja?")) {
        clearCart();
        renderCart();
        showToast("Keranjang telah dikosongkan.");
      }
    });
  }

  // Dengarkan event pembaruan keranjang antar tab
  window.addEventListener("dapurin:cart-updated", renderCart);

  // Render awal
  renderCart();
});
