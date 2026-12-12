/* ==========================================================================
   燈下屋 Tomoshibi-ya | Interactive Menu Page Controller
   Supports: 6 Categories, Search, Dietary/Spice/Alcohol/Signature Filters,
   Visual Sake Flavor Gauges, Live Blackboard Stock Badges & Customization Modal.
   ========================================================================== */

(function () {
  let activeCategory = 'all';
  let searchQuery = '';
  let activeFilters = {
    spicy: false,
    veg: false,
    alcohol: false,
    nonAlcohol: false,
    signature: false
  };

  function renderBannerAndControls() {
    const lang = window.TomoshibiApp.getState().lang;
    const t = window.TomoshibiI18n.get(lang);
    const status = window.TomoshibiApp.getOpenStatus(lang);

    document.title = `${t.nav.menu}｜${t.brand.fullTitle}`;

    const bannerEl = document.getElementById('menu-banner');
    if (bannerEl) {
      bannerEl.innerHTML = `
        <div class="page-banner-bg">
          <img src="assets/images/dish-yakitori.jpg" alt="${t.menu.bannerTitle}" />
        </div>
        <div class="container page-banner-inner">
          <div>
            <div class="section-eyebrow" style="justify-content:flex-start;">${t.menu.bannerEyebrow}</div>
            <h1>${t.menu.bannerTitle}</h1>
            <p>${t.menu.bannerDesc}</p>
          </div>
          <div class="status-pill ${status.type}">
            <span class="status-dot"></span>
            <span>${status.text}</span>
          </div>
        </div>
      `;
    }

    const ctrlEl = document.getElementById('menu-controls');
    if (ctrlEl) {
      const cats = [{ id: 'all', label: { [lang]: t.menu.allCategories } }, ...window.TomoshibiData.categories];
      ctrlEl.innerHTML = `
        <div class="container">
          <div class="category-tabs" role="tablist">
            ${cats.map((c) => `
              <button class="cat-tab ${activeCategory === c.id ? 'active' : ''}" data-cat="${c.id}">
                ${c.label[lang]}
              </button>
            `).join('')}
          </div>

          <div class="filter-toolbar">
            <div class="search-box">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              <input type="text" id="menu-search-input" value="${window.TomoshibiApp.escapeHtml(searchQuery)}" placeholder="${t.menu.searchPlaceholder}" />
            </div>

            <div class="tag-filters">
              <button class="filter-pill ${activeFilters.signature ? 'active' : ''}" data-filter="signature">${t.menu.filterSignature}</button>
              <button class="filter-pill ${activeFilters.spicy ? 'active' : ''}" data-filter="spicy">${t.menu.filterSpicy}</button>
              <button class="filter-pill ${activeFilters.veg ? 'active' : ''}" data-filter="veg">${t.menu.filterVeg}</button>
              <button class="filter-pill ${activeFilters.alcohol ? 'active' : ''}" data-filter="alcohol">${t.menu.filterAlcohol}</button>
              <button class="filter-pill ${activeFilters.nonAlcohol ? 'active' : ''}" data-filter="nonAlcohol">${t.menu.filterNonAlcohol}</button>
            </div>
          </div>
        </div>
      `;

      ctrlEl.querySelectorAll('[data-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCategory = btn.getAttribute('data-cat');
          renderBannerAndControls();
          renderMenuGrid();
        });
      });

      const searchInp = document.getElementById('menu-search-input');
      searchInp.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderMenuGrid();
      });

      ctrlEl.querySelectorAll('[data-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-filter');
          activeFilters[key] = !activeFilters[key];
          if (key === 'alcohol' && activeFilters.alcohol) activeFilters.nonAlcohol = false;
          if (key === 'nonAlcohol' && activeFilters.nonAlcohol) activeFilters.alcohol = false;
          renderBannerAndControls();
          renderMenuGrid();
        });
      });
    }
  }

  function renderSakeGauges(item, t) {
    if (!item.sakeProfile) return '';
    const sp = item.sakeProfile;
    return `
      <div class="sake-gauges">
        <div class="sake-rice-meta">
          <span>${t.menu.riceRatio}: ${sp.riceRatio}</span>
          <span>${t.menu.abv}: ${sp.abv}</span>
        </div>
        <div class="gauge-row">
          <span>${t.menu.sakeSweet}</span>
          <div class="gauge-track"><div class="gauge-dot" style="left:${sp.sweetness}%"></div></div>
          <span>${t.menu.sakeDry}</span>
        </div>
        <div class="gauge-row">
          <span>${t.menu.sakeLight}</span>
          <div class="gauge-track"><div class="gauge-dot" style="left:${sp.richness}%"></div></div>
          <span>${t.menu.sakeRich}</span>
        </div>
      </div>
    `;
  }

  function renderMenuGrid() {
    const lang = window.TomoshibiApp.getState().lang;
    const t = window.TomoshibiI18n.get(lang);
    const gridEl = document.getElementById('menu-grid-container');
    if (!gridEl) return;

    const q = searchQuery.trim().toLowerCase();
    const filtered = window.TomoshibiData.items.filter((it) => {
      if (activeCategory !== 'all' && it.category !== activeCategory) return false;
      if (activeFilters.signature && !it.signature) return false;
      if (activeFilters.spicy && !it.spicy) return false;
      if (activeFilters.veg && !it.veg) return false;
      if (activeFilters.alcohol && !it.alcohol) return false;
      if (activeFilters.nonAlcohol && (it.alcohol || it.category !== 'sake')) return false;
      if (q) {
        const hay = `${it.name['zh-TW']} ${it.name.ja} ${it.name.en} ${it.desc[lang]}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      gridEl.innerHTML = `
        <div style="text-align:center;padding:64px 20px;background:var(--bg-walnut);border:1px solid var(--border-subtle);border-radius:var(--radius-md);">
          <div style="font-size:2.4rem;margin-bottom:10px;">🏮</div>
          <p style="color:var(--text-muted);margin-bottom:20px;">${t.menu.noResults}</p>
          <button class="btn btn-outline btn-sm" id="btn-clear-filters">${t.menu.clearFilters}</button>
        </div>
      `;
      document.getElementById('btn-clear-filters').addEventListener('click', () => {
        activeCategory = 'all';
        searchQuery = '';
        activeFilters = { spicy: false, veg: false, alcohol: false, nonAlcohol: false, signature: false };
        renderBannerAndControls();
        renderMenuGrid();
      });
      return;
    }

    gridEl.innerHTML = `
      <div class="cards-grid-3">
        ${filtered.map((it) => {
          const stock = window.TomoshibiApp.getItemStock(it.id);
          const soldOut = stock <= 0;
          const allergens = it.allergens[lang] || [];
          return `
            <article class="dish-card" style="${soldOut ? 'opacity:0.62;' : ''}">
              <div class="dish-img-wrap" data-lightbox-src="${it.image}" data-lightbox-cap="${it.name[lang]} — NT$ ${it.price}">
                <img src="${it.image}" alt="${it.name[lang]}" loading="lazy" />
                <div class="dish-badges-overlay">
                  ${it.signature ? `<span class="badge badge-signature">⭐ ${t.menu.filterSignature.replace('⭐ ', '')}</span>` : ''}
                  ${it.blackboard ? `<span class="badge badge-limited">${soldOut ? t.common.soldOut : t.common.leftCount.replace('{n}', stock)}</span>` : ''}
                  ${it.spicy ? `<span class="badge badge-spicy">🌶️</span>` : ''}
                  ${it.veg ? `<span class="badge badge-veg">🥬</span>` : ''}
                  ${it.alcohol ? `<span class="badge badge-alcohol">🍶 18+</span>` : ''}
                </div>
              </div>
              <div class="dish-body">
                <div class="dish-title-row">
                  <h3 class="dish-name">${it.name[lang]}</h3>
                  <span class="dish-price">NT$ ${it.price}</span>
                </div>
                <p class="dish-desc">${it.desc[lang]}</p>

                ${renderSakeGauges(it, t)}

                ${allergens.length > 0 ? `
                  <div class="dish-meta-tags">
                    <span class="badge badge-allergen">${t.menu.allergenPrefix}${allergens.join('、')}</span>
                  </div>
                ` : ''}

                <div class="dish-actions">
                  <span class="dish-custom-hint">
                    ${it.alcohol ? '18+ ' : ''}${it.customType !== 'none' ? t.menu.customizableHint : ''}
                  </span>
                  <button class="btn ${soldOut ? 'btn-outline' : 'btn-primary'} btn-sm" data-menu-add="${it.id}" ${soldOut ? 'disabled' : ''}>
                    ${soldOut ? t.common.soldOut : (it.customType !== 'none' ? t.common.customize : '+ ' + t.common.addToCart)}
                  </button>
                </div>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    gridEl.querySelectorAll('[data-menu-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-menu-add');
        const item = window.TomoshibiData.getItemById(id);
        if (item.customType !== 'none') window.TomoshibiApp.openCustomizeModal(id);
        else window.TomoshibiApp.addToCart(id, 1);
      });
    });
  }

  function renderAll() {
    renderBannerAndControls();
    renderMenuGrid();
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.TomoshibiApp.init();
    renderAll();
    window.TomoshibiApp.onUpdate(renderAll);
  });
})();
