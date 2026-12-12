/* ==========================================================================
   燈下屋 Tomoshibi-ya | Realistic Online Reservation Controller
   Includes: Seating Zone Live Photo Preview, Weekday/Weekend Realistic Time
   Slot Scarcity ("Available / Few Left / Full"), Instant Confirmation Voucher,
   LINE Copy & Gold-Foil PNG Card Download.
   ========================================================================== */

(function () {
  function getTodayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  let formState = {
    date: getTodayISO(),
    time: '19:00',
    guests: 2,
    zoneId: 'counter',
    name: '',
    phone: '',
    email: '',
    notes: ''
  };
  let confirmedRes = null;

  function isWeekend(isoDate) {
    const d = new Date(isoDate + 'T12:00:00');
    const day = d.getDay();
    return day === 5 || day === 6 || day === 0; // Fri, Sat, Sun peak
  }

  // Deterministic realistic slot status based on date & zone
  function getSlotStatus(isoDate, slot, zoneId) {
    const weekend = isWeekend(isoDate);
    if (weekend) {
      if (slot === '19:30' || (slot === '20:00' && zoneId === 'private')) return 'full';
      if (['18:30', '19:00', '20:00', '20:30'].includes(slot)) return 'few';
      return 'avail';
    } else {
      if (slot === '19:30' && zoneId === 'private') return 'few';
      if (['19:00', '19:30', '20:00'].includes(slot)) return 'few';
      return 'avail';
    }
  }

  function renderReservationPage() {
    const lang = window.TomoshibiApp.getState().lang;
    const t = window.TomoshibiI18n.get(lang);
    const status = window.TomoshibiApp.getOpenStatus(lang);

    document.title = `${t.nav.reservation}｜${t.brand.fullTitle}`;

    // Banner
    const bannerEl = document.getElementById('res-banner');
    if (bannerEl) {
      bannerEl.innerHTML = `
        <div class="page-banner-bg">
          <img src="assets/images/space-counter.jpg" alt="${t.res.bannerTitle}" />
        </div>
        <div class="container page-banner-inner">
          <div>
            <div class="section-eyebrow" style="justify-content:flex-start;">${t.res.bannerEyebrow}</div>
            <h1>${t.res.bannerTitle}</h1>
            <p>${t.res.bannerDesc}</p>
          </div>
          <div class="status-pill ${status.type}">
            <span class="status-dot"></span>
            <span>${status.text}</span>
          </div>
        </div>
      `;
    }

    const mainEl = document.getElementById('res-main');
    if (!mainEl) return;

    const currentZone = window.TomoshibiData.zones.find((z) => z.id === formState.zoneId) || window.TomoshibiData.zones[0];
    const weekend = isWeekend(formState.date);

    // Ensure selected time isn't full
    if (getSlotStatus(formState.date, formState.time, formState.zoneId) === 'full') {
      const firstAvail = window.TomoshibiData.timeSlots.find((s) => getSlotStatus(formState.date, s, formState.zoneId) !== 'full');
      formState.time = firstAvail || '18:00';
    }

    const leftColumn = confirmedRes
      ? `
        <div class="form-card">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:20px;">
            <span class="hanko-seal">約</span>
            <div>
              <div style="font-size:0.78rem;color:var(--amber);letter-spacing:0.16em;">CONFIRMED</div>
              <h2 class="serif" style="font-size:1.5rem;">${t.res.confirmedTitle}</h2>
            </div>
          </div>

          <div class="voucher-card" style="margin-bottom:22px;">
            <div class="voucher-top">
              <div>
                <div style="font-size:0.76rem;color:var(--text-muted);">${t.voucher.resTitle}</div>
                <div class="voucher-code">${confirmedRes.id}</div>
              </div>
              <span class="badge badge-veg">${t.records.activeBadge}</span>
            </div>

            <dl class="info-table">
              <div class="info-row"><dt>${t.res.dateLabel}</dt><dd class="serif" style="font-size:1.05rem;">${confirmedRes.date}  ${confirmedRes.time}</dd></div>
              <div class="info-row"><dt>${t.res.partySize}</dt><dd>${confirmedRes.guests} ${t.common.guestsUnit}</dd></div>
              <div class="info-row"><dt>${t.res.seatZone}</dt><dd>${confirmedRes.zoneName[lang]}</dd></div>
              <div class="info-row"><dt>${t.res.guestName}</dt><dd>${window.TomoshibiApp.escapeHtml(confirmedRes.name)} (${window.TomoshibiApp.escapeHtml(confirmedRes.phone)})</dd></div>
              ${confirmedRes.notes ? `<div class="info-row"><dt>${t.res.notes}</dt><dd>${window.TomoshibiApp.escapeHtml(confirmedRes.notes)}</dd></div>` : ''}
            </dl>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            <button class="btn btn-primary" id="btn-res-png">🖼️ ${t.common.downloadPng}</button>
            <button class="btn btn-outline" id="btn-res-copy">📋 ${t.common.copyLine}</button>
            <button class="btn btn-ghost" id="btn-res-new">+ ${t.nav.reservation}</button>
          </div>
        </div>
      `
      : `
        <form id="reservation-form" class="form-card" novalidate>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:22px;flex-wrap:wrap;gap:10px;">
            <h2 class="serif" style="font-size:1.45rem;">${t.res.formTitle}</h2>
            <span class="badge ${weekend ? 'badge-limited' : 'badge-allergen'}">
              ${weekend ? '🔥 ' + t.res.weekendTag : '🌙 ' + t.res.weekdayTag}
            </span>
          </div>

          <div class="form-grid-2">
            <div class="form-group">
              <label for="res-date">${t.res.dateLabel}</label>
              <input type="date" id="res-date" class="form-control" min="${getTodayISO()}" value="${formState.date}" required />
            </div>
            <div class="form-group">
              <label for="res-guests">${t.res.partySize}</label>
              <select id="res-guests" class="form-control">
                ${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<option value="${n}" ${formState.guests === n ? 'selected' : ''}>${n} ${t.common.guestsUnit}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="form-group">
            <label>${t.res.seatZone}</label>
            <div class="zone-selector">
              ${window.TomoshibiData.zones.map((z) => `
                <button type="button" class="zone-option ${formState.zoneId === z.id ? 'active' : ''}" data-zone="${z.id}">
                  <strong>${z.name[lang]}</strong>
                  <span>${z.capacity} ${t.common.guestsUnit}</span>
                </button>
              `).join('')}
            </div>
            ${formState.zoneId === 'private' ? `<div style="font-size:0.78rem;color:var(--amber-bright);margin-top:6px;">ℹ️ ${t.res.privateWarning}</div>` : ''}
          </div>

          <div class="form-group">
            <label>${t.res.timeLabel}</label>
            <div class="time-slots-grid">
              ${window.TomoshibiData.timeSlots.map((slot) => {
                const st = getSlotStatus(formState.date, slot, formState.zoneId);
                const label = st === 'full' ? t.res.slotFull : (st === 'few' ? t.res.slotFew : t.res.slotAvail);
                return `
                  <button type="button" class="time-slot-btn ${st} ${formState.time === slot ? 'active' : ''}" data-slot="${slot}" ${st === 'full' ? 'disabled' : ''}>
                    <span class="slot-time">${slot}</span>
                    <span class="slot-status">${label}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <div class="form-grid-2">
            <div class="form-group">
              <label for="res-name">${t.res.guestName} *</label>
              <input type="text" id="res-name" class="form-control" value="${window.TomoshibiApp.escapeHtml(formState.name)}" placeholder="${t.res.guestNamePh}" required />
            </div>
            <div class="form-group">
              <label for="res-phone">${t.res.phone} *</label>
              <input type="tel" id="res-phone" class="form-control" value="${window.TomoshibiApp.escapeHtml(formState.phone)}" placeholder="${t.res.phonePh}" required />
            </div>
          </div>

          <div class="form-group">
            <label for="res-email">${t.res.email}</label>
            <input type="email" id="res-email" class="form-control" value="${window.TomoshibiApp.escapeHtml(formState.email)}" placeholder="${t.res.emailPh}" />
          </div>

          <div class="form-group">
            <label for="res-notes">${t.res.notes}</label>
            <textarea id="res-notes" rows="3" class="form-control" placeholder="${t.res.notesPh}">${window.TomoshibiApp.escapeHtml(formState.notes)}</textarea>
          </div>

          <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">🏮 ${t.res.submitBtn}</button>
        </form>
      `;

    mainEl.innerHTML = `
      <div class="reservation-layout">
        ${leftColumn}

        <div>
          <div class="zone-preview-card">
            <img src="${currentZone.image}" alt="${currentZone.name[lang]}" data-lightbox-src="${currentZone.image}" data-lightbox-cap="${currentZone.name[lang]} — ${currentZone.short[lang]}" />
            <div class="zone-preview-body">
              <div style="font-size:0.78rem;color:var(--amber);letter-spacing:0.12em;margin-bottom:4px;">${currentZone.short[lang]}</div>
              <h3 class="serif" style="font-size:1.35rem;margin-bottom:8px;">${currentZone.name[lang]}</h3>
              <p style="font-size:0.9rem;color:var(--text-muted);">${currentZone.desc[lang]}</p>
            </div>
          </div>

          <div class="rules-box">
            <h3>🏮 ${t.res.rulesTitle}</h3>
            <ul class="rules-list">
              ${t.res.rules.map((r) => `<li>${r}</li>`).join('')}
            </ul>
          </div>
        </div>
      </div>
    `;

    // Bind events
    if (confirmedRes) {
      document.getElementById('btn-res-png').addEventListener('click', () => window.TomoshibiVoucher.downloadReservationPNG(confirmedRes, lang));
      document.getElementById('btn-res-copy').addEventListener('click', () => window.TomoshibiApp.copyText(window.TomoshibiApp.buildReservationLineText(confirmedRes, lang)));
      document.getElementById('btn-res-new').addEventListener('click', () => {
        confirmedRes = null;
        renderReservationPage();
      });
    } else {
      document.getElementById('res-date').addEventListener('change', (e) => {
        formState.date = e.target.value || getTodayISO();
        renderReservationPage();
      });
      document.getElementById('res-guests').addEventListener('change', (e) => {
        formState.guests = parseInt(e.target.value, 10) || 2;
        if (formState.guests >= 5) formState.zoneId = 'private';
        renderReservationPage();
      });
      mainEl.querySelectorAll('[data-zone]').forEach((btn) => {
        btn.addEventListener('click', () => {
          formState.zoneId = btn.getAttribute('data-zone');
          renderReservationPage();
        });
      });
      mainEl.querySelectorAll('[data-slot]').forEach((btn) => {
        btn.addEventListener('click', () => {
          formState.time = btn.getAttribute('data-slot');
          renderReservationPage();
        });
      });

      document.getElementById('res-name').addEventListener('input', (e) => { formState.name = e.target.value; });
      document.getElementById('res-phone').addEventListener('input', (e) => { formState.phone = e.target.value; });
      document.getElementById('res-email').addEventListener('input', (e) => { formState.email = e.target.value; });
      document.getElementById('res-notes').addEventListener('input', (e) => { formState.notes = e.target.value; });

      document.getElementById('reservation-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (!formState.name.trim() || !formState.phone.trim() || !formState.time) {
          window.TomoshibiApp.showToast(t.res.fillRequired);
          return;
        }
        const z = window.TomoshibiData.zones.find((x) => x.id === formState.zoneId) || window.TomoshibiData.zones[0];
        confirmedRes = window.TomoshibiApp.addReservation({
          date: formState.date,
          time: formState.time,
          guests: formState.guests,
          zoneId: z.id,
          zoneName: z.name,
          name: formState.name.trim(),
          phone: formState.phone.trim(),
          email: formState.email.trim(),
          notes: formState.notes.trim()
        });
        window.TomoshibiApp.showToast(t.res.confirmedTitle);
        renderReservationPage();
        window.scrollTo({ top: 180, behavior: 'smooth' });
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.TomoshibiApp.init();
    renderReservationPage();
    window.TomoshibiApp.onUpdate(renderReservationPage);
  });
})();
