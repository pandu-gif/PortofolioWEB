// ===== ELEMEN =====
const navbar = document.getElementById("navbar");
const navLinks = document.getElementById("navLinks");
const menuToggle = document.getElementById("menuToggle");
const toTop = document.getElementById("toTop");
const sections = document.querySelectorAll("main section[id]");
const links = document.querySelectorAll(".nav-links a");

// ===== TAHUN OTOMATIS DI FOOTER =====
document.getElementById("year").textContent = new Date().getFullYear();

// ===== MENU MOBILE =====
menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.textContent = isOpen ? "✕" : "☰";
});

links.forEach((link) =>
    link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.textContent = "☰";
    })
);

// ===== SCROLL: NAVBAR, LINK AKTIF, TOMBOL KE ATAS =====
function onScroll() {
    const y = window.scrollY;

    navbar.classList.toggle("scrolled", y > 10);
    toTop.classList.toggle("show", y > 500);

    let current = "home";
    sections.forEach((sec) => {
        if (y >= sec.offsetTop - 120) current = sec.id;
    });
    links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// ===== ANIMASI SAAT SCROLL (REVEAL, SKILL BAR, COUNTER) =====
function animateCounter(el) {
    const target = +el.dataset.count;
    const duration = 1200;
    const start = performance.now();

    function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        el.textContent = Math.floor(progress * target);
        if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
}

const observer = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            el.classList.add("visible");

            el.querySelectorAll(".fill").forEach((bar) => (bar.style.width = bar.dataset.width + "%"));
            el.querySelectorAll("[data-count]").forEach(animateCounter);

            observer.unobserve(el);
        });
    },
    { threshold: 0.15 }
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// ===== FILTER PROYEK =====
const filterButtons = document.querySelectorAll(".filter-btn");
const cards = document.querySelectorAll(".card");

filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        filterButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        const filter = btn.dataset.filter;
        cards.forEach((card) => {
            const match = filter === "all" || card.dataset.category === filter;
            card.classList.toggle("hide", !match);
        });
    });
});

// ===== VALIDASI FORM KONTAK =====
const form = document.getElementById("contactForm");
const statusEl = document.getElementById("formStatus");

function setError(input, message) {
    const field = input.closest(".field");
    field.classList.toggle("invalid", Boolean(message));
    field.querySelector(".error").textContent = message;
}

function validate() {
    const name = form.name;
    const email = form.email;
    const message = form.message;
    let ok = true;

    if (name.value.trim().length < 3) {
        setError(name, "Nama minimal 3 karakter.");
        ok = false;
    } else setError(name, "");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        setError(email, "Format email tidak valid.");
        ok = false;
    } else setError(email, "");

    if (message.value.trim().length < 10) {
        setError(message, "Pesan minimal 10 karakter.");
        ok = false;
    } else setError(message, "");

    return ok;
}

const FORM_ENDPOINT = "https://formspree.io/f/mqpbzeda";

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    statusEl.textContent = "";
    statusEl.style.color = "";

    if (!validate()) return;

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = "Mengirim...";

    try {
        const response = await fetch(FORM_ENDPOINT, {
            method: "POST",
            headers: { Accept: "application/json" },
            body: new FormData(form),
        });

        if (response.ok) {
            statusEl.textContent = "Terima kasih! Pesanmu sudah terkirim.";
            form.reset();
        } else {
            throw new Error("Gagal mengirim");
        }
    } catch (err) {
        statusEl.style.color = "#ef4444";
        statusEl.textContent = "Maaf, pesan gagal terkirim. Coba lagi nanti.";
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Kirim Pesan";
    }
});