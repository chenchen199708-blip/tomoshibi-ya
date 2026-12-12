/* ==========================================================================
   燈下屋 Tomoshibi-ya | Core Shared Application Engine
   Manages: i18n, Live Open Status, Persistent Cart & Stock Deduction,
   Dine-in/Takeout Billing + Split Calc, LINE Copy, PNG Voucher, Records Modal,
   Lightbox, Mobile Thumb Bar, Ember Particles, Scroll Reveal & Sound Toggle.
   ========================================================================== */

window.TomoshibiApp = (function () {
  const KEYS = {
    CART: 'tomoshibi_cart_v1',
    STOCK: 'tomoshibi_stock_v1',
    ORDERS: 'tomoshibi_orders_v1',
    RESERVATIONS: 'tomoshibi_reservations_v1',
    MODE: 'tomoshibi_order_mode_v1'
  };

  let state = {
    lang: window.TomoshibiI18n.getLang(),
    cart: [],
    stock: {},
    orders: [],
    reservations: [],
    mode: 'dinein',
    dineGuests: 2,
    splitCount: 2,
    tableNo: '吧台 A2',
    pickupTime: '20:30',
    customerName: '',
    customerPhone: '',
    recordsTab: 'orders'
  };

  const listeners = [];

  // Initialize persisted data
  function loadState() {
    try {
      state.cart = JSON.parse(localStorage.getItem(KEYS.CART)) || [];
      state.orders = JSON.parse(localStorage.getItem(KEYS.ORDERS)) || [];
      state.reservations = JSON.parse(localStorage.getItem(KEYS.RESERVATIONS)) || [];
      state.mode = localStorage.getItem(KEYS.MODE) || 'dinein';
      const savedStock = JSON.parse(localStorage.getItem(KEYS.STOCK));
      if (savedStock && typeof savedStock === 'object') {
        state.stock = savedStock;
      } else {
        resetStockMap();
      }
    } catch (e) {
      resetStockMap();
    }
  }

  function resetStockMap() {
    const map = {};
    window.TomoshibiData.items.forEach((it) => {
      if (it.blackboard) {
        map[it.id] = it.initialStock;
      }
    });
    state.stock = map;
    localStorage.setItem(KEYS.STOCK, JSON.stringify(map));
  }

  function saveCart() {
    localStorage.setItem(KEYS.CART, JSON.stringify(state.cart));
  }
  function saveStock() {
    localStorage.setItem(KEYS.STOCK, JSON.stringify(state.stock));
  }
  function saveOrders() {
    localStorage.setItem(KEYS.ORDERS, JSON.stringify(state.orders));
  }
  function saveReservations() {
    localStorage.setItem(KEYS.RESERVATIONS, JSON.stringify(state.reservations));
  }

  function onUpdate(fn) {
    listeners.push(fn);
  }

  function emitUpdate() {
    updateHeaderAndMobileBadges();
    renderCartDrawer();
    listeners.forEach((fn) => {
      try { fn(state); } catch (e) { console.error(e); }
    });
  }

  // Toast Feedback
  function showToast(msg) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span style="color:var(--amber-bright);">✦</span><span>${escapeHtml(msg)}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(20px)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2800);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Live Open Status Computation (17:30 - 01:00, L.O. 00:15)
  function getOpenStatus(lang) {
    const t = window.TomoshibiI18n.get(lang || state.lang);
    const now = new Date();
    const minutes = now.getHours() * 60 + now.getMinutes();
    // Open: 17:30 (1050) to 24:00 (1440) and 00:00 to 01:00 (60)
    // Last order: 00:15 (15) to 01:00 (60)
    if (minutes >= 15 && minutes < 60) {
      return { type: 'last-order', text: t.status.lastOrder };
    }
    if (minutes >= 1050 || minutes < 15) {
      return { type: 'open', text: t.status.open };
    }
    return { type: 'closed', text: t.status.closed };
  }

  function getItemStock(itemId) {
    const item = window.TomoshibiData.getItemById(itemId);
    if (!item || !item.blackboard) return Infinity;
    return typeof state.stock[itemId] === 'number' ? state.stock[itemId] : item.initialStock;
  }

  function getQtyInCartForItem(itemId) {
    return state.cart.filter((c) => c.itemId === itemId).reduce((sum, c) => sum + c.qty, 0);
  }

  // Add item to cart with stock enforcement
  function addToCart(itemId, qty = 1, extraPrice = 0, optionsSummary = '', note = '') {
    const item = window.TomoshibiData.getItemById(itemId);
    if (!item) return false;
    const t = window.TomoshibiI18n.get(state.lang);
    const remaining = getItemStock(itemId);
    const alreadyInCart = getQtyInCartForItem(itemId);

    if (remaining <= 0) {
      showToast(`${item.name[state.lang]} — ${t.common.soldOut}`);
      return false;
    }

    let addQty = qty;
    if (remaining !== Infinity && alreadyInCart + qty > remaining) {
      addQty = Math.max(0, remaining - alreadyInCart);
      if (addQty === 0) {
        showToast(t.cart.stockAlert.replace('{name}', item.name[state.lang]).replace('{stock}', remaining));
        return false;
      }
      showToast(t.cart.stockAlert.replace('{name}', item.name[state.lang]).replace('{stock}', remaining));
    }

    const fullOpt = [optionsSummary, note ? `📝 ${note}` : ''].filter(Boolean).join(' · ');
    const unitPrice = item.price + extraPrice;
    const key = `${itemId}__${unitPrice}__${fullOpt}`;

    const existing = state.cart.find((c) => c.key === key);
    if (existing) {
      existing.qty += addQty;
    } else {
      state.cart.push({
        key,
        itemId,
        name: item.name,
        price: unitPrice,
        qty: addQty,
        alcohol: item.alcohol,
        optionsSummary: fullOpt
      });
    }

    saveCart();
    emitUpdate();
    showToast(`${item.name[state.lang]} ${t.common.addedToast}`);
    return true;
  }

  function updateCartQty(key, delta) {
    const idx = state.cart.findIndex((c) => c.key === key);
    if (idx === -1) return;
    const entry = state.cart[idx];
    const t = window.TomoshibiI18n.get(state.lang);

    if (delta > 0) {
      const remaining = getItemStock(entry.itemId);
      const totalInCart = getQtyInCartForItem(entry.itemId);
      if (remaining !== Infinity && totalInCart + delta > remaining) {
        showToast(t.cart.stockAlert.replace('{name}', entry.name[state.lang]).replace('{stock}', remaining));
        return;
      }
    }

    entry.qty += delta;
    if (entry.qty <= 0) {
      state.cart.splice(idx, 1);
    }
    saveCart();
    emitUpdate();
  }

  function getCartTotals() {
    const subtotal = state.cart.reduce((s, c) => s + c.price * c.qty, 0);
    const serviceFee = state.mode === 'dinein' ? Math.round(subtotal * 0.1) : 0;
    const total = subtotal + serviceFee;
    const count = state.cart.reduce((s, c) => s + c.qty, 0);
    return { subtotal, serviceFee, total, count };
  }

  // Generate LINE-friendly Order Text
  function buildOrderLineText(order, lang) {
    const l = lang || state.lang;
    const t = window.TomoshibiI18n.get(l);
    const lines = [
      `🏮 【${t.brand.fullTitle}】`,
      `📋 ${t.voucher.orderTitle}`,
      `編號：${order.id} (${order.createdAt})`,
      order.mode === 'dinein'
        ? `模式：${t.cart.dineIn}｜${t.cart.tableLabel} ${order.tableNo || '-'}｜${order.guests}${t.common.guestsUnit}`
        : `模式：${t.cart.takeout}｜${t.cart.pickupLabel} ${order.pickupTime}｜${order.customerName || ''}`,
      '──────────────'
    ];
    order.items.forEach((it) => {
      const n = it.name[l] || it.name['zh-TW'];
      lines.push(`• ${n} ×${it.qty}  NT$ ${(it.price * it.qty).toLocaleString()}`);
      if (it.optionsSummary) lines.push(`   ↳ ${it.optionsSummary}`);
    });
    lines.push('──────────────');
    lines.push(`${t.cart.subtotal}：NT$ ${order.subtotal.toLocaleString()}`);
    lines.push(`${order.mode === 'dinein' ? t.cart.serviceFee : t.cart.serviceFree}：NT$ ${order.serviceFee.toLocaleString()}`);
    lines.push(`💰 ${t.cart.total}：NT$ ${order.total.toLocaleString()}`);
    if (order.splitCount && order.splitCount > 1) {
      lines.push(`👥 ${t.cart.splitPerPerson} (${order.splitCount}${t.common.guestsUnit})：約 NT$ ${Math.ceil(order.total / order.splitCount).toLocaleString()}`);
    }
    lines.push(`📍 台北市大安區仁愛路四段 345 巷 18 號｜${t.legal.short}`);
    return lines.join('\n');
  }

  function buildReservationLineText(res, lang) {
    const l = lang || state.lang;
    const t = window.TomoshibiI18n.get(l);
    const zName = res.zoneName[l] || res.zoneName['zh-TW'];
    return [
      `🏮 【${t.brand.fullTitle}】`,
      `🎫 ${t.voucher.resTitle}`,
      `訂位編號：${res.id}`,
      `──────────────`,
      `📅 ${t.res.dateLabel}：${res.date} ${res.time}`,
      `👥 ${t.res.partySize}：${res.guests} ${t.common.guestsUnit}`,
      `🪑 ${t.res.seatZone}：${zName}`,
      `👤 ${t.res.guestName}：${res.name} (${res.phone})`,
      res.notes ? `📝 ${t.res.notes}：${res.notes}` : '',
      `──────────────`,
      `📍 台北市大安區仁愛路四段 345 巷 18 號｜02-2778-5210`,
      `⚠️ ${t.legal.short}`
    ].filter(Boolean).join('\n');
  }

  function copyText(text) {
    const t = window.TomoshibiI18n.get(state.lang);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(t.common.copied)).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(window.TomoshibiI18n.get(state.lang).common.copied);
  }

  // Checkout Order -> Deduct Blackboard Stock -> Persist -> Show Voucher Modal
  function submitOrder() {
    if (state.cart.length === 0) return;
    const totals = getCartTotals();

    // Deduct blackboard stock in real time
    state.cart.forEach((c) => {
      if (typeof state.stock[c.itemId] === 'number') {
        state.stock[c.itemId] = Math.max(0, state.stock[c.itemId] - c.qty);
      }
    });
    saveStock();

    const now = new Date();
    const id = 'TM-' + String(now.getMonth() + 1).padStart(2, '0') + String(now.getDate()).padStart(2, '0') + '-' + Math.floor(1000 + Math.random() * 9000);
    const order = {
      id,
      createdAt: `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
      mode: state.mode,
      tableNo: state.tableNo,
      guests: state.dineGuests,
      pickupTime: state.pickupTime,
      customerName: state.customerName,
      customerPhone: state.customerPhone,
      splitCount: Math.max(1, parseInt(state.splitCount, 10) || 1),
      items: JSON.parse(JSON.stringify(state.cart)),
      subtotal: totals.subtotal,
      serviceFee: totals.serviceFee,
      total: totals.total
    };

    state.orders.unshift(order);
    saveOrders();
    state.cart = [];
    saveCart();

    closeCartDrawer();
    emitUpdate();
    openOrderConfirmationModal(order);
  }

  function addReservation(resData) {
    const now = new Date();
    const id = 'RS-' + String(now.getMonth() + 1).padStart(2, '0') + String(now.getDate()).padStart(2, '0') + '-' + Math.floor(1000 + Math.random() * 9000);
    const record = {
      id,
      status: 'active',
      createdAt: now.toISOString(),
      ...resData
    };
    state.reservations.unshift(record);
    saveReservations();
    emitUpdate();
    return record;
  }

  function cancelReservation(id) {
    const target = state.reservations.find((r) => r.id === id);
    if (target) {
      target.status = 'cancelled';
      saveReservations();
      emitUpdate();
      renderRecordsModal();
      showToast(window.TomoshibiI18n.get(state.lang).records.cancelConfirm);
    }
  }

  function resetDemoData() {
    resetStockMap();
    state.cart = [];
    saveCart();
    emitUpdate();
    renderRecordsModal();
    showToast(window.TomoshibiI18n.get(state.lang).common.resetDone);
  }

  // =========================================================================
  // Shared DOM Shell Injection (Header, Footer, Mobile Bar, Drawers, Modals)
  // =========================================================================
  function getCurrentPage() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    if (path.includes('menu')) return 'menu';
    if (path.includes('reservation')) return 'reservation';
    if (path.includes('about')) return 'about';
    return 'home';
  }

  function renderShell() {
    const t = window.TomoshibiI18n.get(state.lang);
    const page = getCurrentPage();
    const soundActive = window.TomoshibiAudio && window.TomoshibiAudio.isPlaying();

    // Header
    const headerEl = document.getElementById('site-header');
    if (headerEl) {
      headerEl.innerHTML = `
        <div class="container header-inner">
          <a href="index.html" class="brand-logo" aria-label="${t.brand.fullTitle}">
            <img src="assets/favicon.svg" alt="${t.brand.name}" class="brand-emblem" />
            <div class="brand-text">
              <span class="brand-name">${t.brand.name}</span>
              <span class="brand-sub">${t.brand.sub}</span>
            </div>
          </a>

          <nav class="nav-links" aria-label="Main Navigation">
            <a href="index.html" class="nav-link ${page === 'home' ? 'active' : ''}">${t.nav.home}</a>
            <a href="menu.html" class="nav-link ${page === 'menu' ? 'active' : ''}">${t.nav.menu}</a>
            <a href="reservation.html" class="nav-link ${page === 'reservation' ? 'active' : ''}">${t.nav.reservation}</a>
            <a href="about.html" class="nav-link ${page === 'about' ? 'active' : ''}">${t.nav.about}</a>
          </nav>

          <div class="header-actions">
            <div class="lang-switcher" role="group" aria-label="Language Switcher">
              <button class="lang-btn ${state.lang === 'zh-TW' ? 'active' : ''}" data-lang="zh-TW">繁</button>
              <button class="lang-btn ${state.lang === 'ja' ? 'active' : ''}" data-lang="ja">日</button>
              <button class="lang-btn ${state.lang === 'en' ? 'active' : ''}" data-lang="en">EN</button>
            </div>

            <button id="btn-sound-toggle" class="icon-action-btn ${soundActive ? 'sound-on' : ''}" title="${t.nav.soundOff}">
              <span class="sound-waves"><span></span><span></span><span></span></span>
              <span class="header-desktop-only">${soundActive ? t.nav.soundOn : t.nav.soundOff}</span>
            </button>

            <button id="btn-open-records" class="icon-action-btn header-desktop-only">
              <span>📜</span>
              <span>${t.nav.records}</span>
            </button>

            <button id="btn-open-cart" class="icon-action-btn header-desktop-only">
              <span>🍢</span>
              <span>${t.nav.cart}</span>
              <span id="header-cart-badge" class="cart-badge empty">0</span>
            </button>

            <button id="btn-mobile-menu" class="mobile-menu-toggle" aria-label="Menu">☰</button>
          </div>
        </div>
        <div id="mobile-nav-drawer" class="mobile-nav-drawer">
          <a href="index.html" class="nav-link ${page === 'home' ? 'active' : ''}">${t.nav.home}</a>
          <a href="menu.html" class="nav-link ${page === 'menu' ? 'active' : ''}">${t.nav.menu}</a>
          <a href="reservation.html" class="nav-link ${page === 'reservation' ? 'active' : ''}">${t.nav.reservation}</a>
          <a href="about.html" class="nav-link ${page === 'about' ? 'active' : ''}">${t.nav.about}</a>
        </div>
      `;

      // Bind header events
      headerEl.querySelectorAll('.lang-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const newLang = btn.getAttribute('data-lang');
          if (newLang !== state.lang) {
            state.lang = newLang;
            window.TomoshibiI18n.setLang(newLang);
            document.documentElement.lang = newLang;
            renderShell();
            emitUpdate();
          }
        });
      });

      const soundBtn = document.getElementById('btn-sound-toggle');
      if (soundBtn) {
        soundBtn.addEventListener('click', () => {
          const playing = window.TomoshibiAudio.toggle();
          soundBtn.classList.toggle('sound-on', playing);
          const labelSpan = soundBtn.querySelector('.header-desktop-only');
          if (labelSpan) labelSpan.textContent = playing ? t.nav.soundOn : t.nav.soundOff;
        });
      }

      const cartBtn = document.getElementById('btn-open-cart');
      if (cartBtn) cartBtn.addEventListener('click', openCartDrawer);

      const recBtn = document.getElementById('btn-open-records');
      if (recBtn) recBtn.addEventListener('click', () => openRecordsModal('orders'));

      const mobToggle = document.getElementById('btn-mobile-menu');
      const mobDrawer = document.getElementById('mobile-nav-drawer');
      if (mobToggle && mobDrawer) {
        mobToggle.addEventListener('click', () => mobDrawer.classList.toggle('open'));
      }
    }

    // Footer
    const footerEl = document.getElementById('site-footer');
    if (footerEl) {
      footerEl.innerHTML = `
        <div class="container">
          <div class="footer-grid">
            <div class="footer-col">
              <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">
                <img src="assets/favicon.svg" alt="${t.brand.name}" style="width:38px;height:38px;" />
                <div>
                  <div class="serif" style="font-size:1.25rem;font-weight:700;letter-spacing:0.12em;">${t.brand.name}</div>
                  <div style="font-size:0.7rem;color:var(--amber);letter-spacing:0.2em;">${t.brand.sub}</div>
                </div>
              </div>
              <p style="font-size:0.86rem;color:var(--text-muted);line-height:1.75;">${t.footer.desc}</p>
            </div>
            <div class="footer-col">
              <h4>${t.footer.linksTitle}</h4>
              <ul>
                <li><a href="index.html">${t.nav.home}</a></li>
                <li><a href="menu.html">${t.nav.menu}</a></li>
                <li><a href="reservation.html">${t.nav.reservation}</a></li>
                <li><a href="about.html">${t.nav.about}</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <h4>${t.footer.hoursTitle}</h4>
              <ul>
                <li>${t.status.hoursShort}</li>
                <li>L.O. 00:15</li>
                <li>${t.home.stat3Label} ${t.home.stat3Val}</li>
              </ul>
            </div>
            <div class="footer-col">
              <h4>${t.footer.contactTitle}</h4>
              <ul>
                <li>${t.about.addrVal}</li>
                <li>TEL: ${t.about.telVal}</li>
                <li>IG: @tomoshibiya.taipei</li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
            <span>${t.footer.copyright}</span>
            <span>${t.brand.motto}</span>
          </div>
        </div>
      `;
    }

    // Legal Fixed Bar
    let legalBar = document.getElementById('legal-alcohol-bar');
    if (!legalBar) {
      legalBar = document.createElement('div');
      legalBar.id = 'legal-alcohol-bar';
      legalBar.className = 'legal-alcohol-bar';
      document.body.appendChild(legalBar);
    }
    legalBar.innerHTML = `<span>🍷</span><span>${t.legal.full}</span>`;

    // Mobile Bottom Thumb Bar
    let mobBar = document.getElementById('mobile-thumb-bar');
    if (!mobBar) {
      mobBar = document.createElement('nav');
      mobBar.id = 'mobile-thumb-bar';
      mobBar.className = 'mobile-thumb-bar';
      document.body.appendChild(mobBar);
    }
    mobBar.innerHTML = `
      <a href="menu.html" class="thumb-btn ${page === 'menu' ? 'active' : ''}">
        <span style="font-size:1.15rem;">🍢</span>
        <span>${t.nav.menu}</span>
      </a>
      <a href="reservation.html" class="thumb-btn ${page === 'reservation' ? 'active' : ''}">
        <span style="font-size:1.15rem;">📅</span>
        <span>${t.nav.reservation}</span>
      </a>
      <button id="thumb-cart-btn" class="thumb-btn">
        <span style="font-size:1.15rem;">🛒</span>
        <span id="thumb-cart-text">${t.nav.cart}</span>
      </button>
      <button id="thumb-records-btn" class="thumb-btn">
        <span style="font-size:1.15rem;">📜</span>
        <span>${t.nav.records}</span>
      </button>
    `;
    document.getElementById('thumb-cart-btn').addEventListener('click', openCartDrawer);
    document.getElementById('thumb-records-btn').addEventListener('click', () => openRecordsModal('orders'));

    ensureOverlaysExist();
    updateHeaderAndMobileBadges();
  }

  function ensureOverlaysExist() {
    if (!document.getElementById('cart-backdrop')) {
      const wrap = document.createElement('div');
      wrap.innerHTML = `
        <div id="cart-backdrop" class="drawer-backdrop"></div>
        <aside id="cart-drawer" class="cart-drawer" aria-label="Order Cart"></aside>

        <div id="global-modal-backdrop" class="modal-backdrop">
          <div id="global-modal-box" class="modal-box"></div>
        </div>

        <div id="lightbox-backdrop" class="modal-backdrop">
          <div class="lightbox-content">
            <img id="lightbox-img" src="" alt="" />
            <div id="lightbox-caption" class="lightbox-caption"></div>
            <button id="lightbox-close" class="btn btn-outline btn-sm">✕</button>
          </div>
        </div>
      `;
      document.body.appendChild(wrap);

      document.getElementById('cart-backdrop').addEventListener('click', closeCartDrawer);
      document.getElementById('global-modal-backdrop').addEventListener('click', (e) => {
        if (e.target.id === 'global-modal-backdrop') closeGlobalModal();
      });
      document.getElementById('lightbox-backdrop').addEventListener('click', (e) => {
        if (e.target.id === 'lightbox-backdrop' || e.target.id === 'lightbox-close') {
          document.getElementById('lightbox-backdrop').classList.remove('open');
        }
      });
    }
  }

  function updateHeaderAndMobileBadges() {
    const totals = getCartTotals();
    const t = window.TomoshibiI18n.get(state.lang);
    const badge = document.getElementById('header-cart-badge');
    if (badge) {
      badge.textContent = totals.count;
      badge.classList.toggle('empty', totals.count === 0);
    }
    const thumbCart = document.getElementById('thumb-cart-text');
    if (thumbCart) {
      thumbCart.innerHTML = totals.count > 0
        ? `<span class="thumb-amount">NT$${totals.total.toLocaleString()} (${totals.count})</span>`
        : t.nav.cart;
    }
  }

  // =========================================================================
  // Cart Drawer Rendering & Events
  // =========================================================================
  function openCartDrawer() {
    renderCartDrawer();
    document.getElementById('cart-backdrop').classList.add('open');
    document.getElementById('cart-drawer').classList.add('open');
  }

  function closeCartDrawer() {
    document.getElementById('cart-backdrop').classList.remove('open');
    document.getElementById('cart-drawer').classList.remove('open');
  }

  function renderCartDrawer() {
    const drawer = document.getElementById('cart-drawer');
    if (!drawer) return;
    const t = window.TomoshibiI18n.get(state.lang);
    const totals = getCartTotals();
    const minTarget = (state.dineGuests || 2) * 400;
    const pct = Math.min(100, Math.round((totals.subtotal / minTarget) * 100));
    const hasAlcohol = state.cart.some((c) => c.alcohol);

    if (state.cart.length === 0) {
      drawer.innerHTML = `
        <div class="drawer-header">
          <h2>${t.cart.title}</h2>
          <button class="close-btn" id="close-cart-btn">✕</button>
        </div>
        <div class="drawer-body" style="display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:14px;">
          <div style="font-size:2.8rem;opacity:0.55;">🍢</div>
          <h3 class="serif" style="font-size:1.25rem;">${t.cart.emptyTitle}</h3>
          <p style="color:var(--text-muted);font-size:0.9rem;max-width:260px;">${t.cart.emptyDesc}</p>
          <a href="menu.html" class="btn btn-primary btn-sm" style="margin-top:8px;">${t.cart.goMenu}</a>
        </div>
      `;
      document.getElementById('close-cart-btn').addEventListener('click', closeCartDrawer);
      return;
    }

    const itemsHtml = state.cart.map((c) => `
      <div class="cart-item">
        <div class="cart-item-info">
          <div class="cart-item-title">${escapeHtml(c.name[state.lang] || c.name['zh-TW'])}</div>
          ${c.optionsSummary ? `<div class="cart-item-opts">${escapeHtml(c.optionsSummary)}</div>` : ''}
          <div class="cart-item-controls">
            <div class="qty-stepper">
              <button data-cart-dec="${escapeHtml(c.key)}">−</button>
              <span>${c.qty}</span>
              <button data-cart-inc="${escapeHtml(c.key)}">+</button>
            </div>
            <span class="serif" style="color:var(--amber-bright);font-weight:600;">NT$ ${(c.price * c.qty).toLocaleString()}</span>
          </div>
        </div>
      </div>
    `).join('');

    const perPerson = Math.ceil(totals.total / Math.max(1, state.splitCount));

    drawer.innerHTML = `
      <div class="drawer-header">
        <h2>${t.cart.title}</h2>
        <button class="close-btn" id="close-cart-btn">✕</button>
      </div>
      <div class="drawer-body">
        <div class="mode-switch">
          <button class="mode-btn ${state.mode === 'dinein' ? 'active' : ''}" data-mode="dinein">${t.cart.dineIn}</button>
          <button class="mode-btn ${state.mode === 'takeout' ? 'active' : ''}" data-mode="takeout">${t.cart.takeout}</button>
        </div>

        ${state.mode === 'dinein' ? `
          <div class="min-spend-bar">
            <div>${totals.subtotal >= minTarget
              ? `<span style="color:#7ed889;">✓ ${t.cart.minSpendOk}</span>`
              : t.cart.minSpendNeed.replace('{n}', (minTarget - totals.subtotal).toLocaleString()).replace('{g}', state.dineGuests).replace('{target}', minTarget.toLocaleString())
            }</div>
            <div class="min-spend-track"><div class="min-spend-fill" style="width:${pct}%"></div></div>
          </div>
        ` : `
          <div class="min-spend-bar" style="color:var(--amber-bright);">🥡 ${t.cart.takeoutNote}</div>
        `}

        ${hasAlcohol ? `<div style="font-size:0.76rem;color:#f3a199;background:rgba(181,52,40,0.16);border:1px solid rgba(181,52,40,0.35);padding:7px 10px;border-radius:6px;margin-bottom:12px;">🍶 ${t.common.alcoholNotice}</div>` : ''}

        <div>${itemsHtml}</div>

        <div class="cart-checkout-fields">
          ${state.mode === 'dinein' ? `
            <div class="form-grid-2">
              <div class="form-group" style="margin-bottom:10px;">
                <label>${t.cart.tableLabel}</label>
                <input type="text" id="cart-table-no" class="form-control" value="${escapeHtml(state.tableNo)}" placeholder="${t.cart.tablePlaceholder}" />
              </div>
              <div class="form-group" style="margin-bottom:10px;">
                <label>${t.cart.guestsLabel}</label>
                <input type="number" id="cart-dine-guests" class="form-control" min="1" max="12" value="${state.dineGuests}" />
              </div>
            </div>
          ` : `
            <div class="form-group" style="margin-bottom:10px;">
              <label>${t.cart.pickupLabel}</label>
              <select id="cart-pickup-time" class="form-control">
                ${['18:00','18:30','19:00','19:30','20:00','20:30','21:00','21:30','22:00','22:30','23:00','23:30'].map((tm) => `<option value="${tm}" ${state.pickupTime === tm ? 'selected' : ''}>${tm}</option>`).join('')}
              </select>
            </div>
            <div class="form-grid-2">
              <div class="form-group" style="margin-bottom:10px;">
                <label>${t.cart.customerName}</label>
                <input type="text" id="cart-cust-name" class="form-control" value="${escapeHtml(state.customerName)}" placeholder="${t.cart.customerNamePh}" />
              </div>
              <div class="form-group" style="margin-bottom:10px;">
                <label>${t.cart.customerPhone}</label>
                <input type="tel" id="cart-cust-phone" class="form-control" value="${escapeHtml(state.customerPhone)}" placeholder="${t.cart.customerPhonePh}" />
              </div>
            </div>
          `}
        </div>
      </div>

      <div class="drawer-footer">
        <div class="summary-row"><span>${t.cart.subtotal}</span><span>NT$ ${totals.subtotal.toLocaleString()}</span></div>
        <div class="summary-row">
          <span>${state.mode === 'dinein' ? t.cart.serviceFee : t.cart.serviceFree}</span>
          <span>NT$ ${totals.serviceFee.toLocaleString()}</span>
        </div>
        <div class="summary-row total"><span>${t.cart.total}</span><span>NT$ ${totals.total.toLocaleString()}</span></div>

        <div class="split-box">
          <div style="display:flex;align-items:center;gap:6px;">
            <span>👥 ${t.cart.splitLabel}</span>
            <input type="number" id="cart-split-count" min="1" max="20" value="${state.splitCount}" />
          </div>
          <div style="color:var(--amber-bright);font-weight:700;">${t.cart.splitPerPerson} ≈ NT$ ${perPerson.toLocaleString()}</div>
        </div>

        <button id="btn-submit-order" class="btn btn-primary" style="width:100%;">${t.cart.submitOrder}</button>
      </div>
    `;

    document.getElementById('close-cart-btn').addEventListener('click', closeCartDrawer);
    drawer.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mode = btn.getAttribute('data-mode');
        localStorage.setItem(KEYS.MODE, state.mode);
        renderCartDrawer();
        updateHeaderAndMobileBadges();
      });
    });

    drawer.querySelectorAll('[data-cart-dec]').forEach((btn) => {
      btn.addEventListener('click', () => updateCartQty(btn.getAttribute('data-cart-dec'), -1));
    });
    drawer.querySelectorAll('[data-cart-inc]').forEach((btn) => {
      btn.addEventListener('click', () => updateCartQty(btn.getAttribute('data-cart-inc'), 1));
    });

    const tableInp = document.getElementById('cart-table-no');
    if (tableInp) tableInp.addEventListener('input', (e) => { state.tableNo = e.target.value; });

    const guestsInp = document.getElementById('cart-dine-guests');
    if (guestsInp) {
      guestsInp.addEventListener('change', (e) => {
        state.dineGuests = Math.max(1, parseInt(e.target.value, 10) || 1);
        state.splitCount = state.dineGuests;
        renderCartDrawer();
      });
    }

    const pickupSel = document.getElementById('cart-pickup-time');
    if (pickupSel) pickupSel.addEventListener('change', (e) => { state.pickupTime = e.target.value; });
    const cname = document.getElementById('cart-cust-name');
    if (cname) cname.addEventListener('input', (e) => { state.customerName = e.target.value; });
    const cphone = document.getElementById('cart-cust-phone');
    if (cphone) cphone.addEventListener('input', (e) => { state.customerPhone = e.target.value; });

    const splitInp = document.getElementById('cart-split-count');
    if (splitInp) {
      splitInp.addEventListener('input', (e) => {
        state.splitCount = Math.max(1, parseInt(e.target.value, 10) || 1);
        renderCartDrawer();
      });
    }

    document.getElementById('btn-submit-order').addEventListener('click', submitOrder);
  }

  // =========================================================================
  // Modals: Customization, Order Confirmation, Records, Lightbox
  // =========================================================================
  function openGlobalModal(html) {
    const box = document.getElementById('global-modal-box');
    const bg = document.getElementById('global-modal-backdrop');
    if (!box || !bg) return;
    box.innerHTML = html;
    bg.classList.add('open');
  }

  function closeGlobalModal() {
    const bg = document.getElementById('global-modal-backdrop');
    if (bg) bg.classList.remove('open');
  }

  // Open Dish Customization Modal (usable from Home or Menu)
  function openCustomizeModal(itemId) {
    const item = window.TomoshibiData.getItemById(itemId);
    if (!item) return;
    const t = window.TomoshibiI18n.get(state.lang);
    const groups = window.TomoshibiData.customPresets[item.customType] || [];
    const remaining = getItemStock(itemId);

    const selections = {};
    groups.forEach((g) => {
      if (g.type === 'single' && g.options.length) {
        selections[g.key] = [g.options[0].id];
      } else {
        selections[g.key] = [];
      }
    });
    let qty = 1;

    function computeExtra() {
      let extra = 0;
      const labels = [];
      groups.forEach((g) => {
        const picked = selections[g.key] || [];
        picked.forEach((optId) => {
          const opt = g.options.find((o) => o.id === optId);
          if (opt) {
            extra += opt.price || 0;
            labels.push(opt.label[state.lang]);
          }
        });
      });
      return { extra, summary: labels.join(' / ') };
    }

    function render() {
      const { extra } = computeExtra();
      const totalUnit = item.price + extra;
      const groupsHtml = groups.map((g) => `
        <div class="opt-group">
          <span class="opt-group-label">${g.label[state.lang]}</span>
          <div class="opt-chips">
            ${g.options.map((o) => {
              const sel = (selections[g.key] || []).includes(o.id);
              return `<button type="button" class="opt-chip ${sel ? 'selected' : ''}" data-gkey="${g.key}" data-gtype="${g.type}" data-oid="${o.id}">${o.label[state.lang]}</button>`;
            }).join('')}
          </div>
        </div>
      `).join('');

      openGlobalModal(`
        <div class="modal-header">
          <div>
            <div style="font-size:0.75rem;color:var(--amber);letter-spacing:0.14em;">${t.menu.customTitle}</div>
            <h3 class="serif" style="font-size:1.3rem;">${item.name[state.lang]}</h3>
          </div>
          <button class="close-btn" id="modal-close-x">✕</button>
        </div>
        <div class="modal-body">
          <div style="display:flex;gap:16px;align-items:center;margin-bottom:20px;">
            <img src="${item.image}" alt="${item.name[state.lang]}" style="width:96px;height:74px;object-fit:cover;border-radius:8px;border:1px solid var(--border-subtle);" />
            <div>
              <p style="font-size:0.86rem;color:var(--text-muted);margin-bottom:6px;">${item.desc[state.lang]}</p>
              <div class="serif" style="color:var(--amber-bright);font-weight:700;">NT$ ${item.price.toLocaleString()}</div>
            </div>
          </div>

          ${item.alcohol ? `<div style="font-size:0.78rem;color:#f3a199;margin-bottom:14px;">🍶 ${t.common.alcoholNotice}</div>` : ''}
          ${remaining !== Infinity ? `<div style="font-size:0.8rem;color:#ffb88c;margin-bottom:14px;">🔥 ${t.common.leftCount.replace('{n}', remaining)}</div>` : ''}

          ${groupsHtml}

          <div class="form-group">
            <label>${t.menu.noteLabel}</label>
            <input type="text" id="cust-note-input" class="form-control" placeholder="${t.menu.notePlaceholder}" />
          </div>

          <div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px;">
            <span style="font-size:0.9rem;color:var(--text-warm);">${t.menu.qtyLabel}</span>
            <div class="qty-stepper">
              <button type="button" id="cust-qty-dec">−</button>
              <span id="cust-qty-val">${qty}</span>
              <button type="button" id="cust-qty-inc">+</button>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline btn-sm" id="modal-cancel-btn">${t.common.close}</button>
          <button type="button" class="btn btn-primary" id="modal-confirm-add">${t.menu.confirmAdd} • NT$ ${(totalUnit * qty).toLocaleString()}</button>
        </div>
      `);

      document.getElementById('modal-close-x').addEventListener('click', closeGlobalModal);
      document.getElementById('modal-cancel-btn').addEventListener('click', closeGlobalModal);

      document.querySelectorAll('.opt-chip').forEach((btn) => {
        btn.addEventListener('click', () => {
          const gkey = btn.getAttribute('data-gkey');
          const gtype = btn.getAttribute('data-gtype');
          const oid = btn.getAttribute('data-oid');
          if (gtype === 'single') {
            selections[gkey] = [oid];
          } else {
            const arr = selections[gkey];
            const idx = arr.indexOf(oid);
            if (idx >= 0) arr.splice(idx, 1);
            else arr.push(oid);
          }
          const savedNote = document.getElementById('cust-note-input').value;
          render();
          document.getElementById('cust-note-input').value = savedNote;
        });
      });

      document.getElementById('cust-qty-dec').addEventListener('click', () => {
        if (qty > 1) {
          qty--;
          const savedNote = document.getElementById('cust-note-input').value;
          render();
          document.getElementById('cust-note-input').value = savedNote;
        }
      });

      document.getElementById('cust-qty-inc').addEventListener('click', () => {
        if (remaining === Infinity || qty < remaining) {
          qty++;
          const savedNote = document.getElementById('cust-note-input').value;
          render();
          document.getElementById('cust-note-input').value = savedNote;
        }
      });

      document.getElementById('modal-confirm-add').addEventListener('click', () => {
        const note = document.getElementById('cust-note-input').value.trim();
        const { extra: ex, summary } = computeExtra();
        if (addToCart(itemId, qty, ex, summary, note)) {
          closeGlobalModal();
        }
      });
    }

    render();
  }

  function openOrderConfirmationModal(order) {
    const t = window.TomoshibiI18n.get(state.lang);
    const perPerson = Math.ceil(order.total / Math.max(1, order.splitCount || 1));

    openGlobalModal(`
      <div class="modal-header">
        <div style="display:flex;align-items:center;gap:10px;">
          <span class="hanko-seal">燈</span>
          <h3 class="serif" style="font-size:1.22rem;">${t.cart.orderConfirmed}</h3>
        </div>
        <button class="close-btn" id="modal-close-x">✕</button>
      </div>
      <div class="modal-body">
        <div class="voucher-card">
          <div class="voucher-top">
            <div>
              <div style="font-size:0.75rem;color:var(--text-muted);">${t.voucher.orderTitle}</div>
              <div class="voucher-code">${order.id}</div>
            </div>
            <div style="font-size:0.8rem;color:var(--text-muted);">${order.createdAt}</div>
          </div>

          <div style="font-size:0.86rem;color:var(--amber-bright);margin-bottom:14px;">
            ${order.mode === 'dinein'
              ? `${t.cart.dineIn} ・ ${t.cart.tableLabel}: ${escapeHtml(order.tableNo || '-')} ・ ${order.guests}${t.common.guestsUnit}`
              : `${t.cart.takeout} ・ ${t.cart.pickupLabel}: ${order.pickupTime} ・ ${escapeHtml(order.customerName || '-')}`
            }
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px;">
            ${order.items.map((it) => `
              <div style="display:flex;justify-content:space-between;font-size:0.9rem;">
                <div>
                  <span>${escapeHtml(it.name[state.lang] || it.name['zh-TW'])} × ${it.qty}</span>
                  ${it.optionsSummary ? `<div style="font-size:0.74rem;color:var(--text-muted);">${escapeHtml(it.optionsSummary)}</div>` : ''}
                </div>
                <span class="serif" style="color:var(--amber-bright);">NT$ ${(it.price * it.qty).toLocaleString()}</span>
              </div>
            `).join('')}
          </div>

          <div style="border-top:1px dashed rgba(226,164,79,0.3);padding-top:12px;">
            <div class="summary-row"><span>${t.cart.subtotal}</span><span>NT$ ${order.subtotal.toLocaleString()}</span></div>
            <div class="summary-row"><span>${order.mode === 'dinein' ? t.cart.serviceFee : t.cart.serviceFree}</span><span>NT$ ${order.serviceFee.toLocaleString()}</span></div>
            <div class="summary-row total"><span>${t.cart.total}</span><span>NT$ ${order.total.toLocaleString()}</span></div>
            ${order.splitCount > 1 ? `<div style="margin-top:8px;font-size:0.86rem;color:var(--amber-bright);text-align:right;">👥 ${t.cart.splitPerPerson} (${order.splitCount}${t.common.guestsUnit}) ≈ NT$ ${perPerson.toLocaleString()}</div>` : ''}
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-outline btn-sm" id="btn-copy-order">📋 ${t.common.copyLine}</button>
        <button class="btn btn-primary btn-sm" id="btn-png-order">🖼️ ${t.common.downloadPng}</button>
      </div>
    `);

    document.getElementById('modal-close-x').addEventListener('click', closeGlobalModal);
    document.getElementById('btn-copy-order').addEventListener('click', () => copyText(buildOrderLineText(order, state.lang)));
    document.getElementById('btn-png-order').addEventListener('click', () => window.TomoshibiVoucher.downloadOrderPNG(order, state.lang));
  }

  function openRecordsModal(tab = 'orders') {
    state.recordsTab = tab;
    renderRecordsModal();
  }

  function renderRecordsModal() {
    const t = window.TomoshibiI18n.get(state.lang);
    const ordersHtml = state.orders.length === 0
      ? `<p style="color:var(--text-muted);text-align:center;padding:28px 0;">${t.records.emptyOrders}</p>`
      : state.orders.map((o) => `
        <div class="record-card">
          <div class="record-card-head">
            <div>
              <div class="voucher-code" style="font-size:0.95rem;">${o.id}</div>
              <div style="font-size:0.76rem;color:var(--text-muted);">${o.createdAt} ・ ${o.mode === 'dinein' ? t.cart.dineIn : t.cart.takeout}</div>
            </div>
            <div class="serif" style="color:var(--amber-bright);font-weight:700;font-size:1.05rem;">NT$ ${o.total.toLocaleString()}</div>
          </div>
          <div style="font-size:0.82rem;color:var(--text-warm);">
            ${o.items.map((it) => `${escapeHtml(it.name[state.lang] || it.name['zh-TW'])} ×${it.qty}`).join('、')}
          </div>
          <div class="record-actions">
            <button class="btn btn-outline btn-sm" data-rec-copy-order="${o.id}">📋 ${t.common.copyLine}</button>
            <button class="btn btn-outline btn-sm" data-rec-png-order="${o.id}">🖼️ PNG</button>
          </div>
        </div>
      `).join('');

    const resHtml = state.reservations.length === 0
      ? `<p style="color:var(--text-muted);text-align:center;padding:28px 0;">${t.records.emptyRes}</p>`
      : state.reservations.map((r) => `
        <div class="record-card" style="${r.status === 'cancelled' ? 'opacity:0.55;' : ''}">
          <div class="record-card-head">
            <div>
              <div class="voucher-code" style="font-size:0.95rem;">${r.id}</div>
              <div style="font-size:0.84rem;color:var(--text-washi);margin-top:2px;">📅 ${r.date} ${r.time} ・ ${r.guests}${t.common.guestsUnit}</div>
            </div>
            <span class="badge ${r.status === 'cancelled' ? 'badge-allergen' : 'badge-veg'}">
              ${r.status === 'cancelled' ? t.records.cancelledBadge : t.records.activeBadge}
            </span>
          </div>
          <div style="font-size:0.82rem;color:var(--text-muted);">
            ${escapeHtml(r.zoneName[state.lang] || r.zoneName['zh-TW'])} ・ ${escapeHtml(r.name)} (${escapeHtml(r.phone)})
          </div>
          <div class="record-actions">
            <button class="btn btn-outline btn-sm" data-rec-copy-res="${r.id}">📋 ${t.common.copyLine}</button>
            <button class="btn btn-outline btn-sm" data-rec-png-res="${r.id}">🖼️ PNG</button>
            ${r.status !== 'cancelled' ? `<button class="btn btn-danger btn-sm" data-rec-cancel-res="${r.id}">${t.records.cancelRes}</button>` : ''}
          </div>
        </div>
      `).join('');

    openGlobalModal(`
      <div class="modal-header">
        <h3 class="serif" style="font-size:1.25rem;">📜 ${t.records.title}</h3>
        <button class="close-btn" id="modal-close-x">✕</button>
      </div>
      <div class="modal-body">
        <div class="records-tabs">
          <button class="cat-tab ${state.recordsTab === 'orders' ? 'active' : ''}" id="tab-rec-orders">${t.records.ordersTab} (${state.orders.length})</button>
          <button class="cat-tab ${state.recordsTab === 'reservations' ? 'active' : ''}" id="tab-rec-res">${t.records.resTab} (${state.reservations.length})</button>
        </div>
        ${state.recordsTab === 'orders' ? ordersHtml : resHtml}
      </div>
      <div class="modal-footer" style="justify-content:space-between;">
        <button class="btn btn-ghost btn-sm" id="btn-reset-demo" style="color:var(--text-muted);">↺ ${t.common.resetDemo}</button>
        <button class="btn btn-outline btn-sm" id="modal-close-foot">${t.common.close}</button>
      </div>
    `);

    document.getElementById('modal-close-x').addEventListener('click', closeGlobalModal);
    document.getElementById('modal-close-foot').addEventListener('click', closeGlobalModal);
    document.getElementById('tab-rec-orders').addEventListener('click', () => openRecordsModal('orders'));
    document.getElementById('tab-rec-res').addEventListener('click', () => openRecordsModal('reservations'));
    document.getElementById('btn-reset-demo').addEventListener('click', resetDemoData);

    document.querySelectorAll('[data-rec-copy-order]').forEach((b) => {
      b.addEventListener('click', () => {
        const o = state.orders.find((x) => x.id === b.getAttribute('data-rec-copy-order'));
        if (o) copyText(buildOrderLineText(o, state.lang));
      });
    });
    document.querySelectorAll('[data-rec-png-order]').forEach((b) => {
      b.addEventListener('click', () => {
        const o = state.orders.find((x) => x.id === b.getAttribute('data-rec-png-order'));
        if (o) window.TomoshibiVoucher.downloadOrderPNG(o, state.lang);
      });
    });
    document.querySelectorAll('[data-rec-copy-res]').forEach((b) => {
      b.addEventListener('click', () => {
        const r = state.reservations.find((x) => x.id === b.getAttribute('data-rec-copy-res'));
        if (r) copyText(buildReservationLineText(r, state.lang));
      });
    });
    document.querySelectorAll('[data-rec-png-res]').forEach((b) => {
      b.addEventListener('click', () => {
        const r = state.reservations.find((x) => x.id === b.getAttribute('data-rec-png-res'));
        if (r) window.TomoshibiVoucher.downloadReservationPNG(r, state.lang);
      });
    });
    document.querySelectorAll('[data-rec-cancel-res]').forEach((b) => {
      b.addEventListener('click', () => cancelReservation(b.getAttribute('data-rec-cancel-res')));
    });
  }

  // Lightbox
  function openLightbox(src, caption = '') {
    const bg = document.getElementById('lightbox-backdrop');
    const img = document.getElementById('lightbox-img');
    const cap = document.getElementById('lightbox-caption');
    if (!bg || !img) return;
    img.src = src;
    img.alt = caption;
    cap.textContent = caption;
    bg.classList.add('open');
  }

  // Floating Subtle Binchotan Ember Particles
  function initEmberParticles() {
    let canvas = document.getElementById('ember-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'ember-canvas';
      document.body.prepend(canvas);
    }
    const ctx = canvas.getContext('2d');
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const count = Math.min(28, Math.floor(w / 50));
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1 + Math.random() * 2.1,
      vy: -(0.18 + Math.random() * 0.42),
      vx: (Math.random() - 0.5) * 0.25,
      alpha: 0.15 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2
    }));

    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    });

    function loop() {
      ctx.clearRect(0, 0, w, h);
      particles.forEach((p) => {
        p.y += p.vy;
        p.phase += 0.02;
        p.x += p.vx + Math.sin(p.phase) * 0.18;
        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        const glowAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.phase * 1.5));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(240, 155, 68, ${glowAlpha.toFixed(3)})`;
        ctx.fill();
      });
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  function initScrollReveal() {
    const header = document.getElementById('site-header');
    window.addEventListener('scroll', () => {
      if (header) header.classList.toggle('scrolled', window.scrollY > 24);
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
    return observer;
  }

  function init() {
    loadState();
    document.documentElement.lang = state.lang;
    renderShell();
    initEmberParticles();
    initScrollReveal();

    // Global delegated lightbox listener
    document.addEventListener('click', (e) => {
      const target = e.target.closest('[data-lightbox-src]');
      if (target) {
        openLightbox(target.getAttribute('data-lightbox-src'), target.getAttribute('data-lightbox-cap') || '');
      }
    });
  }

  return {
    init,
    onUpdate,
    getState: () => state,
    getOpenStatus,
    getItemStock,
    addToCart,
    openCustomizeModal,
    openCartDrawer,
    openRecordsModal,
    openLightbox,
    addReservation,
    buildReservationLineText,
    copyText,
    showToast,
    escapeHtml,
    resetDemoData
  };
})();
