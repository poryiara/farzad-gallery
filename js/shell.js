/* ============================================================
   FARZAD GALLERY — shell: header, ticker, footer, drawer, search
   ============================================================ */
(function () {
  'use strict';
  const FG = window.FG, UI = window.FGUI;
  const { icon, toast, money, fa } = { ...UI, money: FG.money, fa: FG.fa };
  let prevRates = null;

  const NAV = [
    ['#/', 'خانه'], ['#/shop', 'فروشگاه'], ['#/rates', 'نرخ لحظه‌ای'],
    ['#/calc', 'محاسبه‌گر'], ['#/blog', 'وبلاگ'], ['#/about', 'درباره ما'], ['#/contact', 'تماس'],
  ];

  function logoHTML() {
    return '<a href="#/" class="logo" aria-label="فرزاد گالری">' + '<img src="img/logo.png" class="logo-img" alt="">' + '<span class="logo-txt"><span class="fa">فرزاد گالری</span><span class="en">Farzad Gallery</span></span></a>';
  }

  function topbarHTML() {
    const s = FG.settings();
    return '<div class="topbar"><div class="container">' +
      '<a href="tel:' + s.phone + '" class="flex" style="gap:7px">' + icon('phone', 13) + '<span>' + FG.faDigits(s.phone) + '</span></a>' +
      '<span class="ship">' + icon('truck', 14) + ' ارسال رایگان برای سفارش‌های بالای ' + FG.money(s.freeShipMin) + ' تومان</span>' +
      '<div class="links"><a href="#/faq">راهنمای خرید</a><a href="#/track">رهگیری سفارش</a><a href="#/contact">تماس با ما</a></div>' +
      '</div></div>';
  }

  function headerHTML() {
    return '<header class="site-header" id="siteHeader"><div class="container header-inner">' +
      logoHTML() +
      '<nav class="nav">' + NAV.map(([h, t]) => '<a href="' + h + '">' + t + '</a>').join('') + '</nav>' +
      '<div class="header-actions">' +
        '<button class="icon-btn" id="searchBtn" aria-label="جستجو">' + icon('search') + '</button>' +
        '<a class="icon-btn" href="#/account" aria-label="حساب کاربری">' + icon('user') + '</a>' +
        '<a class="icon-btn" href="#/account?tab=wishlist" aria-label="علاقه‌مندی‌ها">' + icon('heart') + '<span class="count" id="wishCount" style="display:none">۰</span></a>' +
        '<span class="sep"></span>' +
        '<button class="icon-btn" id="cartBtn" aria-label="سبد خرید">' + icon('cart') + '<span class="count" id="cartCount" style="display:none">۰</span></button>' +
        '<button class="icon-btn menu-btn" id="menuBtn" aria-label="منو" style="margin-right:4px">' + icon('menu') + '</button>' +
      '</div>' +
    '</div></header>' +
    '<div class="mobile-nav" id="mobileNav"><div class="panel">' +
      '<div class="flex between" style="margin-bottom:18px">' + logoHTML() + '<button class="modal-close" id="menuClose">' + icon('close', 16) + '</button></div>' +
      NAV.map(([h, t]) => '<a href="' + h + '">' + t + '</a>').join('') +
      '<a href="#/account">حساب کاربری</a><a href="#/track">رهگیری سفارش</a>' +
      '<div style="margin-top:auto;padding-top:20px"><a class="btn btn-gold btn-block" href="#/shop">مشاهده مجموعه</a></div>' +
    '</div></div>';
  }

  function tickerHTML() {
    const rates = FG.DB.rates;
    const items = FG.rates.meta.filter((m) => m.key !== 'ounce');
    const one = items.map((m) => {
      const d = deltaOf(m.key);
      return '<div class="tick"><span class="t-label">' + m.label + '</span>' +
        '<span class="t-price" data-tick="' + m.key + '"><b>' + money(rates[m.key]) + '</b> <small style="color:var(--muted3)">' + (m.key === 'silver' ? 'تومان' : '') + '</small></span>' +
        '<span class="delta ' + (d >= 0 ? 'up' : 'down') + '" data-tick-d="' + m.key + '">' + (d >= 0 ? '▲' : '▼') + ' ' + fa(Math.abs(d).toFixed(2)) + '٪</span></div>';
    }).join('');
    return '<div class="ticker" id="ticker"><div class="ticker-track">' + one + one + '</div></div>';
  }

  function deltaOf(key) {
    if (!prevRates) return Number((FG.DB.rates.deltas || {})[key]) || 0;
    const a = Number(prevRates[key]) || 0, b = Number(FG.DB.rates[key]) || 0;
    if (!a) return 0;
    return ((b - a) / a) * 100;
  }

  function footerHTML() {
    const s = FG.settings();
    return '<footer class="site-footer"><div class="container">' +
      '<div class="footer-main">' +
        '<div class="footer-brand">' + logoHTML() +
          '<p>' + FG.escapeHTML(s.about) + '</p>' +
          '<div class="footer-social">' +
            '<a href="#" aria-label="اینستاگرام">' + icon('instagram', 17) + '</a>' +
            '<a href="#" aria-label="تلگرام">' + icon('telegram', 17) + '</a>' +
            '<a href="https://wa.me/' + s.whatsapp + '" aria-label="واتساپ">' + icon('whatsapp', 17) + '</a>' +
          '</div>' +
        '</div>' +
        '<div class="footer-col"><h5>دسترسی سریع</h5>' +
          '<a href="#/shop">فروشگاه</a><a href="#/rates">نرخ لحظه‌ای طلا</a><a href="#/calc">محاسبه‌گر قیمت</a><a href="#/track">رهگیری سفارش</a><a href="#/faq">سوالات متداول</a><a href="#/blog">وبلاگ</a>' +
        '</div>' +
        '<div class="footer-col"><h5>دسته‌بندی‌ها</h5>' +
          '<a href="#/shop/women">طلا زنانه</a><a href="#/shop/men">طلا مردانه</a><a href="#/shop/kids">طلا کودکانه</a><a href="#/shop">همه محصولات</a><a href="#/about">درباره فرزاد گالری</a>' +
        '</div>' +
        '<div class="footer-col"><h5>اطلاعات تماس</h5>' +
          '<div class="fitem">' + icon('pin', 15) + '<span>' + FG.escapeHTML(s.address) + '</span></div>' +
          '<a href="tel:' + s.phone + '">' + icon('phone', 15) + '<span>' + FG.faDigits(s.phone) + '</span></a>' +
          '<a href="mailto:' + s.email + '">' + icon('mail', 15) + '<span>' + s.email + '</span></a>' +
          '<div class="fitem">' + icon('clock', 15) + '<span>' + FG.escapeHTML(s.workHours) + '</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="footer-bottom"><span>© ۱۴۰۵ فرزاد گالری — تمام حقوق محفوظ است.</span>' +
        '<div class="pay"><span class="pay-chip">پرداخت امن</span><span class="pay-chip">درگاه بانکی</span><span class="pay-chip">ضمانت اصالت</span></div>' +
      '</div>' +
    '</div></footer>';
  }

  function searchHTML() {
    return '<div class="search-overlay" id="searchOverlay"><div class="search-box">' +
      '<div class="search-input-wrap">' + icon('search') +
        '<input id="searchInput" type="text" placeholder="جستجوی محصول، دسته‌بندی یا کد…" autocomplete="off">' +
      '</div>' +
      '<div class="search-results" id="searchResults"></div>' +
      '<div class="search-hint">برای بستن <kbd>Esc</kbd> را بزنید</div>' +
    '</div></div>';
  }

  function drawerHTML() {
    return '<div class="overlay" id="cartOverlay"></div>' +
    '<aside class="drawer" id="cartDrawer" aria-label="سبد خرید">' +
      '<div class="drawer-head"><h3>' + icon('cart', 18) + ' سبد خرید <span class="badge badge-gold" id="drawerCount">۰</span></h3>' +
        '<button class="modal-close" id="cartClose">' + icon('close', 16) + '</button></div>' +
      '<div class="drawer-body" id="drawerBody"></div>' +
      '<div class="drawer-foot" id="drawerFoot"></div>' +
    '</aside>';
  }

  function cartLineHTML(it) {
    const p = FG.productById(it.productId);
    if (!p) return '';
    const price = FG.priceOf(p, it.weight) * it.qty;
    const key = it.productId + '@' + it.weight;
    const rem = FG.cart.remaining(it);
    const mm = Math.floor(rem / 60000), ss = Math.floor((rem % 60000) / 1000);
    return '<div class="cart-item" data-line="' + key + '" style="grid-template-columns:64px 1fr;padding:12px">' +
      '<div class="ci-img" style="width:64px;height:64px"><img src="' + p.images[0] + '" alt=""></div>' +
      '<div><div class="ci-name" style="font-size:12px">' + FG.escapeHTML(p.name) + '</div>' +
        '<div class="ci-meta"><span>' + fa(it.weight) + ' گرم</span><span>' + fa(it.qty) + ' عدد</span>' +
        '<span class="lock ' + (rem < 120000 ? 'urgent' : '') + '" data-countdown="' + key + '">' + icon('clock', 12) + ' <span>' + fa(String(mm).padStart(2, '0')) + ':' + fa(String(ss).padStart(2, '0')) + '</span></span></div>' +
        '<div class="flex between" style="margin-top:6px"><span class="ci-price" style="font-size:12px">' + money(price) + ' <small class="muted">تومان</small></span>' +
        '<button class="ci-remove" data-remove="' + key + '">' + icon('trash', 12) + ' حذف</button></div>' +
      '</div></div>';
  }

  function renderDrawer() {
    const body = document.getElementById('drawerBody');
    const foot = document.getElementById('drawerFoot');
    if (!body) return;
    const items = FG.cart.items();
    document.getElementById('drawerCount').textContent = fa(FG.cart.count());
    if (!items.length) {
      body.innerHTML = '<div style="text-align:center;padding:60px 10px;color:var(--muted)">' +
        '<div style="width:64px;height:64px;margin:0 auto 16px;border-radius:50%;background:rgba(212,175,55,.07);display:grid;place-items:center;color:var(--gold)">' + icon('cart', 28) + '</div>' +
        '<p style="font-size:13px">سبد خرید شما خالی است</p>' +
        '<a href="#/shop" class="btn btn-ghost btn-sm" style="margin-top:18px">مشاهده محصولات</a></div>';
      foot.innerHTML = '';
      return;
    }
    body.innerHTML = items.map(cartLineHTML).join('');
    const sub = FG.cart.total();
    foot.innerHTML = '<div class="sum-row"><span>جمع سبد خرید</span><span class="v">' + money(sub) + ' تومان</span></div>' +
      '<div class="small" style="color:var(--amber);display:flex;align-items:center;gap:6px;margin:8px 0 14px">' + icon('clock', 13) + ' قیمت‌ها به مدت ۱۰ دقیقه قفل می‌شوند</div>' +
      '<div class="flex" style="gap:10px"><a href="#/cart" class="btn btn-dark" style="flex:1" data-cart-close>سبد خرید</a>' +
      '<a href="#/checkout" class="btn btn-gold" style="flex:1" data-cart-close>تسویه حساب</a></div>';
    body.querySelectorAll('[data-remove]').forEach((b) => b.onclick = () => { FG.cart.remove(b.dataset.remove); });
    foot.querySelectorAll('[data-cart-close]').forEach((a) => a.addEventListener('click', closeDrawer));
  }

  function openDrawer() {
    renderDrawer();
    document.getElementById('cartOverlay').classList.add('open');
    document.getElementById('cartDrawer').classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeDrawer() {
    document.getElementById('cartOverlay').classList.remove('open');
    document.getElementById('cartDrawer').classList.remove('open');
    document.body.style.overflow = '';
  }

  function updateBadges() {
    const c = document.getElementById('cartCount');
    if (c) { c.textContent = fa(FG.cart.count()); c.style.display = FG.cart.count() ? 'grid' : 'none'; }
    const tc = document.getElementById('tabCartCount');
    if (tc) { tc.textContent = fa(FG.cart.count()); tc.style.display = FG.cart.count() ? 'grid' : 'none'; }
    const w = document.getElementById('wishCount');
    if (w) { w.textContent = fa(FG.wishlist.ids().length); w.style.display = FG.wishlist.ids().length ? 'grid' : 'none'; }
  }

  function updateTabbar(path) {
    const p = path || FG.currentPath();
    document.querySelectorAll('#tabbar [data-tab]').forEach((a) => {
      const t = a.dataset.tab;
      const active = t === '/' ? p === '/' : p.startsWith(t);
      a.classList.toggle('active', active);
    });
  }

  function refreshTicker() {
    const items = FG.rates.meta.filter((m) => m.key !== 'ounce');
    items.forEach((m) => {
      document.querySelectorAll('[data-tick="' + m.key + '"] b').forEach((el) => {
        el.textContent = money(FG.DB.rates[m.key]);
        el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
      });
      const d = deltaOf(m.key);
      document.querySelectorAll('[data-tick-d="' + m.key + '"]').forEach((el) => {
        el.className = 'delta ' + (d >= 0 ? 'up' : 'down');
        el.textContent = (d >= 0 ? '▲' : '▼') + ' ' + fa(Math.abs(d).toFixed(2)) + '٪';
      });
    });
  }

  /* ---------- search ---------- */
  function openSearch() {
    const ov = document.getElementById('searchOverlay');
    ov.classList.add('open');
    document.body.style.overflow = 'hidden';
    const inp = document.getElementById('searchInput');
    inp.value = ''; renderSearch('');
    setTimeout(() => inp.focus(), 60);
    inp.oninput = () => renderSearch(inp.value);
    inp.onkeydown = (e) => { if (e.key === 'Enter') { location.hash = '#/shop?q=' + encodeURIComponent(inp.value); closeSearch(); } };
  }
  function closeSearch() {
    document.getElementById('searchOverlay').classList.remove('open');
    document.body.style.overflow = '';
  }
  function renderSearch(q) {
    const box = document.getElementById('searchResults');
    q = (q || '').trim();
    if (!q) {
      box.innerHTML = '<div class="search-hint" style="margin-top:30px">نام محصول، کد یا دسته‌بندی را تایپ کنید…</div>';
      return;
    }
    const list = FG.products().filter((p) => (p.name + ' ' + p.code + ' ' + (FG.categoryName(p.cat))).toLowerCase().includes(q.toLowerCase())).slice(0, 7);
    if (!list.length) {
      box.innerHTML = '<div class="search-hint" style="margin-top:30px">نتیجه‌ای یافت نشد</div>';
      return;
    }
    box.innerHTML = list.map((p) => '<a class="sr-item" href="#/product/' + p.id + '" data-sr>' +
      '<img src="' + p.images[0] + '" alt="">' +
      '<div><div class="sr-name">' + FG.escapeHTML(p.name) + '</div><div class="sr-price">' + money(FG.priceOf(p, FG.minWeight(p))) + ' تومان</div></div></a>').join('');
    box.querySelectorAll('[data-sr]').forEach((a) => a.addEventListener('click', closeSearch));
  }

  /* ---------- mount ---------- */
  function tabbarHTML() {
    return '<nav class="mobile-tabbar" id="tabbar">' +
      '<a href="#/" data-tab="/">' + icon('home') + '<span>خانه</span></a>' +
      '<a href="#/shop" data-tab="/shop">' + icon('grid') + '<span>فروشگاه</span></a>' +
      '<a href="#/rates" data-tab="/rates">' + icon('chart') + '<span>نرخ‌ها</span></a>' +
      '<button id="tabCart">' + icon('cart') + '<span>سبد خرید</span><span class="count" id="tabCartCount" style="display:none">۰</span></button>' +
      '<a href="#/account" data-tab="/account">' + icon('user') + '<span>حساب من</span></a>' +
    '</nav>';
  }

  function mount() {
    const top = document.getElementById('shell-top');
    const bottom = document.getElementById('shell-bottom');
    if (top) top.innerHTML = topbarHTML() + headerHTML() + tickerHTML() + searchHTML();
    if (bottom) bottom.innerHTML = drawerHTML() + tabbarHTML() + footerHTML();
    prevRates = Object.assign({}, FG.DB.rates);

    document.getElementById('cartBtn').onclick = openDrawer;
    document.getElementById('tabCart').onclick = openDrawer;
    document.getElementById('cartClose').onclick = closeDrawer;
    document.getElementById('cartOverlay').onclick = closeDrawer;
    document.getElementById('searchBtn').onclick = openSearch;
    document.getElementById('searchOverlay').addEventListener('click', (e) => { if (e.target.id === 'searchOverlay') closeSearch(); });
    document.getElementById('menuBtn').onclick = () => document.getElementById('mobileNav').classList.add('open');
    document.getElementById('menuClose').onclick = () => document.getElementById('mobileNav').classList.remove('open');
    document.querySelectorAll('#mobileNav a').forEach((a) => a.addEventListener('click', () => document.getElementById('mobileNav').classList.remove('open')));

    window.addEventListener('scroll', () => {
      const h = document.getElementById('siteHeader');
      if (h) h.classList.toggle('scrolled', window.scrollY > 12);
    }, { passive: true });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeSearch(); closeDrawer(); }
      if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
    });

    FG.on('cart', () => { updateBadges(); renderDrawer(); });
    FG.on('wishlist', updateBadges);
    FG.on('route', updateTabbar);
    FG.on('rates', () => {
      refreshTicker();
      const d = deltaOf('gold18');
      prevRates = Object.assign({}, FG.DB.rates);
      // ticker flash uses previous values; keep prevRates for next delta
      void d;
    });
    updateBadges();

    // countdown ticker
    setInterval(() => {
      FG.cart.validate();
      document.querySelectorAll('[data-countdown]').forEach((el) => {
        const key = el.dataset.countdown;
        const it = FG.cart.items().find((x) => x.productId + '@' + x.weight === key);
        if (!it) return;
        const rem = FG.cart.remaining(it);
        const mm = Math.floor(rem / 60000), ss = Math.floor((rem % 60000) / 1000);
        const sp = el.querySelector('span');
        if (sp) sp.textContent = fa(String(mm).padStart(2, '0')) + ':' + fa(String(ss).padStart(2, '0'));
        el.classList.toggle('urgent', rem < 120000);
      });
      if (FG.cart.items().length) renderDrawer();
    }, 1000);
  }

  window.Shell = { mount, openDrawer, closeDrawer, openSearch, updateBadges, refreshTicker, logoHTML, NAV };
})();
