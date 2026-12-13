/* =========================================================
 * DAPURIN - Skrip Khusus Beranda (index.html)
 * ---------------------------------------------------------
 * Merender daftar produk unggulan (featured) dan terlaris
 * (bestSeller) langsung dari PRODUCTS di data.js.
 * ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  if (typeof PRODUCTS === "undefined") return;

  // Render Produk Unggulan (featured === true)
  const featuredContainer = document.getElementById("featured-products");
  if (featuredContainer) {
    const featured = PRODUCTS.filter((p) => p.featured).slice(0, 4);
    featuredContainer.innerHTML = featured.map(renderProductCard).join("");
  }

  // Render Best Seller (bestSeller === true)
  const bestSellerContainer = document.getElementById("bestseller-products");
  if (bestSellerContainer) {
    const bestSellers = PRODUCTS.filter((p) => p.bestSeller).slice(0, 4);
    bestSellerContainer.innerHTML = bestSellers.map(renderProductCard).join("");
  }
});
