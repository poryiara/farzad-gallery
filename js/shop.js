/* ============================================================
   FARZAD GALLERY — shop listing + product detail
   ============================================================ */
(function () {
  'use strict';
  const FG = window.FG, UI = window.FGUI, P = window.FGParts;
  const { icon, money, fa } = { ...UI, money: FG.money, fa: FG.fa };
  const PAGE_SIZE = 9;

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

  function resolveCat(cat) {
    if (!cat) return { type: 'all' };
    if (FG.categoryById(cat)) return { type: 'cat', id: cat };
    for (const c of FG.DB.categories) {
      if ((c.subs || []).some((s) => s.id === cat)) return { type: 'sub', id: cat, parent: c.id };
    }
    return { type: 'all' };
  }

  function catTitle(cat) {
    const r = resolveCat(cat);
    if (r.type === 'cat') return FG.categoryById(r.id).name;
    if (r.type === 'sub') {
      const c = FG.categoryById(r.parent);
      const s = c.subs.find((x) => x.id === r.id);
      return s ? s.name : c.name;
    }
    return 'همه محصولات';
  }

  /* ============================================================
     SHOP LISTING
     ============================================================ */
  function shopPage(view, params) {
    const q = hashQuery();
    const colMap = { women: 'women', men: 'men', kids: 'kids', halfset: 'sub:halfset', earrings: 'sub:earrings' };
    let initialCat = params.cat || null;
    if (q.col && colMap[q.col]) initialCat = colMap[q.col];

    const state = {
      cat: initialCat,
      q: q.q || '',
      sort: 'new',
      page: 1,
      inStock: false,
      wMin: '',
      wMax: '',
    };

    function filtered() {
      let list = FG.products().slice();
      const r = resolveCat(state.cat);
      if (r.type === 'cat') list = list.filter((p) => p.cat === r.id);
      else if (r.type === 'sub') list = list.filter((p) => p.sub === r.id);
      if (state.q) {
        const t = state.q.toLowerCase();
        list = list.filter((p) => (p.name + ' ' + p.code + ' ' + FG.categoryName(p.cat)).toLowerCase().includes(t));
      }
      if (state.inStock) list = list.filter(FG.inStock);
      if (state.wMin !== '') list = list.filter((p) => p.weights.some((w) => w.w >= Number(state.wMin)));
      if (state.wMax !== '') list = list.filter((p) => p.weights.some((w) => w.w <= Number(state.wMax)));
      const minP = (p) => FG.priceOf(p, FG.minWeight(p));
      if (state.sort === 'priceAsc') list.sort((a, b) => minP(a) - minP(b));
      else if (state.sort === 'priceDesc') list.sort((a, b) => minP(b) - minP(a));
      else if (state.sort === 'rating') list.sort((a, b) => b.rating - a.rating);
      else list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return list;
    }

    function filtersHTML() {
      const r = resolveCat(state.cat);
      const all = FG.products();
      const cats = FG.DB.categories.filter((c) => all.some((p) => p.cat === c.id));
      let html = '<div class="filter-box"><h4>' + icon('grid', 14) + ' دسته‌بندی</h4><div class="filter-list">';
      html += '<button data-cat="" class="' + (r.type === 'all' ? 'active' : '') + '">همه محصولات <span class="cnt">' + fa(all.length) + '</span></button>';
      cats.forEach((c) => {
        const n = all.filter((p) => p.cat === c.id).length;
        html += '<button data-cat="' + c.id + '" class="' + (r.type === 'cat' && r.id === c.id ? 'active' : '') + '">' + c.name + ' <span class="cnt">' + fa(n) + '</span></button>';
        if (r.type === 'cat' && r.id === c.id || r.type === 'sub' && r.parent === c.id) {
          (c.subs || []).forEach((s) => {
            const sn = all.filter((p) => p.sub === s.id).length;
            if (!sn) return;
            html += '<button data-cat="' + s.id + '" style="padding-right:24px;font-size:11.5px" class="' + (r.type === 'sub' && r.id === s.id ? 'active' : '') + '">' + s.name + ' <span class="cnt">' + fa(sn) + '</span></button>';
          });
        }
      });
      html += '</div></div>';
      html += '<div class="filter-box"><h4>' + icon('scale', 14) + ' محدوده وزن</h4>' +
        '<div class="range-row"><input class="input" id="wMin" type="number" step="0.1" placeholder="از (گرم)" value="' + state.wMin + '">' +
        '<input class="input" id="wMax" type="number" step="0.1" placeholder="تا (گرم)" value="' + state.wMax + '"></div>' +
        '<button class="btn btn-dark btn-sm btn-block" style="margin-top:10px" id="applyRange">اعمال فیلتر وزن</button></div>';
      html += '<div class="filter-box"><h4>' + icon('filter', 14) + ' گزینه‌ها</h4>' +
        '<label class="check" style="margin-bottom:10px"><input type="checkbox" id="inStock" ' + (state.inStock ? 'checked' : '') + '> فقط کالاهای موجود</label>' +
        '<button class="btn btn-ghost btn-sm btn-block" id="resetFilters">حذف همه فیلترها</button></div>';
      return html;
    }

    function resultsHTML() {
      const list = filtered();
      const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
      state.page = Math.min(state.page, pages);
      const slice = list.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);
      let html = '<div class="shop-toolbar"><span class="count"><b>' + fa(list.length) + '</b> محصول یافت شد</span>' +
        '<div class="flex" style="gap:10px"><button class="btn btn-dark btn-sm" id="filterToggle" style="display:none">' + icon('filter', 14) + ' فیلترها</button>' +
        '<select class="select sort-select" id="sortSel">' +
          [['new', 'جدیدترین'], ['priceAsc', 'ارزان‌ترین'], ['priceDesc', 'گران‌ترین'], ['rating', 'محبوب‌ترین']].map(([v, l]) =>
            '<option value="' + v + '" ' + (state.sort === v ? 'selected' : '') + '>' + l + '</option>').join('') +
        '</select></div></div>';
      if (!slice.length) {
        html += '<div class="empty-state"><div class="ico">' + icon('search', 28) + '</div><h3>محصولی یافت نشد</h3>' +
          '<p class="muted" style="margin-top:6px">فیلترها را تغییر دهید یا عبارت دیگری جستجو کنید.</p></div>';
      } else {
        html += '<div id="shopGrid">' + P.grid(slice, 'g-3') + '</div>';
        if (pages > 1) {
          html += '<div class="pagination">';
          for (let i = 1; i <= pages; i++) html += '<button data-page="' + i + '" class="' + (i === state.page ? 'active' : '') + '">' + fa(i) + '</button>';
          html += '</div>';
        }
      }
      return html;
    }

    function render() {
      const r = resolveCat(state.cat);
      const title = state.q ? 'نتایج جستجو برای «' + state.q + '»' : catTitle(state.cat);
      const desc = r.type === 'all'
        ? 'مجموعه‌ای کامل از طلای ۱۸ عیار؛ از دستبند و انگشتر تا نیم‌ست و سرویس.'
        : 'محصولات دسته‌ی ' + catTitle(state.cat) + ' با ضمانت اصالت و قیمت شفاف.';
      view.innerHTML = '<section class="page-head"><div class="container">' +
        crumbs([[ 'فروشگاه', '#/shop'], ...(state.cat ? [[catTitle(state.cat), null]] : [])]) +
        '<h1>' + FG.escapeHTML(title) + '</h1><p class="desc">' + desc + '</p></div></section>' +
        '<div class="container section tight"><div class="shop-layout">' +
          '<aside class="filters" id="filters">' + filtersHTML() + '</aside>' +
          '<div id="shopResults">' + resultsHTML() + '</div>' +
        '</div></div>';
      bind();
      P.init(view);
      // mobile filter toggle visible
      const ft = document.getElementById('filterToggle');
      if (ft) { ft.style.display = window.innerWidth <= 1100 ? 'inline-flex' : 'none'; ft.onclick = () => document.getElementById('filters').classList.toggle('open'); }
    }

    function updateResults(scroll) {
      const box = document.getElementById('shopResults');
      if (!box) return;
      box.innerHTML = resultsHTML();
      bindResults();
      P.init(box);
      if (scroll) {
        const top = box.getBoundingClientRect().top + window.scrollY - 90;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    }

    function bindResults() {
      const sort = document.getElementById('sortSel');
      if (sort) sort.onchange = () => { state.sort = sort.value; state.page = 1; updateResults(); };
      document.querySelectorAll('[data-page]').forEach((b) => b.onclick = () => { state.page = Number(b.dataset.page); updateResults(true); });
      const ft = document.getElementById('filterToggle');
      if (ft) ft.onclick = () => document.getElementById('filters').classList.toggle('open');
    }

    function bind() {
      view.querySelectorAll('[data-cat]').forEach((b) => b.onclick = () => {
        state.cat = b.dataset.cat || null;
        state.page = 1;
        // update hash without full route re-render: replace hash quietly then re-render locally
        const h = state.cat ? '#/shop/' + state.cat : '#/shop';
        history.replaceState(null, '', h);
        render();
      });
      const apply = document.getElementById('applyRange');
      if (apply) apply.onclick = () => {
        state.wMin = document.getElementById('wMin').value;
        state.wMax = document.getElementById('wMax').value;
        state.page = 1;
        updateResults();
      };
      const stock = document.getElementById('inStock');
      if (stock) stock.onchange = () => { state.inStock = stock.checked; state.page = 1; updateResults(); };
      const reset = document.getElementById('resetFilters');
      if (reset) reset.onclick = () => {
        state.cat = null; state.inStock = false; state.wMin = ''; state.wMax = ''; state.page = 1; state.q = '';
        history.replaceState(null, '', '#/shop');
        render();
      };
      bindResults();
    }

    render();
  }

  /* ============================================================
     PRODUCT DETAIL
     ============================================================ */
  function productPage(view, params) {
    const p = FG.productById(params.id);
    if (!p) {
      view.innerHTML = '<div class="container section"><div class="empty-state"><div class="ico">' + icon('gem', 28) + '</div>' +
        '<h2>محصول پیدا نشد</h2><p class="muted" style="margin-top:8px">این محصول حذف شده یا آدرس اشتباه است.</p>' +
        '<a class="btn btn-gold" href="#/shop" style="margin-top:20px">بازگشت به فروشگاه</a></div></div>';
      return;
    }
    let selected = p.weights.find((w) => w.stock > 0) || p.weights[0];
    let imgIndex = 0;
    let qty = 1;
    const cat = FG.categoryById(p.cat);
    const subName = cat && (cat.subs || []).find((s) => s.id === p.sub);
    const related = FG.products().filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 4);
    const wish = FG.wishlist.has(p.id);

    const b0 = FG.breakdownOf(p, selected.w);
    const seg = (v) => Math.max(0, (v / b0.total) * 100);

    view.innerHTML = '<section class="page-head"><div class="container">' +
      crumbs([['فروشگاه', '#/shop'], [cat ? cat.name : '', '#/shop/' + p.cat], [subName ? subName.name : '', '#/shop/' + p.sub], [p.name, null]]) +
      '</div></section>' +
      '<div class="container section tight"><div class="pd-layout">' +
        '<div class="pd-gallery"><div class="pd-main" id="pdMain"><img src="' + p.images[0] + '" alt="' + FG.escapeHTML(p.name) + '" id="pdMainImg"></div>' +
          (p.images.length > 1 ? '<div class="pd-thumbs" id="pdThumbs">' + p.images.map((im, i) => '<button class="' + (i === 0 ? 'active' : '') + '" data-img="' + i + '"><img src="' + im + '" alt=""></button>').join('') + '</div>' : '') +
          '<div class="pd-trust" style="margin-top:18px">' +
            '<div class="pt">' + icon('shield', 16) + ' ضمانت اصالت و فاکتور رسمی</div>' +
            '<div class="pt">' + icon('refresh', 16) + ' ۷ روز ضمانت بازگشت</div>' +
            '<div class="pt">' + icon('truck', 16) + ' ارسال بیمه‌شده سریع</div>' +
            '<div class="pt">' + icon('card', 16) + ' پرداخت امن آنلاین</div>' +
          '</div>' +
        '</div>' +
        '<div class="pd-info">' +
          '<div class="p-cat">' + (cat ? cat.name : '') + (subName ? ' / ' + subName.name : '') + '</div>' +
          '<h1>' + FG.escapeHTML(p.name) + '</h1>' +
          '<div class="pd-sub"><span class="sku">کد: ' + FG.faDigits(p.code) + '</span>' +
            '<span class="flex" style="gap:5px">' + FG.stars(p.rating, 13) + '<span class="small muted">(' + fa(p.reviews.length) + ' دیدگاه)</span></span>' +
            (p.badge ? '<span class="badge badge-gold">' + FG.escapeHTML(p.badge) + '</span>' : '') +
          '</div>' +
          '<div class="small muted" style="margin-bottom:8px">انتخاب وزن (گرم)</div>' +
          '<div class="weights" id="pdWeights">' + p.weights.map((w) =>
            '<button class="weight-chip ' + (Number(w.w) === Number(selected.w) ? 'active' : '') + ' ' + (w.stock <= 0 ? 'out' : '') + '" data-w="' + w.w + '">' + fa(w.w) + '<small>' + (w.stock > 0 ? 'موجود' : 'ناموجود') + '</small></button>').join('') + '</div>' +
          '<div class="pd-price-box" data-breakdown-pid="' + p.id + '" data-w="' + selected.w + '">' +
            '<div class="pd-price-head"><div><div class="lbl">قیمت نهایی</div><div class="small muted" style="margin-top:2px" data-pd-weight>' + fa(selected.w) + ' گرم طلای ۱۸ عیار</div></div>' +
              '<div class="final" data-bd-total>' + money(b0.total) + '<small> تومان</small></div></div>' +
            '<div class="breakdown">' +
              '<div class="bd-row"><span class="k"><i class="swatch" style="background:#d4af37"></i> ارزش طلا</span><span class="v" data-bd="gold">' + money(b0.gold) + '</span></div>' +
              '<div class="bd-row"><span class="k"><i class="swatch" style="background:#e8d9a8"></i> اجرت ساخت (' + fa(p.wage) + '٪)</span><span class="v" data-bd="wage">' + money(b0.wage) + '</span></div>' +
              '<div class="bd-row"><span class="k"><i class="swatch" style="background:#8a6a24"></i> سود فروشنده (' + fa(p.profit) + '٪)</span><span class="v" data-bd="profit">' + money(b0.profit) + '</span></div>' +
              '<div class="bd-row"><span class="k"><i class="swatch" style="background:#5c451a"></i> مالیات بر ارزش افزوده (' + fa(p.tax) + '٪)</span><span class="v" data-bd="tax">' + money(b0.tax) + '</span></div>' +
              '<div class="bd-bar" id="pdBar">' +
                '<i style="width:' + seg(b0.gold) + '%;background:#d4af37"></i>' +
                '<i style="width:' + seg(b0.wage) + '%;background:#e8d9a8"></i>' +
                '<i style="width:' + seg(b0.profit) + '%;background:#8a6a24"></i>' +
                '<i style="width:' + seg(b0.tax) + '%;background:#5c451a"></i>' +
              '</div>' +
              '<div class="flex between" style="margin-top:8px"><span class="small muted">نرخ هر گرم: <b style="color:var(--ink2)" data-pd-rate>' + money(FG.DB.rates.gold18) + '</b> تومان</span><span class="small muted">عیار ۷۵۰</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="qty-row"><span class="small muted">تعداد</span><div class="qty"><button data-q="+">+</button><span id="pdQty">' + fa(qty) + '</span><button data-q="-">−</button></div>' +
            '<span class="small ' + (selected.stock > 0 ? '' : '') + '" style="color:var(--muted2)">' + (selected.stock > 0 ? 'موجود در انبار' : 'ناموجود') + '</span></div>' +
          '<div class="pd-actions">' +
            '<button class="btn btn-gold btn-lg" id="pdAdd" ' + (selected.stock <= 0 ? 'disabled' : '') + '>' + icon('cart', 18) + ' افزودن به سبد خرید</button>' +
            '<button class="icon-btn" id="pdFav" style="width:52px;height:52px;border:1px solid ' + (wish ? 'rgba(226,96,79,.45)' : 'rgba(255,255,255,.12)') + ';color:' + (wish ? 'var(--red)' : 'var(--muted)') + '" aria-label="علاقه‌مندی">' + icon('heart', 20) + '</button>' +
          '</div>' +
          '<button class="btn btn-ghost btn-block" id="pdBuy">' + icon('sparkles', 16) + ' خرید سریع</button>' +
          '<p class="small muted" style="margin-top:14px;line-height:2">' + FG.escapeHTML((p.desc || '').split('.')[0]) + '.</p>' +
        '</div>' +
      '</div>' +
      '<div class="tabs" id="pdTabs">' +
        '<button class="tab-btn active" data-tab="desc">توضیحات</button>' +
        '<button class="tab-btn" data-tab="specs">مشخصات</button>' +
        '<button class="tab-btn" data-tab="reviews">دیدگاه‌ها (' + fa(p.reviews.length) + ')</button>' +
      '</div>' +
      '<div class="tab-body" id="pdTabBody"></div>' +
      (related.length ? '<div class="sec-head" style="margin-top:40px"><div><span class="eyebrow">پیشنهاد ما</span><h2 style="margin-top:8px;font-size:24px">محصولات مرتبط</h2></div><a href="#/shop/' + p.cat + '" class="btn btn-ghost btn-sm">مشاهده دسته ' + icon('arrowLeft', 14) + '</a></div>' + P.grid(related, 'g-4') : '') +
      '</div>' +
      '<div class="pd-mobile-bar" id="pdMobileBar"><div><div class="small muted">قیمت نهایی</div><b id="pdBarPrice">' + money(b0.total) + ' <small>تومان</small></b></div>' +
      '<button class="btn btn-gold" id="pdAddMobile" ' + (selected.stock <= 0 ? 'disabled' : '') + '>' + icon('cart', 16) + ' افزودن</button></div>';

    P.init(view);
    renderTab('desc');
    updateBar();

    function renderTab(name) {
      const body = document.getElementById('pdTabBody');
      if (name === 'desc') {
        const paras = (p.desc || '').split(/\n+/).filter(Boolean);
        body.innerHTML = paras.map((t) => '<p>' + FG.escapeHTML(t) + '</p>').join('') ||
          '<p>توضیحاتی برای این محصول ثبت نشده است.</p>';
      } else if (name === 'specs') {
        body.innerHTML = '<table class="spec-table"><tr><td>کد محصول</td><td>' + FG.faDigits(p.code) + '</td></tr>' +
          '<tr><td>عیار</td><td>۷۵۰ (۱۸ عیار)</td></tr>' +
          '<tr><td>وزن‌های موجود</td><td>' + p.weights.map((w) => fa(w.w) + ' گرم').join(' ، ') + '</td></tr>' +
          '<tr><td>اجرت ساخت</td><td>' + fa(p.wage) + '٪</td></tr>' +
          '<tr><td>سود فروشنده</td><td>' + fa(p.profit) + '٪</td></tr>' +
          '<tr><td>مالیات</td><td>' + fa(p.tax) + '٪</td></tr>' +
          '<tr><td>دسته‌بندی</td><td>' + (cat ? cat.name : '') + (subName ? ' / ' + subName.name : '') + '</td></tr></table>';
      } else {
        body.innerHTML = p.reviews.length ? p.reviews.map((r) =>
          '<div class="review"><div class="rv-head"><div><span class="rv-who">' + FG.escapeHTML(r.name) + '</span> ' + FG.stars(r.rating, 12) + '</div>' +
          '<span class="rv-date">' + FG.dateFa(r.date) + '</span></div><p>' + FG.escapeHTML(r.text) + '</p></div>').join('') :
          '<div class="empty-state" style="padding:40px"><div class="ico">' + icon('star', 24) + '</div><p>هنوز دیدگاهی ثبت نشده است.</p></div>';
      }
    }

    function updateBar() {
      const box = view.querySelector('[data-breakdown-pid]');
      if (!box) return;
      const b = FG.breakdownOf(p, selected.w);
      const seg2 = (v) => Math.max(0, (v / b.total) * 100);
      const bar = document.getElementById('pdBar');
      if (bar) {
        bar.children[0].style.width = seg2(b.gold) + '%';
        bar.children[1].style.width = seg2(b.wage) + '%';
        bar.children[2].style.width = seg2(b.profit) + '%';
        bar.children[3].style.width = seg2(b.tax) + '%';
      }
      const wEl = box.querySelector('[data-pd-weight]');
      if (wEl) wEl.textContent = fa(selected.w) + ' گرم طلای ۱۸ عیار';
      const rEl = box.querySelector('[data-pd-rate]');
      if (rEl) rEl.textContent = money(FG.DB.rates.gold18);
      const bp = document.getElementById('pdBarPrice');
      if (bp) bp.innerHTML = money(b.total) + ' <small>تومان</small>';
      const finalEl = box.querySelector('[data-bd-total]');
      if (finalEl) finalEl.innerHTML = money(b.total) + '<small> تومان</small>';
      ['gold', 'wage', 'profit', 'tax'].forEach((k) => {
        const el = box.querySelector('[data-bd="' + k + '"]');
        if (el) el.textContent = money(b[k]);
      });
      box.dataset.w = selected.w;
    }

    view.querySelectorAll('[data-w]').forEach((b) => {
      if (b.dataset.breakdownPid) return;
      b.addEventListener('click', () => {
        const w = p.weights.find((x) => Number(x.w) === Number(b.dataset.w));
        if (!w || w.stock <= 0) return;
        selected = w;
        view.querySelectorAll('.weight-chip[data-w]').forEach((x) => x.classList.toggle('active', Number(x.dataset.w) === Number(w.w)));
        updateBar();
        const add = document.getElementById('pdAdd'); if (add) add.disabled = false;
        const addm = document.getElementById('pdAddMobile'); if (addm) addm.disabled = false;
      });
    });
    view.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => {
      qty = Math.max(1, qty + (b.dataset.q === '+' ? 1 : -1));
      document.getElementById('pdQty').textContent = fa(qty);
    }));
    view.querySelectorAll('[data-img]').forEach((b) => b.addEventListener('click', () => {
      imgIndex = Number(b.dataset.img);
      document.getElementById('pdMainImg').src = p.images[imgIndex];
      view.querySelectorAll('[data-img]').forEach((x) => x.classList.toggle('active', x === b));
    }));
    document.getElementById('pdFav').addEventListener('click', (e) => {
      const on = FG.wishlist.toggle(p.id);
      e.currentTarget.style.color = on ? 'var(--red)' : 'var(--muted)';
      e.currentTarget.style.borderColor = on ? 'rgba(226,96,79,.45)' : 'rgba(255,255,255,.12)';
      UI.toast(on ? 'به علاقه‌مندی‌ها اضافه شد' : 'از علاقه‌مندی‌ها حذف شد', 'info');
    });
    function addNow() {
      const r = FG.cart.add(p.id, selected.w, qty);
      if (r.ok) UI.toast('«' + p.name + '» به سبد خرید اضافه شد', 'ok');
      else UI.toast(r.msg, 'err');
      return r.ok;
    }
    document.getElementById('pdAdd').addEventListener('click', addNow);
    document.getElementById('pdAddMobile').addEventListener('click', addNow);
    document.getElementById('pdBuy').addEventListener('click', () => { if (addNow()) FG.go('/checkout'); });
    view.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => {
      view.querySelectorAll('[data-tab]').forEach((x) => x.classList.toggle('active', x === b));
      renderTab(b.dataset.tab);
    }));
    const offRates = FG.on('rates', updateBar);
    const offRoute = FG.on('route', () => { offRates(); offRoute(); });
  }

  FG.page('/shop', shopPage);
  FG.page('/shop/:cat', shopPage);
  FG.page('/product/:id', productPage);
})();
