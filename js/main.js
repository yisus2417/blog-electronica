/* =====================================================================
   Señal/Ruido — Interactividad del blog (JavaScript puro)
   - Tema claro / oscuro con persistencia
   - Menú móvil, cabecera con sombra y scrollspy
   - Animaciones de aparición y contadores
   - Filtros + buscador del blog
   - Formulario de contacto (demostración)
   - Artículo: barra de progreso, índice activo y copiar enlace
   ===================================================================== */
(() => {
  "use strict";

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Tema claro / oscuro ---------- */
  const themeToggle = document.getElementById("themeToggle");
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const applyThemeLabel = () => {
    const isLight = root.dataset.theme === "light";
    themeColorMeta?.setAttribute("content", isLight ? "#f4f7fb" : "#070c14");
    if (!themeToggle) return;
    themeToggle.setAttribute(
      "aria-label",
      isLight ? "Cambiar a tema oscuro" : "Cambiar a tema claro"
    );
    themeToggle.setAttribute("title", isLight ? "Tema oscuro" : "Tema claro");
  };
  applyThemeLabel();

  themeToggle?.addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try {
      localStorage.setItem("sr-theme", next);
    } catch (_) {
      /* almacenamiento no disponible: el tema solo dura esta visita */
    }
    applyThemeLabel();
  });

  /* ---------- 2. Cabecera, menú móvil y enlaces de ejemplo ---------- */
  const header = document.getElementById("siteHeader");
  const onScrollHeader = () => {
    header?.classList.toggle("scrolled", window.scrollY > 10);
  };
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });

  const menuToggle = document.getElementById("menuToggle");
  const nav = document.getElementById("primaryNav");
  const closeMenu = () => {
    nav?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Abrir menú");
  };
  menuToggle?.addEventListener("click", () => {
    const open = nav?.classList.toggle("open") ?? false;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  });
  nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
  document.addEventListener("click", (event) => {
    if (!nav?.classList.contains("open")) return;
    const target = event.target;
    if (nav.contains(target) || menuToggle?.contains(target)) return;
    closeMenu();
  });

  // Los enlaces "href='#'" son marcadores de ejemplo en esta plantilla.
  document.querySelectorAll('a[href="#"]').forEach((link) => {
    link.addEventListener("click", (event) => event.preventDefault());
  });

  // Año actual en el pie de página.
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- 3. Scrollspy (enlace activo según la sección visible) ---------- */
  const navLinks = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
  const spySections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (spySections.length && "IntersectionObserver" in window) {
    const setActive = (id) => {
      navLinks.forEach((link) =>
        link.classList.toggle("active", link.getAttribute("href") === `#${id}`)
      );
    };
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
    );
    spySections.forEach((section) => spy.observe(section));
  }

  /* ---------- 4. Animaciones de aparición ---------- */
  const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("revealed"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- 5. Contadores animados de las estadísticas ---------- */
  const counters = Array.from(document.querySelectorAll("[data-count]"));
  const runCounter = (el) => {
    const target = Number(el.dataset.count);
    const duration = 1300;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = String(target);
    };
    requestAnimationFrame(tick);
  };

  if (counters.length && !reduceMotion && "IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          runCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((counter) => counterObserver.observe(counter));
  }

  /* ---------- 6. Blog: filtros por categoría + buscador ---------- */
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const searchInput = document.getElementById("postSearch");
  const blogEntries = Array.from(document.querySelectorAll("[data-post]"));
  const emptyState = document.getElementById("emptyState");
  const postsCount = document.getElementById("postsCount");

  if (blogEntries.length) {
    let activeFilter = "all";

    const applyFilters = () => {
      const query = (searchInput?.value || "").trim().toLowerCase();
      let visible = 0;

      blogEntries.forEach((entry) => {
        const matchesCategory =
          activeFilter === "all" || entry.dataset.category === activeFilter;
        const haystack = (entry.dataset.search || entry.textContent).toLowerCase();
        const matchesQuery = !query || haystack.includes(query);
        const show = matchesCategory && matchesQuery;
        entry.classList.toggle("is-hidden", !show);
        if (show) visible += 1;
      });

      if (emptyState) emptyState.hidden = visible !== 0;
      if (postsCount) {
        postsCount.textContent =
          visible === blogEntries.length
            ? `Mostrando las ${visible} entradas`
            : `Mostrando ${visible} de ${blogEntries.length} entradas`;
      }
    };

    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        activeFilter = button.dataset.filter || "all";
        filterButtons.forEach((btn) => {
          const isActive = btn === button;
          btn.classList.toggle("active", isActive);
          btn.setAttribute("aria-pressed", String(isActive));
        });
        applyFilters();
      });
    });

    searchInput?.addEventListener("input", applyFilters);
    applyFilters();
  }

  /* ---------- 7. Formulario de contacto (demostración, sin backend) ---------- */
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }

    const data = new FormData(contactForm);
    const rawName = String(data.get("name") || "").trim();
    const firstName = rawName ? rawName.split(/\s+/)[0] : "";

    if (formStatus) {
      formStatus.textContent = firstName
        ? `¡Gracias, ${firstName}! Tu mensaje quedó listo. Esto es una demostración: no se envió ni guardó nada.`
        : "¡Gracias! Tu mensaje quedó listo. Esto es una demostración: no se envió ni guardó nada.";
      formStatus.classList.add("show");
    }
    contactForm.reset();
  });

  /* ---------- 8. Service Worker (offline) ---------- */
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js')
      .then(() => {})
      .catch(() => {});
  }

  /* ---------- 9. Botón copiar código ---------- */
  document.querySelectorAll('.copy-code').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const block = btn.closest('.code-block');
      const code = block ? block.querySelector('code') : null;
      if (!code) return;
      try {
        await navigator.clipboard.writeText(code.textContent);
        const original = btn.textContent;
        btn.textContent = '¡Copiado!';
        setTimeout(() => { btn.textContent = original; }, 1500);
      } catch (_) {}
    });
  });

  /* ---------- 10. Botones de compartir ---------- */
  document.querySelectorAll('.share-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const aria = btn.getAttribute('aria-label') || '';
      let url = '';
      if (aria.includes('X')) url = 'https://twitter.com/intent/tweet?';
      else if (aria.includes('LinkedIn')) url = 'https://www.linkedin.com/sharing/share-offsite/?';
      else if (aria.includes('WhatsApp')) url = 'https://wa.me/?';
      if (!url) return;

      const title = document.querySelector('h1')?.textContent || document.title;
      const pageUrl = encodeURIComponent(window.location.href);
      const text = encodeURIComponent(title);

      let finalUrl = url;
      if (aria.includes('X')) finalUrl += `url=${pageUrl}&text=${text}`;
      else if (aria.includes('LinkedIn')) finalUrl += `url=${pageUrl}`;
      else if (aria.includes('WhatsApp')) finalUrl += `text=${encodeURIComponent(title + ' - ' + window.location.href)}`;

      window.open(finalUrl, '_blank', 'noopener,noreferrer');
    });
  });

  /* ---------- 8. Página de artículo: progreso, índice y copiar enlace ---------- */
  const progressBar = document.getElementById("progressBar");
  if (progressBar) {
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
  }

  const tocLinks = Array.from(document.querySelectorAll(".toc a"));
  const headings = tocLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (tocLinks.length && headings.length && "IntersectionObserver" in window) {
    const tocObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          tocLinks.forEach((link) =>
            link.classList.toggle(
              "active",
              link.getAttribute("href") === `#${entry.target.id}`
            )
          );
        });
      },
      { rootMargin: "-110px 0px -66% 0px", threshold: 0 }
    );
    headings.forEach((heading) => tocObserver.observe(heading));
  }

  const copyLinkBtn = document.getElementById("copyLink");
  if (copyLinkBtn) {
    const label = copyLinkBtn.querySelector("[data-copy-label]");
    const original = label ? label.textContent : "Copiar enlace";
    let resetTimer;

    const showCopied = (ok) => {
      if (!label) return;
      label.textContent = ok ? "¡Enlace copiado!" : "No se pudo copiar";
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        label.textContent = original;
      }, 2200);
    };

    copyLinkBtn.addEventListener("click", async () => {
      const url = window.location.href;
      try {
        await navigator.clipboard.writeText(url);
        showCopied(true);
      } catch (_) {
        try {
          const helper = document.createElement("textarea");
          helper.value = url;
          helper.setAttribute("readonly", "");
          helper.style.position = "fixed";
          helper.style.opacity = "0";
          document.body.appendChild(helper);
          helper.select();
          const ok = document.execCommand("copy");
          helper.remove();
          showCopied(ok);
        } catch (__) {
          showCopied(false);
        }
      }
    });
  }
})();
