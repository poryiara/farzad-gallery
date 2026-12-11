/* ============================================================
   FARZAD GALLERY — Admin: products, orders, customers
   ============================================================ */
(function () {
  'use strict';
  const FG = window.FG, UI = window.FGUI, Admin = window.Admin;
  const icon = UI.icon, money = FG.money, fa = FG.fa, esc = FG.escapeHTML;

  function hashQuery() {
    const h = location.hash;
    const qi = h.indexOf('?');
    const out = {};
    if (qi < 0) return out;
    new URLSearchParams(h.slice(qi + 1)).forEach((v, k) => { out[k] = v; });
    return out;
  }
  function admHead(title, sub, actions) {
    return '<div class="adm-head"><div><h1>' + title + '</h1><p>' + sub + '</p></div>' +
      (actions ? '<div class="actions">' + actions + '</div>' : '') + '</div>';
  }
  function emptyBox(ic, title, sub, action) {
    return '<div class="adm-empty"><div class="ico">' + icon(ic, 24) + '</div><h3>' + title + '</h3><p>' + sub + '</p>' + (action || '') + '</div>';
  }
  function stockOf(p) { return p.weights.reduce((s, w) => s + Number(w.stock || 0), 0); }
  function catBadge(cat) {
    const cls = cat === 'women' ? 'badge-gold' : cat === 'men' ? 'badge-muted' : 'badge-amber';
    return '<span class="badge ' + cls + '" style="font-size:9px">' + esc(FG.categoryName(cat)) + '</span>';
  }

  /* ============================================================
     PRODUCTS
     ============================================================ */
  let pState = null;

  function productsPage(view) {
    const q = hashQuery();
    pState = { q: q.q || '', cat: q.cat || '', sort: q.sort || 'new', page: 1 };
    renderProducts(view);
  }

  function renderProducts(view) {
    const st = pState;
    let list = FG.products().slice();
    if (st.q) {
      const s = st.q.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(s) || String(p.code).includes(s));
    }
    if (st.cat) list = list.filter((p) => p.cat === st.cat);
    if (st.sort === 'price-desc') list.sort((a, b) => FG.productPriceFrom(b) - FG.productPriceFrom(a));
    else if (st.sort === 'price-asc') list.sort((a, b) => FG.productPriceFrom(a) - FG.productPriceFrom(b));
    else if (st.sort === 'stock') list.sort((a, b) => stockOf(b) - stockOf(a));
    else list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const rows = list.map((p) => {
      const stock = stockOf(p);
      return '<tr>' +
        '<td><div class="t-name"><div class="t-thumb"><img src="' + p.images[0] + '" alt="" loading="lazy"></div>' +
          '<div><div class="t-title">' + esc(p.name) + '</div><div class="t-sub">کد ' + FG.faDigits(p.code) + ' • ' + fa(p.weights.length) + ' وزن</div></div></div></td>' +
        '<td>' + catBadge(p.cat) + '</td>' +
        '<td class="small">' + p.weights.map((w) => fa(w.w)).join(' / ') + ' <span class="muted">گرم</span></td>' +
        '<td class="t-price">' + money(FG.productPriceFrom(p)) + '</td>' +
        '<td>' + (stock > 0 ? '<span class="badge badge-green" style="font-size:9px">' + fa(stock) + ' عدد</span>' : '<span class="badge badge-red" style="font-size:9px">ناموجود</span>') + '</td>' +
        '<td><div class="t-actions">' +
          '<button data-pedit="' + p.id + '" title="ویرایش">' + icon('edit', 14) + '</button>' +
          '<button data-pdel="' + p.id + '" title="حذف" style="color:var(--red)">' + icon('trash', 14) + '</button>' +
        '</div></td></tr>';
    }).join('');

    view.innerHTML = admHead('محصولات', fa(FG.products().length) + ' محصول در فروشگاه',
      '<button class="btn btn-gold btn-sm" id="addProduct">' + icon('plus', 15) + ' افزودن محصول</button>') +
      '<div class="adm-card"><div class="adm-toolbar">' +
        '<div class="left"><div class="search">' + icon('search', 14) + '<input class="input" id="pSearch" placeholder="جستجوی نام یا کد…" value="' + esc(st.q) + '"></div>' +
          '<select class="select" id="pCat"><option value="">همه دسته‌ها</option>' + FG.DB.categories.map((c) => '<option value="' + c.id + '"' + (st.cat === c.id ? ' selected' : '') + '>' + c.name + '</option>').join('') + '</select>' +
          '<select class="select" id="pSort"><option value="new"' + (st.sort === 'new' ? ' selected' : '') + '>جدیدترین</option><option value="price-desc"' + (st.sort === 'price-desc' ? ' selected' : '') + '>گران‌ترین</option><option value="price-asc"' + (st.sort === 'price-asc' ? ' selected' : '') + '>ارزان‌ترین</option><option value="stock"' + (st.sort === 'stock' ? ' selected' : '') + '>موجودی</option></select>' +
        '</div><span class="adm-count">' + fa(list.length) + ' نتیجه</span></div>' +
        '<div class="adm-table-wrap prod-table"><table class="adm-table"><thead><tr><th>محصول</th><th>دسته</th><th>وزن‌ها</th><th>قیمت از</th><th>موجودی</th><th></th></tr></thead><tbody>' +
        (rows || '<tr><td colspan="6" class="t-empty">محصولی با این فیلتر پیدا نشد</td></tr>') +
        '</tbody></table></div></div>';

    const search = document.getElementById('pSearch');
    let deb;
    search.addEventListener('input', () => {
      clearTimeout(deb);
      deb = setTimeout(() => { pState.q = search.value.trim(); renderProducts(view); document.getElementById('pSearch').focus(); }, 260);
    });
    document.getElementById('pCat').addEventListener('change', (e) => { pState.cat = e.target.value; renderProducts(view); });
    document.getElementById('pSort').addEventListener('change', (e) => { pState.sort = e.target.value; renderProducts(view); });
    document.getElementById('addProduct').addEventListener('click', () => productModal(null));
    view.querySelectorAll('[data-pedit]').forEach((b) => b.addEventListener('click', () => productModal(FG.productById(b.dataset.pedit))));
    view.querySelectorAll('[data-pdel]').forEach((b) => b.addEventListener('click', () => {
      const p = FG.productById(b.dataset.pdel);
      UI.confirm('محصول «' + p.name + '» حذف شود؟ این عمل قابل بازگشت نیست.', { title: 'حذف محصول', ok: 'حذف کن' }).then((ok) => {
        if (!ok) return;
        FG.DB.products = FG.DB.products.filter((x) => String(x.id) !== String(p.id));
        FG.save(); UI.toast('محصول حذف شد', 'ok'); renderProducts(view);
      });
    }));
  }

  function productModal(p) {
    const isEdit = !!p;
    const d = p || { name: '', code: '', cat: 'women', sub: '', weights: [{ w: '', stock: 1 }], wage: FG.settings().defaultWage, profit: FG.settings().defaultProfit, tax: FG.settings().taxPct, badge: '', images: [''], desc: '', featured: false };
    const subs = (FG.categoryById(d.cat) || {}).subs || [];
    const m = UI.openModal(
      '<form id="productForm"><div class="adm-form-grid">' +
        '<div class="field full"><label>نام محصول <b>*</b></label><input class="input" name="name" value="' + esc(d.name) + '" placeholder="مثلاً دستبند طلا ۱۸ عیار" required></div>' +
        '<div class="field"><label>کد محصول</label><input class="input" name="code" value="' + esc(String(d.code)) + '" placeholder="مثلاً ۲۷۷"></div>' +
        '<div class="field"><label>دسته‌بندی</label><select class="select" name="cat">' + FG.DB.categories.map((c) => '<option value="' + c.id + '"' + (d.cat === c.id ? ' selected' : '') + '>' + c.name + '</option>').join('') + '</select></div>' +
        '<div class="field"><label>زیردسته</label><select class="select" name="sub">' + subs.map((s) => '<option value="' + s.id + '"' + (d.sub === s.id ? ' selected' : '') + '>' + s.name + '</option>').join('') + '</select></div>' +
        '<div class="field"><label>برچسب ویژه</label><input class="input" name="badge" value="' + esc(d.badge || '') + '" placeholder="مثلاً پرفروش"></div>' +
        '<div class="field"><label>وزن‌ها (گرم — با کاما جدا کنید) <b>*</b></label><input class="input" name="weights" value="' + d.weights.map((w) => w.w).join(', ') + '" placeholder="10.87, 12.5" required></div>' +
        '<div class="field"><label>موجودی هر وزن</label><input class="input" name="stock" type="number" min="0" value="' + (d.weights[0] ? d.weights[0].stock : 1) + '"></div>' +
        '<div class="field"><label>اجرت ساخت (٪)</label><input class="input" name="wage" type="number" min="0" max="100" value="' + d.wage + '"></div>' +
        '<div class="field"><label>سود فروشنده (٪)</label><input class="input" name="profit" type="number" min="0" max="100" value="' + d.profit + '"></div>' +
        '<div class="field"><label>مالیات (٪)</label><input class="input" name="tax" type="number" min="0" max="20" step="0.5" value="' + d.tax + '"></div>' +
        '<div class="field"><label>تصویر محصول</label><input class="input" name="image" value="' + esc(d.images[0] || '') + '" placeholder="img/p2429.jpeg"><div class="adm-hint">مسیر تصویر نسبت به پوشه سایت</div></div>' +
        '<div class="field full"><label>توضیحات</label><textarea class="input" name="desc" rows="3" placeholder="توضیح کوتاه محصول…">' + esc(d.desc || '') + '</textarea></div>' +
        '<div class="field full" style="flex-direction:row;align-items:center;gap:10px"><span class="adm-switch ' + (d.featured ? 'on' : '') + '" id="pFeatured"></span><label style="margin:0;cursor:pointer">نمایش در محصولات ویژه صفحه اصلی</label></div>' +
      '</div><div class="adm-form-actions"><button type="button" class="btn btn-dark btn-sm" id="pCancel">انصراف</button>' +
      '<button type="submit" class="btn btn-gold btn-sm">' + icon('check', 15) + ' ' + (isEdit ? 'ذخیره تغییرات' : 'افزودن محصول') + '</button></div></form>',
      { title: isEdit ? 'ویرایش محصول' : 'محصول جدید', wide: true }
    );

    let featured = !!d.featured;
    const feat = m.querySelector('#pFeatured');
    feat.addEventListener('click', () => { featured = !featured; feat.classList.toggle('on', featured); });
    const catSel = m.querySelector('[name="cat"]');
    catSel.addEventListener('change', () => {
      const c = FG.categoryById(catSel.value);
      m.querySelector('[name="sub"]').innerHTML = (c.subs || []).map((s) => '<option value="' + s.id + '">' + s.name + '</option>').join('');
    });
    const imgInput = m.querySelector('[name="image"]');
    m.querySelector('#pCancel').addEventListener('click', UI.closeModal);
    m.querySelector('#productForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      const val = (n) => (f.querySelector('[name="' + n + '"]') || {}).value || '';
      const name = val('name').trim();
      if (name.length < 3) return UI.toast('نام محصول را کامل وارد کنید', 'err');
      const ws = val('weights').split(/[,،\s]+/).map((x) => Number(x)).filter((x) => x > 0);
      if (!ws.length) return UI.toast('حداقل یک وزن معتبر وارد کنید', 'err');
      const stock = Math.max(0, Number(val('stock')) || 0);
      const obj = {
        name, code: val('code').trim() || String(Math.floor(Math.random() * 900) + 100),
        cat: val('cat'), sub: val('sub'), badge: val('badge').trim(),
        weights: ws.map((w) => ({ w: Math.round(w * 100) / 100, stock })),
        wage: Number(val('wage')) || 0, profit: Number(val('profit')) || 0, tax: Number(val('tax')) || 0,
        images: [val('image').trim() || 'img/p2429.jpeg'],
        desc: val('desc').trim() || name + ' از مجموعه طلا و جواهرات فرزاد گالری با ضمانت اصالت.',
        featured,
      };
      if (isEdit) {
        Object.assign(p, obj);
      } else {
        FG.DB.products.unshift(Object.assign({ id: FG.uid('p'), rating: 5, reviews: [], tags: [], createdAt: FG.nowISO() }, obj));
      }
      FG.save(); UI.closeModal(); UI.toast(isEdit ? 'محصول به‌روزرسانی شد' : 'محصول افزوده شد', 'ok');
      FG.render();
    });
  }

  /* ============================================================
     ORDERS
     ============================================================ */
  let oState = null;

  function ordersPage(view) {
    const q = hashQuery();
    oState = { q: q.q || '', status: q.status || '' };
    renderOrders(view);
  }

  function renderOrders(view) {
    const st = oState;
    let list = FG.DB.orders.slice();
    if (st.status) list = list.filter((o) => o.status === st.status);
    if (st.q) {
      const s = st.q.toLowerCase();
      list = list.filter((o) => o.code.toLowerCase().includes(s) || o.customer.name.includes(st.q) || o.customer.phone.includes(st.q));
    }
    const statuses = [['', 'همه'], ['pending', 'در انتظار پرداخت'], ['paid', 'پرداخت شده'], ['processing', 'آماده‌سازی'], ['shipped', 'ارسال شده'], ['delivered', 'تحویل شده'], ['canceled', 'لغو شده']];
    const rows = list.map((o) =>
      '<tr><td><b style="color:var(--gold-hi);font-size:10.5px;letter-spacing:.04em">' + o.code + '</b>' +
        '<div class="t-sub">' + FG.dateTimeFa(o.createdAt) + '</div></td>' +
      '<td><div class="t-name"><div class="adm-avatar" style="width:28px;height:28px;font-size:10px">' + esc(o.customer.name[0]) + '</div>' +
        '<div><div class="t-title">' + esc(o.customer.name) + '</div><div class="t-sub">' + FG.faDigits(o.customer.phone) + '</div></div></div></td>' +
      '<td class="small">' + fa(o.items.reduce((s, x) => s + x.qty, 0)) + ' قطعه</td>' +
      '<td class="t-price">' + money(o.total) + '</td>' +
      '<td class="small">' + (o.payment === 'card' ? 'کارت به کارت' : 'آنلاین') + '</td>' +
      '<td><span class="st st-' + o.status + '">' + (FG.orders.STATUS[o.status] || {}).label + '</span></td>' +
      '<td><div class="t-actions"><button data-order="' + o.id + '" title="جزئیات">' + icon('eye', 14) + '</button>' +
        '<button data-print="' + o.id + '" title="چاپ فاکتور">' + icon('print', 14) + '</button></div></td></tr>').join('');

    view.innerHTML = admHead('سفارش‌ها', fa(FG.DB.orders.length) + ' سفارش ثبت شده',
      '<a href="#/reports" class="btn btn-ghost btn-sm">' + icon('chart', 15) + ' گزارش فروش</a>') +
      '<div class="adm-card"><div class="adm-toolbar">' +
        '<div class="left"><div class="search">' + icon('search', 14) + '<input class="input" id="oSearch" placeholder="کد سفارش، نام یا موبایل…" value="' + esc(st.q) + '"></div>' +
          '<select class="select" id="oStatus">' + statuses.map(([v, l]) => '<option value="' + v + '"' + (st.status === v ? ' selected' : '') + '>' + l + '</option>').join('') + '</select></div>' +
        '<span class="adm-count">' + fa(list.length) + ' نتیجه</span></div>' +
        '<div class="adm-table-wrap orders-table"><table class="adm-table"><thead><tr><th>کد / تاریخ</th><th>مشتری</th><th>اقلام</th><th>مبلغ</th><th>پرداخت</th><th>وضعیت</th><th></th></tr></thead><tbody>' +
        (rows || '<tr><td colspan="7" class="t-empty">سفارشی با این فیلتر پیدا نشد</td></tr>') + '</tbody></table></div></div>';

    let deb;
    document.getElementById('oSearch').addEventListener('input', (e) => {
      clearTimeout(deb);
      deb = setTimeout(() => { oState.q = e.target.value.trim(); renderOrders(view); const i = document.getElementById('oSearch'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250);
    });
    document.getElementById('oStatus').addEventListener('change', (e) => { oState.status = e.target.value; renderOrders(view); });
    view.querySelectorAll('[data-order]').forEach((b) => b.addEventListener('click', () => openOrder(b.dataset.order)));
    view.querySelectorAll('[data-print]').forEach((b) => b.addEventListener('click', () => printInvoice(FG.DB.orders.find((o) => String(o.id) === String(b.dataset.print)))));
  }

  function openOrder(id) {
    const o = FG.DB.orders.find((x) => String(x.id) === String(id) || x.code === id);
    if (!o) return UI.toast('سفارش پیدا نشد', 'err');
    const steps = ['pending', 'paid', 'processing', 'shipped', 'delivered'];
    const cur = o.status === 'canceled' ? -1 : steps.indexOf(o.status);
    const m = UI.openModal(
      '<div class="flex between" style="flex-wrap:wrap;gap:10px;margin-bottom:16px">' +
        '<div><div class="small muted">کد سفارش</div><b style="font-size:16px;color:var(--gold-hi);letter-spacing:.06em">' + o.code + '</b></div>' +
        '<span class="st st-' + o.status + '">' + (FG.orders.STATUS[o.status] || {}).label + '</span></div>' +
      '<div class="adm-split" style="grid-template-columns:1fr 1fr;gap:14px">' +
        '<div class="adm-card" style="padding:14px"><div class="small muted" style="margin-bottom:6px">مشتری</div>' +
          '<b style="font-size:12px">' + esc(o.customer.name) + '</b><div class="small muted" style="line-height:1.9">' + FG.faDigits(o.customer.phone) + '<br>' + esc(o.customer.city || '') + '<br>' + esc(o.customer.address || '') + '</div></div>' +
        '<div class="adm-card" style="padding:14px"><div class="small muted" style="margin-bottom:6px">اطلاعات پرداخت</div>' +
          '<b style="font-size:12px">' + (o.payment === 'card' ? 'کارت به کارت' : 'درگاه آنلاین') + '</b><div class="small muted" style="line-height:1.9">' + FG.dateTimeFa(o.createdAt) + '<br>ارسال: ' + (o.shipping ? money(o.shipping) + ' تومان' : 'رایگان') + (o.coupon ? '<br>کد تخفیف: ' + o.coupon : '') + '</div></div>' +
      '</div>' +
      '<div class="adm-table-wrap" style="margin-top:14px"><table class="adm-table" style="min-width:0"><thead><tr><th>کالا</th><th>وزن</th><th>تعداد</th><th>قیمت</th></tr></thead><tbody>' +
        o.items.map((it) => '<tr><td><div class="t-name"><div class="t-thumb" style="width:32px;height:32px"><img src="' + it.image + '" alt=""></div><div class="t-title" style="font-size:10.5px">' + esc(it.name) + '</div></div></td>' +
          '<td class="small">' + fa(it.weight) + ' گرم</td><td class="small">' + fa(it.qty) + '</td><td class="t-price" style="font-size:10.5px">' + money(it.unitPrice * it.qty) + '</td></tr>').join('') +
      '</tbody></table></div>' +
      '<div style="margin-top:12px;border-top:1px dashed rgba(212,175,55,.25);padding-top:10px">' +
        '<div class="flex between small" style="padding:3px 0"><span class="muted">جمع کالاها</span><span>' + money(o.subtotal) + '</span></div>' +
        (o.discount ? '<div class="flex between small" style="padding:3px 0;color:var(--green)"><span>تخفیف</span><span>− ' + money(o.discount) + '</span></div>' : '') +
        '<div class="flex between" style="padding:6px 0"><b style="font-size:12px">مبلغ کل</b><b style="color:var(--gold-hi);font-size:13px">' + money(o.total) + ' تومان</b></div></div>' +
      '<div style="margin-top:14px;padding-top:14px;border-top:1px solid rgba(255,255,255,.06)">' +
        '<div class="small muted" style="margin-bottom:8px">تغییر وضعیت سفارش</div>' +
        '<div class="flex" style="gap:8px;flex-wrap:wrap"><select class="select" id="ordStatus" style="flex:1;min-width:150px;height:40px;font-size:11.5px">' +
          steps.map((s) => '<option value="' + s + '"' + (o.status === s ? ' selected' : '') + '>' + (FG.orders.STATUS[s] || {}).label + '</option>').join('') +
          '<option value="canceled"' + (o.status === 'canceled' ? ' selected' : '') + '>لغو شده</option></select>' +
        '<input class="input" id="ordNote" placeholder="یادداشت (اختیاری)" style="flex:1.4;min-width:160px;height:40px;font-size:11.5px">' +
        '<button class="btn btn-gold btn-sm" id="ordSave" style="height:40px">' + icon('check', 14) + ' ثبت</button></div>' +
        '<div class="adm-hint" style="margin-top:8px">آخرین به‌روزرسانی: ' + FG.dateTimeFa((o.timeline[o.timeline.length - 1] || {}).at || o.createdAt) + '</div>' +
      '</div>' +
      '<div class="adm-form-actions"><button class="btn btn-dark btn-sm" id="ordPrint">' + icon('print', 14) + ' چاپ فاکتور</button>' +
        '<button class="btn btn-ghost btn-sm" data-close>بستن</button></div>',
      { title: 'جزئیات سفارش ' + o.code, wide: true }
    );
    m.querySelector('[data-close]').addEventListener('click', UI.closeModal);
    m.querySelector('#ordPrint').addEventListener('click', () => printInvoice(o));
    m.querySelector('#ordSave').addEventListener('click', () => {
      const st = m.querySelector('#ordStatus').value;
      const note = m.querySelector('#ordNote').value.trim();
      FG.orders.updateStatus(o.id, st, note || undefined);
      UI.toast('وضعیت سفارش به‌روزرسانی شد', 'ok');
      openOrder(o.id);
      if (FG.currentPath() === '/orders') FG.render();
    });
  }

  function printInvoice(o) {
    if (!o) return;
    const w = window.open('', '_blank', 'width=820,height=920');
    if (!w) return UI.toast('برای چاپ فاکتور، پاپ‌آپ را مجاز کنید', 'err');
    const rows = o.items.map((it, i) => '<tr><td>' + fa(i + 1) + '</td><td>' + esc(it.name) + '</td><td>' + fa(it.weight) + ' گرم</td><td>' + fa(it.qty) + '</td><td>' + money(it.unitPrice * it.qty) + '</td></tr>').join('');
    w.document.write('<!DOCTYPE html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>فاکتور ' + o.code + '</title>' +
      '<style>body{font-family:Tahoma,sans-serif;padding:36px;color:#222;font-size:13px}h1{font-size:20px;margin:0}table{width:100%;border-collapse:collapse;margin-top:18px}th,td{border:1px solid #ddd;padding:8px;text-align:right}th{background:#f6f1e3}.head{display:flex;justify-content:space-between;border-bottom:2px solid #c8a63e;padding-bottom:14px}.muted{color:#777;font-size:11px}.tot{margin-top:14px;text-align:left;font-size:15px;font-weight:bold}.sign{margin-top:50px;display:flex;justify-content:space-between;color:#777;font-size:11px}</style></head><body>' +
      '<div class="head"><div><h1>فرزاد گالری</h1><div class="muted">گالری طلای اصیل — تاکستان</div></div><div class="muted">فاکتور فروش<br>کد: <b>' + o.code + '</b><br>' + FG.dateTimeFa(o.createdAt) + '</div></div>' +
      '<p><b>مشتری:</b> ' + esc(o.customer.name) + ' — ' + FG.faDigits(o.customer.phone) + '<br><span class="muted">' + esc(o.customer.address || '') + '</span></p>' +
      '<table><thead><tr><th>#</th><th>کالا</th><th>وزن</th><th>تعداد</th><th>مبلغ (تومان)</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="tot">مبلغ کل: ' + money(o.total) + ' تومان</div>' +
      '<div class="sign"><span>مهر و امضای فروشنده</span><span>با تشکر از خرید شما</span></div>' +
      '<script>setTimeout(function(){window.print()},350)<\/script></body></html>');
    w.document.close();
  }

  /* ============================================================
     CUSTOMERS
     ============================================================ */
  let cState = null;

  function customersPage(view) {
    cState = { q: '' };
    renderCustomers(view);
  }

  function customerStats(c) {
    const orders = FG.DB.orders.filter((o) => o.customer.phone === c.phone);
    const valid = orders.filter((o) => o.status !== 'canceled');
    return { orders, count: valid.length, spent: valid.reduce((s, o) => s + o.total, 0) };
  }

  function renderCustomers(view) {
    let list = FG.DB.customers.slice();
    if (cState.q) {
      const s = cState.q;
      list = list.filter((c) => c.name.includes(s) || c.phone.includes(s) || (c.city || '').includes(s));
    }
    list.sort((a, b) => customerStats(b).spent - customerStats(a).spent);
    const rows = list.map((c) => {
      const st = customerStats(c);
      return '<tr><td><div class="t-name"><div class="adm-avatar">' + esc(c.name[0] || '؟') + '</div>' +
        '<div><div class="t-title">' + esc(c.name) + '</div><div class="t-sub">' + esc(c.city || '—') + '</div></div></div></td>' +
        '<td class="small" style="direction:ltr;text-align:right">' + FG.faDigits(c.phone) + '</td>' +
        '<td>' + (st.count ? '<span class="badge badge-gold" style="font-size:9px">' + fa(st.count) + ' سفارش</span>' : '<span class="badge badge-muted" style="font-size:9px">بدون سفارش</span>') + '</td>' +
        '<td class="t-price">' + (st.spent ? money(st.spent) : '—') + '</td>' +
        '<td class="small muted" style="font-size:9.5px">' + FG.dateFa(c.joinedAt) + '</td>' +
        '<td><div class="t-actions"><button data-cust="' + c.id + '" title="مشاهده">' + icon('eye', 14) + '</button></div></td></tr>';
    }).join('');

    view.innerHTML = admHead('مشتریان', fa(FG.DB.customers.length) + ' مشتری ثبت شده', '') +
      '<div class="adm-card"><div class="adm-toolbar"><div class="left">' +
        '<div class="search">' + icon('search', 14) + '<input class="input" id="cSearch" placeholder="نام، موبایل یا شهر…" value="' + esc(cState.q) + '"></div></div>' +
        '<span class="adm-count">' + fa(list.length) + ' نتیجه</span></div>' +
        '<div class="adm-table-wrap cust-table"><table class="adm-table"><thead><tr><th>مشتری</th><th>موبایل</th><th>سفارش‌ها</th><th>مجموع خرید</th><th>عضویت</th><th></th></tr></thead><tbody>' +
        (rows || '<tr><td colspan="6" class="t-empty">مشتری‌ای پیدا نشد</td></tr>') + '</tbody></table></div></div>';

    let deb;
    document.getElementById('cSearch').addEventListener('input', (e) => {
      clearTimeout(deb);
      deb = setTimeout(() => { cState.q = e.target.value.trim(); renderCustomers(view); const i = document.getElementById('cSearch'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 250);
    });
    view.querySelectorAll('[data-cust]').forEach((b) => b.addEventListener('click', () => openCustomer(b.dataset.cust)));
  }

  function openCustomer(id) {
    const c = FG.DB.customers.find((x) => String(x.id) === String(id));
    if (!c) return;
    const st = customerStats(c);
    const m = UI.openModal(
      '<div class="flex" style="gap:14px;align-items:center;margin-bottom:16px"><div class="adm-avatar" style="width:52px;height:52px;font-size:18px">' + esc(c.name[0] || '؟') + '</div>' +
        '<div><b style="font-size:15px">' + esc(c.name) + '</b><div class="small muted">' + FG.faDigits(c.phone) + (c.email ? ' • ' + esc(c.email) : '') + '</div></div></div>' +
      '<div class="adm-stats" style="grid-template-columns:repeat(3,1fr);margin-bottom:16px">' +
        Admin.statCard('سفارش‌ها', fa(st.count), 'receipt', '', 'کل') +
        Admin.statCard('مجموع خرید', Admin.compact(st.spent), 'wallet', '', 'تومان') +
        Admin.statCard('عضویت', FG.dateFa(c.joinedAt), 'calendar', '', '') +
      '</div>' +
      '<div class="small muted" style="margin-bottom:6px">آدرس</div><p class="small" style="margin-bottom:14px">' + esc(c.address || 'ثبت نشده') + ' — ' + esc(c.city || '') + '</p>' +
      '<div class="small muted" style="margin-bottom:6px">سفارش‌های مشتری</div>' +
      (st.orders.length ? '<div class="adm-list">' + st.orders.map((o) => '<div class="adm-list-item"><div class="li-main"><b>' + o.code + '</b><span>' + FG.dateTimeFa(o.createdAt) + '</span></div>' +
        '<span class="st st-' + o.status + '">' + (FG.orders.STATUS[o.status] || {}).label + '</span>' +
        '<span class="li-val">' + money(o.total) + '</span>' +
        '<button data-o="' + o.id + '" style="color:var(--gold)">' + icon('eye', 14) + '</button></div>').join('') + '</div>' :
        '<div class="adm-empty" style="padding:20px">هنوز سفارشی ثبت نکرده است</div>') +
      '<div class="adm-form-actions"><button class="btn btn-ghost btn-sm" data-close>بستن</button></div>',
      { title: 'پروفایل مشتری', wide: true }
    );
    m.querySelector('[data-close]').addEventListener('click', UI.closeModal);
    m.querySelectorAll('[data-o]').forEach((b) => b.addEventListener('click', () => openOrder(b.dataset.o)));
  }

  FG.page('/products', productsPage);
  FG.page('/orders', ordersPage);
  FG.page('/customers', customersPage);

  window.Admin2 = { openOrder, openCustomer, printInvoice, productModal };
})();
