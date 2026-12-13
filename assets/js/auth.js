/* DAPURIN - Halaman Masuk / Buat Akun / Lupa Password */
document.addEventListener("DOMContentLoaded", () => {
  const msg = document.getElementById("auth-msg");
  const titles = { login: "Masuk ke DAPURIN", register: "Buat Akun Baru", forgot: "Atur Ulang Kata Sandi" };
  const show = (text, ok) => { msg.textContent = text; msg.hidden = !text; msg.className = "auth-msg" + (ok ? " is-ok" : ""); };
  const goto = (tab) => {
    document.querySelectorAll("[data-panel]").forEach((f) => (f.hidden = f.dataset.panel !== tab));
    document.querySelectorAll(".auth-tabs button").forEach((b) => b.classList.toggle("is-active", b.dataset.tab === tab));
    document.getElementById("auth-title").textContent = titles[tab];
    show("");
  };
  document.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => goto(b.dataset.tab)));
  if (location.hash === "#register") goto("register");
  const next = () => new URLSearchParams(location.search).get("next") || "index.html";
  const val = (id) => document.getElementById(id).value;
  const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  document.getElementById("form-login").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!emailOk(val("l-email")) || !val("l-pass")) return show("Isi email dan kata sandi dengan benar.");
    const r = await loginUser(val("l-email"), val("l-pass"));
    if (!r.ok) return show(r.msg);
    location.href = r.role === "admin" ? "admin.html" : next();
  });
  document.getElementById("form-register").addEventListener("submit", async (e) => {
    e.preventDefault();
    const phone = val("r-phone").replace(/\D/g, "");
    if (val("r-name").trim().length < 2) return show("Nama minimal 2 karakter.");
    if (!emailOk(val("r-email"))) return show("Format email tidak valid.");
    if (phone.length < 10 || phone.length > 15) return show("Nomor WhatsApp harus 10–15 digit.");
    if (val("r-pass").length < 6) return show("Kata sandi minimal 6 karakter.");
    if (val("r-pass") !== val("r-pass2")) return show("Konfirmasi kata sandi tidak sama.");
    const r = await registerUser({ name: val("r-name"), email: val("r-email"), phone, password: val("r-pass") });
    if (!r.ok) return show(r.msg);
    location.href = next();
  });
  document.getElementById("form-forgot").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!emailOk(val("f-email"))) return show("Format email tidak valid.");
    if (val("f-pass").length < 6) return show("Kata sandi baru minimal 6 karakter.");
    const r = await resetPassword(val("f-email"), val("f-phone"), val("f-pass"));
    if (!r.ok) return show(r.msg);
    goto("login");
    show("Kata sandi berhasil diubah. Silakan masuk.", true);
  });
});
