/* =========================================================
 * DAPURIN - Data Produk
 * ---------------------------------------------------------
 * Array produk ini dipakai bersama oleh katalog, detail,
 * homepage, keranjang, dan checkout.
 * Untuk menambahkan produk, salin pola salah satu objek.
 * ========================================================= */

const PRODUCTS = [
  // Nasi Bakar - produk unggulan DAPURIN
  {
    id: "nasi-bakar-ayam-kemangi",
    name: "Nasi Bakar Ayam Kemangi",
    category: "Nasi Bakar",
    price: 22000,
    description:
      "Nasi berbumbu gurih dibakar dalam daun pisang, berisi ayam suwir berbumbu dan kemangi segar yang harum. Disajikan hangat dengan sambal pilihan.",
    image: "assets/images/nasi-bakar-ayam-kemangi.jpg",
    badge: "Favorit",
    featured: true,
    bestSeller: true,
  },
  {
    id: "nasi-bakar-cakalang",
    name: "Nasi Bakar Cakalang",
    category: "Nasi Bakar",
    price: 23000,
    description:
      "Ikan cakalang suwir yang dimasak dengan bumbu rempah dan cabai, dibungkus nasi gurih lalu dibakar dalam daun pisang.",
    image: "assets/images/nasi-bakar-ikan.jpg",
    badge: "Pedas",
    featured: true,
    bestSeller: false,
  },
  {
    id: "nasi-bakar-udang",
    name: "Nasi Bakar Udang",
    category: "Nasi Bakar",
    price: 25000,
    description:
      "Udang pilihan berbumbu rempah, dipadukan nasi gurih dan dibakar perlahan dalam daun pisang untuk aroma yang menggugah selera.",
    image: "assets/images/nasi-bakar-udang.jpg",
    badge: "Spesial",
    featured: false,
    bestSeller: true,
  },
  {
    id: "nasi-bakar-komplit",
    name: "Nasi Bakar Komplit",
    category: "Nasi Bakar",
    price: 28000,
    description:
      "Paket nasi bakar lengkap dengan lauk, lalapan, dan sambal rumahan. Pilihan pas untuk makan siang yang mengenyangkan.",
    image: "assets/images/nasi-bakar-jombang.jpg",
    badge: "Porsi besar",
    featured: false,
    bestSeller: false,
  },

  // Rice Bowl
  {
    id: "rice-bowl-chicken-teriyaki",
    name: "Rice Bowl Chicken Teriyaki",
    category: "Rice Bowl",
    price: 25000,
    description:
      "Potongan ayam lembut berbalut saus teriyaki manis-gurih, disajikan di atas nasi hangat bersama sayuran segar.",
    image: "assets/images/rice-bowl-teriyaki.jpg",
    badge: "Favorit",
    featured: true,
    bestSeller: true,
  },
  {
    id: "rice-bowl-ayam-kemangi",
    name: "Rice Bowl Ayam Kemangi",
    category: "Rice Bowl",
    price: 23000,
    description:
      "Ayam tumis rempah dan daun kemangi wangi yang disajikan di atas nasi hangat. Gurih dan sedikit pedas.",
    image: "assets/images/rice-bowl-kemangi.jpg",
    badge: "Wangi rempah",
    featured: false,
    bestSeller: false,
  },

  // Menu Ayam
  {
    id: "ayam-geprek-sambal-bawang",
    name: "Ayam Geprek Sambal Bawang",
    category: "Menu Ayam",
    price: 20000,
    description:
      "Ayam goreng tepung yang digeprek dengan sambal bawang segar. Tingkat kepedasan bisa disesuaikan saat memesan.",
    image: "assets/images/ayam-geprek.jpg",
    badge: "Pedas",
    featured: false,
    bestSeller: true,
  },
  {
    id: "ayam-bakar-taliwang",
    name: "Ayam Bakar Taliwang",
    category: "Menu Ayam",
    price: 25000,
    description:
      "Ayam bakar berbumbu khas dengan rasa pedas gurih yang meresap. Disajikan dengan nasi dan lalapan segar.",
    image: "assets/images/ayam-bakar-taliwang.jpg",
    badge: "Spesial",
    featured: true,
    bestSeller: false,
  },
  {
    id: "ayam-bakar-bumbu-rujak",
    name: "Ayam Bakar Bumbu Rujak",
    category: "Menu Ayam",
    price: 24000,
    description:
      "Ayam bakar dengan balutan bumbu rujak khas, cita rasa manis, gurih, dan pedas berpadu dalam setiap gigitan.",
    image: "assets/images/ayam-bakar-rujak.jpg",
    badge: "Andalan",
    featured: false,
    bestSeller: false,
  },

  // Camilan
  {
    id: "pisang-goreng-madu",
    name: "Pisang Goreng Madu",
    category: "Camilan",
    price: 15000,
    description:
      "Pisang matang yang digoreng hingga keemasan dengan lapisan madu yang karamel, renyah di luar dan lembut di dalam.",
    image: "assets/images/pisang-goreng.jpg",
    badge: "Manis",
    featured: false,
    bestSeller: true,
  },
  {
    id: "tahu-crispy",
    name: "Tahu Crispy Bumbu Rempah",
    category: "Camilan",
    price: 12000,
    description:
      "Tahu pilihan berbalut tepung rempah yang digoreng renyah, cocok untuk camilan sore atau teman makan.",
    image: "assets/images/tahu-crispy.jpg",
    badge: "Renyah",
    featured: false,
    bestSeller: false,
  },
  {
    id: "risoles-sayur",
    name: "Risoles Sayur",
    category: "Camilan",
    price: 12000,
    description:
      "Risoles kulit lembut dengan isian sayuran gurih, digoreng hingga berwarna keemasan. Satu porsi berisi tiga buah.",
    image: "assets/images/risoles-sayur.jpg",
    badge: "3 pcs",
    featured: false,
    bestSeller: false,
  },

  // Minuman
  {
    id: "es-teh-leci",
    name: "Es Teh Leci",
    category: "Minuman",
    price: 12000,
    description:
      "Teh pilihan yang disajikan dingin dengan rasa leci yang segar. Teman sempurna untuk menu favoritmu.",
    image: "assets/images/es-teh.jpg",
    badge: "Segar",
    featured: false,
    bestSeller: true,
  },
  {
    id: "es-kopi-susu-gula-aren",
    name: "Es Kopi Susu Gula Aren",
    category: "Minuman",
    price: 15000,
    description:
      "Espresso, susu segar, dan manis alami gula aren bertemu dalam minuman dingin yang lembut dan seimbang.",
    image: "assets/images/es-kopi-susu.jpg",
    badge: "Favorit",
    featured: false,
    bestSeller: false,
  },
  {
    id: "es-jeruk-peras",
    name: "Es Jeruk Peras",
    category: "Minuman",
    price: 10000,
    description:
      "Jeruk segar yang diperas langsung dan disajikan dingin. Rasanya ringan, segar, dan pas untuk melepas dahaga.",
    image: "assets/images/es-jeruk.jpg",
    badge: "Segar",
    featured: false,
    bestSeller: false,
  },
];

// Daftar kategori dipakai untuk tombol filter dan halaman kategori.
const CATEGORIES = [
  "Nasi Bakar",
  "Rice Bowl",
  "Menu Ayam",
  "Camilan",
  "Minuman",
];
