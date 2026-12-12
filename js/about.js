/* ==========================================================================
   燈下屋 Tomoshibi-ya | About & Store Access Page Controller
   Renders: Philosophy Story, 3 Craft Pillars, Lightbox Photo Gallery,
   Da'an Location Info, Interactive Map & Social Links.
   ========================================================================== */

(function () {
  function renderAbout() {
    const lang = window.TomoshibiApp.getState().lang;
    const t = window.TomoshibiI18n.get(lang);
    const status = window.TomoshibiApp.getOpenStatus(lang);

    document.title = `${t.nav.about}｜${t.brand.fullTitle}`;

    const bannerEl = document.getElementById('about-banner');
    if (bannerEl) {
      bannerEl.innerHTML = `
        <div class="page-banner-bg">
          <img src="assets/images/chef-craft.jpg" alt="${t.about.bannerTitle}" />
        </div>
        <div class="container page-banner-inner">
          <div>
            <div class="section-eyebrow" style="justify-content:flex-start;">${t.about.bannerEyebrow}</div>
            <h1>${t.about.bannerTitle}</h1>
            <p>${t.about.bannerDesc}</p>
          </div>
          <div class="status-pill ${status.type}">
            <span class="status-dot"></span>
            <span>${status.text}</span>
          </div>
        </div>
      `;
    }

    const storyEl = document.getElementById('about-story');
    if (storyEl) {
      storyEl.innerHTML = `
        <div class="story-split">
          <div class="story-img-frame" data-lightbox-src="assets/images/chef-craft.jpg" data-lightbox-cap="${t.about.storyTitle}">
            <img src="assets/images/chef-craft.jpg" alt="${t.about.storyTitle}" />
          </div>
          <div>
            <div class="section-eyebrow" style="justify-content:flex-start;">${t.about.storyEyebrow}</div>
            <h2 class="section-title" style="text-align:left;">${t.about.storyTitle}</h2>
            <p style="color:var(--text-warm);margin-bottom:18px;line-height:1.9;">${t.about.storyP1}</p>
            <p style="color:var(--text-muted);margin-bottom:28px;line-height:1.9;">${t.about.storyP2}</p>
            <div style="display:flex;gap:12px;flex-wrap:wrap;">
              <a href="menu.html" class="btn btn-primary">${t.common.viewMenu}</a>
              <a href="reservation.html" class="btn btn-outline">${t.common.bookNow}</a>
            </div>
          </div>
        </div>

        <div class="craft-pillars" style="margin-top:56px;">
          ${t.about.pillars.map((p) => `
            <article class="pillar-card">
              <div class="pillar-num">${p.num}</div>
              <h3>${p.title}</h3>
              <p>${p.desc}</p>
            </article>
          `).join('')}
        </div>
      `;
    }

    const galleryEl = document.getElementById('about-gallery');
    if (galleryEl) {
      galleryEl.innerHTML = `
        <div class="section-header">
          <div class="section-eyebrow">${t.about.galleryEyebrow}</div>
          <h2 class="section-title">${t.about.galleryTitle}</h2>
          <p class="section-subtitle">${t.about.gallerySub}</p>
        </div>
        <div class="cards-grid-3">
          ${window.TomoshibiData.gallery.map((g) => `
            <figure class="space-card" data-lightbox-src="${g.image}" data-lightbox-cap="${g.caption[lang]}">
              <img src="${g.image}" alt="${g.caption[lang]}" loading="lazy" />
              <figcaption style="padding:14px 16px;font-size:0.86rem;color:var(--text-warm);">${g.caption[lang]}</figcaption>
            </figure>
          `).join('')}
        </div>
      `;
    }

    const accessEl = document.getElementById('about-access');
    if (accessEl) {
      accessEl.innerHTML = `
        <div class="section-header">
          <div class="section-eyebrow">${t.about.accessEyebrow}</div>
          <h2 class="section-title">${t.about.accessTitle}</h2>
        </div>

        <div class="access-grid">
          <div class="form-card" style="display:flex;flex-direction:column;justify-content:space-between;">
            <dl class="info-table">
              <div class="info-row"><dt>${t.about.addrLabel}</dt><dd>${t.about.addrVal}</dd></div>
              <div class="info-row"><dt>${t.about.hoursLabel}</dt><dd>${t.about.hoursVal}</dd></div>
              <div class="info-row"><dt>${t.about.telLabel}</dt><dd><a href="tel:0227785210" style="color:var(--amber-bright);">${t.about.telVal}</a></dd></div>
              <div class="info-row"><dt>${t.about.mrtLabel}</dt><dd>${t.about.mrtVal}</dd></div>
              <div class="info-row"><dt>${t.about.payLabel}</dt><dd>${t.about.payVal}</dd></div>
            </dl>

            <div>
              <div style="font-size:0.82rem;color:var(--amber);margin-bottom:8px;">${t.about.socialLabel}</div>
              <div class="social-links">
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Instagram</a>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Facebook</a>
                <a href="https://line.me" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">LINE Official</a>
                <a href="reservation.html" class="btn btn-primary btn-sm">📅 ${t.common.bookNow}</a>
              </div>
            </div>
          </div>

          <div class="map-frame">
            <iframe
              title="Tomoshibi-ya Taipei Da'an Map"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              src="https://www.openstreetmap.org/export/embed.html?bbox=121.5475%2C25.0355%2C121.5575%2C25.0425&amp;layer=mapnik&amp;marker=25.0389%2C121.5525">
            </iframe>
          </div>
        </div>
      `;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.TomoshibiApp.init();
    renderAbout();
    window.TomoshibiApp.onUpdate(renderAbout);
  });
})();
