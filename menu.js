/* =========================================================
 * DAPURIN - Katalog Menu
 * ---------------------------------------------------------
 * Fitur: render dinamis, pencarian, filter kategori, sortir harga,
 * serta membaca kategori awal dari URL (?category=Nasi+Bakar).
 * ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("menu-products");
  const searchInput = document.getElementById("menu-search");
  const sortSelect = document.getElementById("menu-sort");
  const categoryChips = document.getElementById("category-chips");
  const resultCount = document.getElementById("result-count");
  const emptyState = document.getElementById("menu-empty");
  const resetButton = document.getElementById("reset-filters");

  if (!grid || typeof PRODUCTS === "undefined") return;

  let activeCategory = "Semua Menu";
  const initialCategory = getQueryParam("category");
  if (initialCategory && CATEGORIES.includes(initialCategory)) {
    activeCategory = initialCategory;
  }

  // Buat tombol filter kategori dari data kategori.
  const allCategories = ["Semua Menu", ...CATEGORIES];
  categoryChips.innerHTML = allCategories
    .map((category) => {
      const count =
        category === "Semua Menu"
          ? PRODUCTS.length
          : PRODUCTS.filter((product) => product.category === category).length;
      const activeClass = category === activeCategory ? " is-active" : "";
      return `<button type="button" class="chip${activeClass}" data-category="${category}" aria-pressed="${category === activeCategory}">${category}<small>${count}</small></button>`;
    })
    .join("");

  function getVisibleProducts() {
    const searchTerm = searchInput.value.trim().toLocaleLowerCase("id-ID");
    const sortValue = sortSelect.value;

    const filtered = PRODUCTS.filter((product) => {
      const matchesCategory =
        activeCategory === "Semua Menu" || product.category === activeCategory;
      const searchableText = `${product.name} ${product.category} ${product.description}`
        .toLocaleLowerCase("id-ID");
      return matchesCategory && searchableText.includes(searchTerm);
    });

    if (sortValue === "price-asc") filtered.sort((a, b) => a.price - b.price);
    if (sortValue === "price-desc") filtered.sort((a, b) => b.price - a.price);
    if (sortValue === "name-asc") {
      filtered.sort((a, b) => a.name.localeCompare(b.name, "id-ID"));
    }
    return filtered;
  }

  function renderMenu() {
    const visibleProducts = getVisibleProducts();
    grid.innerHTML = visibleProducts.map(renderProductCard).join("");
    resultCount.textContent = visibleProducts.length;
    emptyState.hidden = visibleProducts.length > 0;
    grid.hidden = visibleProducts.length === 0;
  }

  categoryChips.addEventListener("click", (event) => {
    const chip = event.target.closest(".chip");
    if (!chip) return;

    activeCategory = chip.dataset.category;
    categoryChips.querySelectorAll(".chip").forEach((item) => {
      const isActive = item === chip;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    // Sinkronkan kategori pada URL supaya kategori bisa dibagikan.
    const url = new URL(window.location.href);
    if (activeCategory === "Semua Menu") {
      url.searchParams.delete("category");
    } else {
      url.searchParams.set("category", activeCategory);
    }
    window.history.replaceState({}, "", url);
    renderMenu();
  });

  searchInput.addEventListener("input", renderMenu);
  sortSelect.addEventListener("change", renderMenu);

  // Mengembalikan pencarian, filter, dan urutan ke kondisi awal.
  function resetFilters() {
    searchInput.value = "";
    sortSelect.value = "default";
    activeCategory = "Semua Menu";
    categoryChips.querySelectorAll(".chip").forEach((chip) => {
      const isActive = chip.dataset.category === activeCategory;
      chip.classList.toggle("is-active", isActive);
      chip.setAttribute("aria-pressed", String(isActive));
    });
    const url = new URL(window.location.href);
    url.searchParams.delete("category");
    window.history.replaceState({}, "", url);
    renderMenu();
    searchInput.focus();
  }

  resetButton.addEventListener("click", resetFilters);

  // Tombol reset di dalam empty state memakai fungsi yang sama.
  const resetEmptyButton = document.getElementById("reset-filters-empty");
  if (resetEmptyButton) resetEmptyButton.addEventListener("click", resetFilters);

  renderMenu();
});
