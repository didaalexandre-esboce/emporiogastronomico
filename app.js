(function () {
  /* Hero Carousel (index.html) */
  const carousel = document.getElementById("hero-carousel");
  if (carousel) {
    const slides = Array.from(carousel.querySelectorAll(".carousel-slide"));
    const dots = Array.from(carousel.querySelectorAll(".carousel-dot"));
    const prevBtn = carousel.querySelector(".carousel-prev");
    const nextBtn = carousel.querySelector(".carousel-next");
    let current = 0;
    let timer = null;
    const INTERVAL_MS = 4500;

    function showSlide(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        const active = i === current;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", active ? "false" : "true");
      });
      dots.forEach((dot, i) => {
        const active = i === current;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-selected", active ? "true" : "false");
      });
    }

    function startAuto() {
      stopAuto();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      timer = window.setInterval(() => showSlide(current + 1), INTERVAL_MS);
    }

    function stopAuto() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        showSlide(current - 1);
        startAuto();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        showSlide(current + 1);
        startAuto();
      });
    }

    dots.forEach((dot, i) => {
      dot.addEventListener("click", () => {
        showSlide(i);
        startAuto();
      });
    });

    carousel.addEventListener("mouseenter", stopAuto);
    carousel.addEventListener("mouseleave", startAuto);
    carousel.addEventListener("focusin", stopAuto);
    carousel.addEventListener("focusout", startAuto);

    let touchStartX = null;
    carousel.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );
    carousel.addEventListener(
      "touchend",
      (e) => {
        if (touchStartX === null) return;
        const delta = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(delta) > 40) {
          showSlide(delta < 0 ? current + 1 : current - 1);
          startAuto();
        }
        touchStartX = null;
      },
      { passive: true }
    );

    showSlide(0);
    startAuto();
  }

  /* Natal Catalog (natal.html) */
  const grid = document.getElementById("natal-grid");
  const countEl = document.getElementById("catalog-count");
  const filterWrap = document.getElementById("category-filters");
  const searchInput = document.getElementById("search-input");

  if (!grid || !Array.isArray(window.NATAL_CATALOGO)) return;

  const items = window.NATAL_CATALOGO;
  const params = new URLSearchParams(window.location.search);
  let activeCat = params.get("categoria") || "Todos";
  let query = "";

  function syncButtons() {
    if (!filterWrap) return;
    const buttons = filterWrap.querySelectorAll(".filter-pill");
    buttons.forEach((btn) => {
      const cat = btn.getAttribute("data-cat");
      btn.setAttribute("aria-pressed", cat === activeCat ? "true" : "false");
    });
  }

  function render() {
    const q = query.trim().toLowerCase();
    const filtered = items.filter((item) => {
      const matchCat = activeCat === "Todos" || item.category === activeCat;
      const matchQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.prep.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });

    if (countEl) {
      countEl.textContent =
        filtered.length === items.length
          ? `Exibindo todos os ${filtered.length} pratos do Cardápio de Natal`
          : `Exibindo ${filtered.length} de ${items.length} pratos`;
    }

    grid.innerHTML = "";

    if (filtered.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = "Nenhum prato encontrado para este filtro.";
      grid.appendChild(empty);
      return;
    }

    const fragment = document.createDocumentFragment();
    filtered.forEach((item) => {
      const link = document.createElement("a");
      link.className = "product-link-wrap";
      link.href = item.nex_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";

      const article = document.createElement("article");
      article.className = "product-card";

      const img = document.createElement("img");
      img.src = item.img;
      img.alt = item.name;
      img.loading = "lazy";
      img.width = 600;
      img.height = 450;

      const header = document.createElement("header");
      const metaRow = document.createElement("div");
      metaRow.className = "product-meta-row";

      const catSpan = document.createElement("span");
      catSpan.textContent = item.category;

      const codeSpan = document.createElement("span");
      codeSpan.textContent = `Cód. ${item.code}`;

      metaRow.append(catSpan, codeSpan);

      const h3 = document.createElement("h3");
      h3.textContent = item.name;
      header.append(metaRow, h3);

      const details = document.createElement("div");
      details.className = "product-details";

      const desc = document.createElement("p");
      desc.className = "product-desc";
      desc.textContent = item.description;

      const prep = document.createElement("p");
      prep.className = "product-prep";
      prep.textContent = item.prep;

      details.append(desc, prep);

      const footer = document.createElement("footer");
      const price = document.createElement("span");
      price.className = "product-price";
      price.textContent = item.price;

      const cta = document.createElement("span");
      cta.className = "product-cta";
      cta.textContent = "Pedir no Meu Comércio →";

      footer.append(price, cta);
      article.append(img, header, details, footer);
      link.appendChild(article);
      fragment.appendChild(link);
    });

    grid.appendChild(fragment);
  }

  if (filterWrap) {
    filterWrap.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-pill");
      if (!btn) return;
      activeCat = btn.getAttribute("data-cat") || "Todos";
      syncButtons();
      render();
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      query = e.target.value || "";
      render();
    });
  }

  syncButtons();
  render();
})();
