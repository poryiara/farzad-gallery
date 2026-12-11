/* ============================================================
   FARZAD GALLERY — Admin shell, login, dashboard
   ============================================================ */
(function () {
  'use strict';
  const FG = window.FG, UI = window.FGUI;
  const { icon, money, fa } = { ...UI, money: FG.money, fa: FG.fa };

  const NAV_GROUPS = [
    { title: 'فروشگاه', items: [
      ['#/', 'dashboard', 'داشبورد', 'grid'],
      ['#/products', 'products', 'محصولات', 'gem'],
      ['#/orders', 'orders', 'سفارش‌ها', 'receipt'],
      ['#/customers', 'customers', 'مشتریان', 'users'],
    ]},
    { title: 'بازار و فروش', items: [
      ['#/rates', 'rates', 'نرخ طلا', 'chart'],
      ['#/coupons', 'coupons', 'کدهای تخفیف', 'percent'],
    ]},
    { title: 'محتوا', items: [
      ['#/blog', 'blog', 'وبلاگ', 'edit'],
      ['#/reviews', 'reviews', 'دیدگاه‌ها', 'star'],
      ['#/messages', 'messages', 'پیام‌ها', 'mail'],
    ]},
    { title: 'سیستم', items: [
      ['#/reports', 'reports', 'گزارش‌ها', 'chart'],
      ['#/settings', 'settings', 'تنظیمات', 'settings'],
    ]},
  ];
  const TITLES = {};
  NAV_GROUPS.forEach((g) => g.items.forEach((it) => { TITLES[it[1]] = it[2]; }));

  function logoHTML() {
    return '<a href="#/" class="logo">' + '<img src="img/logo.png" class="logo-img" alt="">' + '<span class="logo-txt"><span class="fa">فرزاد گالری</span><span class="en">Admin Panel</span></span></a>';
  }

  function compact(n) {
    n = Number(n) || 0;
    if (n >= 1e9) return fa((n / 1e9).toFixed(1)) + ' میلیارد';
    if (n >= 1e6) return fa((n / 1e6).toFixed(1)) + ' میلیون';
    return money(n);
  }

  /* ---------- login ---------- */
  function renderLogin() {
    const app = document.getElementById('adminApp');
    app.innerHTML = '<div class="adm-login"><div class="adm-login-card">' +
      '<div class="logo" style="justify-content:center"><img src="img/logo.png" class="logo-img" style="height:64px" alt=""><span class="logo-txt"><span class="fa" style="font-size:26px;font-weight:900;background:var(--grad-gold);-webkit-background-clip:text;background-clip:text;color:transparent">فرزاد گالری</span><span class="en" style="font-family:Cormorant Garamond,serif;font-size:9px;letter-spacing:.4em;color:var(--muted2);margin-top:4px">ADMIN PANEL</span></span></div>' +
      '<div class="welcome"><h1>ورود به پنل مدیریت</h1><p>برای مدیریت فروشگاه، وارد حساب خود شوید</p></div>' +
      '<form id="loginForm">' +
        '<div class="field"><label>نام کاربری</label><input class="input" id="loginUser" autocomplete="username" placeholder="admin" required></div>' +
        '<div class="field"><label>رمز عبور</label><input class="input" id="loginPass" type="password" autocomplete="current-password" placeholder="••••••••" required></div>' +
        '<button class="btn btn-gold btn-block" type="submit" style="margin-top:6px">' + icon('lock', 17) + ' ورود به پنل</button>' +
      '</form>' +
      '<div class="hint">نسخه نمایشی — نام کاربری: <b>admin</b> ، رمز عبور: <b>admin123</b></div>' +
    '</div></div>';
    document.getElementById('loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const u = document.getElementById('loginUser').value.trim();
      const p = document.getElementById('loginPass').value;
      if (FG.adminAuth.login(u, p)) { UI.toast('خوش آمدید!', 'ok'); mountShell(); FG.startRouter(); }
      else UI.toast('نام کاربری یا رمز عبور اشتباه است', 'err');
    });
  }

  /* ---------- shell ---------- */
  function navHTML() {
    return NAV_GROUPS.map((g) => '<div class="grp">' + g.title + '</div>' + g.items.map(([href, key, label, ic]) => {
      const unread = key === 'messages' ? FG.DB.messages.filter((m) => !m.read).length : 0;
      return '<a href="' + href + '" data-nav="' + key + '">' + icon(ic, 17) + '<span>' + label + '</span>' +
        (unread ? '<span class="n">' + fa(unread) + '</span>' : '') + '</a>';
    }).join('')).join('');
  }

  function shellHTML() {
    return '<div class="adm-shell">' +
      '<aside class="adm-sidebar" id="admSidebar">' + logoHTML() +
        '<nav class="adm-nav">' + navHTML() + '</nav>' +
        '<div class="adm-side-foot">' +
          '<a href="index.html" target="_blank">' + icon('external', 15) + ' مشاهده سایت</a>' +
          '<a href="#" id="admLogout">' + icon('logout', 15) + ' خروج از حساب</a>' +
        '</div>' +
      '</aside>' +
      '<div class="adm-main">' +
        '<header class="adm-topbar">' +
          '<div class="tb-right">' +
            '<button class="icon-btn adm-menu-btn" id="admMenuBtn">' + icon('menu', 20) + '</button>' +
            '<div><div class="page-title" id="admPageTitle">داشبورد</div><div class="crumb" id="admCrumb">پنل مدیریت / داشبورد</div></div>' +
          '</div>' +
          '<div class="tb-actions">' +
            '<span class="badge badge-gold" style="margin-left:4px">نسخه دمو</span>' +
            '<div class="adm-search">' + icon('search', 15) + '<input id="admSearch" placeholder="جستجو در محصولات…"></div>' +
            '<a class="icon-btn adm-bell" href="#/messages" aria-label="پیام‌ها">' + icon('bell', 19) + (FG.DB.messages.some((m) => !m.read) ? '<span class="dot"></span>' : '') + '</a>' +
            '<div class="adm-user"><div class="av">م</div><div><b>مدیر سیستم</b><span>admin@farzadgallery.com</span></div></div>' +
          '</div>' +
        '</header>' +
        '<div class="adm-content" id="view"></div>' +
      '</div>' +
    '</div>';
  }

  function mountShell() {
    const app = document.getElementById('adminApp');
    app.innerHTML = shellHTML();
    document.getElementById('admLogout').addEventListener('click', (e) => {
      e.preventDefault(); FG.adminAuth.logout(); renderLogin();
    });
    const menuBtn = document.getElementById('admMenuBtn');
    menuBtn.addEventListener('click', () => document.getElementById('admSidebar').classList.toggle('open'));
    const search = document.getElementById('admSearch');
    search.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && search.value.trim()) { location.hash = '#/products?q=' + encodeURIComponent(search.value.trim()); }
    });
    FG.on('route', (path) => {
      const key = routeKey(path);
      document.getElementById('admPageTitle').textContent = TITLES[key] || 'پنل مدیریت';
      document.getElementById('admCrumb').textContent = 'پنل مدیریت / ' + (TITLES[key] || '');
      document.querySelectorAll('.adm-nav a').forEach((a) => a.classList.toggle('active', a.dataset.nav === key));
      document.getElementById('admSidebar').classList.remove('open');
    });
  }

  function routeKey(path) {
    const p = (path || FG.currentPath()).replace(/^\//, '');
    const first = p.split('/')[0] || 'dashboard';
    if (first === '') return 'dashboard';
    if (first === 'product') return 'products';
    return first;
  }

  /* ---------- dashboard ---------- */
  function todayISO() { return new Date().toISOString().slice(0, 10); }

  function dashboard(view) {
    const orders = FG.DB.orders;
    const today = todayISO();
    const todayOrders = orders.filter((o) => o.createdAt.slice(0, 10) === today && o.status !== 'canceled');
    const todaySales = todayOrders.reduce((s, o) => s + o.total, 0);
    const totalCustomers = FG.DB.customers.length;
    let stockValue = 0;
    FG.products().forEach((p) => p.weights.forEach((w) => { stockValue += FG.priceOf(p, w.w) * w.stock; }));
    const unread = FG.DB.messages.filter((m) => !m.read).length;

    // 30 day series
    const days = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      const total = orders.filter((o) => o.createdAt.slice(0, 10) === d && o.status !== 'canceled').reduce((s, o) => s + o.total, 0);
      days.push({ d, total });
    }
    const series = days.map((x) => x.total);
    const monthSales = series.reduce((a, b) => a + b, 0);

    // category revenue
    const catRev = { women: 0, men: 0, kids: 0 };
    orders.forEach((o) => { if (o.status === 'canceled') return; o.items.forEach((it) => { const p = FG.productById(it.productId); if (p && catRev[p.cat] != null) catRev[p.cat] += it.unitPrice * it.qty; }); });
    const catColors = { women: '#d4af37', men: '#8a6a24', kids: '#e8d9a8' };
    const catNames = { women: 'طلا زنانه', men: 'طلا مردانه', kids: 'طلا کودکانه' };
    const catTotal = Object.values(catRev).reduce((a, b) => a + b, 0) || 1;
    const donutSegs = Object.keys(catRev).map((k) => ({ value: catRev[k], color: catColors[k] }));

    // top products
    const prodRev = {};
    orders.forEach((o) => { if (o.status === 'canceled') return; o.items.forEach((it) => { prodRev[it.productId] = (prodRev[it.productId] || 0) + it.unitPrice * it.qty; }); });
    const top = Object.entries(prodRev).sort((a, b) => b[1] - a[1]).slice(0, 5);

    const recent = orders.slice(0, 6);

    view.innerHTML =
      '<div class="adm-head"><div><h1>داشبورد</h1><p>' + FG.dateFa(new Date().toISOString()) + ' — نمای کلی فروشگاه</p></div>' +
        '<div class="actions"><a href="#/rates" class="btn btn-ghost btn-sm">' + icon('chart', 15) + ' مدیریت نرخ‌ها</a>' +
        '<a href="#/products" class="btn btn-gold btn-sm">' + icon('plus', 15) + ' محصول جدید</a></div></div>' +

      '<div class="adm-stats">' +
        statCard('فروش امروز', compact(todaySales) + ' <small>تومان</small>', 'wallet', '+' + fa(todayOrders.length) + ' سفارش', 'امروز') +
        statCard('فروش ۳۰ روز', compact(monthSales) + ' <small>تومان</small>', 'chart', fa(orders.length) + ' سفارش', 'مجموع') +
        statCard('مشتریان', fa(totalCustomers), 'users', '+' + fa(FG.DB.customers.filter((c) => new Date(c.joinedAt) > new Date(Date.now() - 30 * 86400000)).length) + ' جدید', '۳۰ روز اخیر') +
        statCard('ارزش موجودی', compact(stockValue) + ' <small>تومان</small>', 'gem', fa(FG.products().reduce((s, p) => s + p.weights.reduce((a, w) => a + w.stock, 0), 0)) + ' قطعه', 'انبار') +
      '</div>' +

      '<div class="adm-grid">' +
        '<div class="adm-card"><div class="adm-card-head"><h3>' + icon('chart', 16) + ' روند فروش</h3>' +
          '<div class="adm-chart-tools"><button class="active" data-range="30">۳۰ روز</button><button data-range="7">۷ روز</button></div></div>' +
          '<div class="adm-card-body"><div id="salesChart">' + UI.lineChart(series, { h: 190, color: '#d4af37' }) + '</div>' +
          '<div class="flex between" style="margin-top:10px"><span class="small muted">جمع دوره: <b style="color:var(--gold-hi)">' + compact(monthSales) + ' تومان</b></span>' +
          '<span class="small muted">میانگین روزانه: ' + compact(monthSales / 30) + '</span></div></div></div>' +

        '<div class="adm-card"><div class="adm-card-head"><h3>' + icon('gem', 16) + ' سهم دسته‌بندی‌ها</h3><a class="link" href="#/reports">گزارش کامل ←</a></div>' +
          '<div class="adm-card-body" style="display:flex;flex-direction:column;align-items:center;gap:14px">' +
            '<div style="position:relative">' + UI.donut(donutSegs, { size: 168, stroke: 20 }) +
              '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><span class="small muted">کل فروش</span><b style="font-size:12px;color:var(--gold-hi)">' + compact(catTotal) + '</b></div></div>' +
            '<div style="width:100%;display:flex;flex-direction:column;gap:8px">' + Object.keys(catRev).map((k) => '<div class="flex between"><span class="flex" style="gap:7px;font-size:10.5px;color:var(--muted)"><i style="width:8px;height:8px;border-radius:2px;background:' + catColors[k] + ';display:inline-block"></i>' + catNames[k] + '</span><b style="font-size:10.5px;color:var(--ink2)">' + fa(Math.round(catRev[k] / catTotal * 100)) + '٪</b></div>').join('') + '</div>' +
          '</div></div>' +
      '</div>' +

      '<div class="adm-grid">' +
        '<div class="adm-card"><div class="adm-card-head"><h3>' + icon('receipt', 16) + ' آخرین سفارش‌ها</h3><a class="link" href="#/orders">همه سفارش‌ها ←</a></div>' +
          '<div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>کد</th><th>مشتری</th><th>مبلغ</th><th>وضعیت</th><th>تاریخ</th><th></th></tr></thead><tbody>' +
          recent.map((o) => '<tr><td><b style="color:var(--gold-hi);font-size:10.5px">' + o.code + '</b></td>' +
            '<td><div class="t-name" style="min-width:0"><div class="adm-avatar" style="width:28px;height:28px;font-size:10px">' + FG.escapeHTML(o.customer.name[0]) + '</div><span style="font-size:10.5px">' + FG.escapeHTML(o.customer.name) + '</span></div></td>' +
            '<td class="t-price">' + compact(o.total) + '</td>' +
            '<td><span class="st st-' + o.status + '">' + (FG.orders.STATUS[o.status] || {}).label + '</span></td>' +
            '<td class="small muted" style="font-size:9.5px">' + FG.dateFa(o.createdAt) + '</td>' +
            '<td><div class="t-actions"><button data-order="' + o.id + '" title="مشاهده">' + icon('eye', 14) + '</button></div></td></tr>').join('') +
          '</tbody></table></div></div>' +

        '<div class="adm-card"><div class="adm-card-head"><h3>' + icon('star', 16) + ' پرفروش‌ترین محصولات</h3><a class="link" href="#/products">محصولات ←</a></div>' +
          '<div class="adm-card-body" style="padding:8px 18px"><div class="adm-list">' +
          top.map(([pid, rev], i) => {
            const p = FG.productById(pid);
            if (!p) return '';
            return '<div class="adm-list-item"><span class="small muted" style="width:14px">' + fa(i + 1) + '</span>' +
              '<div class="t-thumb" style="width:34px;height:34px"><img src="' + p.images[0] + '" alt=""></div>' +
              '<div class="li-main"><b>' + FG.escapeHTML(p.name) + '</b><span>' + FG.escapeHTML(FG.categoryName(p.cat)) + '</span></div>' +
              '<span class="li-val">' + compact(rev) + '</span></div>';
          }).join('') +
          '</div></div></div>' +
      '</div>' +

      '<div class="adm-grid">' +
        '<div class="adm-card"><div class="adm-card-head"><h3>' + icon('chart', 16) + ' نرخ لحظه‌ای بازار</h3><a class="link" href="#/rates">ویرایش نرخ‌ها ←</a></div>' +
          '<div class="adm-card-body" style="padding:10px 18px"><div class="adm-list">' +
          [['gold18', 'طلای ۱۸ عیار'], ['coinFull', 'تمام سکه'], ['coinHalf', 'نیم سکه'], ['silver', 'نقره ۹۹۹']].map(([k, l]) => {
            const d = Number((FG.DB.rates.deltas || {})[k] || 0);
            return '<div class="adm-list-item"><div class="li-main"><b>' + l + '</b><span>تومان</span></div>' +
              '<span class="li-val">' + money(FG.DB.rates[k]) + '</span>' +
              '<span class="delta ' + (d >= 0 ? 'up' : 'down') + '" style="width:58px;justify-content:flex-end">' + (d >= 0 ? '▲' : '▼') + ' ' + fa(Math.abs(d).toFixed(2)) + '٪</span></div>';
          }).join('') + '</div></div></div>' +

        '<div class="adm-card"><div class="adm-card-head"><h3>' + icon('mail', 16) + ' پیام‌های جدید</h3><a class="link" href="#/messages">همه پیام‌ها ←</a></div>' +
          '<div class="adm-card-body" style="padding:8px 18px"><div class="adm-list">' +
          (FG.DB.messages.slice(0, 3).map((m) => '<div class="adm-list-item"><div class="adm-avatar">' + FG.escapeHTML(m.name[0]) + '</div>' +
            '<div class="li-main"><b>' + FG.escapeHTML(m.name) + (m.read ? '' : ' <span class="badge badge-gold" style="font-size:8px">جدید</span>') + '</b><span>' + FG.escapeHTML(m.text.slice(0, 44)) + '…</span></div>' +
            '<span class="small muted" style="font-size:9px">' + FG.dateFa(m.date) + '</span></div>').join('') || '<div class="adm-empty" style="padding:20px">پیامی وجود ندارد</div>') +
          '</div></div></div>' +
      '</div>';

    // range toggle
    view.querySelectorAll('[data-range]').forEach((b) => b.addEventListener('click', () => {
      view.querySelectorAll('[data-range]').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      const n = Number(b.dataset.range);
      const s = series.slice(-n);
      document.getElementById('salesChart').innerHTML = UI.lineChart(s, { h: 190, color: '#d4af37' });
    }));
    view.querySelectorAll('[data-order]').forEach((b) => b.addEventListener('click', () => {
      if (window.Admin2 && window.Admin2.openOrder) window.Admin2.openOrder(b.dataset.order);
      else location.hash = '#/orders';
    }));
  }

  function statCard(label, value, ic, delta, foot) {
    return '<div class="stat-card"><div class="s-top"><div class="s-ico">' + icon(ic, 17) + '</div>' +
      (delta ? '<span class="badge badge-green" style="font-size:9px">' + delta + '</span>' : '') + '</div>' +
      '<div class="s-label">' + label + '</div><div class="s-value">' + value + '</div>' +
      '<div class="s-foot"><span class="muted">' + foot + '</span><span class="small muted">↗</span></div></div>';
  }

  /* ---------- start ---------- */
  function start() {
    FG.page('/', dashboard);
    if (FG.adminAuth.loggedIn()) { mountShell(); FG.startRouter(); }
    else renderLogin();
  }

  window.Admin = { start, compact, statCard, renderLogin, mountShell, routeKey, TITLES };
})();
