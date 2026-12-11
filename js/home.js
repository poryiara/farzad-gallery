/* ============================================================
   FARZAD GALLERY — home page
   ============================================================ */
(function () {
  'use strict';
  const FG = window.FG, UI = window.FGUI, P = window.FGParts;
  const { icon, money, fa } = { ...UI, money: FG.money, fa: FG.fa };

  const COLLECTIONS = [
    { id: 'women', title: 'طلا زنانه', sub: 'دستبند، انگشتر، نیم‌ست و…', match: (p) => p.cat === 'women', img: (ps) => (ps.find((p) => p.sub === 'bracelet') || ps[0]).images[0] },
    { id: 'halfset', title: 'نیم‌ست و سرویس', sub: 'ست‌های هماهنگ و خاص', match: (p) => p.cat === 'women' && (p.sub === 'halfset' || p.sub === 'service'), img: (ps) => (ps.find((p) => p.sub === 'halfset') || ps[0]).images[0] },
    { id: 'earrings', title: 'گوشواره و انگشتر', sub: 'ظرافت در جزئیات', match: (p) => p.cat === 'women' && (p.sub === 'earrings' || p.sub === 'ring'), img: (ps) => (ps.find((p) => p.sub === 'earrings') || ps[0]).images[0] },
    { id: 'men', title: 'طلا مردانه', sub: 'انگشتر و دستبند مردانه', match: (p) => p.cat === 'men', img: (ps) => ps[0].images[0] },
  ];

  function heroHTML() {
    const s = FG.settings();
    const gold = FG.DB.rates.gold18;
    return '<section class="hero"><div class="container hero-inner">' +
      '<div class="hero-copy">' +
        '<span class="eyebrow">گالری طلای اصیل — از ۱۳۸۸</span>' +
        '<h1>درخششی که<br><span class="gold-text">می‌ماند</span></h1>' +
        '<p class="lead">' + FG.escapeHTML(s.heroSub) + '</p>' +
        '<div class="hero-cta">' +
          '<a href="#/shop" class="btn btn-gold btn-lg">' + icon('gem', 18) + ' مشاهده مجموعه</a>' +
          '<a href="#/calc" class="btn btn-ghost btn-lg">' + icon('scale', 18) + ' محاسبه قیمت طلا</a>' +
        '</div>' +
        '<div class="hero-stats">' +
          '<div class="hstat"><div class="v">۱۵<small>+ سال</small></div><div class="k">تجربه در بازار طلا</div></div>' +
          '<div class="hstat"><div class="v">۲۴۰۰<small>+ نفر</small></div><div class="k">مشتری وفادار</div></div>' +
          '<div class="hstat"><div class="v">۷<small> روز</small></div><div class="k">ضمانت بازگشت</div></div>' +
          '<div class="hstat"><div class="v">۱۰۰<small>٪</small></div><div class="k">ضمانت اصالت</div></div>' +
        '</div>' +
      '</div>' +
      '<div class="hero-visual">' +
        '<div class="hero-glow"></div>' +
        '<div class="ring-art"></div>' +
        '<div class="ring-logo"><img src="img/logo.png" class="ring-logo-img" alt="">' +
          '<div class="rl-fa">فرزاد گالری</div>' +
          '<div class="rl-en">Farzad Gallery</div>' +
          '<div class="rl-line"></div>' +
          '<div class="rl-sub">گالری طلای اصیل</div>' +
        '</div>' +
        '<div class="float-card a"><div class="fc-k"><span class="dot"></span> نرخ لحظه‌ای</div><div class="fc-v" data-hero-gold>' + money(gold) + ' <span>تومان / گرم ۱۸ عیار</span></div></div>' +
        '<div class="float-card b"><div class="fc-k">' + icon('shield', 12) + ' تضمین اصالت</div><div class="fc-v">عیار ۷۵۰ <span>فاکتور رسمی</span></div></div>' +
        '<div class="float-card c"><div class="fc-k">' + icon('clock', 12) + ' قفل قیمت</div><div class="fc-v">۱۰:۰۰ <span>دقیقه در سبد خرید</span></div></div>' +
      '</div>' +
      '<div class="hero-scroll"><span class="mouse"></span>اسکرول کنید</div>' +
    '</div></section>';
  }

  function trustHTML() {
    const items = [
      ['truck', 'ارسال رایگان', 'سفارش‌های بالای ۵ میلیون تومان'],
      ['shield', 'ضمانت اصالت', 'فاکتور رسمی و عیار ۷۵۰'],
      ['refresh', '۷ روز بازگشت', 'ضمانت بازگشت کالا و وجه'],
      ['card', 'پرداخت امن', 'درگاه بانکی و اطلاعات محافظت‌شده'],
    ];
    return '<section class="trust"><div class="container"><div class="trust-grid">' +
      items.map(([ic, t, s]) => '<div class="trust-item"><div class="ico">' + icon(ic, 22) + '</div><div><b>' + t + '</b><span>' + s + '</span></div></div>').join('') +
    '</div></div></section>';
  }

  function catsHTML() {
    const all = FG.products();
    return '<section class="section"><div class="container">' +
      '<div class="sec-head"><div><span class="eyebrow">مجموعه‌ها</span><h2 style="margin-top:10px">خرید بر اساس دسته‌بندی</h2>' +
        '<p class="sub">هر سلیقه‌ای، هر مناسبت — از روزمره تا خاص‌ترین لحظه‌ها</p></div>' +
        '<a href="#/shop" class="btn btn-ghost btn-sm">همه محصولات ' + icon('arrowLeft', 15) + '</a></div>' +
      '<div class="grid g-4">' + COLLECTIONS.map((c, i) => {
        const ps = all.filter(c.match);
        if (!ps.length) return '';
        return '<a class="cat-card reveal d' + (i + 1) + '" href="#/shop?col=' + c.id + '">' +
          '<img src="' + c.img(ps) + '" alt="' + c.title + '" loading="lazy">' +
          '<div class="cc-body"><div><div class="cc-name">' + c.title + '</div><div class="cc-sub">' + c.sub + ' • ' + fa(ps.length) + ' محصول</div></div>' +
          '<span class="cc-arrow">' + icon('arrowLeft', 15) + '</span></div></a>';
      }).join('') + '</div></div></section>';
  }

  function featuredHTML() {
    const list = FG.products().filter((p) => p.featured).slice(0, 8);
    return '<section class="section" style="padding-top:20px"><div class="container">' +
      '<div class="sec-head"><div><span class="eyebrow">منتخب سردبیر</span><h2 style="margin-top:10px">جدیدترین درخشش‌ها</h2>' +
      '<p class="sub">قطعاتی که این هفته بیشترین توجه مشتریان را جلب کرده‌اند</p></div>' +
      '<a href="#/shop" class="btn btn-ghost btn-sm">مشاهده فروشگاه ' + icon('arrowLeft', 15) + '</a></div>' +
      P.grid(list) +
      '</div></section>';
  }

  function ratesHTML() {
    const r = FG.DB.rates;
    const hist = (r.history || []).slice(-40).map((x) => x.v);
    const prev = hist[hist.length - 2] || hist[hist.length - 1];
    const d = ((r.gold18 - prev) / prev) * 100;
    const rows = FG.rates.meta.filter((m) => m.key !== 'ounce').map((m) => {
      const dv = Number((FG.DB.rates.deltas || {})[m.key] || 0);
      return '<div class="rate-row"><span class="r-name"><span class="dot"></span>' + m.label + '</span>' +
        '<span class="r-val" data-rate-val="' + m.key + '">' + money(r[m.key]) + '<small>' + (m.key === 'silver' ? 'تومان' : 'تومان') + '</small></span>' +
        '<span class="r-delta"><span class="delta ' + (dv >= 0 ? 'up' : 'down') + '">' + (dv >= 0 ? '▲' : '▼') + ' ' + fa(Math.abs(dv).toFixed(2)) + '٪</span></span></div>';
    }).join('');
    return '<section class="section" style="padding-top:10px"><div class="container">' +
      '<div class="sec-head"><div><span class="eyebrow">بازار طلا</span><h2 style="margin-top:10px">نرخ لحظه‌ای</h2>' +
      '<p class="sub">قیمت‌ها بر اساس آخرین معاملات بازار و به‌صورت زنده به‌روزرسانی می‌شوند</p></div>' +
      '<span class="pulse-badge"><i></i> به‌روزرسانی زنده</span></div>' +
      '<div class="rates-panel reveal">' +
        '<div class="rates-table">' + rows + '</div>' +
        '<div class="rates-chart">' +
          '<div class="rc-head"><div><span class="eyebrow">طلای ۱۸ عیار</span><div class="rc-val" data-rate-big>' + money(r.gold18) + ' <small>تومان/گرم</small></div></div>' +
          '<span class="delta ' + (d >= 0 ? 'up' : 'down') + '" data-rate-delta>' + (d >= 0 ? '▲' : '▼') + ' ' + fa(Math.abs(d).toFixed(2)) + '٪</span></div>' +
          '<div style="margin-top:14px" data-rate-chart>' + UI.lineChart(hist, { h: 140, color: '#d4af37' }) + '</div>' +
          '<div class="rc-foot"><span>۴۰ نقطه اخیر</span><span data-rate-updated>بروزرسانی: ' + FG.dateTimeFa(r.updatedAt) + '</span></div>' +
          '<a href="#/rates" class="btn btn-ghost btn-sm" style="margin-top:16px;width:100%">جزئیات کامل بازار ' + icon('arrowLeft', 14) + '</a>' +
        '</div>' +
      '</div></div></section>';
  }

  function editorialHTML() {
    return '<section class="section" style="padding-top:20px"><div class="container">' +
      '<div class="editorial reveal">' +
        '<div class="ed-copy"><span class="eyebrow">ابزار خرید هوشمند</span>' +
          '<h3>قیمت طلای خودت را <span class="gold-text">شفاف</span> بدان</h3>' +
          '<p>با محاسبه‌گر قیمت طلا، ارزش طلا، اجرت ساخت، سود و مالیات را دقیق ببین؛ بعد با خیال راحت انتخاب کن. همین شفافیت، تفاوت یک خرید مطمئن است.</p>' +
          '<div class="flex wrap" style="gap:12px"><a href="#/calc" class="btn btn-gold">' + icon('scale', 17) + ' شروع محاسبه</a>' +
          '<a href="#/rates" class="btn btn-ghost">نرخ‌های امروز</a></div>' +
        '</div>' +
        '<div class="ed-art"><div class="coin-stack"><div class="coin">۱۸</div></div></div>' +
      '</div></div></section>';
  }

  function featuresHTML() {
    const items = [
      ['gem', 'طراحی‌های اختصاصی', 'قطعات منتخب با طراحی‌های کلاسیک، مینیمال و مدرن که در بازار کمتر پیدا می‌شود.'],
      ['shield', 'ضمانت اصالت و فاکتور', 'تمام محصولات دارای فاکتور رسمی، عیار ۷۵۰ و امکان آزمایش ری‌گیری هستند.'],
      ['clock', 'پشتیبانی واقعی', 'از مشاوره خرید تا پیگیری سفارش، تمام ساعات شبانه‌روز پاسخگو هستیم.'],
      ['refresh', 'بازگشت بدون دردسر', 'تا ۷ روز پس از تحویل، در صورت عدم استفاده، کالا را بازگردانید.'],
    ];
    return '<section class="section" style="padding-top:20px"><div class="container">' +
      '<div class="sec-head center"><span class="eyebrow center">چرا فرزاد گالری</span><h2 style="margin-top:10px">اعتماد، درخشش، اصالت</h2>' +
      '<p class="sub">بیش از ۱۵ سال است که در کنار مشتریان‌مان هستیم</p></div>' +
      '<div class="grid g-4">' + items.map(([ic, t, d], i) => '<div class="feat reveal d' + (i + 1) + '"><div class="f-ico">' + icon(ic, 22) + '</div><div><b>' + t + '</b><p>' + d + '</p></div></div>').join('') +
      '</div></div></section>';
  }

  function testimonialsHTML() {
    const items = [
      ['سارا محمدی', 'تهران', 'دستبند رو برای سالگرد ازدواجم خریدم. کیفیت و بسته‌بندی فوق‌العاده بود؛ همسرم فکر می‌کرد از یک برند خارجی خریدم!'],
      ['امیر کریمی', 'اصفهان', 'قیمت‌ها کاملاً شفاف بود؛ جزئیات اجرت و مالیات رو دقیق نشون می‌دن. خرید طلا با این اعتماد خیلی ارزشمنده.'],
      ['نگین رضایی', 'کرج', 'پشتیبانی‌شون عالیه. قبل از خرید کلی سوال داشتم و صبورانه جواب دادند. ارسال هم سریع و بیمه‌شده بود.'],
    ];
    return '<section class="section" style="padding-top:20px"><div class="container">' +
      '<div class="sec-head center"><span class="eyebrow center">تجربه مشتریان</span><h2 style="margin-top:10px">از زبان آن‌ها</h2></div>' +
      '<div class="grid g-3">' + items.map(([n, c, t], i) => '<div class="testi reveal d' + (i + 1) + '">' +
        '<div class="stars">' + icon('star', 14) + icon('star', 14) + icon('star', 14) + icon('star', 14) + icon('star', 14) + '</div>' +
        '<p>«' + t + '»</p>' +
        '<div class="who"><div class="avatar">' + n[0] + '</div><div><b>' + n + '</b><span>' + c + '</span></div></div>' +
      '</div>').join('') + '</div></div></section>';
  }

  function blogHTML() {
    const posts = FG.DB.posts.slice(0, 3);
    return '<section class="section" style="padding-top:20px"><div class="container">' +
      '<div class="sec-head"><div><span class="eyebrow">مجله طلا</span><h2 style="margin-top:10px">دانستنی‌های بازار طلا</h2></div>' +
      '<a href="#/blog" class="btn btn-ghost btn-sm">همه مقالات ' + icon('arrowLeft', 15) + '</a></div>' +
      '<div class="grid g-3">' + posts.map((p, i) => '<a class="blog-card reveal d' + (i + 1) + '" href="#/blog/' + p.id + '">' +
        '<div class="b-media"><img src="' + p.image + '" alt="" loading="lazy"></div>' +
        '<div class="b-body"><div class="b-meta"><span class="badge badge-gold">' + p.tag + '</span><span>' + FG.dateFa(p.date) + '</span></div>' +
        '<h4>' + FG.escapeHTML(p.title) + '</h4><p>' + FG.escapeHTML(p.excerpt) + '</p>' +
        '<span class="b-more">ادامه مطلب ' + icon('arrowLeft', 14) + '</span></div></a>').join('') +
      '</div></div></section>';
  }

  function newsletterHTML() {
    return '<section class="section" style="padding-top:10px"><div class="container">' +
      '<div class="newsletter reveal"><span class="eyebrow center">عضویت در خبرنامه</span>' +
      '<h3>اولین نفر از <span class="gold-text">نرخ‌ها و مجموعه‌های جدید</span> باخبر شو</h3>' +
      '<p>هر هفته نرخ‌های بازار، تحلیل‌های کوتاه و کدهای تخفیف اختصاصی را برایت ایمیل می‌کنیم.</p>' +
      '<form class="news-form" data-news><input class="input" type="email" placeholder="ایمیل خود را وارد کنید" required>' +
      '<button class="btn btn-gold" type="submit">عضویت ' + icon('arrowLeft', 16) + '</button></form>' +
      '</div></div></section>';
  }

  function render(view) {
    view.innerHTML = heroHTML() + trustHTML() + catsHTML() + featuredHTML() + ratesHTML() + editorialHTML() + featuresHTML() + testimonialsHTML() + blogHTML() + newsletterHTML();
    P.init(view);
    const form = view.querySelector('[data-news]');
    if (form) form.addEventListener('submit', (e) => { e.preventDefault(); UI.toast('عضویت شما در خبرنامه ثبت شد', 'ok'); form.reset(); });

    // live rate widgets on home
    const upd = () => {
      const r = FG.DB.rates;
      const goldEl = document.querySelector('[data-hero-gold]');
      if (goldEl) goldEl.innerHTML = money(r.gold18) + ' <span>تومان / گرم ۱۸ عیار</span>';
      document.querySelectorAll('[data-rate-val]').forEach((el) => {
        const k = el.dataset.rateVal;
        el.childNodes[0].nodeValue = money(r[k]);
      });
      const big = document.querySelector('[data-rate-big]');
      if (big) big.innerHTML = money(r.gold18) + ' <small>تومان/گرم</small>';
      const hist = (r.history || []).slice(-40).map((x) => x.v);
      const prev = hist[hist.length - 2] || hist[hist.length - 1];
      const d = ((r.gold18 - prev) / prev) * 100;
      const de = document.querySelector('[data-rate-delta]');
      if (de) { de.className = 'delta ' + (d >= 0 ? 'up' : 'down'); de.textContent = (d >= 0 ? '▲' : '▼') + ' ' + fa(Math.abs(d).toFixed(2)) + '٪'; }
      const ch = document.querySelector('[data-rate-chart]');
      if (ch) ch.innerHTML = UI.lineChart(hist, { h: 140, color: '#d4af37' });
      const up = document.querySelector('[data-rate-updated]');
      if (up) up.textContent = 'بروزرسانی: ' + FG.dateTimeFa(r.updatedAt);
    };
    FG.on('rates', upd);
  }

  FG.page('/', render);
})();
