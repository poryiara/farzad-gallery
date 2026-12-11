/* ============================================================
   FARZAD GALLERY — rates, calculator, blog, faq, about, contact
   ============================================================ */
(function () {
  'use strict';
  const FG = window.FG, UI = window.FGUI, P = window.FGParts;
  const icon = UI.icon, money = FG.money, fa = FG.fa;

  function hashQuery() {
    const h = location.hash;
    const qi = h.indexOf('?');
    const out = {};
    if (qi < 0) return out;
    new URLSearchParams(h.slice(qi + 1)).forEach((v, k) => { out[k] = v; });
    return out;
  }
  function crumbs(items) {
    return '<div class="crumbs"><a href="#/">خانه</a>' + items.map(([label, href]) =>
      icon('chevronLeft', 12) + (href ? '<a href="' + href + '">' + label + '</a>' : '<span>' + label + '</span>')
    ).join('') + '</div>';
  }
  function pageHead(title, desc, cr) {
    return '<section class="page-head"><div class="container">' + crumbs(cr || [[title, null]]) +
      '<h1>' + title + '</h1>' + (desc ? '<p class="desc">' + desc + '</p>' : '') + '</div></section>';
  }
  const deltaOf = (k) => {
    const d = FG.DB.rates.deltas && FG.DB.rates.deltas[k];
    if (d != null) return Number(d);
    return 0;
  };
  const fmtRate = (key, v) => key === 'ounce' ? '$' + fa(Number(v).toLocaleString('en-US')) : money(v);
  const rateUnit = (key) => key === 'ounce' ? 'دلار' : 'تومان';

  /* ============================================================
     RATES
     ============================================================ */
  function ratesPage(view) {
    let range = 28;
    const hist = () => (FG.DB.rates.history || []).map((x) => x.v);

    function chartSVG() {
      const vals = hist().slice(-range);
      return UI.lineChart(vals, { h: 230, w: 720, color: '#d4af37' });
    }

    function metaCards() {
      return FG.rates.meta.map((m) => {
        if (m.key === 'gold18') return '';
        const d = deltaOf(m.key);
        return '<div class="rate-mini">' +
          '<span class="rm-label">' + m.label + '</span>' +
          '<b class="rm-val" data-rate-page="' + m.key + '">' + fmtRate(m.key, FG.DB.rates[m.key]) + '</b>' +
          '<span class="rm-foot"><span class="' + (d >= 0 ? 'up' : 'down') + '">' + (d >= 0 ? '▲' : '▼') + ' ' + fa(Math.abs(d).toFixed(2)) + '٪</span>' +
          '<span class="muted">' + (m.unit === 'تومان/گرم' ? 'تومان/گرم' : m.unit) + '</span></span></div>';
      }).join('');
    }

    function goldBig() {
      const d = deltaOf('gold18');
      return '<div class="rates-live-big">' +
        '<span class="eyebrow">نرخ لحظه‌ای طلای ۱۸ عیار</span>' +
        '<div class="rlb-value"><b data-rate-page="gold18">' + money(FG.DB.rates.gold18) + '</b><small>تومان / گرم</small></div>' +
        '<div class="rlb-delta ' + (d >= 0 ? 'up' : 'down') + '">' + (d >= 0 ? '▲' : '▼') + ' ' + fa(Math.abs(d).toFixed(2)) + '٪ امروز</div>' +
        '<div class="rlb-updated">' + icon('clock', 12) + ' آخرین به‌روزرسانی: <span data-rate-updated-page>' + FG.dateTimeFa(FG.DB.rates.updatedAt) + '</span></div>' +
        '<div class="rlb-note">' + icon('info', 14) + ' نرخ‌ها به‌صورت خودکار هر چند ثانیه به‌روزرسانی می‌شوند و مبنای محاسبه قیمت محصولات هستند.</div>' +
      '</div>';
    }

    view.innerHTML = pageHead('نرخ لحظه‌ای بازار', 'طلای ۱۸ و ۲۴ عیار، سکه و نقره — به‌روزرسانی زنده', [['نرخ‌ها', null]]) +
      '<div class="container section tight">' +
        '<div class="rates-live card"><div class="rates-chart-wrap">' +
          '<div class="rc-head"><div><h3>نمودار طلای ۱۸ عیار</h3><span class="small muted">روند تغییرات نرخ (تومان/گرم)</span></div>' +
          '<div class="range-tabs"><button data-range="4" class="' + (range === 4 ? 'active' : '') + '">۲۴ ساعت</button><button data-range="28" class="' + (range === 28 ? 'active' : '') + '">۷ روز</button><button data-range="45" class="' + (range === 45 ? 'active' : '') + '">کل</button></div></div>' +
          '<div class="rates-chart" data-rates-page-chart>' + chartSVG() + '</div></div>' +
          goldBig() +
        '</div>' +
        '<div class="rates-mini-grid">' + metaCards() + '</div>' +
        '<div class="rates-info-grid">' +
          '<div class="card rates-table-card"><h3>' + icon('scale', 17) + ' جدول کامل نرخ‌ها</h3>' +
            '<div class="table-wrap"><table class="rates-table"><thead><tr><th>نوع</th><th>قیمت</th><th>تغییر</th></tr></thead><tbody>' +
            FG.rates.meta.map((m) => {
              const d = deltaOf(m.key);
              return '<tr><td>' + m.label + '</td><td class="num" data-rate-page="' + m.key + '">' + fmtRate(m.key, FG.DB.rates[m.key]) + '</td>' +
                '<td><span class="' + (d >= 0 ? 'up' : 'down') + '">' + (d >= 0 ? '+' : '−') + fa(Math.abs(d).toFixed(2)) + '٪</span></td></tr>';
            }).join('') + '</tbody></table></div></div>' +
          '<div class="rates-side">' +
            '<div class="card" style="padding:24px"><h3 style="font-size:15px;margin-bottom:12px">' + icon('chart', 17) + ' تحلیل کوتاه بازار</h3>' +
              '<p class="small muted" style="line-height:2.1">بازار طلا امروز با نوسان محدود در حال معامله است. تقاضای فیزیکی برای طلای ۱۸ عیار پایدار و حباب سکه در محدوده‌ی متعادل قرار دارد. برای خریدهای سرمایه‌ای، خرید پله‌ای را در نظر بگیرید.</p>' +
              '<div class="mini-points"><span>' + icon('checkCircle', 13) + ' روند هفتگی: صعودی ملایم</span><span>' + icon('checkCircle', 13) + ' بهترین زمان خرید: پله‌ای</span><span>' + icon('checkCircle', 13) + ' ضمانت بازخرید فرزاد گالری</span></div>' +
              '<a class="btn btn-ghost btn-block btn-sm" href="#/calc" style="margin-top:16px">' + icon('scale', 15) + ' محاسبه قیمت طلای خود</a></div>' +
            '<div class="card" style="padding:24px;background:linear-gradient(160deg,rgba(212,175,55,.1),transparent 70%)"><h3 style="font-size:15px">' + icon('sparkles', 17) + ' نرخ‌نامه را در خانه داشته باشید</h3>' +
              '<p class="small muted" style="margin:8px 0 14px;line-height:1.9">با عضویت، نوسان‌های مهم بازار را دریافت کنید.</p>' +
              '<a class="btn btn-gold btn-block btn-sm" href="#/account">عضویت در خبرنامه نرخ</a></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    function refresh() {
      view.querySelectorAll('[data-rate-page]').forEach((el) => {
        const k = el.dataset.ratePage;
        el.textContent = fmtRate(k, FG.DB.rates[k]);
      });
      const ch = view.querySelector('[data-rates-page-chart]');
      if (ch) ch.innerHTML = chartSVG();
      const up = view.querySelector('[data-rate-updated-page]');
      if (up) up.textContent = FG.dateTimeFa(FG.DB.rates.updatedAt);
    }
    view.querySelectorAll('[data-range]').forEach((b) => b.addEventListener('click', () => {
      range = Number(b.dataset.range);
      view.querySelectorAll('[data-range]').forEach((x) => x.classList.toggle('active', x === b));
      refresh();
    }));
    const off = FG.on('rates', refresh);
    const offRoute = FG.on('route', () => { off(); offRoute(); });
  }

  /* ============================================================
     CALCULATOR
     ============================================================ */
  function calcPage(view) {
    const s = FG.settings();
    let weight = 5.5, rate = FG.DB.rates.gold18, wage = Number(s.defaultWage) || 24, profit = Number(s.defaultProfit) || 8;
    const taxPct = Number(s.taxPct) || 2.5;

    function calc() {
      const gold = rate * weight;
      const wg = gold * wage / 100;
      const pr = (gold + wg) * profit / 100;
      const tx = (gold + wg + pr) * taxPct / 100;
      return { gold, wg, pr, tx, total: Math.round((gold + wg + pr + tx) / 1000) * 1000 };
    }
    function resultHTML() {
      const c = calc();
      const total = c.total || 1;
      const seg = [
        { k: 'طلای خام', v: c.gold, c: '#d4af37' },
        { k: 'اجرت ساخت', v: c.wg, c: '#e0a84f' },
        { k: 'سود فروشنده', v: c.pr, c: '#8a6d2f' },
        { k: 'مالیات', v: c.tx, c: '#5b4a22' },
      ];
      return '<div class="calc-result">' +
        '<span class="eyebrow">قیمت نهایی</span>' +
        '<div class="cr-total" id="calcTotal">' + money(c.total) + ' <small>تومان</small></div>' +
        '<div class="small muted" style="margin-bottom:16px">' + fa(weight) + ' گرم طلای ۱۸ عیار با اجرت ' + fa(wage) + '٪</div>' +
        '<div class="calc-bar">' + seg.map((x) => '<span style="width:' + (x.v / total * 100) + '%;background:' + x.c + '"></span>').join('') + '</div>' +
        '<div class="calc-breakdown">' + seg.map((x) =>
          '<div class="cb-row"><span><i style="background:' + x.c + '"></i>' + x.k + '</span><b>' + money(Math.round(x.v)) + '</b></div>').join('') +
        '</div>' +
        '<div class="cr-note">' + icon('info', 13) + ' این محاسبه تقریبی است؛ قیمت نهایی پس از تأیید کارشناس و بر اساس نرخ لحظه‌ی ثبت سفارش قطعی می‌شود. مالیات بر ارزش افزوده ' + fa(taxPct) + '٪ لحاظ شده است.</div>' +
        '<a href="#/shop" class="btn btn-gold btn-block" style="margin-top:16px">' + icon('gem', 16) + ' مشاهده محصولات</a>' +
      '</div>';
    }
    function update() {
      const box = document.getElementById('calcResultBox');
      if (box) box.innerHTML = resultHTML();
    }

    view.innerHTML = pageHead('ماشین‌حساب طلا', 'قیمت طلای خود را شفاف و دقیق محاسبه کنید', [['ماشین‌حساب', null]]) +
      '<div class="container section tight"><div class="calc-layout">' +
        '<div class="form-card" style="margin:0"><h3><span class="n">' + icon('scale', 14) + '</span> مشخصات محاسبه</h3>' +
          '<div class="field"><label>وزن (گرم)</label><input class="input" id="cWeight" type="number" min="0.1" step="0.1" value="' + weight + '" inputmode="decimal">' +
            '<div class="calc-presets"><button data-w="1">۱ گرم</button><button data-w="2">۲ گرم</button><button data-w="5">۵ گرم</button><button data-w="10">۱۰ گرم</button><button data-w="18.1">سکه تمام</button></div></div>' +
          '<div class="field"><label>نرخ طلای ۱۸ عیار (تومان/گرم)</label><input class="input" id="cRate" type="number" step="1000" value="' + rate + '" inputmode="numeric">' +
            '<button class="link-btn" id="cLive">' + icon('refresh', 12) + ' استفاده از نرخ لحظه‌ای</button></div>' +
          '<div class="field"><label>اجرت ساخت: <b id="cWageVal" style="color:var(--gold)">' + fa(wage) + '٪</b></label>' +
            '<input class="range-input" id="cWage" type="range" min="0" max="50" step="1" value="' + wage + '">' +
            '<div class="calc-mini"><span>۰٪</span><span>۵۰٪</span></div></div>' +
          '<div class="field" style="margin-bottom:0"><label>سود فروشنده: <b id="cProfitVal" style="color:var(--gold)">' + fa(profit) + '٪</b></label>' +
            '<input class="range-input" id="cProfit" type="range" min="0" max="30" step="1" value="' + profit + '">' +
            '<div class="calc-mini"><span>۰٪</span><span>۳۰٪</span></div></div>' +
          '<div class="ship-note" style="margin-top:18px">' + icon('percent', 14) + '<span>مالیات بر ارزش افزوده ' + fa(taxPct) + '٪ طبق قانون محاسبه می‌شود.</span></div>' +
        '</div>' +
        '<div id="calcResultBox">' + resultHTML() + '</div>' +
      '</div>' +
      '<div class="calc-help card" style="margin-top:26px;padding:24px"><h3 style="font-size:15px;margin-bottom:14px">' + icon('info', 17) + ' قیمت طلا چگونه محاسبه می‌شود؟</h3>' +
        '<div class="calc-help-grid">' +
          '<div><b>۱. ارزش طلای خام</b><p class="small muted">وزن × نرخ روز طلای ۱۸ عیار</p></div>' +
          '<div><b>۲. اجرت ساخت</b><p class="small muted">درصدی از ارزش طلا بر اساس ظرافت ساخت</p></div>' +
          '<div><b>۳. سود فروشنده</b><p class="small muted">درصدی از (طلا + اجرت)</p></div>' +
          '<div><b>۴. مالیات</b><p class="small muted">' + fa(taxPct) + '٪ ارزش افزوده روی جمع کل</p></div>' +
        '</div></div></div>';

    const wEl = document.getElementById('cWeight'), rEl = document.getElementById('cRate');
    const wgEl = document.getElementById('cWage'), prEl = document.getElementById('cProfit');
    wEl.addEventListener('input', () => { weight = Math.max(0.1, Number(wEl.value) || 0); update(); });
    rEl.addEventListener('input', () => { rate = Math.max(0, Number(rEl.value) || 0); update(); });
    wgEl.addEventListener('input', () => { wage = Number(wgEl.value); document.getElementById('cWageVal').textContent = fa(wage) + '٪'; update(); });
    prEl.addEventListener('input', () => { profit = Number(prEl.value); document.getElementById('cProfitVal').textContent = fa(profit) + '٪'; update(); });
    document.getElementById('cLive').addEventListener('click', () => { rate = FG.DB.rates.gold18; rEl.value = rate; update(); UI.toast('نرخ لحظه‌ای اعمال شد', 'ok'); });
    view.querySelectorAll('[data-w]').forEach((b) => b.addEventListener('click', () => {
      weight = Number(b.dataset.w); wEl.value = weight; update();
      view.querySelectorAll('[data-w]').forEach((x) => x.classList.toggle('active', x === b));
    }));
  }

  /* ============================================================
     BLOG
     ============================================================ */
  function blogCard(p) {
    return '<article class="blog-card reveal"><a href="#/blog/' + p.id + '" class="b-media"><img src="' + p.image + '" alt="' + FG.escapeHTML(p.title) + '" loading="lazy"></a>' +
      '<div class="b-body"><div class="b-meta"><span class="tag-pill">' + FG.escapeHTML(p.tag) + '</span><span>' + icon('calendar', 11) + ' ' + FG.dateFa(p.date) + '</span></div>' +
      '<h4><a href="#/blog/' + p.id + '">' + FG.escapeHTML(p.title) + '</a></h4><p>' + FG.escapeHTML(p.excerpt) + '</p>' +
      '<a href="#/blog/' + p.id + '" class="b-more">ادامه مطلب ' + icon('arrowLeft', 13) + '</a></div></article>';
  }

  function blogPage(view) {
    const posts = FG.DB.posts;
    const tags = ['همه', ...new Set(posts.map((p) => p.tag))];
    let activeTag = 'همه';
    view.innerHTML = pageHead('مجله فرزاد گالری', 'دانستنی‌ها، راهنمای خرید و تحلیل بازار طلا', [['وبلاگ', null]]) +
      '<div class="container section tight">' +
        '<div class="tag-filter">' + tags.map((t) => '<button class="tag-chip ' + (t === activeTag ? 'active' : '') + '" data-tag="' + FG.escapeHTML(t) + '">' + t + '</button>').join('') + '</div>' +
        '<div class="grid g-3 blog-grid" id="blogGrid">' + posts.map(blogCard).join('') + '</div>' +
      '</div>';
    FG.initReveal();
    view.querySelectorAll('[data-tag]').forEach((b) => b.addEventListener('click', () => {
      activeTag = b.dataset.tag;
      view.querySelectorAll('[data-tag]').forEach((x) => x.classList.toggle('active', x === b));
      const list = activeTag === 'همه' ? posts : posts.filter((p) => p.tag === activeTag);
      document.getElementById('blogGrid').innerHTML = list.map(blogCard).join('');
      FG.initReveal();
    }));
  }

  function postPage(view, params) {
    const p = FG.DB.posts.find((x) => x.id === params.id);
    if (!p) {
      view.innerHTML = '<div class="container section">' + pageHead('مطلب پیدا نشد', '', [['وبلاگ', '#/blog'], ['مطلب', null]]) +
        '<div class="empty-state"><a class="btn btn-gold" href="#/blog">بازگشت به وبلاگ</a></div></div>';
      return;
    }
    const related = FG.DB.posts.filter((x) => x.id !== p.id).slice(0, 3);
    const bodyHTML = p.body.map(([tag, text]) => {
      if (tag === 'h3') return '<h3>' + FG.escapeHTML(text) + '</h3>';
      if (tag === 'quote') return '<blockquote>' + FG.escapeHTML(text) + '</blockquote>';
      return '<p>' + FG.escapeHTML(text) + '</p>';
    }).join('');
    view.innerHTML = pageHead(p.tag, '', [['وبلاگ', '#/blog'], [p.title.length > 34 ? p.title.slice(0, 34) + '…' : p.title, null]]) +
      '<div class="container section tight"><article class="post-wrap">' +
        '<div class="post-meta"><span class="tag-pill">' + FG.escapeHTML(p.tag) + '</span><span>' + icon('calendar', 12) + ' ' + FG.dateFa(p.date) + '</span><span>' + icon('user', 12) + ' ' + FG.escapeHTML(p.author) + '</span></div>' +
        '<h1 class="post-title">' + FG.escapeHTML(p.title) + '</h1>' +
        '<div class="post-hero"><img src="' + p.image + '" alt="' + FG.escapeHTML(p.title) + '"></div>' +
        '<div class="post-body">' + bodyHTML + '</div>' +
        '<div class="post-share"><span class="small muted">اشتراک‌گذاری:</span>' +
          '<button class="share-btn" data-share="copy">' + icon('copy', 14) + ' کپی لینک</button>' +
          '<a class="share-btn" href="https://t.me/share/url?url=' + encodeURIComponent(location.href) + '" target="_blank" rel="noopener">' + icon('telegram', 14) + ' تلگرام</a>' +
          '<a class="share-btn" href="https://wa.me/?text=' + encodeURIComponent(location.href) + '" target="_blank" rel="noopener">' + icon('whatsapp', 14) + ' واتساپ</a></div>' +
      '</article>' +
      '<div class="related-posts"><div class="flex between" style="margin-bottom:18px"><h3 style="font-size:17px">مطالب مرتبط</h3><a href="#/blog" class="small" style="color:var(--gold)">همه مطالب ' + icon('arrowLeft', 12) + '</a></div>' +
        '<div class="grid g-3">' + related.map(blogCard).join('') + '</div></div>' +
      '</div>';
    const copyBtn = view.querySelector('[data-share="copy"]');
    if (copyBtn) copyBtn.onclick = () => {
      const url = location.href;
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => UI.toast('لینک کپی شد', 'ok')).catch(() => UI.toast('کپی نشد', 'err'));
      else UI.toast('لینک: ' + url, 'info');
    };
    FG.initReveal();
  }

  /* ============================================================
     FAQ
     ============================================================ */
  function faqPage(view) {
    const s = FG.settings();
    view.innerHTML = pageHead('سؤالات متداول', 'پاسخ پرتکرارترین سؤال‌های مشتریان', [['سؤالات متداول', null]]) +
      '<div class="container section tight"><div class="faq-layout">' +
        '<div><div class="faq-search">' + icon('search', 16) + '<input class="input" id="faqSearch" placeholder="جستجو در سؤالات…"></div>' +
          '<div id="faqList">' + FG.DB.faqs.map((f, i) =>
            '<div class="faq-item" data-faq="' + i + '"><button class="faq-q">' + FG.escapeHTML(f.q) + icon('chevronDown', 16) + '</button>' +
            '<div class="faq-a"><p>' + FG.escapeHTML(f.a) + '</p></div></div>').join('') + '</div>' +
          '<div class="empty-state" id="faqEmpty" style="display:none;padding:40px 20px"><p>پاسخی برای جستجوی شما پیدا نشد.</p></div></div>' +
        '<aside class="faq-side">' +
          '<div class="card" style="padding:24px"><div class="faq-side-ico">' + icon('phone', 22) + '</div><h3 style="font-size:15px">هنوز سؤالی دارید؟</h3>' +
            '<p class="small muted" style="margin:8px 0 16px;line-height:1.9">کارشناسان ما ' + FG.escapeHTML(s.workHours) + ' پاسخگوی شما هستند.</p>' +
            '<a class="btn btn-gold btn-block btn-sm" href="tel:' + s.phone + '">' + icon('phone', 15) + ' ' + FG.faDigits(s.phone) + '</a>' +
            '<a class="btn btn-ghost btn-block btn-sm" href="#/contact" style="margin-top:8px">ارسال پیام</a></div>' +
          '<div class="card" style="padding:24px"><h3 style="font-size:14px">' + icon('truck', 16) + ' ارسال و مرجوعی</h3>' +
            '<p class="small muted" style="margin-top:8px;line-height:2">ارسال بیمه‌شده به سراسر کشور • تحویل ۲ تا ۴ روز کاری • ۷ روز ضمانت بازگشت</p></div>' +
        '</aside>' +
      '</div></div>';

    function bindItems() {
      view.querySelectorAll('.faq-q').forEach((q) => q.addEventListener('click', () => {
        const item = q.parentElement;
        const wasOpen = item.classList.contains('open');
        view.querySelectorAll('.faq-item').forEach((x) => { x.classList.remove('open'); x.querySelector('.faq-a').style.maxHeight = null; });
        if (!wasOpen) { item.classList.add('open'); const a = item.querySelector('.faq-a'); a.style.maxHeight = a.scrollHeight + 'px'; }
      }));
    }
    bindItems();
    document.getElementById('faqSearch').addEventListener('input', (e) => {
      const q = e.target.value.trim();
      let visible = 0;
      view.querySelectorAll('.faq-item').forEach((item, i) => {
        const f = FG.DB.faqs[i];
        const match = !q || f.q.includes(q) || f.a.includes(q);
        item.style.display = match ? '' : 'none';
        if (match) visible++;
      });
      document.getElementById('faqEmpty').style.display = visible ? 'none' : 'block';
    });
  }

  /* ============================================================
     ABOUT
     ============================================================ */
  function aboutPage(view) {
    const s = FG.settings();
    const imgs = FG.DB.products.filter((p) => p.images[0]).slice(0, 3);
    view.innerHTML = pageHead('درباره فرزاد گالری', 'داستان ما؛ درخشش اصالت و اعتماد', [['درباره ما', null]]) +
      '<div class="container section tight">' +
        '<div class="about-hero">' +
          '<div class="about-copy"><span class="eyebrow">از ۱۳۹۰ تا امروز</span>' +
            '<h2>جایی که طلا، <em>داستان</em> می‌شود</h2>' +
            '<p>' + FG.escapeHTML(s.about) + '</p>' +
            '<p class="muted">در فرزاد گالری هر قطعه با دقت انتخاب می‌شود؛ از دستبندهای ظریف روزمره تا نیم‌ست‌های مجلسی. ما به شفافیت قیمت، اصالت کالا و اعتماد شما متعهدیم.</p>' +
            '<div class="about-sign">' + icon('sparkles', 18) + '<div><b>فرزاد گالری</b><span>گالری طلای اصیل — تاکستان</span></div></div>' +
          '</div>' +
          '<div class="about-collage">' +
            '<div class="ac-img ac-1"><img src="' + imgs[0].images[0] + '" alt=""></div>' +
            '<div class="ac-img ac-2"><img src="' + (imgs[1] ? imgs[1].images[0] : imgs[0].images[0]) + '" alt=""></div>' +
            '<div class="ac-img ac-3"><img src="' + (imgs[2] ? imgs[2].images[0] : imgs[0].images[0]) + '" alt=""></div>' +
            '<div class="ac-badge"><b>۱۵+</b><span>سال تجربه</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="about-stats">' +
          [['۱۵+', 'سال تجربه'], ['۳۱', 'قطعه منتخب'], ['۱۸ هزار+', 'مشتری وفادار'], ['۹۸٪', 'رضایت خرید']].map(([n, l]) =>
            '<div class="about-stat"><b>' + n + '</b><span>' + l + '</span></div>').join('') +
        '</div>' +
        '<div class="sec-head center" style="margin-top:64px"><span class="eyebrow">مسیر ما</span><h2>یک دهه و نیم درخشش</h2></div>' +
        '<div class="about-timeline">' +
          [['۱۳۹۰', 'آغاز با یک ویترین کوچک', 'فرزاد گالری کار خود را با مجموعه‌ای محدود از طلای کلاسیک در تاکستان آغاز کرد.'],
           ['۱۳۹۵', 'افتتاح گالری اختصاصی', 'با استقبال مشتریان، گالری فیزیکی در مجتمع تجاری پارس افتتاح شد.'],
           ['۱۴۰۰', 'ورود به فروشگاه آنلاین', 'خرید آسان‌تر با ارسال بیمه‌شده به سراسر کشور فراهم شد.'],
           ['۱۴۰۳', 'بازطراحی تجربه خرید', 'وب‌سایت و خدمات دیجیتال گالری با تمرکز بر شفافیت قیمت بازطراحی شد.']].map(([y, t, d], i) =>
            '<div class="at-item"><div class="at-year">' + y + '</div><div class="at-dot"></div><div class="at-body"><b>' + t + '</b><p>' + d + '</p></div></div>').join('') +
        '</div>' +
        '<div class="sec-head center" style="margin-top:64px"><span class="eyebrow">ارزش‌های ما</span><h2>چرا فرزاد گالری؟</h2></div>' +
        '<div class="grid g-3 about-values">' +
          [['shield', 'ضمانت اصالت', 'تمامی محصولات دارای فاکتور رسمی، کد رهگیری و ضمانت اصالت هستند.'],
           ['scale', 'قیمت‌گذاری شفاف', 'قیمت هر قطعه بر اساس نرخ لحظه‌ای طلا و با نمایش کامل اجزا محاسبه می‌شود.'],
           ['refresh', 'بازخرید مطمئن', 'امکان بازخرید و تبدیل طلا با کارمزد منصفانه و بدون دردسر.']].map(([ic, t, d]) =>
            '<div class="card value-card"><div class="value-ico">' + icon(ic, 22) + '</div><h3>' + t + '</h3><p>' + d + '</p></div>').join('') +
        '</div>' +
        '<div class="about-cta"><div><h3>آماده‌ی درخشیدن هستید؟</h3><p class="small muted">مجموعه‌ی پاییز و زمستان ما را ببینید.</p></div>' +
          '<a class="btn btn-gold" href="#/shop">' + icon('gem', 16) + ' مشاهده مجموعه</a></div>' +
      '</div>';
  }

  /* ============================================================
     CONTACT
     ============================================================ */
  function contactPage(view) {
    const s = FG.settings();
    view.innerHTML = pageHead('تماس با ما', 'برای مشاوره خرید و هر سؤالی در کنار شما هستیم', [['تماس با ما', null]]) +
      '<div class="container section tight"><div class="contact-grid">' +
        '<div class="contact-info">' +
          '<div class="contact-card"><div class="ci-ico">' + icon('phone', 19) + '</div><div><span>تلفن گالری</span><a href="tel:' + s.phone + '">' + FG.faDigits(s.phone) + '</a></div></div>' +
          '<div class="contact-card"><div class="ci-ico">' + icon('pin', 19) + '</div><div><span>آدرس</span><b>' + FG.escapeHTML(s.address) + '</b></div></div>' +
          '<div class="contact-card"><div class="ci-ico">' + icon('mail', 19) + '</div><div><span>ایمیل</span><a href="mailto:' + s.email + '">' + s.email + '</a></div></div>' +
          '<div class="contact-card"><div class="ci-ico">' + icon('clock', 19) + '</div><div><span>ساعات کاری</span><b>' + FG.escapeHTML(s.workHours) + '</b></div></div>' +
          '<div class="contact-socials">' +
            '<a href="https://instagram.com/' + s.instagram + '" target="_blank" rel="noopener" class="social-btn">' + icon('instagram', 17) + ' اینستاگرام</a>' +
            '<a href="https://wa.me/98' + String(s.whatsapp).replace(/^0/, '') + '" target="_blank" rel="noopener" class="social-btn">' + icon('whatsapp', 17) + ' واتساپ</a>' +
          '</div>' +
          '<div class="contact-map"><div class="map-grid"></div><div class="map-pin">' + icon('pin', 26) + '</div><div class="map-label">' + icon('gem', 12) + ' فرزاد گالری — تاکستان</div>' +
            '<a class="map-link" href="https://maps.google.com/?q=' + encodeURIComponent(s.address) + '" target="_blank" rel="noopener">' + icon('external', 12) + ' مسیریابی</a></div>' +
        '</div>' +
        '<form class="form-card contact-form" id="contactForm" style="margin:0"><h3><span class="n">' + icon('mail', 14) + '</span> ارسال پیام</h3>' +
          '<div class="form-grid">' +
            '<div class="field"><label>نام و نام خانوادگی <b>*</b></label><input class="input" name="name" placeholder="مثلاً سارا محمدی" required></div>' +
            '<div class="field"><label>شماره موبایل <b>*</b></label><input class="input" name="phone" placeholder="۰۹۱۲۱۲۳۴۵۶۷" inputmode="tel" required></div>' +
            '<div class="field full"><label>موضوع</label><select class="input" name="subject"><option>مشاوره خرید</option><option>پیگیری سفارش</option><option>بازخرید طلا</option><option>همکاری</option><option>سایر</option></select></div>' +
            '<div class="field full"><label>متن پیام <b>*</b></label><textarea class="input" name="text" rows="5" placeholder="پیام خود را بنویسید…" required></textarea></div>' +
          '</div>' +
          '<button class="btn btn-gold" type="submit">' + icon('mail', 16) + ' ارسال پیام</button>' +
          '<p class="small muted" style="margin-top:12px">پاسخ‌دهی در ساعات کاری، حداکثر تا ۲۴ ساعت.</p>' +
        '</form>' +
      '</div></div>';

    document.getElementById('contactForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      const name = f.querySelector('[name="name"]').value.trim();
      const phone = f.querySelector('[name="phone"]').value.trim();
      const subject = f.querySelector('[name="subject"]').value;
      const text = f.querySelector('[name="text"]').value.trim();
      if (name.length < 3) return UI.toast('نام را کامل وارد کنید', 'err');
      if (!/^09\d{9}$/.test(phone)) return UI.toast('شماره موبایل معتبر نیست', 'err');
      if (text.length < 5) return UI.toast('متن پیام را بنویسید', 'err');
      FG.DB.messages.unshift({ id: FG.uid('msg'), name, phone, subject, text, date: FG.nowISO(), read: false });
      FG.save();
      UI.toast('پیام شما دریافت شد؛ به‌زودی پاسخ می‌دهیم', 'ok');
      f.reset();
    });
  }

  FG.page('/rates', ratesPage);
  FG.page('/calc', calcPage);
  FG.page('/blog', blogPage);
  FG.page('/blog/:id', postPage);
  FG.page('/faq', faqPage);
  FG.page('/about', aboutPage);
  FG.page('/contact', contactPage);
})();
