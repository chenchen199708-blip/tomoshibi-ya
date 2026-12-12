/* ==========================================================================
   燈下屋 Tomoshibi-ya | Home Page Controller
   Renders: Hero, Live Open Status, Blackboard Limited Plaques (real stock),
   Tonight's Pairing Recommender, Featured Signatures, Three Spaces Showcase.
   ========================================================================== */

(function () {
  let activePairingId = 'classic';

  function renderHome() {
    const state = window.TomoshibiApp.getState();
    const lang = state.lang;
    const t = window.TomoshibiI18n.get(lang);
    const status = window.TomoshibiApp.getOpenStatus(lang);

    document.title = t.brand.fullTitle;

    // 1. Hero
    const heroEl = document.getElementById('home-hero');
    if (heroEl) {
      heroEl.innerHTML = `
        <div class="hero-bg">
          <img src="assets/images/hero-izakaya.jpg" alt="${t.brand.fullTitle}" />
          <div class="hero-overlay"></div>
        </div>
        <div class="container hero-grid">
          <div class="hero-content">
            <div class="hero-meta-row">
              <div class="status-pill ${status.type}">
                <span class="status-dot"></span>
                <span>${status.text}</span>
              </div>
              <span class="hero-location-tag">📍 ${t.home.locationTag}</span>
            </div>

            <h1 class="hero-title">
              ${t.home.heroTitle1}<br />
              <span class="accent">${t.home.heroTitle2}</span>
            </h1>

            <p class="hero-desc">${t.home.heroDesc}</p>

            <div class="hero-cta-group">
              <a href="menu.html" class="btn btn-primary btn-lg">🍢 ${t.common.viewMenu}</a>
              <a href="reservation.html" class="btn btn-outline btn-lg">📅 ${t.common.bookNow}</a>
            </div>

            <div class="hero-highlights">
              <div class="hero-stat">
                <span class="hero-stat-value">${t.home.stat1Val}</span>
                <span class="hero-stat-label">${t.home.stat1Label}</span>
              </div>
              <div class="hero-stat">
                <span class="hero-stat-value">${t.home.stat2Val}</span>
                <span class="hero-stat-label">${t.home.stat2Label}</span>
              </div>
              <div class="hero-stat">
                <span class="hero-stat-value">${t.home.stat3Val}</span>
                <span class="hero-stat-label">${t.home.stat3Label}</span>
              </div>
            </div>
          </div>

          <div class="hero-vertical-motto" aria-hidden="true">
            <span class="hanko-seal" style="writing-mode:horizontal-tb;">燈</span>
            <span>${t.brand.motto}</span>
          </div>
        </div>
      `;
    }

    // 2. Blackboard Limited Specials (Wooden Plaques with Live Stock)
    const bbEl = document.getElementById('home-blackboard');
    if (bbEl) {
      const limitedItems = window.TomoshibiData.items.filter((i) => i.blackboard);
      bbEl.innerHTML = `
        <div class="blackboard-frame">
          <div class="blackboard-header">
            <div class="blackboard-title-wrap">
              <span class="hanko-seal">限</span>
              <div>
                <div style="font-size:0.76rem;color:var(--amber);letter-spacing:0.2em;">${t.home.bbEyebrow}</div>
                <h2 class="serif" style="font-size:1.65rem;letter-spacing:0.08em;">${t.home.bbTitle}</h2>
              </div>
            </div>
            <p style="font-size:0.88rem;color:var(--text-muted);max-width:440px;">${t.home.bbSub}</p>
          </div>

          <div class="blackboard-grid">
            ${limitedItems.map((it) => {
              const stock = window.TomoshibiApp.getItemStock(it.id);
              const soldOut = stock <= 0;
              return `
                <article class="wood-plaque ${soldOut ? 'sold-out' : ''}">
                  ${soldOut ? `<div class="sold-out-stamp">${t.common.soldOut}</div>` : ''}
                  <div>
                    <div class="plaque-top">
                      <span class="plaque-tag">本日限定</span>
                      <span class="stock-pill">${soldOut ? t.common.soldOut : t.common.leftCount.replace('{n}', stock)}</span>
                    </div>
                    <h3 class="plaque-name" style="margin-top:12px;">${it.name[lang]}</h3>
                    <p class="plaque-desc">${it.desc[lang]}</p>
                  </div>
                  <div class="plaque-footer">
                    <span class="plaque-price">NT$ ${it.price.toLocaleString()}</span>
                    <button class="btn btn-primary btn-sm" data-bb-add="${it.id}" ${soldOut ? 'disabled' : ''}>
                      ${soldOut ? t.common.soldOut : '+ ' + t.common.addToCart}
                    </button>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </div>
      `;

      bbEl.querySelectorAll('[data-bb-add]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-bb-add');
          const item = window.TomoshibiData.getItemById(id);
          if (item && item.customType && item.customType !== 'none') {
            window.TomoshibiApp.openCustomizeModal(id);
          } else {
            window.TomoshibiApp.addToCart(id, 1);
          }
        });
      });
    }

    // 3. Tonight's Pairing Recommender
    const pairEl = document.getElementById('home-pairing');
    if (pairEl) {
      const presets = window.TomoshibiData.pairings;
      const current = presets.find((p) => p.id === activePairingId) || presets[0];
      const pairItems = current.itemIds.map((id) => window.TomoshibiData.getItemById(id)).filter(Boolean);
      const pairSum = pairItems.reduce((s, it) => s + it.price, 0);

      pairEl.innerHTML = `
        <div class="pairing-panel">
          <div>
            <div class="section-eyebrow" style="justify-content:flex-start;">${t.home.pairingEyebrow}</div>
            <h2 class="section-title" style="text-align:left;font-size:2rem;">${t.home.pairingTitle}</h2>
            <p style="color:var(--text-muted);font-size:0.94rem;">${t.home.pairingSub}</p>

            <div class="pairing-mood-grid">
              ${presets.map((p) => `
                <button class="mood-chip ${p.id === current.id ? 'active' : ''}" data-pair-id="${p.id}">
                  <strong>${p.mood[lang]}</strong>
                  <span>${p.sub[lang]}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <div class="pairing-result-box">
            <div class="pairing-note">🏮 ${current.note[lang]}</div>
            <div class="pairing-items">
              ${pairItems.map((it) => `
                <div class="pairing-item-row">
                  <img src="${it.image}" alt="${it.name[lang]}" />
                  <div class="pairing-item-info">
                    <h4>${it.name[lang]}</h4>
                    <p>${it.desc[lang].slice(0, 44)}...</p>
                  </div>
                  <div class="pairing-item-price">NT$ ${it.price}</div>
                </div>
              `).join('')}
            </div>
            <div class="pairing-summary-bar">
              <div>
                <div style="font-size:0.78rem;color:var(--text-muted);">${t.home.pairingTotal}</div>
                <div class="serif" style="font-size:1.3rem;color:var(--amber-bright);font-weight:700;">NT$ ${pairSum.toLocaleString()}</div>
              </div>
              <button class="btn btn-primary" id="btn-add-pairing">✨ ${t.home.pairingAddAll}</button>
            </div>
          </div>
        </div>
      `;

      pairEl.querySelectorAll('[data-pair-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activePairingId = btn.getAttribute('data-pair-id');
          renderHome();
        });
      });

      document.getElementById('btn-add-pairing').addEventListener('click', () => {
        current.itemIds.forEach((id) => window.TomoshibiApp.addToCart(id, 1));
        window.TomoshibiApp.openCartDrawer();
      });
    }

    // 4. Featured Signature Dishes (6 curated highlights)
    const featEl = document.getElementById('home-featured');
    if (featEl) {
      const featuredIds = ['yk-tsukune', 'ss-platter', 'ag-karaage', 'mn-ochazuke', 'sk-daiginjo', 'ds-dango'];
      const dishes = featuredIds.map((id) => window.TomoshibiData.getItemById(id)).filter(Boolean);

      featEl.innerHTML = `
        <div class="section-header">
          <div class="section-eyebrow">${t.home.featuredEyebrow}</div>
          <h2 class="section-title">${t.home.featuredTitle}</h2>
          <p class="section-subtitle">${t.home.featuredSub}</p>
        </div>

        <div class="cards-grid-3">
          ${dishes.map((it) => `
            <article class="dish-card">
              <div class="dish-img-wrap" data-lightbox-src="${it.image}" data-lightbox-cap="${it.name[lang]}">
                <img src="${it.image}" alt="${it.name[lang]}" loading="lazy" />
                <div class="dish-badges-overlay">
                  <span class="badge badge-signature">⭐ ${t.menu.filterSignature.replace('⭐ ', '')}</span>
                  ${it.alcohol ? `<span class="badge badge-alcohol">🍶 18+</span>` : ''}
                </div>
              </div>
              <div class="dish-body">
                <div class="dish-title-row">
                  <h3 class="dish-name">${it.name[lang]}</h3>
                  <span class="dish-price">NT$ ${it.price}</span>
                </div>
                <p class="dish-desc">${it.desc[lang]}</p>
                <div class="dish-actions">
                  <span class="dish-custom-hint">${it.customType !== 'none' ? t.menu.customizableHint : ''}</span>
                  <button class="btn btn-outline btn-sm" data-feat-add="${it.id}">
                    ${it.customType !== 'none' ? t.common.customize : '+ ' + t.common.addToCart}
                  </button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>

        <div style="text-align:center;margin-top:40px;">
          <a href="menu.html" class="btn btn-primary btn-lg">${t.common.viewMenu} →</a>
        </div>
      `;

      featEl.querySelectorAll('[data-feat-add]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-feat-add');
          const item = window.TomoshibiData.getItemById(id);
          if (item.customType !== 'none') window.TomoshibiApp.openCustomizeModal(id);
          else window.TomoshibiApp.addToCart(id, 1);
        });
      });
    }

    // 5. Three Spaces Showcase
    const spaceEl = document.getElementById('home-spaces');
    if (spaceEl) {
      spaceEl.innerHTML = `
        <div class="section-header">
          <div class="section-eyebrow">${t.home.spaceEyebrow}</div>
          <h2 class="section-title">${t.home.spaceTitle}</h2>
          <p class="section-subtitle">${t.home.spaceSub}</p>
        </div>

        <div class="cards-grid-3">
          ${window.TomoshibiData.zones.map((z) => `
            <article class="space-card" data-lightbox-src="${z.image}" data-lightbox-cap="${z.name[lang]} — ${z.short[lang]}">
              <img src="${z.image}" alt="${z.name[lang]}" loading="lazy" />
              <div class="space-card-body">
                <div style="font-size:0.78rem;color:var(--amber);margin-bottom:4px;">${z.short[lang]}</div>
                <h3>${z.name[lang]}</h3>
                <p>${z.desc[lang]}</p>
              </div>
            </article>
          `).join('')}
        </div>

        <div style="text-align:center;margin-top:36px;display:flex;justify-content:center;gap:14px;flex-wrap:wrap;">
          <a href="reservation.html" class="btn btn-primary">${t.common.bookNow}</a>
          <a href="about.html" class="btn btn-outline">${t.common.learnMore}</a>
        </div>
      `;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.TomoshibiApp.init();
    renderHome();
    window.TomoshibiApp.onUpdate(renderHome);
  });
})();
