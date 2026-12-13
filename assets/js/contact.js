/* =========================================================
 * DAPURIN - Formulir Kontak
 * ---------------------------------------------------------
 * Formulir ini menyiapkan draf pesan pertanyaan WhatsApp.
 * Pesan tidak otomatis terkirim hingga pelanggan menekan tombol
 * "Kirim" di aplikasi WhatsApp.
 * ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const nameInput = document.getElementById("contact-name");
  const messageInput = document.getElementById("contact-message");
  const status = document.getElementById("contact-status");
  const fallbackLink = document.getElementById("contact-whatsapp-fallback");

  // Bersihkan pesan error segera setelah pelanggan mengedit field terkait.
  [nameInput, messageInput].forEach((input) => {
    input.addEventListener("input", () => clearFieldError(input));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFieldError(nameInput);
    clearFieldError(messageInput);
    status.hidden = true;

    const name = nameInput.value.trim().replace(/\s+/g, " ");
    const message = messageInput.value.trim();
    let firstInvalid = null;

    if (name.length < 2 || name.length > 80) {
      setFieldError(nameInput, "Nama harus terdiri dari 2–80 karakter.");
      firstInvalid = nameInput;
    }

    if (message.length < 10 || message.length > 500) {
      setFieldError(messageInput, "Pertanyaan harus terdiri dari 10–500 karakter.");
      firstInvalid = firstInvalid || messageInput;
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const text = [
      `Halo DAPURIN, saya ${name}.`,
      "",
      "Saya ingin bertanya:",
      message,
    ].join("\n");
    const url = createWhatsAppUrl(CONFIG.sellerWhatsApp, text);

    // Siapkan tautan fallback dulu; pelanggan dapat membukanya jika popup diblokir.
    fallbackLink.href = url;
    fallbackLink.hidden = false;
    status.textContent =
      "Draf pertanyaan siap. Tekan tombol WhatsApp lalu kirim pesannya agar admin dapat menerimanya.";
    status.hidden = false;

    // Panggil langsung dari aksi submit supaya popup tidak diblokir browser.
    window.open(url, "_blank", "noopener,noreferrer");
  });
});
