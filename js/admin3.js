/* ============================================================
   FARZAD GALLERY — Admin: rates, coupons, blog, reviews,
   messages, settings, reports
   ============================================================ */
(function () {
  'use strict';
  const FG = window.FG, UI = window.FGUI, Admin = window.Admin;
  const icon = UI.icon, money = FG.money, fa = FG.fa, esc = FG.escapeHTML;

  function admHead(title, sub, actions) {
    return '<div class="adm-head"><div><h1>' + title + '</h1><p>' + sub + '</p></div>' +
      (actions ? '<div class="actions">' + actions + '</div>' : '') + '</div>';
  }
  function emptyBox(ic, title, sub, action) {
    return '<div class="adm-empty"><div class="ico">' + icon(ic, 24) + '</div><h3>' + title + '</h3><p>' + sub + '</p>' + (action || '') + '</div>';
  }
  function deltaPill(d) {
    return '<span class="delta ' + (d >= 0 ? 'up' : 'down') + '" style="font-size:9.5px">' + (d >= 0 ? '▲' : '▼') + ' ' + fa(Math.abs(d).toFixed(2)) + '٪</span>';
  }
  function switchHTML(id, on) { return '<span class="adm-switch ' + (on ? 'on' : '') + '" id="' + id + '" role="switch" tabindex="0"></span>'; }

  /* ============================================================
     RATES
     ============================================================ */
  function ratesPage(view) {
    function render() {
      const r = FG.DB.rates;
      const hist = (r.history || []).map((x) => x.v);
      view.innerHTML = admHead('نرخ طلا و ارز', 'مدیریت نرخ‌های مبنای قیمت‌گذاری فروشگاه',
        '<button class="btn btn-gold btn-sm" id="saveRates">' + icon('check', 15) + ' ذخیره نرخ‌ها</button>') +
        '<div class="adm-grid">' +
          '<div class="adm-card"><div class="adm-card-head"><h3>' + icon('coins', 16) + ' نرخ‌های فعلی</h3><span class="adm-count">تومان</span></div>' +
            '<div class="adm-card-body" style="padding:6px 18px 16px">' +
              FG.rates.meta.map((m) => '<div class="adm-rate-row"><span class="rr-name">' + icon('coins', 14) + ' ' + m.label + '</span>' +
                '<span style="display:flex;align-items:center;gap:10px">' + deltaPill(Number((r.deltas || {})[m.key] || 0)) +
                '<input class="input" data-rate-key="' + m.key + '" inputmode="numeric" value="' + Number(r[m.key]) + '">' +
                '<span class="unit">' + (m.key === 'ounce' ? 'دلار' : 'تومان') + '</span></span></div>').join('') +
            '</div></div>' +
          '<div style="display:flex;flex-direction:column;gap:16px">' +
            '<div class="adm-card"><div class="adm-card-head"><h3>' + icon('chart', 16) + ' نمودار طلای ۱۸ عیار</h3></div>' +
              '<div class="adm-card-body" style="padding:14px 18px">' + UI.lineChart(hist.slice(-45), { h: 170, color: '#d4af37' }) +
                '<div class="flex between" style="margin-top:8px"><span class="small muted">آخرین به‌روزرسانی</span><span class="small" style="color:var(--gold-hi)">' + FG.dateTimeFa(r.updatedAt) + '</span></div></div></div>' +
            '<div class="adm-card"><div class="adm-card-head"><h3>' + icon('sliders', 16) + ' تنظیمات بازار</h3></div>' +
              '<div class="adm-card-body" style="padding:16px 18px">' +
                '<div class="flex between" style="padding:4px 0 14px"><div><b style="font-size:11.5px">به‌روزرسانی خودکار نرخ</b><div class="adm-hint">شبیه‌سازی نوسان لحظه‌ای بازار در نسخه دمو</div></div>' + switchHTML('liveSimSwitch', !!FG.settings().liveSim) + '</div>' +
                '<button class="btn btn-dark btn-sm btn-block" id="simBtn">' + icon('refresh', 14) + ' شبیه‌سازی نوسان جدید</button>' +
                '<div class="adm-hint" style="margin-top:10px;line-height:1.9">با ذخیره نرخ‌ها، قیمت تمام محصولات و صفحه‌ی نرخ‌ها بلافاصله به‌روزرسانی می‌شود.</div>' +
              '</div></div>' +
          '</div>' +
        '</div>';
      document.getElementById('liveSimSwitch').addEventListener('click', (e) => {
        e.currentTarget.classList.toggle('on');
      });
      document.getElementById('saveRates').addEventListener('click', save);
      document.getElementById('simBtn').addEventListener('click', () => {
        const drift = (Math.random() - 0.5) * 0.006;
        Object.keys(FG.DB.rates.deltas || {}).forEach((k) => { /* keep shape */ });
        ['gold18', 'gold24', 'coinFull', 'coinOld', 'coinHalf', 'coinQuarter', 'coinGram', 'silver'].forEach((k) => {
          const old = Number(FG.DB.rates[k]) || 0;
          const nv = Math.max(1000, Math.round(old * (1 + drift) / 1000) * 1000);
          FG.DB.rates.deltas[k] = old ? Math.round((nv - old) / old * 10000) / 100 : 0;
          FG.DB.rates[k] = nv;
        });
        FG.DB.rates.updatedAt = FG.nowISO();
        FG.DB.rates.history.push({ t: FG.nowISO(), v: FG.DB.rates.gold18 });
        if (FG.DB.rates.history.length > 90) FG.DB.rates.history.shift();
        FG.save(); FG.emit('rates'); UI.toast('نوسان بازار شبیه‌سازی شد', 'ok'); render();
      });
    }
    function save() {
      const inputs = view.querySelectorAll('[data-rate-key]');
      const updates = {};
      let bad = false;
      inputs.forEach((inp) => {
        const v = Math.round(Number(String(inp.value).replace(/[,٬\s]/g, '')));
        if (!v || v < 0) { bad = true; inp.style.borderColor = 'var(--red)'; }
        else updates[inp.dataset.rateKey] = v;
      });
      if (bad) return UI.toast('مقادیر نرخ را به‌صورت عدد معتبر وارد کنید', 'err');
      const deltas = FG.DB.rates.deltas || (FG.DB.rates.deltas = {});
      Object.keys(updates).forEach((k) => {
        const old = Number(FG.DB.rates[k]) || 0;
        const nv = updates[k];
        deltas[k] = old ? Math.round((nv - old) / old * 10000) / 100 : 0;
        FG.DB.rates[k] = nv;
      });
      FG.DB.rates.updatedAt = FG.nowISO();
      FG.DB.rates.history.push({ t: FG.nowISO(), v: FG.DB.rates.gold18 });
      if (FG.DB.rates.history.length > 90) FG.DB.rates.history.shift();
      FG.DB.settings.liveSim = document.getElementById('liveSimSwitch').classList.contains('on');
      FG.save(); FG.emit('rates'); UI.toast('نرخ‌ها با موفقیت ذخیره شد', 'ok'); render();
    }
    render();
  }

  /* ============================================================
     COUPONS
     ============================================================ */
  function couponsPage(view) {
    function render() {
      const list = FG.DB.coupons;
      const active = list.filter((c) => c.active).length;
      const used = list.reduce((s, c) => s + (Number(c.used) || 0), 0);
      const rows = list.map((c) =>
        '<tr><td><span class="coupon-code">' + esc(c.code) + '</span></td>' +
        '<td class="small">' + (c.type === 'pct' ? 'درصدی' : 'مبلغ ثابت') + '</td>' +
        '<td class="t-price">' + (c.type === 'pct' ? fa(c.value) + '٪' : money(c.value) + ' تومان') + '</td>' +
        '<td class="small muted">' + (Number(c.minTotal) ? money(c.minTotal) + ' تومان' : 'بدون حداقل') + '</td>' +
        '<td class="small muted">' + (c.expiresAt ? FG.dateFa(c.expiresAt) : 'بدون انقضا') + '</td>' +
        '<td class="small">' + fa(c.used || 0) + ' بار</td>' +
        '<td>' + (c.active ? '<span class="badge badge-green" style="font-size:9px">فعال</span>' : '<span class="badge badge-muted" style="font-size:9px">غیرفعال</span>') + '</td>' +
        '<td><div class="t-actions"><button data-cedit="' + c.code + '" title="ویرایش">' + icon('edit', 14) + '</button>' +
        '<button data-ctoggle="' + c.code + '" title="' + (c.active ? 'غیرفعال' : 'فعال') + '">' + icon(c.active ? 'eye' : 'check', 14) + '</button>' +
        '<button data-cdel="' + c.code + '" title="حذف" style="color:var(--red)">' + icon('trash', 14) + '</button></div></td></tr>').join('');

      view.innerHTML = admHead('کدهای تخفیف', 'مدیریت کمپین‌ها و کدهای فروش',
        '<button class="btn btn-gold btn-sm" id="addCoupon">' + icon('plus', 15) + ' کد جدید</button>') +
        '<div class="adm-stats" style="grid-template-columns:repeat(3,1fr)">' +
          Admin.statCard('کل کدها', fa(list.length), 'percent', '', 'تعریف‌شده') +
          Admin.statCard('کدهای فعال', fa(active), 'checkCircle', '', 'در حال اجرا') +
          Admin.statCard('تعداد استفاده', fa(used), 'cart', '', 'کل سفارش‌ها') +
        '</div>' +
        '<div class="adm-card"><div class="adm-table-wrap coupon-table"><table class="adm-table"><thead><tr><th>کد</th><th>نوع</th><th>مقدار</th><th>حداقل خرید</th><th>انقضا</th><th>استفاده</th><th>وضعیت</th><th></th></tr></thead><tbody>' +
        (rows || '<tr><td colspan="8" class="t-empty">کدی تعریف نشده است</td></tr>') + '</tbody></table></div></div>';

      document.getElementById('addCoupon').addEventListener('click', () => couponModal(null, render));
      view.querySelectorAll('[data-cedit]').forEach((b) => b.addEventListener('click', () => couponModal(FG.DB.coupons.find((c) => c.code === b.dataset.cedit), render)));
      view.querySelectorAll('[data-ctoggle]').forEach((b) => b.addEventListener('click', () => {
        const c = FG.DB.coupons.find((x) => x.code === b.dataset.ctoggle);
        c.active = !c.active; FG.save(); UI.toast(c.active ? 'کد فعال شد' : 'کد غیرفعال شد', 'ok'); render();
      }));
      view.querySelectorAll('[data-cdel]').forEach((b) => b.addEventListener('click', () => {
        UI.confirm('کد تخفیف «' + b.dataset.cdel + '» حذف شود؟', { title: 'حذف کد تخفیف', ok: 'حذف' }).then((ok) => {
          if (!ok) return;
          FG.DB.coupons = FG.DB.coupons.filter((x) => x.code !== b.dataset.cdel);
          FG.save(); UI.toast('کد حذف شد', 'ok'); render();
        });
      }));
    }
    render();
  }

  function couponModal(c, done) {
    const isEdit = !!c;
    const d = c || { code: '', type: 'pct', value: 10, minTotal: 0, expiresAt: '', active: true, used: 0 };
    const m = UI.openModal(
      '<form id="couponForm"><div class="adm-form-grid">' +
        '<div class="field"><label>کد تخفیف <b>*</b></label><input class="input" name="code" value="' + esc(d.code) + '" placeholder="مثلاً SUMMER20" style="letter-spacing:.08em;text-transform:uppercase" required></div>' +
        '<div class="field"><label>نوع تخفیف</label><select class="select" name="type"><option value="pct"' + (d.type === 'pct' ? ' selected' : '') + '>درصدی</option><option value="fixed"' + (d.type === 'fixed' ? ' selected' : '') + '>مبلغ ثابت</option></select></div>' +
        '<div class="field"><label>مقدار <b>*</b></label><input class="input" name="value" type="number" min="1" value="' + d.value + '" required></div>' +
        '<div class="field"><label>حداقل مبلغ خرید (تومان)</label><input class="input" name="minTotal" type="number" min="0" value="' + (d.minTotal || 0) + '"></div>' +
        '<div class="field"><label>تاریخ انقضا</label><input class="input" name="expires" type="date" value="' + (d.expiresAt ? d.expiresAt.slice(0, 10) : '') + '"></div>' +
        '<div class="field" style="flex-direction:row;align-items:center;gap:10px;margin-top:26px"><span class="adm-switch ' + (d.active ? 'on' : '') + '" id="cActive"></span><label style="margin:0">کد فعال باشد</label></div>' +
      '</div><div class="adm-form-actions"><button type="button" class="btn btn-dark btn-sm" data-close>انصراف</button>' +
      '<button class="btn btn-gold btn-sm" type="submit">' + icon('check', 15) + ' ذخیره</button></div></form>',
      { title: isEdit ? 'ویرایش کد تخفیف' : 'کد تخفیف جدید' }
    );
    let active = !!d.active;
    const sw = m.querySelector('#cActive');
    sw.addEventListener('click', () => { active = !active; sw.classList.toggle('on', active); });
    m.querySelector('[data-close]').addEventListener('click', UI.closeModal);
    m.querySelector('#couponForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      const code = f.querySelector('[name="code"]').value.trim().toUpperCase();
      const value = Number(f.querySelector('[name="value"]').value);
      if (code.length < 3) return UI.toast('کد باید حداقل ۳ کاراکتر باشد', 'err');
      if (!value || value <= 0) return UI.toast('مقدار تخفیف را وارد کنید', 'err');
      if (!isEdit && FG.DB.coupons.some((x) => x.code === code)) return UI.toast('این کد قبلاً ثبت شده است', 'err');
      const exp = f.querySelector('[name="expires"]').value;
      const obj = {
        code, type: f.querySelector('[name="type"]').value, value,
        minTotal: Number(f.querySelector('[name="minTotal"]').value) || 0,
        expiresAt: exp ? new Date(exp + 'T23:59:59').toISOString() : null,
        active, used: d.used || 0,
      };
      if (isEdit) { Object.assign(c, obj); if (obj.code !== d.code) { /* code changed */ } }
      else FG.DB.coupons.push(obj);
      FG.save(); UI.closeModal(); UI.toast('کد تخفیف ذخیره شد', 'ok'); done && done();
    });
  }

  /* ============================================================
     BLOG
     ============================================================ */
  function blogPage(view) {
    function render() {
      const posts = FG.DB.posts.slice().sort((a, b) => new Date(b.date) - new Date(a.date));
      const rows = posts.map((p) =>
        '<tr><td><div class="t-name"><div class="t-thumb"><img src="' + p.image + '" alt="" loading="lazy"></div>' +
          '<div><div class="t-title">' + esc(p.title) + '</div><div class="t-sub">' + esc(p.tag) + '</div></div></div></td>' +
        '<td class="small muted">' + esc(p.author) + '</td>' +
        '<td class="small muted">' + FG.dateFa(p.date) + '</td>' +
        '<td class="small">' + fa(p.body.length) + ' پاراگراف</td>' +
        '<td><div class="t-actions"><a href="#/blog/' + p.id + '" target="_blank" title="مشاهده">' + icon('eye', 14) + '</a>' +
          '<button data-bedit="' + p.id + '" title="ویرایش">' + icon('edit', 14) + '</button>' +
          '<button data-bdel="' + p.id + '" title="حذف" style="color:var(--red)">' + icon('trash', 14) + '</button></div></td></tr>').join('');

      view.innerHTML = admHead('وبلاگ', fa(posts.length) + ' مطلب منتشر شده',
        '<button class="btn btn-gold btn-sm" id="addPost">' + icon('plus', 15) + ' نوشته جدید</button>') +
        '<div class="adm-card"><div class="adm-table-wrap blog-table"><table class="adm-table"><thead><tr><th>عنوان</th><th>نویسنده</th><th>تاریخ</th><th>حجم</th><th></th></tr></thead><tbody>' +
        (rows || '<tr><td colspan="5" class="t-empty">مطلبی وجود ندارد</td></tr>') + '</tbody></table></div></div>';

      document.getElementById('addPost').addEventListener('click', () => postModal(null, render));
      view.querySelectorAll('[data-bedit]').forEach((b) => b.addEventListener('click', () => postModal(FG.DB.posts.find((p) => p.id === b.dataset.bedit), render)));
      view.querySelectorAll('[data-bdel]').forEach((b) => b.addEventListener('click', () => {
        UI.confirm('این مطلب حذف شود؟', { title: 'حذف مطلب', ok: 'حذف' }).then((ok) => {
          if (!ok) return;
          FG.DB.posts = FG.DB.posts.filter((p) => p.id !== b.dataset.bdel);
          FG.save(); UI.toast('مطلب حذف شد', 'ok'); render();
        });
      }));
    }
    render();
  }

  function bodyToText(body) {
    return (body || []).map(([t, x]) => t === 'h3' ? '## ' + x : t === 'quote' ? '> ' + x : x).join('\n\n');
  }
  function textToBody(text) {
    return String(text).split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean).map((b) => {
      if (b.startsWith('## ')) return ['h3', b.slice(3).trim()];
      if (b.startsWith('> ')) return ['quote', b.slice(2).trim()];
      return ['p', b.replace(/\s*\n\s*/g, ' ')];
    });
  }

  function postModal(p, done) {
    const isEdit = !!p;
    const d = p || { title: '', tag: 'دانستنی‌ها', author: 'فرزاد گالری', image: 'img/p2429.jpeg', excerpt: '', body: [] };
    const tags = ['دانستنی‌ها', 'بازار طلا', 'راهنمای خرید', 'نگهداری', 'اصالت', 'اخبار'];
    const m = UI.openModal(
      '<form id="postForm"><div class="adm-form-grid">' +
        '<div class="field full"><label>عنوان مطلب <b>*</b></label><input class="input" name="title" value="' + esc(d.title) + '" required></div>' +
        '<div class="field"><label>دسته / برچسب</label><select class="select" name="tag">' + tags.map((t) => '<option' + (d.tag === t ? ' selected' : '') + '>' + t + '</option>').join('') + '</select></div>' +
        '<div class="field"><label>نویسنده</label><input class="input" name="author" value="' + esc(d.author) + '"></div>' +
        '<div class="field full"><label>خلاصه مطلب</label><textarea class="input" name="excerpt" rows="2">' + esc(d.excerpt) + '</textarea></div>' +
        '<div class="field full"><label>تصویر شاخص</label><input class="input" name="image" value="' + esc(d.image) + '" placeholder="img/p2429.jpeg"></div>' +
        '<div class="field full"><label>متن مطلب <b>*</b></label><textarea class="input" name="body" rows="10" style="font-size:12.5px;line-height:2">' + esc(bodyToText(d.body)) + '</textarea>' +
          '<div class="adm-hint">پاراگراف‌ها را با یک خط خالی جدا کنید. برای تیتر از «## » و برای نقل‌قول از «> » در ابتدای خط استفاده کنید.</div></div>' +
      '</div><div class="adm-form-actions"><button type="button" class="btn btn-dark btn-sm" data-close>انصراف</button>' +
      '<button class="btn btn-gold btn-sm" type="submit">' + icon('check', 15) + ' ' + (isEdit ? 'ذخیره تغییرات' : 'انتشار مطلب') + '</button></div></form>',
      { title: isEdit ? 'ویرایش مطلب' : 'مطلب جدید', wide: true }
    );
    m.querySelector('[data-close]').addEventListener('click', UI.closeModal);
    m.querySelector('#postForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      const title = f.querySelector('[name="title"]').value.trim();
      const body = textToBody(f.querySelector('[name="body"]').value);
      if (title.length < 5) return UI.toast('عنوان را کامل وارد کنید', 'err');
      if (!body.length) return UI.toast('متن مطلب را وارد کنید', 'err');
      const obj = {
        title, tag: f.querySelector('[name="tag"]').value,
        author: f.querySelector('[name="author"]').value.trim() || 'فرزاد گالری',
        image: f.querySelector('[name="image"]').value.trim() || 'img/p2429.jpeg',
        excerpt: f.querySelector('[name="excerpt"]').value.trim() || body[0][1].slice(0, 120) + '…',
        body,
      };
      if (isEdit) Object.assign(p, obj);
      else FG.DB.posts.unshift(Object.assign({ id: FG.uid('post'), date: FG.nowISO() }, obj));
      FG.save(); UI.closeModal(); UI.toast(isEdit ? 'مطلب به‌روزرسانی شد' : 'مطلب منتشر شد', 'ok'); done && done();
    });
  }

  /* ============================================================
     REVIEWS
     ============================================================ */
  let rvFilter = { q: '', rating: '' };

  function reviewsPage(view) {
    function render() {
      const all = [];
      FG.products().forEach((p) => (p.reviews || []).forEach((r, i) => all.push({ p, r, i })));
      all.sort((a, b) => new Date(b.r.date) - new Date(a.r.date));
      let list = all;
      if (rvFilter.q) list = list.filter((x) => x.p.name.includes(rvFilter.q) || x.r.name.includes(rvFilter.q) || x.r.text.includes(rvFilter.q));
      if (rvFilter.rating) list = list.filter((x) => Number(x.r.rating) === Number(rvFilter.rating));
      const avg = all.length ? all.reduce((s, x) => s + Number(x.r.rating), 0) / all.length : 0;
      const five = all.filter((x) => Number(x.r.rating) === 5).length;

      const rows = list.map((x) =>
        '<tr><td><div class="t-name"><div class="t-thumb"><img src="' + x.p.images[0] + '" alt=""></div>' +
          '<div><div class="t-title">' + esc(x.p.name) + '</div><div class="t-sub">' + esc(FG.categoryName(x.p.cat)) + '</div></div></div></td>' +
        '<td><b style="font-size:11px">' + esc(x.r.name) + '</b><div class="t-sub">' + FG.dateFa(x.r.date) + '</div></td>' +
        '<td>' + FG.stars(Number(x.r.rating), 11) + '</td>' +
        '<td class="small" style="max-width:260px;line-height:1.9">' + esc(x.r.text) + '</td>' +
        '<td><div class="t-actions"><button data-rdel="' + x.p.id + ':' + x.i + '" title="حذف دیدگاه" style="color:var(--red)">' + icon('trash', 14) + '</button></div></td></tr>').join('');

      view.innerHTML = admHead('دیدگاه‌های مشتریان', fa(all.length) + ' دیدگاه ثبت شده', '') +
        '<div class="adm-stats" style="grid-template-columns:repeat(3,1fr)">' +
          Admin.statCard('میانگین امتیاز', fa(avg.toFixed(1)) + ' <small>از ۵</small>', 'star', '', 'کل دیدگاه‌ها') +
          Admin.statCard('دیدگاه‌های ۵ ستاره', fa(five), 'sparkles', '', 'رضایت بالا') +
          Admin.statCard('کل دیدگاه‌ها', fa(all.length), 'edit', '', 'ثبت‌شده') +
        '</div>' +
        '<div class="adm-card"><div class="adm-toolbar"><div class="left">' +
          '<div class="search">' + icon('search', 14) + '<input class="input" id="rSearch" placeholder="محصول، نام یا متن…" value="' + esc(rvFilter.q) + '"></div>' +
          '<select class="select" id="rRating"><option value="">همه امتیازها</option>' + [5, 4, 3, 2, 1].map((n) => '<option value="' + n + '"' + (String(rvFilter.rating) === String(n) ? ' selected' : '') + '>' + fa(n) + ' ستاره</option>').join('') + '</select>' +
        '</div><span class="adm-count">' + fa(list.length) + ' دیدگاه</span></div>' +
        '<div class="adm-table-wrap reviews-table"><table class="adm-table"><thead><tr><th>محصول</th><th>کاربر</th><th>امتیاز</th><th>متن</th><th></th></tr></thead><tbody>' +
        (rows || '<tr><td colspan="5" class="t-empty">دیدگاهی با این فیلتر پیدا نشد</td></tr>') + '</tbody></table></div></div>';

      let deb;
      document.getElementById('rSearch').addEventListener('input', (e) => {
        clearTimeout(deb);
        deb = setTimeout(() => { rvFilter.q = e.target.value.trim(); render(); const i = document.getElementById('rSearch'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250);
      });
      document.getElementById('rRating').addEventListener('change', (e) => { rvFilter.rating = e.target.value; render(); });
      view.querySelectorAll('[data-rdel]').forEach((b) => b.addEventListener('click', () => {
        const [pid, idx] = b.dataset.rdel.split(':');
        UI.confirm('این دیدگاه حذف شود؟', { title: 'حذف دیدگاه', ok: 'حذف' }).then((ok) => {
          if (!ok) return;
          const p = FG.productById(pid);
          p.reviews.splice(Number(idx), 1);
          p.rating = p.reviews.length ? Math.round(p.reviews.reduce((s, r) => s + Number(r.rating), 0) / p.reviews.length * 10) / 10 : 5;
          FG.save(); UI.toast('دیدگاه حذف شد', 'ok'); render();
        });
      }));
    }
    render();
  }

  /* ============================================================
     MESSAGES
     ============================================================ */
  let msgSel = null;

  function refreshMsgBadge() {
    const link = document.querySelector('.adm-nav a[data-nav="messages"]');
    if (!link) return;
    const n = FG.DB.messages.filter((m) => !m.read).length;
    let b = link.querySelector('.n');
    if (n) {
      if (!b) { b = document.createElement('span'); b.className = 'n'; link.appendChild(b); }
      b.textContent = fa(n);
    } else if (b) b.remove();
  }

  function messagesPage(view) {
    if (!FG.DB.messages.length) msgSel = null;
    else if (!msgSel || !FG.DB.messages.some((m) => m.id === msgSel)) msgSel = FG.DB.messages[0].id;
    renderMessages(view);
  }

  function renderMessages(view) {
    const list = FG.DB.messages;
    const sel = list.find((m) => m.id === msgSel) || null;
    const items = list.map((m) => {
      const subj = m.subject || 'بدون موضوع';
      return '<button class="msg-item ' + (m.read ? '' : 'unread') + ' ' + (sel && sel.id === m.id ? 'active' : '') + '" data-msg="' + m.id + '">' +
        '<div class="adm-avatar">' + esc(m.name[0] || '؟') + '</div>' +
        '<div class="mi-main"><div class="mi-top"><b>' + esc(m.name) + '</b><span>' + FG.dateFa(m.date) + '</span></div>' +
          '<div class="mi-sub">' + esc(subj) + ' — ' + esc(m.text.slice(0, 52)) + (m.text.length > 52 ? '…' : '') + '</div></div>' +
        (m.read ? '' : '<span class="mi-dot"></span>') + '</button>';
    }).join('');

    let detail = '';
    if (sel) {
      detail = '<div class="msg-detail">' +
        '<div class="md-head"><div class="adm-avatar" style="width:44px;height:44px;font-size:15px">' + esc(sel.name[0] || '؟') + '</div>' +
          '<div style="flex:1"><b style="font-size:14px">' + esc(sel.name) + '</b>' +
            '<div class="small muted">' + FG.faDigits(sel.phone) + ' • ' + FG.dateTimeFa(sel.date) + '</div></div>' +
          '<span class="badge ' + (sel.read ? 'badge-muted' : 'badge-gold') + '" style="font-size:9px">' + (sel.read ? 'خوانده شده' : 'جدید') + '</span></div>' +
        '<div class="md-subject">' + esc(sel.subject || 'بدون موضوع') + '</div>' +
        '<div class="md-body">' + esc(sel.text) + '</div>' +
        (sel.replies && sel.replies.length ? '<div class="md-replies"><div class="small muted" style="margin-bottom:6px">پاسخ‌های ارسال‌شده</div>' +
          sel.replies.map((r) => '<div class="md-reply"><p>' + esc(r.text) + '</p><span>' + FG.dateTimeFa(r.at) + '</span></div>').join('') + '</div>' : '') +
        '<div class="md-actions">' +
          '<button class="btn btn-gold btn-sm" id="replyBtn">' + icon('mail', 14) + ' پاسخ</button>' +
          '<a class="btn btn-dark btn-sm" href="tel:' + sel.phone + '">' + icon('phone', 14) + ' تماس</a>' +
          '<button class="btn btn-dark btn-sm" id="unreadBtn">' + icon('bell', 14) + ' علامت خوانده‌نشده</button>' +
          '<button class="btn btn-dark btn-sm" id="delMsgBtn" style="color:var(--red)">' + icon('trash', 14) + ' حذف</button>' +
        '</div></div>';
    } else {
      detail = emptyBox('mail', 'پیامی انتخاب نشده', 'از فهرست سمت راست یک پیام انتخاب کنید');
    }

    view.innerHTML = admHead('پیام‌ها', fa(FG.DB.messages.filter((m) => !m.read).length) + ' پیام خوانده‌نشده', '') +
      '<div class="msg-layout"><div class="adm-card msg-list">' + (items || emptyBox('mail', 'صندوق خالی است', 'پیامی از طرف مشتریان دریافت نشده')) + '</div>' +
      '<div class="adm-card msg-detail-card">' + detail + '</div></div>';

    view.querySelectorAll('[data-msg]').forEach((b) => b.addEventListener('click', () => {
      msgSel = b.dataset.msg;
      const m = FG.DB.messages.find((x) => x.id === msgSel);
      if (m && !m.read) { m.read = true; FG.save(); refreshMsgBadge(); }
      renderMessages(view);
    }));
    if (sel) {
      document.getElementById('replyBtn').addEventListener('click', () => replyModal(sel, () => renderMessages(view)));
      document.getElementById('unreadBtn').addEventListener('click', () => {
        sel.read = false; FG.save(); refreshMsgBadge(); UI.toast('به خوانده‌نشده منتقل شد', 'info'); renderMessages(view);
      });
      document.getElementById('delMsgBtn').addEventListener('click', () => {
        UI.confirm('این پیام حذف شود؟', { title: 'حذف پیام', ok: 'حذف' }).then((ok) => {
          if (!ok) return;
          FG.DB.messages = FG.DB.messages.filter((m) => m.id !== sel.id);
          msgSel = FG.DB.messages.length ? FG.DB.messages[0].id : null;
          FG.save(); refreshMsgBadge(); UI.toast('پیام حذف شد', 'ok'); renderMessages(view);
        });
      });
    }
  }

  function replyModal(m, done) {
    const box = UI.openModal(
      '<div class="small muted" style="margin-bottom:10px">پاسخ به <b style="color:var(--gold-hi)">' + esc(m.name) + '</b> — ' + FG.faDigits(m.phone) + '</div>' +
      '<textarea class="input" id="replyText" rows="5" placeholder="متن پاسخ…" style="margin-bottom:14px"></textarea>' +
      '<div class="flex" style="justify-content:flex-end;gap:8px"><button class="btn btn-dark btn-sm" data-close>انصراف</button>' +
      '<button class="btn btn-gold btn-sm" id="sendReply">' + icon('mail', 14) + ' ارسال پاسخ</button></div>',
      { title: 'پاسخ به پیام' }
    );
    box.querySelector('[data-close]').addEventListener('click', UI.closeModal);
    box.querySelector('#sendReply').addEventListener('click', () => {
      const text = box.querySelector('#replyText').value.trim();
      if (text.length < 3) return UI.toast('متن پاسخ را وارد کنید', 'err');
      m.replies = m.replies || [];
      m.replies.push({ text, at: FG.nowISO() });
      m.read = true; FG.save(); UI.closeModal(); UI.toast('پاسخ ثبت شد (نسخه دمو)', 'ok');
      done && done();
    });
  }

  /* ============================================================
     SETTINGS
     ============================================================ */
  function settingsPage(view) {
    const s = FG.settings();
    function fld(name, label, val, opts) {
      const o = opts || {};
      return '<div class="field ' + (o.full ? 'full' : '') + '"><label>' + label + '</label>' +
        (o.textarea ? '<textarea class="input" name="' + name + '" rows="' + (o.rows || 3) + '">' + esc(val) + '</textarea>' :
        '<input class="input" name="' + name + '" ' + (o.type ? 'type="' + o.type + '"' : '') + ' value="' + esc(val) + '">') + '</div>';
    }
    view.innerHTML = admHead('تنظیمات', 'اطلاعات فروشگاه، قواعد فروش و حساب مدیریت', '') +
      '<form id="settingsForm">' +
      '<div class="adm-grid settings-grid">' +
        '<div style="display:flex;flex-direction:column;gap:16px">' +
          '<div class="adm-card"><div class="adm-card-head"><h3>' + icon('home', 16) + ' اطلاعات فروشگاه</h3></div><div class="adm-card-body">' +
            '<div class="adm-form-grid">' +
              fld('brand', 'نام برند', s.brand) + fld('tagline', 'شعار', s.tagline) +
              fld('phone', 'تلفن', s.phone) + fld('whatsapp', 'واتساپ', s.whatsapp) +
              fld('email', 'ایمیل', s.email, { full: true }) +
              fld('address', 'آدرس', s.address, { full: true, textarea: true, rows: 2 }) +
              fld('instagram', 'اینستاگرام', s.instagram) + fld('workHours', 'ساعات کاری', s.workHours) +
            '</div></div></div>' +
          '<div class="adm-card"><div class="adm-card-head"><h3>' + icon('wallet', 16) + ' قواعد فروش</h3></div><div class="adm-card-body">' +
            '<div class="adm-form-grid">' +
              fld('freeShipMin', 'حداقل مبلغ ارسال رایگان (تومان)', s.freeShipMin) +
              fld('shippingCost', 'هزینه ارسال (تومان)', s.shippingCost) +
              fld('taxPct', 'مالیات بر ارزش افزوده (٪)', s.taxPct) +
              fld('defaultWage', 'اجرت پیش‌فرض (٪)', s.defaultWage) +
              fld('defaultProfit', 'سود پیش‌فرض (٪)', s.defaultProfit) +
            '</div></div></div>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:16px">' +
          '<div class="adm-card"><div class="adm-card-head"><h3>' + icon('info', 16) + ' درباره فروشگاه</h3></div><div class="adm-card-body">' +
            fld('about', 'متن درباره ما', s.about, { full: true, textarea: true, rows: 6 }) +
            '<div class="flex between" style="margin-top:12px"><div><b style="font-size:11.5px">به‌روزرسانی خودکار نرخ‌ها</b><div class="adm-hint">شبیه‌سازی نرخ لحظه‌ای در نسخه دمو</div></div>' + switchHTML('setLive', !!s.liveSim) + '</div>' +
          '</div></div>' +
          '<div class="adm-card"><div class="adm-card-head"><h3>' + icon('lock', 16) + ' حساب مدیریت</h3></div><div class="adm-card-body">' +
            '<div class="adm-form-grid">' +
              fld('adminUser', 'نام کاربری', FG.DB.admin.user) +
              fld('adminPass', 'رمز عبور', FG.DB.admin.pass) +
            '</div><div class="adm-hint">برای امنیت بیشتر، رمز عبور پیش‌فرض را تغییر دهید.</div>' +
          '</div></div>' +
          '<div class="adm-card" style="border-color:rgba(226,96,79,.25)"><div class="adm-card-head"><h3 style="color:#f09083">' + icon('refresh', 16) + ' بازنشانی نسخه دمو</h3></div>' +
            '<div class="adm-card-body"><p class="small muted" style="line-height:2;margin-bottom:12px">تمام تغییرات (محصولات، سفارش‌ها، نرخ‌ها و تنظیمات) به حالت اولیه برمی‌گردد.</p>' +
            '<button class="btn btn-dark btn-sm" id="resetDemo" style="color:#f09083">' + icon('refresh', 14) + ' بازنشانی داده‌ها</button></div></div>' +
        '</div>' +
      '</div>' +
      '<div class="settings-save"><button class="btn btn-gold" type="submit">' + icon('check', 16) + ' ذخیره تمام تنظیمات</button>' +
        '<span class="small muted">تغییرات بلافاصله در فروشگاه اعمال می‌شود.</span></div>' +
      '</form>';

    let live = !!s.liveSim;
    const liveEl = document.getElementById('setLive');
    liveEl.addEventListener('click', () => { live = !live; liveEl.classList.toggle('on', live); });
    document.getElementById('resetDemo').addEventListener('click', () => {
      UI.confirm('همه داده‌ها به حالت اولیه بازگردد؟', { title: 'بازنشانی نسخه دمو', ok: 'بازنشانی' }).then((ok) => {
        if (!ok) return;
        FG.resetDB(); UI.toast('داده‌ها بازنشانی شد', 'ok'); setTimeout(() => location.reload(), 500);
      });
    });
    document.getElementById('settingsForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      const g = (n) => (f.querySelector('[name="' + n + '"]') || {}).value || '';
      const ns = FG.DB.settings;
      ['brand', 'tagline', 'phone', 'whatsapp', 'email', 'address', 'instagram', 'workHours', 'about'].forEach((k) => { ns[k] = g(k).trim(); });
      ['freeShipMin', 'shippingCost', 'taxPct', 'defaultWage', 'defaultProfit'].forEach((k) => { ns[k] = Number(String(g(k)).replace(/[,٬\s]/g, '')) || 0; });
      ns.liveSim = live;
      const au = g('adminUser').trim();
      const ap = g('adminPass').trim();
      if (au) FG.DB.admin.user = au;
      if (ap) FG.DB.admin.pass = ap;
      FG.save(); FG.emit('rates'); UI.toast('تنظیمات با موفقیت ذخیره شد', 'ok');
    });
  }

  /* ============================================================
     REPORTS
     ============================================================ */
  let repRange = 30;

  function reportsPage(view) {
    function render() {
      const orders = FG.DB.orders.filter((o) => o.status !== 'canceled');
      const now = Date.now();
      const inRange = orders.filter((o) => new Date(o.createdAt).getTime() >= now - repRange * 86400000);
      const sales = inRange.reduce((s, o) => s + o.total, 0);
      const items = inRange.reduce((s, o) => s + o.items.reduce((a, it) => a + it.qty, 0), 0);
      const avg = inRange.length ? sales / inRange.length : 0;

      const days = [];
      for (let i = repRange - 1; i >= 0; i--) {
        const d = new Date(now - i * 86400000).toISOString().slice(0, 10);
        days.push(inRange.filter((o) => o.createdAt.slice(0, 10) === d).reduce((s, o) => s + o.total, 0));
      }

      const catRev = { women: 0, men: 0, kids: 0 };
      inRange.forEach((o) => o.items.forEach((it) => { const p = FG.productById(it.productId); if (p && catRev[p.cat] != null) catRev[p.cat] += it.unitPrice * it.qty; }));
      const catTotal = Object.values(catRev).reduce((a, b) => a + b, 0) || 1;
      const catColors = { women: '#d4af37', men: '#8a6a24', kids: '#e8d9a8' };
      const catNames = { women: 'طلا زنانه', men: 'طلا مردانه', kids: 'طلا کودکانه' };

      const statuses = ['pending', 'paid', 'processing', 'shipped', 'delivered', 'canceled'];
      const stCount = {};
      statuses.forEach((s) => { stCount[s] = FG.DB.orders.filter((o) => o.status === s).length; });
      const maxSt = Math.max(1, ...Object.values(stCount));

      const prodRev = {};
      inRange.forEach((o) => o.items.forEach((it) => { prodRev[it.productId] = (prodRev[it.productId] || 0) + it.unitPrice * it.qty; }));
      const top = Object.entries(prodRev).sort((a, b) => b[1] - a[1]).slice(0, 6);
      const custRev = {};
      inRange.forEach((o) => { custRev[o.customer.phone] = custRev[o.customer.phone] || { name: o.customer.name, phone: o.customer.phone, total: 0, count: 0 }; custRev[o.customer.phone].total += o.total; custRev[o.customer.phone].count++; });
      const topCust = Object.values(custRev).sort((a, b) => b.total - a.total).slice(0, 5);

      view.innerHTML = admHead('گزارش‌ها', 'تحلیل فروش و عملکرد فروشگاه',
        '<button class="btn btn-dark btn-sm" id="expOrders">' + icon('download', 15) + ' خروجی سفارش‌ها</button>' +
        '<button class="btn btn-gold btn-sm" id="expProducts">' + icon('download', 15) + ' خروجی محصولات</button>') +
        '<div class="adm-toolbar" style="border:1px solid rgba(255,255,255,.06);border-radius:14px;margin-bottom:16px;background:#0e0c08">' +
          '<div class="left"><span class="small muted">بازه گزارش:</span>' +
            [7, 30, 90].map((n) => '<button class="rep-range ' + (repRange === n ? 'active' : '') + '" data-rep="' + n + '">' + fa(n) + ' روز</button>').join('') + '</div>' +
          '<span class="adm-count">' + FG.dateFa(new Date(now - repRange * 86400000).toISOString()) + ' تا امروز</span></div>' +
        '<div class="adm-stats">' +
          Admin.statCard('فروش دوره', Admin.compact(sales) + ' <small>تومان</small>', 'wallet', '', fa(inRange.length) + ' سفارش') +
          Admin.statCard('میانگین سفارش', Admin.compact(avg) + ' <small>تومان</small>', 'chart', '', 'میانگین') +
          Admin.statCard('قطعات فروخته‌شده', fa(items), 'gem', '', 'قطعه') +
          Admin.statCard('مشتریان دوره', fa(new Set(inRange.map((o) => o.customer.phone)).size), 'users', '', 'خریدار') +
        '</div>' +
        '<div class="adm-grid">' +
          '<div class="adm-card"><div class="adm-card-head"><h3>' + icon('chart', 16) + ' روند فروش</h3></div>' +
            '<div class="adm-card-body"><div id="repChart">' + UI.lineChart(days, { h: 220, color: '#d4af37' }) + '</div></div></div>' +
          '<div class="adm-card"><div class="adm-card-head"><h3>' + icon('gem', 16) + ' سهم دسته‌بندی</h3></div>' +
            '<div class="adm-card-body" style="display:flex;flex-direction:column;align-items:center;gap:12px">' +
              '<div style="position:relative">' + UI.donut(Object.keys(catRev).map((k) => ({ value: catRev[k], color: catColors[k] })), { size: 160, stroke: 20 }) +
                '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><span class="small muted">کل</span><b style="font-size:11px;color:var(--gold-hi)">' + Admin.compact(catTotal) + '</b></div></div>' +
              Object.keys(catRev).map((k) => '<div class="flex between" style="width:100%"><span class="flex" style="gap:7px;font-size:10.5px;color:var(--muted)"><i style="width:8px;height:8px;border-radius:2px;background:' + catColors[k] + ';display:inline-block"></i>' + catNames[k] + '</span><b style="font-size:10.5px">' + fa(Math.round(catRev[k] / catTotal * 100)) + '٪</b></div>').join('') +
            '</div></div>' +
        '</div>' +
        '<div class="adm-grid">' +
          '<div class="adm-card"><div class="adm-card-head"><h3>' + icon('star', 16) + ' پرفروش‌ترین محصولات</h3><a class="link" href="#/products">محصولات ←</a></div>' +
            '<div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>محصول</th><th>فروش</th><th>تعداد</th></tr></thead><tbody>' +
            (top.length ? top.map(([pid, rev]) => { const p = FG.productById(pid); if (!p) return ''; return '<tr><td><div class="t-name"><div class="t-thumb"><img src="' + p.images[0] + '" alt=""></div><div class="t-title">' + esc(p.name) + '</div></div></td><td class="t-price">' + Admin.compact(rev) + '</td><td class="small">' + fa(inRange.reduce((s, o) => s + o.items.filter((it) => String(it.productId) === String(pid)).reduce((a, it) => a + it.qty, 0), 0)) + '</td></tr>'; }).join('') : '<tr><td colspan="3" class="t-empty">در این بازه فروشی ثبت نشده</td></tr>') +
            '</tbody></table></div></div>' +
          '<div class="adm-card"><div class="adm-card-head"><h3>' + icon('receipt', 16) + ' وضعیت سفارش‌ها</h3></div><div class="adm-card-body">' +
            statuses.map((s) => '<div style="margin-bottom:11px"><div class="flex between" style="margin-bottom:4px"><span class="small">' + (FG.orders.STATUS[s] || {}).label + '</span><b class="small">' + fa(stCount[s]) + '</b></div>' +
              '<div class="adm-progress"><i style="width:' + (stCount[s] / maxSt * 100) + '%"></i></div></div>').join('') +
          '</div></div>' +
        '</div>' +
        '<div class="adm-card"><div class="adm-card-head"><h3>' + icon('users', 16) + ' بهترین مشتریان دوره</h3><a class="link" href="#/customers">مشتریان ←</a></div>' +
          '<div class="adm-table-wrap"><table class="adm-table"><thead><tr><th>مشتری</th><th>موبایل</th><th>تعداد سفارش</th><th>مجموع خرید</th></tr></thead><tbody>' +
          (topCust.length ? topCust.map((c, i) => '<tr><td><div class="t-name"><span class="small muted" style="width:14px">' + fa(i + 1) + '</span><div class="adm-avatar" style="width:28px;height:28px;font-size:10px">' + esc(c.name[0]) + '</div><b style="font-size:11px">' + esc(c.name) + '</b></div></td>' +
            '<td class="small" style="direction:ltr;text-align:right">' + FG.faDigits(c.phone) + '</td><td class="small">' + fa(c.count) + '</td><td class="t-price">' + Admin.compact(c.total) + '</td></tr>').join('') : '<tr><td colspan="4" class="t-empty">مشتری‌ای در این بازه خرید نکرده</td></tr>') +
          '</tbody></table></div></div>';

      view.querySelectorAll('[data-rep]').forEach((b) => b.addEventListener('click', () => { repRange = Number(b.dataset.rep); render(); }));
      document.getElementById('expOrders').addEventListener('click', exportOrders);
      document.getElementById('expProducts').addEventListener('click', exportProducts);
    }
    render();
  }

  function downloadCSV(name, rows) {
    const csv = '﻿' + rows.map((r) => r.map((x) => '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    UI.toast('فایل CSV دانلود شد', 'ok');
  }
  function exportOrders() {
    const rows = [['کد سفارش', 'تاریخ', 'مشتری', 'موبایل', 'شهر', 'تعداد اقلام', 'مبلغ کل', 'وضعیت']];
    FG.DB.orders.forEach((o) => rows.push([o.code, o.createdAt.slice(0, 10), o.customer.name, o.customer.phone, o.customer.city || '', o.items.reduce((s, x) => s + x.qty, 0), o.total, (FG.orders.STATUS[o.status] || {}).label]));
    downloadCSV('farzad-orders.csv', rows);
  }
  function exportProducts() {
    const rows = [['کد', 'نام', 'دسته', 'وزن‌ها', 'موجودی', 'قیمت پایه', 'اجرت', 'سود']];
    FG.products().forEach((p) => rows.push([p.code, p.name, FG.categoryName(p.cat), p.weights.map((w) => w.w).join(' / '), p.weights.reduce((s, w) => s + w.stock, 0), FG.productPriceFrom(p), p.wage, p.profit]));
    downloadCSV('farzad-products.csv', rows);
  }

  FG.page('/rates', ratesPage);
  FG.page('/coupons', couponsPage);
  FG.page('/blog', blogPage);
  FG.page('/reviews', reviewsPage);
  FG.page('/messages', messagesPage);
  FG.page('/settings', settingsPage);
  FG.page('/reports', reportsPage);

  window.Admin3 = { refreshMsgBadge, exportOrders, exportProducts };
})();
