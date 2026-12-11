/* ============================================================
   FARZAD GALLERY — shared parts: product cards, quick view
   ============================================================ */
(function () {
  'use strict';
  const FG = window.FG, UI = window.FGUI;
  const { icon, toast, openModal, closeModal } = UI;

  function catLabel(p) {
    const c = FG.categoryById(p.cat);
    const s = c && (c.subs || []).find((x) => x.id === p.sub);
    return (c ? c.name : '') + (s ? ' / ' + s.name : '');
  }

  function weightLabel(p) {
    const ws = p.weights.map((w) => w.w);
    const min = Math.min(...ws), max = Math.max(...ws);
    if (Math.abs(max - min) < 0.01) return FG.fa(min) + ' گرم';
    return FG.fa(min) + ' تا ' + FG.fa(max) + ' گرم';
  }

  function priceHTML(p, w) {
    const ww = w || FG.minWeight(p);
    return '<span class="val" data-price-pid="' + p.id + '" data-w="' + ww + '">' + FG.money(FG.priceOf(p, ww)) + '<small>تومان</small></span>';
  }

  function pCard(p, opts) {
    const o = opts || {};
    const fav = FG.wishlist.has(p.id);
    const soldOut = !FG.inStock(p);
    return '' +
      '<article class="p-card reveal ' + (o.delay || '') + '" data-pid="' + p.id + '">' +
        '<a class="p-media" href="#/product/' + p.id + '" aria-label="' + FG.escapeHTML(p.name) + '">' +
          '<img src="' + p.images[0] + '" alt="' + FG.escapeHTML(p.name) + '" loading="lazy">' +
        '</a>' +
        '<div class="p-badges">' +
          (p.badge ? '<span class="badge badge-gold">' + FG.escapeHTML(p.badge) + '</span>' : '') +
          (soldOut ? '<span class="badge badge-muted">ناموجود</span>' : '') +
        '</div>' +
        '<button class="p-fav ' + (fav ? 'on' : '') + '" data-fav="' + p.id + '" aria-label="افزودن به علاقه‌مندی‌ها">' + icon('heart', 16) + '</button>' +
        '<button class="p-quick" data-quick="' + p.id + '">' + icon('eye', 16) + ' مشاهده سریع</button>' +
        '<div class="p-body">' +
          '<span class="p-cat">' + FG.escapeHTML(catLabel(p)) + '</span>' +
          '<a class="p-name" href="#/product/' + p.id + '">' + FG.escapeHTML(p.name) + '</a>' +
          '<div class="flex between" style="margin-top:4px">' +
            '<span class="p-rate">' + icon('star', 11) + ' ' + FG.fa(p.rating) + '</span>' +
            '<span class="p-weight">' + weightLabel(p) + '</span>' +
          '</div>' +
          '<div class="p-meta">' +
            '<div class="p-price"><span class="lbl">قیمت از</span>' + priceHTML(p) + '</div>' +
            '<button class="icon-btn" style="width:34px;height:34px;border:1px solid rgba(212,175,55,.3);color:var(--gold-hi)" data-add="' + p.id + '" aria-label="افزودن به سبد">' + icon('cart', 15) + '</button>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function grid(list, cols) {
    return '<div class="grid ' + (cols || 'g-4') + '">' + list.map((p, i) => pCard(p, { delay: 'd' + ((i % 4) + 1) })).join('') + '</div>';
  }

  function quickView(p) {
    let w = p.weights.find((x) => x.stock > 0) || p.weights[0];
    let qty = 1;
    const m = openModal('', { title: 'مشاهده سریع', wide: true });
    function render() {
      const b = FG.breakdownOf(p, w.w);
      const total = b.total * qty;
      m.innerHTML =
        '<div class="modal-head"><h3>مشاهده سریع</h3><button class="modal-close" aria-label="بستن">' + icon('close', 16) + '</button></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1.1fr;gap:24px" class="qv-grid">' +
          '<div><div class="pd-main" style="border-radius:16px"><img src="' + p.images[0] + '" alt=""></div></div>' +
          '<div>' +
            '<span class="p-cat">' + FG.escapeHTML(catLabel(p)) + '</span>' +
            '<h3 style="font-size:17px;margin:6px 0 10px;line-height:1.7">' + FG.escapeHTML(p.name) + '</h3>' +
            '<div class="flex" style="gap:12px;margin-bottom:12px">' + FG.stars(p.rating, 12) + '<span class="small muted">' + FG.fa(p.reviews.length) + ' دیدگاه</span></div>' +
            '<div class="small muted" style="margin-bottom:8px">انتخاب وزن (گرم)</div>' +
            '<div class="weights">' + p.weights.map((x) => '<button class="weight-chip ' + (Number(x.w) === Number(w.w) ? 'active' : '') + ' ' + (x.stock <= 0 ? 'out' : '') + '" data-qw="' + x.w + '">' + FG.fa(x.w) + '<small>گرم</small></button>').join('') + '</div>' +
            '<div class="pd-price-head" style="border:1px solid var(--gold-line);border-radius:12px;padding:12px 16px;display:flex;justify-content:space-between;align-items:center">' +
              '<span class="lbl small muted">قیمت نهایی</span><span class="final" style="font-size:19px">' + FG.money(total) + '<small> تومان</small></span>' +
            '</div>' +
            '<div class="qty-row"><div class="qty"><button data-q="-">−</button><span>' + FG.fa(qty) + '</span><button data-q="+">+</button></div>' +
            '<button class="btn btn-gold" style="flex:1" data-qadd>' + icon('cart', 17) + ' افزودن به سبد</button></div>' +
            '<a href="#/product/' + p.id + '" class="small" style="color:var(--gold)" data-qclose>مشاهده صفحه کامل محصول ←</a>' +
          '</div>' +
        '</div>';
      m.querySelector('.modal-close').onclick = closeModal;
      m.querySelectorAll('[data-qw]').forEach((b) => b.onclick = () => { w = p.weights.find((x) => Number(x.w) === Number(b.dataset.qw)); render(); });
      m.querySelectorAll('[data-q]').forEach((b) => b.onclick = () => { qty = Math.max(1, qty + (b.dataset.q === '+' ? 1 : -1)); render(); });
      m.querySelector('[data-qadd]').onclick = () => {
        const r = FG.cart.add(p.id, w.w, qty);
        if (r.ok) { toast('به سبد خرید اضافه شد', 'ok'); closeModal(); }
        else toast(r.msg, 'err');
      };
      m.querySelector('[data-qclose]').onclick = closeModal;
    }
    render();
  }

  function addToCart(id, weight, qty) {
    const p = FG.productById(id);
    if (!p) return;
    const w = weight || (p.weights.find((x) => x.stock > 0) || p.weights[0]).w;
    const r = FG.cart.add(p.id, w, qty || 1);
    if (r.ok) toast('«' + p.name + '» به سبد خرید اضافه شد', 'ok');
    else toast(r.msg, 'err');
  }

  /* refresh all live prices */
  function refreshPrices(root) {
    (root || document).querySelectorAll('[data-price-pid]').forEach((el) => {
      const p = FG.productById(el.dataset.pricePid);
      if (!p) return;
      const w = Number(el.dataset.w) || FG.minWeight(p);
      const val = FG.priceOf(p, w);
      const small = el.querySelector('small');
      el.childNodes[0].nodeValue = FG.money(val);
      if (!small) el.insertAdjacentHTML('beforeend', '<small>تومان</small>');
      el.classList.remove('flash');
      void el.offsetWidth;
      el.classList.add('flash');
    });
    (root || document).querySelectorAll('[data-breakdown-pid]').forEach((el) => {
      const p = FG.productById(el.dataset.breakdownPid);
      if (!p) return;
      const w = Number(el.dataset.w) || FG.minWeight(p);
      const b = FG.breakdownOf(p, w);
      el.querySelectorAll('[data-bd]').forEach((row) => {
        const k = row.dataset.bd;
        const v = row.querySelector('.v');
        if (v) v.textContent = FG.money(b[k]);
      });
      const fin = el.querySelector('[data-bd-total]');
      if (fin) fin.innerHTML = FG.money(b.total) + '<small> تومان</small>';
    });
  }

  function bindCards(root) {
    (root || document).querySelectorAll('[data-fav]').forEach((b) => {
      if (b.__bound) return; b.__bound = true;
      b.addEventListener('click', (e) => {
        e.preventDefault();
        const on = FG.wishlist.toggle(b.dataset.fav);
        b.classList.toggle('on', on);
        toast(on ? 'به علاقه‌مندی‌ها اضافه شد' : 'از علاقه‌مندی‌ها حذف شد', 'info');
      });
    });
    (root || document).querySelectorAll('[data-quick]').forEach((b) => {
      if (b.__bound) return; b.__bound = true;
      b.addEventListener('click', (e) => { e.preventDefault(); const p = FG.productById(b.dataset.quick); if (p) quickView(p); });
    });
    (root || document).querySelectorAll('[data-add]').forEach((b) => {
      if (b.__bound) return; b.__bound = true;
      b.addEventListener('click', (e) => { e.preventDefault(); addToCart(b.dataset.add); });
    });
  }

  function init(root) {
    bindCards(root);
    refreshPrices(root);
  }

  document.addEventListener('FG:rates-refresh', () => refreshPrices());
  FG.on('rates', () => refreshPrices());

  window.FGParts = { pCard, grid, quickView, addToCart, refreshPrices, bindCards, init, catLabel, weightLabel, priceHTML };
})();
