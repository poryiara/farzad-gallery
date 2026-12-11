/* ============================================================
   FARZAD GALLERY — Core: state, pricing, router, cart, auth
   ============================================================ */
(function () {
  'use strict';

  const DB_KEY = 'fg_db_v4';
  const DB_VERSION = 4;

  /* ---------- helpers ---------- */
  const faDigits = (s) => String(s).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const fa = (n) => {
    if (n === null || n === undefined || isNaN(n)) return '—';
    return Number(n).toLocaleString('fa-IR', { maximumFractionDigits: 3 });
  };
  const money = (n) => fa(Math.round(n || 0));
  const num = (n) => Number(n) || 0;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const uid = (p) => (p || 'id') + '_' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
  const nowISO = () => new Date().toISOString();
  const dateFa = (iso) => {
    try { return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(new Date(iso)); }
    catch (e) { return '—'; }
  };
  const dateTimeFa = (iso) => {
    try {
      return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));
    } catch (e) { return '—'; }
  };
  const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString();
  const escapeHTML = (s) => String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const qs = (s, el) => (el || document).querySelector(s);
  const qsa = (s, el) => Array.from((el || document).querySelectorAll(s));

  /* ---------- state ---------- */
  let DB = null;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function normalizeDB() {
    if (!DB || !Array.isArray(DB.products)) return false;
    let changed = false;
    (window.FG_SEED.products || []).forEach((sp) => {
      if (!DB.products.some((p) => p.id === sp.id)) { DB.products.push(clone(sp)); changed = true; }
    });
    const IMG_FIX = { 'img/p2190.png': 'img/p2190.jpg', 'img/p2194.png': 'img/p2194.jpg', 'img/p2288.png': 'img/p2288.jpg' };
    const fixImg = (src) => IMG_FIX[src] || src;
    DB.products.forEach((p) => {
      const n = faDigits(p.name || '');
      if (n !== p.name) { p.name = n; changed = true; }
      if (Array.isArray(p.images)) {
        p.images = p.images.map((src) => { const f = fixImg(src); if (f !== src) changed = true; return f; });
      }
    });
    (DB.posts || []).forEach((post) => {
      const f = fixImg(post.image);
      if (f !== post.image) { post.image = f; changed = true; }
    });
    return changed;
  }

  function loadDB() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.__v === DB_VERSION) { DB = parsed; if (normalizeDB()) save(); return; }
      }
    } catch (e) { /* ignore */ }
    DB = clone(window.FG_SEED);
    DB.__v = DB_VERSION;
    normalizeDB();
    save();
  }
  function save() {
    try { localStorage.setItem(DB_KEY, JSON.stringify(DB)); } catch (e) { console.warn('save failed', e); }
  }
  function resetDB() {
    DB = clone(window.FG_SEED); DB.__v = DB_VERSION; save();
  }

  /* ---------- events ---------- */
  const listeners = {};
  function on(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); return () => off(ev, fn); }
  function off(ev, fn) { listeners[ev] = (listeners[ev] || []).filter((f) => f !== fn); }
  function emit(ev, payload) { (listeners[ev] || []).forEach((f) => { try { f(payload); } catch (e) { console.error(e); } }); }

  /* ---------- rates & pricing ---------- */
  const RATE_META = [
    { key: 'gold18', label: 'طلای ۱۸ عیار', unit: 'تومان/گرم' },
    { key: 'gold24', label: 'طلای ۲۴ عیار', unit: 'تومان/گرم' },
    { key: 'ounce', label: 'انس جهانی طلا', unit: 'دلار' },
    { key: 'coinFull', label: 'تمام سکه طرح جدید', unit: 'تومان' },
    { key: 'coinOld', label: 'سکه طرح قدیم', unit: 'تومان' },
    { key: 'coinHalf', label: 'نیم سکه', unit: 'تومان' },
    { key: 'coinQuarter', label: 'ربع سکه', unit: 'تومان' },
    { key: 'coinGram', label: 'سکه گرمی', unit: 'تومان' },
    { key: 'silver', label: 'نقره ۹۹۹', unit: 'تومان/گرم' },
  ];
  const rate = (key) => num(DB.rates[key]);

  function priceOf(product, weight, goldRate) {
    const r = num(goldRate || DB.rates.gold18);
    const w = num(weight);
    const gold = r * w;
    const wage = gold * (num(product.wage) / 100);
    const profit = (gold + wage) * (num(product.profit) / 100);
    const tax = (gold + wage + profit) * (num(product.tax != null ? product.tax : DB.settings.taxPct) / 100);
    const total = gold + wage + profit + tax;
    return Math.round(total / 1000) * 1000;
  }
  function breakdownOf(product, weight, goldRate) {
    const r = num(goldRate || DB.rates.gold18);
    const w = num(weight);
    const gold = r * w;
    const wage = gold * (num(product.wage) / 100);
    const profit = (gold + wage) * (num(product.profit) / 100);
    const tax = (gold + wage + profit) * (num(product.tax != null ? product.tax : DB.settings.taxPct) / 100);
    const total = Math.round((gold + wage + profit + tax) / 1000) * 1000;
    return { gold, wage, profit, tax, total, rate: r, weight: w };
  }

  /* ---------- products ---------- */
  const products = () => DB.products;
  const productById = (id) => DB.products.find((p) => String(p.id) === String(id));
  const categoryById = (id) => DB.categories.find((c) => c.id === id);
  const categoryName = (id) => (categoryById(id) || {}).name || '';
  const minWeight = (p) => Math.min(...p.weights.map((w) => w.w));
  const productPriceFrom = (p) => priceOf(p, minWeight(p));
  const productMainWeight = (p) => p.weights[0] ? p.weights[0].w : 0;
  const inStock = (p) => p.weights.some((w) => num(w.stock) > 0);

  /* ---------- cart ---------- */
  const LOCK_MS = 10 * 60 * 1000;
  const cart = {
    items() { return DB.cart; },
    keyOf(it) { return it.productId + '@' + it.weight; },
    add(productId, weight, qty) {
      const p = productById(productId);
      if (!p) return { ok: false, msg: 'محصول یافت نشد' };
      const w = p.weights.find((x) => Number(x.w) === Number(weight)) || p.weights[0];
      if (!w || num(w.stock) <= 0) return { ok: false, msg: 'این وزن موجود نیست' };
      qty = Math.max(1, num(qty) || 1);
      const key = cart.keyOf({ productId, weight: w.w });
      const existing = DB.cart.find((it) => cart.keyOf(it) === key);
      if (existing) { existing.qty += qty; existing.addedAt = nowISO(); }
      else {
        DB.cart.push({ productId: p.id, weight: w.w, qty, addedAt: nowISO() });
      }
      save(); emit('cart');
      return { ok: true };
    },
    setQty(key, qty) {
      const it = DB.cart.find((x) => cart.keyOf(x) === key);
      if (!it) return;
      it.qty = Math.max(1, num(qty) || 1);
      save(); emit('cart');
    },
    remove(key) { DB.cart = DB.cart.filter((x) => cart.keyOf(x) !== key); save(); emit('cart'); },
    clear() { DB.cart = []; save(); emit('cart'); },
    count() { return DB.cart.reduce((s, it) => s + it.qty, 0); },
    total() {
      return DB.cart.reduce((s, it) => {
        const p = productById(it.productId); if (!p) return s;
        return s + priceOf(p, it.weight) * it.qty;
      }, 0);
    },
    remaining(it) { return Math.max(0, LOCK_MS - (Date.now() - new Date(it.addedAt).getTime())); },
    expired(it) { return cart.remaining(it) <= 0; },
    validate() {
      let removed = 0;
      DB.cart = DB.cart.filter((it) => {
        if (cart.expired(it)) { removed++; return false; }
        return true;
      });
      if (removed) { save(); emit('cart'); }
      return removed;
    },
  };

  /* ---------- wishlist ---------- */
  const wishlist = {
    ids() { return DB.wishlist; },
    has(id) { return DB.wishlist.some((x) => String(x) === String(id)); },
    toggle(id) {
      if (wishlist.has(id)) DB.wishlist = DB.wishlist.filter((x) => String(x) !== String(id));
      else DB.wishlist.push(id);
      save(); emit('wishlist');
      return wishlist.has(id);
    },
  };

  /* ---------- coupons ---------- */
  function findCoupon(code) {
    const c = DB.coupons.find((x) => x.code.toLowerCase() === String(code || '').trim().toLowerCase());
    if (!c || !c.active) return null;
    if (c.expiresAt && new Date(c.expiresAt) < new Date()) return null;
    return c;
  }
  function couponDiscount(coupon, subtotal) {
    if (!coupon) return 0;
    if (subtotal < num(coupon.minTotal)) return 0;
    return coupon.type === 'pct' ? Math.round(subtotal * num(coupon.value) / 100) : num(coupon.value);
  }

  /* ---------- orders ---------- */
  const ORDER_STATUS = {
    pending: { label: 'در انتظار پرداخت', color: 'amber', step: 0 },
    paid: { label: 'پرداخت شده', color: 'green', step: 1 },
    processing: { label: 'در حال آماده‌سازی', color: 'gold', step: 2 },
    shipped: { label: 'ارسال شده', color: 'gold', step: 3 },
    delivered: { label: 'تحویل داده شده', color: 'green', step: 4 },
    canceled: { label: 'لغو شده', color: 'red', step: -1 },
  };
  function nextOrderCode() {
    const n = DB.orders.reduce((m, o) => Math.max(m, num(String(o.code).replace(/\D/g, ''))), 1000) + 1;
    return 'FG-' + n;
  }
  function createOrder({ customer, items, subtotal, discount, shipping, coupon, note, payment }) {
    const code = nextOrderCode();
    const order = {
      id: uid('ord'),
      code,
      customer,
      items: items.map((it) => {
        const p = productById(it.productId);
        return {
          productId: it.productId, name: p ? p.name : 'محصول', image: p ? p.images[0] : '',
          weight: it.weight, qty: it.qty, unitPrice: p ? priceOf(p, it.weight) : 0,
        };
      }),
      subtotal, discount: discount || 0, shipping: shipping || 0,
      total: Math.max(0, subtotal - (discount || 0) + (shipping || 0)),
      coupon: coupon || null,
      note: note || '', payment: payment || 'online',
      status: 'paid',
      createdAt: nowISO(),
      timeline: [
        { status: 'pending', at: nowISO(), note: 'سفارش ثبت شد' },
        { status: 'paid', at: nowISO(), note: 'پرداخت با موفقیت انجام شد' },
      ],
    };
    DB.orders.unshift(order);
    // decrement stock
    order.items.forEach((it) => {
      const p = productById(it.productId);
      if (p) { const w = p.weights.find((x) => Number(x.w) === Number(it.weight)); if (w) w.stock = Math.max(0, num(w.stock) - it.qty); }
    });
    // upsert customer
    if (customer && customer.phone) {
      let c = DB.customers.find((x) => x.phone === customer.phone);
      if (!c) {
        c = { id: uid('cus'), name: customer.name, phone: customer.phone, email: customer.email || '', address: customer.address || '', city: customer.city || '', joinedAt: nowISO(), orders: 0, totalSpent: 0 };
        DB.customers.unshift(c);
      }
      c.orders = num(c.orders) + 1;
      c.totalSpent = num(c.totalSpent) + order.total;
    }
    save(); emit('orders'); emit('cart');
    return order;
  }
  function orderByCode(code) {
    return DB.orders.find((o) => String(o.code).toLowerCase() === String(code || '').trim().toLowerCase());
  }
  function updateOrderStatus(id, status, note) {
    const o = DB.orders.find((x) => x.id === id || x.code === id);
    if (!o) return;
    o.status = status;
    o.timeline.push({ status, at: nowISO(), note: note || (ORDER_STATUS[status] || {}).label || '' });
    save(); emit('orders');
  }

  /* ---------- auth (storefront, mock) ---------- */
  const auth = {
    user() { return DB.user; },
    login(name, phone) {
      DB.user = { name, phone, loggedAt: nowISO() };
      save(); emit('auth');
    },
    logout() { DB.user = null; save(); emit('auth'); },
  };

  /* ---------- admin auth ---------- */
  const adminAuth = {
    loggedIn() { try { return sessionStorage.getItem('fg_admin') === '1'; } catch (e) { return false; } },
    login(user, pass) {
      if (user === DB.admin.user && pass === DB.admin.pass) {
        try { sessionStorage.setItem('fg_admin', '1'); } catch (e) {}
        return true;
      }
      return false;
    },
    logout() { try { sessionStorage.removeItem('fg_admin'); } catch (e) {} },
  };

  /* ---------- live rate simulation ---------- */
  let simTimer = null;
  function startSimulation() {
    if (simTimer) return;
    simTimer = setInterval(() => {
      if (!DB.settings.liveSim) return;
      const drift = (Math.random() - 0.48) * 0.0016; // slight upward bias
      const g = DB.rates.gold18;
      const deltas = DB.rates.deltas || (DB.rates.deltas = {});
      const keys = ['gold18', 'gold24', 'coinFull', 'coinOld', 'coinHalf', 'coinQuarter', 'coinGram', 'silver'];
      const before = {};
      keys.forEach((k) => { before[k] = num(DB.rates[k]); });
      DB.rates.gold18 = Math.max(1000, Math.round(g * (1 + drift) / 1000) * 1000);
      DB.rates.gold24 = Math.round(DB.rates.gold18 * (24 / 18) / 1000) * 1000;
      DB.rates.coinFull = Math.round(DB.rates.coinFull * (1 + drift * 0.7) / 1e6) * 1e6;
      DB.rates.coinHalf = Math.round(DB.rates.coinHalf * (1 + drift * 0.65) / 1e5) * 1e5;
      DB.rates.coinQuarter = Math.round(DB.rates.coinQuarter * (1 + drift * 0.6) / 1e5) * 1e5;
      DB.rates.coinGram = Math.round(DB.rates.coinGram * (1 + drift * 0.55) / 1e5) * 1e5;
      DB.rates.coinOld = Math.round(DB.rates.coinOld * (1 + drift * 0.6) / 1e6) * 1e6;
      DB.rates.silver = Math.max(1000, Math.round(DB.rates.silver * (1 + drift * 0.5)));
      keys.forEach((k) => {
        const a = before[k], b = num(DB.rates[k]);
        if (a) deltas[k] = Math.round(((b - a) / a) * 10000) / 100;
      });
      DB.rates.updatedAt = nowISO();
      const hist = DB.rates.history;
      hist.push({ t: nowISO(), v: DB.rates.gold18 });
      if (hist.length > 90) hist.shift();
      save(); emit('rates');
    }, 9000);
  }

  /* ---------- router ---------- */
  const routes = [];
  function page(pattern, fn) { routes.push({ parts: pattern.split('/').filter(Boolean), fn, pattern }); }
  function currentPath() {
    let h = location.hash.replace(/^#/, '');
    if (!h) h = '/';
    return h.split('?')[0];
  }
  function matchRoute(path) {
    const seg = path.split('/').filter(Boolean);
    for (const r of routes) {
      if (r.parts.length !== seg.length) continue;
      const params = {};
      let ok = true;
      for (let i = 0; i < r.parts.length; i++) {
        if (r.parts[i][0] === ':') params[r.parts[i].slice(1)] = decodeURIComponent(seg[i]);
        else if (r.parts[i] !== seg[i]) { ok = false; break; }
      }
      if (ok) return { route: r, params };
    }
    return null;
  }
  function render() {
    const path = currentPath();
    const m = matchRoute(path);
    const view = qs('#view');
    if (!view) return;
    if (!m) {
      view.innerHTML = '<div class="container section"><div class="empty-state"><div class="ico">۴۰۴</div><h2>صفحه پیدا نشد</h2><p class="muted" style="margin-top:8px">آدرس مورد نظر وجود ندارد.</p><a class="btn btn-gold" style="margin-top:20px" href="#/">بازگشت به خانه</a></div></div>';
      return;
    }
    document.body.dataset.page = m.route.pattern;
    try {
      m.route.fn(view, m.params, path);
    } catch (e) {
      console.error(e);
      view.innerHTML = '<div class="container section"><div class="empty-state"><h2>خطایی رخ داد</h2><p class="muted">' + escapeHTML(e.message) + '</p></div></div>';
    }
    // nav active state
    qsa('.nav a, .mobile-nav a').forEach((a) => {
      const href = a.getAttribute('href') || '';
      const active = href === '#' + path || (href !== '#/' && path.startsWith(href.replace('#', '')));
      a.classList.toggle('active', active);
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
    initReveal();
    emit('route', path);
  }
  function go(path) { location.hash = path; }
  function startRouter() {
    window.addEventListener('hashchange', render);
    render();
  }

  /* ---------- reveal ---------- */
  let revealObserver = null;
  function initReveal() {
    if (!('IntersectionObserver' in window)) { qsa('.reveal').forEach((el) => el.classList.add('in')); return; }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); revealObserver.unobserve(e.target); } });
      }, { threshold: 0.12 });
    }
    qsa('.reveal:not(.in)').forEach((el) => revealObserver.observe(el));
  }

  /* ---------- misc ---------- */
  function scrollToSel(sel) {
    const el = qs(sel);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function stars(rating, size) {
    const s = size || 12;
    let html = '<span class="stars" style="display:inline-flex;gap:2px;color:#e0a84f">';
    for (let i = 1; i <= 5; i++) {
      html += '<svg style="width:' + s + 'px;height:' + s + 'px;fill:' + (i <= Math.round(rating) ? '#e0a84f' : 'rgba(255,255,255,.14)') + '" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
    }
    return html + '</span>';
  }

  /* ---------- export ---------- */
  const FG = {
    get DB() { return DB; },
    save, resetDB, loadDB,
    fa, faDigits, money, num, clamp, uid, nowISO, dateFa, dateTimeFa, daysAgo, escapeHTML, qs, qsa,
    on, off, emit,
    rates: { meta: RATE_META, get: rate },
    priceOf, breakdownOf,
    products, productById, categoryById, categoryName, minWeight, productPriceFrom, productMainWeight, inStock,
    cart, wishlist,
    findCoupon, couponDiscount,
    orders: { all: () => DB.orders, create: createOrder, byCode: orderByCode, updateStatus: updateOrderStatus, STATUS: ORDER_STATUS, nextCode: nextOrderCode },
    auth, adminAuth,
    startSimulation, startRouter, page, go, render, currentPath,
    initReveal, scrollToSel, stars,
    settings: () => DB.settings,
  };

  window.FG = FG;
})();
