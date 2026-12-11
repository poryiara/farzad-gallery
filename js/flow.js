/* ============================================================
   FARZAD GALLERY — cart, checkout, tracking, account
   ============================================================ */
(function () {
  'use strict';
  const FG = window.FG, UI = window.FGUI, P = window.FGParts;
  const { icon, money, fa } = { ...UI, money: FG.money, fa: FG.fa };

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

  function shipCost(subtotal) {
    const s = FG.settings();
    return subtotal >= Number(s.freeShipMin) ? 0 : Number(s.shippingCost);
  }

  /* ============================================================
     CART
     ============================================================ */
  function cartPage(view) {
    function itemHTML(it, i) {
      const p = FG.productById(it.productId);
      if (!p) return '';
      const key = it.productId + '@' + it.weight;
      const unit = FG.priceOf(p, it.weight);
      const rem = FG.cart.remaining(it);
      const mm = Math.floor(rem / 60000), ss = Math.floor((rem % 60000) / 1000);
      return '<div class="cart-item reveal" data-key="' + key + '">' +
        '<div class="ci-img"><img src="' + p.images[0] + '" alt=""></div>' +
        '<div><a class="ci-name" href="#/product/' + p.id + '">' + FG.escapeHTML(p.name) + '</a>' +
          '<div class="ci-meta"><span>' + fa(it.weight) + ' گرم</span><span>عیار ۷۵۰</span><span>کد ' + FG.faDigits(p.code) + '</span></div>' +
          '<div class="ci-actions"><div class="qty" style="height:34px"><button data-plus="' + key + '">+</button><span style="width:34px;font-size:12px">' + fa(it.qty) + '</span><button data-minus="' + key + '">−</button></div>' +
            '<button class="ci-remove" data-del="' + key + '">' + icon('trash', 13) + ' حذف</button></div>' +
        '</div>' +
        '<div class="ci-side" style="display:flex;flex-direction:column;align-items:flex-end;gap:8px">' +
          '<span class="ci-price">' + money(unit * it.qty) + ' <small class="muted" style="font-size:9px">تومان</small></span>' +
          '<span class="lock ' + (rem < 120000 ? 'urgent' : '') + '" data-countdown="' + key + '">' + icon('clock', 12) + ' <span>' + fa(String(mm).padStart(2, '0')) + ':' + fa(String(ss).padStart(2, '0')) + '</span></span>' +
          '<span class="small muted" style="font-size:9.5px">' + money(unit) + ' × ' + fa(it.qty) + '</span>' +
        '</div>' +
      '</div>';
    }

    function totals() {
      const sub = FG.cart.total();
      const coupon = FG.DB.cartCoupon ? FG.findCoupon(FG.DB.cartCoupon) : null;
      const disc = coupon ? FG.couponDiscount(coupon, sub) : 0;
      const ship = shipCost(sub);
      return { sub, coupon, disc, ship, total: Math.max(0, sub - disc + ship) };
    }

    function render() {
      const items = FG.cart.items();
      const t = totals();
      const s = FG.settings();
      view.innerHTML = pageHead('سبد خرید', 'قیمت‌ها به مدت ۱۰ دقیقه پس از افزودن قفل می‌شوند', [['سبد خرید', null]]) +
        '<div class="container section tight">' +
        (items.length ? '<div class="cart-layout">' +
          '<div><div class="cart-list" id="cartList">' + items.map(itemHTML).join('') + '</div>' +
            '<div class="ship-note" style="margin-top:16px">' + icon('info', 15) + '<span>با توجه به نوسان نرخ طلا، قیمت هر کالا فقط تا پایان شمارش معکوس معتبر است و پس از آن از سبد حذف می‌شود. برای ثبت سفارش عجله کنید!</span></div>' +
            '<div class="flex between" style="margin-top:18px;flex-wrap:wrap;gap:10px">' +
              '<a href="#/shop" class="btn btn-dark btn-sm">' + icon('arrowRight', 15) + ' ادامه خرید</a>' +
              '<span class="small muted">ارسال رایگان برای سفارش‌های بالای ' + money(s.freeShipMin) + ' تومان</span></div>' +
          '</div>' +
          '<aside class="summary">' +
            '<h3>' + icon('receipt', 18) + ' خلاصه سفارش</h3>' +
            '<div class="sum-row"><span>جمع کالاها (' + fa(FG.cart.count()) + ')</span><span class="v">' + money(t.sub) + ' تومان</span></div>' +
            (t.disc ? '<div class="sum-row" style="color:var(--green)"><span>تخفیف (' + t.coupon.code + ')</span><span class="v" style="color:var(--green)">− ' + money(t.disc) + ' تومان</span></div>' : '') +
            '<div class="sum-row"><span>هزینه ارسال</span><span class="v">' + (t.ship ? money(t.ship) + ' تومان' : '<span style="color:var(--green)">رایگان</span>') + '</span></div>' +
            '<div class="coupon-row"><input class="input" id="couponInput" placeholder="کد تخفیف" value="' + (FG.DB.cartCoupon || '') + '">' +
              '<button class="btn btn-dark" id="couponBtn">' + (t.coupon ? 'تغییر' : 'اعمال') + '</button></div>' +
            (t.coupon ? '<div class="small" style="color:var(--green);display:flex;align-items:center;gap:6px">' + icon('checkCircle', 13) + ' کد «' + t.coupon.code + '» اعمال شد <button id="couponRemove" style="color:var(--red);font-size:10px;margin-right:auto">حذف</button></div>' : '<div class="small muted" style="margin-top:-6px">کدهای نمونه: WELCOME10</div>') +
            '<div class="sum-total"><span class="lbl">مبلغ قابل پرداخت</span><span class="v">' + money(t.total) + '<small> تومان</small></span></div>' +
            '<a href="#/checkout" class="btn btn-gold btn-block" style="margin-top:16px">' + icon('lock', 16) + ' ادامه و پرداخت</a>' +
            '<div class="small muted" style="text-align:center;margin-top:12px">' + icon('shield', 12) + ' پرداخت امن — اطلاعات شما محافظت می‌شود</div>' +
          '</aside>' +
        '</div>' :
        '<div class="empty-state"><div class="ico">' + icon('cart', 30) + '</div><h3>سبد خرید شما خالی است</h3>' +
          '<p class="muted" style="margin-top:6px">از مجموعه‌ی درخشان ما دیدن کنید و قطعه‌ی مورد علاقه‌تان را پیدا کنید.</p>' +
          '<a class="btn btn-gold" href="#/shop" style="margin-top:20px">' + icon('gem', 16) + ' مشاهده محصولات</a></div>') +
        '</div>';
      bind();
    }

    function bind() {
      view.querySelectorAll('[data-plus]').forEach((b) => b.onclick = () => {
        const it = FG.cart.items().find((x) => x.productId + '@' + x.weight === b.dataset.plus);
        if (it) FG.cart.setQty(b.dataset.plus, it.qty + 1);
      });
      view.querySelectorAll('[data-minus]').forEach((b) => b.onclick = () => {
        const it = FG.cart.items().find((x) => x.productId + '@' + x.weight === b.dataset.minus);
        if (it) { if (it.qty <= 1) FG.cart.remove(b.dataset.minus); else FG.cart.setQty(b.dataset.minus, it.qty - 1); }
      });
      view.querySelectorAll('[data-del]').forEach((b) => b.onclick = () => { FG.cart.remove(b.dataset.del); UI.toast('کالا از سبد حذف شد', 'info'); });
      const btn = document.getElementById('couponBtn');
      if (btn) btn.onclick = () => {
        const code = document.getElementById('couponInput').value.trim();
        const c = FG.findCoupon(code);
        if (!c) return UI.toast('کد تخفیف معتبر نیست یا منقضی شده', 'err');
        if (FG.cart.total() < Number(c.minTotal)) return UI.toast('حداقل مبلغ سفارش برای این کد ' + money(c.minTotal) + ' تومان است', 'err');
        FG.DB.cartCoupon = c.code; FG.save(); UI.toast('کد تخفیف اعمال شد', 'ok'); render();
      };
      const rem = document.getElementById('couponRemove');
      if (rem) rem.onclick = () => { delete FG.DB.cartCoupon; FG.save(); render(); };
    }

    render();
    const offCart = FG.on('cart', render);
    const tick = setInterval(() => {
      if (!document.querySelector('[data-countdown]')) return;
      const before = FG.cart.items().length;
      FG.cart.validate();
      if (FG.cart.items().length !== before) { UI.toast('زمان قفل قیمت یک کالا تمام شد و از سبد حذف شد', 'err'); return; }
      view.querySelectorAll('[data-countdown]').forEach((el) => {
        const it = FG.cart.items().find((x) => x.productId + '@' + x.weight === el.dataset.countdown);
        if (!it) return;
        const remMs = FG.cart.remaining(it);
        const mm = Math.floor(remMs / 60000), ss = Math.floor((remMs % 60000) / 1000);
        const sp = el.querySelector('span');
        if (sp) sp.textContent = fa(String(mm).padStart(2, '0')) + ':' + fa(String(ss).padStart(2, '0'));
        el.classList.toggle('urgent', remMs < 120000);
      });
    }, 1000);
    const offRoute = FG.on('route', () => { offCart(); offRoute(); clearInterval(tick); });
  }

  /* ============================================================
     CHECKOUT
     ============================================================ */
  function checkoutPage(view) {
    if (!FG.cart.items().length) {
      UI.toast('سبد خرید شما خالی است', 'err');
      FG.go('/cart');
      return;
    }
    const u = FG.auth.user() || {};
    const sub = FG.cart.total();
    const coupon = FG.DB.cartCoupon ? FG.findCoupon(FG.DB.cartCoupon) : null;
    const disc = coupon ? FG.couponDiscount(coupon, sub) : 0;
    let shipMode = 'post';
    let payMode = 'online';

    function shipNow() { return shipMode === 'pickup' ? 0 : shipCost(sub); }
    function totalsHTML() {
      const ship = shipNow();
      return '<div class="sum-row"><span>جمع کالاها</span><span class="v">' + money(sub) + ' تومان</span></div>' +
        (disc ? '<div class="sum-row" style="color:var(--green)"><span>تخفیف</span><span class="v" style="color:var(--green)">− ' + money(disc) + '</span></div>' : '') +
        '<div class="sum-row"><span>ارسال</span><span class="v">' + (ship ? money(ship) + ' تومان' : '<span style="color:var(--green)">رایگان</span>') + '</span></div>' +
        '<div class="sum-total"><span class="lbl">مبلغ نهایی</span><span class="v">' + money(Math.max(0, sub - disc + ship)) + '<small> تومان</small></span></div>';
    }

    view.innerHTML = pageHead('تسویه حساب', 'اطلاعات تحویل و پرداخت را تکمیل کنید', [['سبد خرید', '#/cart'], ['تسویه حساب', null]]) +
      '<div class="container section tight"><div class="steps">' +
        '<div class="step active"><span class="n">۱</span> اطلاعات تحویل</div><span class="step-line"></span>' +
        '<div class="step"><span class="n">۲</span> پرداخت</div><span class="step-line"></span>' +
        '<div class="step"><span class="n">۳</span> تأیید سفارش</div>' +
      '</div>' +
      '<div class="checkout-layout">' +
        '<form id="checkoutForm">' +
          '<div class="form-card"><h3><span class="n">۱</span> اطلاعات تحویل</h3>' +
            '<div class="form-grid">' +
              '<div class="field"><label>نام و نام خانوادگی <b>*</b></label><input class="input" name="name" value="' + FG.escapeHTML(u.name || '') + '" placeholder="مثلاً سارا محمدی" required></div>' +
              '<div class="field"><label>شماره موبایل <b>*</b></label><input class="input" name="phone" value="' + FG.escapeHTML(u.phone || '') + '" placeholder="۰۹۱۲۳۴۵۶۷۸۹" inputmode="tel" required></div>' +
              '<div class="field"><label>ایمیل</label><input class="input" name="email" type="email" value="' + FG.escapeHTML(u.email || '') + '" placeholder="name@example.com"></div>' +
              '<div class="field"><label>استان / شهر <b>*</b></label><input class="input" name="city" placeholder="مثلاً تهران" required></div>' +
              '<div class="field full"><label>آدرس کامل <b>*</b></label><textarea class="input" name="address" rows="2" placeholder="خیابان، کوچه، پلاک، واحد" required></textarea></div>' +
              '<div class="field"><label>کد پستی</label><input class="input" name="postal" placeholder="۱۰ رقم" inputmode="numeric"></div>' +
              '<div class="field"><label>توضیحات سفارش</label><input class="input" name="note" placeholder="اختیاری"></div>' +
            '</div>' +
          '</div>' +
          '<div class="form-card"><h3><span class="n">۲</span> روش ارسال</h3><div class="radio-cards" id="shipOpts">' +
            '<label class="radio-card active"><input type="radio" name="ship" value="post" checked><div><div class="rc-title">پست پیشتاز بیمه‌شده</div><div class="rc-sub">تحویل ۲ تا ۴ روز کاری — ' + (shipCost(sub) ? money(shipCost(sub)) + ' تومان' : 'رایگان') + '</div></div></label>' +
            '<label class="radio-card"><input type="radio" name="ship" value="pickup"><div><div class="rc-title">تحویل حضوری در گالری</div><div class="rc-sub">تاکستان، مجتمع تجاری پارس، واحد ۲۵</div></div></label>' +
          '</div></div>' +
          '<div class="form-card"><h3><span class="n">۳</span> روش پرداخت</h3><div class="radio-cards" id="payOpts">' +
            '<label class="radio-card active"><input type="radio" name="pay" value="online" checked><div><div class="rc-title">درگاه پرداخت آنلاین</div><div class="rc-sub">پرداخت امن با تمام کارت‌های بانکی</div></div></label>' +
            '<label class="radio-card"><input type="radio" name="pay" value="card"><div><div class="rc-title">کارت به کارت</div><div class="rc-sub">ارسال فیش پس از ثبت سفارش</div></div></label>' +
          '</div></div>' +
          '<div class="ship-note">' + icon('shield', 15) + '<span>اطلاعات شما فقط برای پردازش سفارش استفاده می‌شود. قیمت‌ها بر اساس نرخ لحظه‌ای محاسبه شده‌اند.</span></div>' +
        '</form>' +
        '<aside class="summary"><h3>' + icon('receipt', 18) + ' سفارش شما</h3>' +
          '<div style="max-height:230px;overflow:auto;margin-bottom:12px">' + FG.cart.items().map((it) => {
            const p = FG.productById(it.productId); if (!p) return '';
            return '<div class="adm-list-item" style="padding:8px 0"><div class="t-thumb" style="width:44px;height:44px;border-radius:8px;overflow:hidden;background:#f5efe2"><img src="' + p.images[0] + '" style="width:100%;height:100%;object-fit:cover;mix-blend-mode:multiply"></div>' +
              '<div class="li-main"><b style="font-size:10.5px">' + FG.escapeHTML(p.name) + '</b><span style="font-size:9px">' + fa(it.weight) + ' گرم × ' + fa(it.qty) + '</span></div>' +
              '<span class="li-val" style="font-size:9.5px">' + money(FG.priceOf(p, it.weight) * it.qty) + '</span></div>';
          }).join('') + '</div>' +
          '<div id="checkoutTotals">' + totalsHTML() + '</div>' +
          '<button class="btn btn-gold btn-block btn-lg" id="payBtn" style="margin-top:16px">' + icon('lock', 17) + ' پرداخت و ثبت سفارش</button>' +
          '<div class="small muted" style="text-align:center;margin-top:10px">با ثبت سفارش، <a href="#/faq" style="color:var(--gold)">قوانین</a> را می‌پذیرید.</div>' +
        '</aside>' +
      '</div></div>';

    view.querySelectorAll('#shipOpts .radio-card').forEach((c) => c.addEventListener('click', () => {
      view.querySelectorAll('#shipOpts .radio-card').forEach((x) => x.classList.remove('active'));
      c.classList.add('active');
      shipMode = c.querySelector('input').value;
      document.getElementById('checkoutTotals').innerHTML = totalsHTML();
    }));
    view.querySelectorAll('#payOpts .radio-card').forEach((c) => c.addEventListener('click', () => {
      view.querySelectorAll('#payOpts .radio-card').forEach((x) => x.classList.remove('active'));
      c.classList.add('active');
      payMode = c.querySelector('input').value;
    }));

    document.getElementById('payBtn').addEventListener('click', () => {
      const f = document.getElementById('checkoutForm');
      const data = {};
      ['name', 'phone', 'email', 'city', 'address', 'postal', 'note'].forEach((k) => { data[k] = (f.querySelector('[name="' + k + '"]') || {}).value || ''; });
      if (!data.name.trim()) return UI.toast('نام و نام خانوادگی را وارد کنید', 'err');
      if (!/^09\d{9}$/.test(data.phone.replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))) return UI.toast('شماره موبایل معتبر نیست (مثل ۰۹۱۲۱۲۳۴۵۶۷)', 'err');
      if (!data.city.trim()) return UI.toast('شهر را وارد کنید', 'err');
      if (data.address.trim().length < 8) return UI.toast('آدرس کامل را وارد کنید', 'err');
      const btn = document.getElementById('payBtn');
      btn.disabled = true;
      btn.innerHTML = '<span class="spin" style="border-color:rgba(0,0,0,.2);border-top-color:#241b05"></span> در حال اتصال به درگاه…';
      setTimeout(() => {
        const items = FG.cart.items().map((it) => ({ productId: it.productId, weight: it.weight, qty: it.qty }));
        const order = FG.orders.create({
          customer: { name: data.name, phone: data.phone, email: data.email, city: data.city, address: data.address },
          items,
          subtotal: sub,
          discount: disc,
          shipping: shipNow(),
          coupon: coupon ? coupon.code : null,
          note: data.note,
          payment: payMode,
        });
        FG.cart.clear();
        delete FG.DB.cartCoupon;
        FG.save();
        UI.toast('پرداخت با موفقیت انجام شد', 'ok');
        FG.go('/success/' + order.code);
      }, 900);
    });
  }

  /* ============================================================
     SUCCESS
     ============================================================ */
  function successPage(view, params) {
    const o = FG.orders.byCode(params.code);
    if (!o) {
      view.innerHTML = '<div class="container section">' + pageHead('سفارش پیدا نشد', '', [['سفارش', null]]) +
        '<div class="empty-state"><p>کد سفارش معتبر نیست.</p><a class="btn btn-gold" href="#/shop" style="margin-top:16px">بازگشت به فروشگاه</a></div></div>';
      return;
    }
    view.innerHTML = '<div class="container"><div class="success-wrap">' +
      '<div class="success-ico">' + icon('checkCircle', 42) + '</div>' +
      '<span class="eyebrow center">پرداخت موفق</span>' +
      '<h1 style="font-size:clamp(24px,4vw,34px);margin-top:12px">سفارش شما ثبت شد!</h1>' +
      '<p class="muted" style="margin-top:10px;font-size:13px">از خرید شما سپاسگزاریم. جزئیات سفارش برای شما پیامک می‌شود.</p>' +
      '<div class="order-code">' + icon('receipt', 18) + ' ' + o.code + '</div>' +
      '<div class="summary" style="text-align:right;max-width:460px;margin:0 auto">' +
        '<div class="sum-row"><span>مبلغ پرداخت‌شده</span><span class="v">' + money(o.total) + ' تومان</span></div>' +
        '<div class="sum-row"><span>وضعیت</span><span class="v" style="color:var(--green)">' + (FG.orders.STATUS[o.status] || {}).label + '</span></div>' +
        '<div class="sum-row"><span>تاریخ</span><span class="v">' + FG.dateTimeFa(o.createdAt) + '</span></div>' +
        '<div class="sum-row"><span>تعداد کالا</span><span class="v">' + fa(o.items.reduce((s, x) => s + x.qty, 0)) + ' قطعه</span></div>' +
      '</div>' +
      '<div class="flex" style="justify-content:center;gap:12px;margin-top:24px;flex-wrap:wrap">' +
        '<a class="btn btn-gold" href="#/track/' + o.code + '">' + icon('truck', 16) + ' پیگیری سفارش</a>' +
        '<a class="btn btn-ghost" href="#/shop">ادامه خرید</a>' +
      '</div>' +
    '</div></div>';
  }

  /* ============================================================
     TRACKING
     ============================================================ */
  function trackPage(view, params) {
    let code = params.code || '';
    const o = code ? FG.orders.byCode(code) : null;
    const steps = ['pending', 'paid', 'processing', 'shipped', 'delivered'];
    const labels = { pending: 'ثبت سفارش', paid: 'پرداخت', processing: 'آماده‌سازی', shipped: 'ارسال', delivered: 'تحویل' };

    view.innerHTML = pageHead('رهگیری سفارش', 'کد سفارش خود را وارد کنید تا وضعیت لحظه‌ای را ببینید', [['رهگیری سفارش', null]]) +
      '<div class="container section tight" style="max-width:820px">' +
      '<form class="flex" id="trackForm" style="gap:10px;margin-bottom:26px">' +
        '<input class="input" id="trackInput" placeholder="مثلاً FG-1001" value="' + FG.escapeHTML(code) + '" style="text-align:center;letter-spacing:.08em">' +
        '<button class="btn btn-gold" type="submit">' + icon('search', 16) + ' پیگیری</button></form>' +
      (o ? orderTrackHTML(o, steps, labels) : (code ? '<div class="empty-state"><div class="ico">' + icon('package', 26) + '</div><h3>سفارشی با این کد پیدا نشد</h3><p class="muted" style="margin-top:6px">کد را بررسی کنید یا با پشتیبانی تماس بگیرید.</p></div>' :
        '<div class="card" style="padding:26px;text-align:center"><div class="ico" style="margin:0 auto 14px;width:54px;height:54px;border-radius:50%;background:rgba(212,175,55,.08);display:grid;place-items:center;color:var(--gold)">' + icon('truck', 24) + '</div>' +
        '<h3 style="font-size:15px">کد رهگیری را وارد کنید</h3><p class="small muted" style="margin-top:6px">کد پس از ثبت سفارش (مثل FG-1001) به شما نمایش داده می‌شود.</p>' +
        (FG.auth.user() ? '<p class="small muted" style="margin-top:10px">آخرین سفارش‌های شما در <a href="#/account" style="color:var(--gold)">حساب کاربری</a> قابل مشاهده است.</p>' : '') + '</div>')) +
      '</div>';

    document.getElementById('trackForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const c = document.getElementById('trackInput').value.trim();
      if (!c) return;
      FG.go('/track/' + encodeURIComponent(c));
    });
  }

  function orderTrackHTML(o, steps, labels) {
    const cur = o.status === 'canceled' ? -1 : steps.indexOf(o.status);
    return '<div class="card" style="overflow:hidden">' +
      '<div class="flex between" style="padding:20px 24px;border-bottom:1px solid rgba(255,255,255,.06);flex-wrap:wrap;gap:10px">' +
        '<div><div class="small muted">کد سفارش</div><b style="font-size:17px;color:var(--gold-hi);letter-spacing:.06em">' + o.code + '</b></div>' +
        '<span class="st st-' + o.status + '">' + (FG.orders.STATUS[o.status] || {}).label + '</span>' +
      '</div>' +
      '<div style="padding:22px 24px">' +
        '<div class="timeline">' + steps.map((s, i) => {
          const done = cur > i || (cur === steps.length - 1 && i === steps.length - 1);
          const current = cur === i;
          const tl = o.timeline.find((x) => x.status === s);
          return '<div class="tl-item ' + (done ? 'done' : '') + ' ' + (current ? 'current' : '') + '">' +
            '<div class="tl-dot">' + (done ? icon('check', 12) : fa(i + 1)) + '</div>' +
            '<div class="tl-body"><b>' + labels[s] + '</b><span>' + (tl ? FG.dateTimeFa(tl.at) + ' — ' + FG.escapeHTML(tl.note) : 'در انتظار') + '</span></div></div>';
        }).join('') +
        (o.status === 'canceled' ? '<div class="tl-item current"><div class="tl-dot">' + icon('close', 12) + '</div><div class="tl-body"><b>لغو شده</b><span>این سفارش لغو شده است.</span></div></div>' : '') +
        '</div>' +
        '<div class="hr" style="height:1px;background:rgba(255,255,255,.06);margin:18px 0"></div>' +
        '<h4 style="font-size:12px;margin-bottom:10px">اقلام سفارش</h4>' +
        o.items.map((it) => '<div class="flex between" style="padding:7px 0;border-bottom:1px dashed rgba(255,255,255,.05)">' +
          '<span class="small">' + FG.escapeHTML(it.name) + ' <span class="muted">(' + fa(it.weight) + ' گرم × ' + fa(it.qty) + ')</span></span>' +
          '<b class="small" style="color:var(--gold-hi)">' + money(it.unitPrice * it.qty) + '</b></div>').join('') +
        '<div class="sum-total" style="margin-top:14px"><span class="lbl">مبلغ کل</span><span class="v">' + money(o.total) + '<small> تومان</small></span></div>' +
      '</div></div>';
  }

  /* ============================================================
     ACCOUNT
     ============================================================ */
  function accountPage(view) {
    const q = hashQuery();
    const tab = q.tab || 'orders';
    const u = FG.auth.user();

    if (!u) {
      view.innerHTML = pageHead('حساب کاربری', 'ورود یا ثبت‌نام در فرزاد گالری', [['حساب کاربری', null]]) +
        '<div class="container section tight"><div class="auth-wrap"><div class="auth-card">' +
        '<div class="logo" style="justify-content:center"><img src="img/logo.png" class="logo-img" style="height:60px" alt=""><span class="logo-txt"><span class="fa" style="font-size:24px;font-weight:900;background:var(--grad-gold);-webkit-background-clip:text;background-clip:text;color:transparent">فرزاد گالری</span>' +
          '<span class="en" style="font-family:Cormorant Garamond,serif;font-size:9px;letter-spacing:.4em;color:var(--muted2);margin-top:3px">FARZAD GALLERY</span></span></div>' +
        '<div class="auth-tabs"><button class="active" data-auth="login">ورود</button><button data-auth="register">ثبت‌نام</button></div>' +
        '<form id="authForm">' +
          '<div class="field" style="text-align:right"><label>نام و نام خانوادگی</label><input class="input" name="name" placeholder="مثلاً سارا محمدی" required></div>' +
          '<div class="field" style="text-align:right"><label>شماره موبایل</label><input class="input" name="phone" placeholder="۰۹۱۲۱۲۳۴۵۶۷" inputmode="tel" required></div>' +
          '<button class="btn btn-gold btn-block" type="submit">' + icon('user', 17) + ' <span id="authBtnText">ورود به حساب</span></button>' +
        '</form>' +
        '<p class="auth-hint">نسخه نمایشی — با هر نام و شماره‌ای وارد شوید.<br>برای دیدن سفارش‌های نمونه، شماره <b style="color:var(--gold)">۰۹۱۲۱۲۳۴۵۶۷</b> را وارد کنید.</p>' +
        '</div></div></div>';
      let mode = 'login';
      view.querySelectorAll('[data-auth]').forEach((b) => b.addEventListener('click', () => {
        view.querySelectorAll('[data-auth]').forEach((x) => x.classList.toggle('active', x === b));
        mode = b.dataset.auth;
        document.getElementById('authBtnText').textContent = mode === 'login' ? 'ورود به حساب' : 'ساخت حساب جدید';
      }));
      document.getElementById('authForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = e.target.querySelector('[name="name"]').value.trim();
        const phone = e.target.querySelector('[name="phone"]').value.trim();
        if (name.length < 3) return UI.toast('نام را کامل وارد کنید', 'err');
        if (!/^09\d{9}$/.test(phone)) return UI.toast('شماره موبایل معتبر نیست', 'err');
        FG.auth.login(name, phone);
        UI.toast(mode === 'login' ? 'خوش آمدید ' + name : 'حساب شما ساخته شد', 'ok');
        renderAccount();
      });
      return;
    }

    function renderAccount() {
      const user = FG.auth.user();
      const orders = FG.DB.orders.filter((o) => o.customer.phone === user.phone || o.customer.name === user.name);
      const wish = FG.products().filter((p) => FG.wishlist.has(p.id));
      const activeTab = tab;
      view.innerHTML = pageHead('حساب کاربری', '', [['حساب کاربری', null]]) +
        '<div class="container section tight"><div class="account-head card" style="padding:22px;display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:22px">' +
          '<div class="adm-avatar" style="width:56px;height:56px;font-size:20px">' + FG.escapeHTML(user.name[0] || '؟') + '</div>' +
          '<div style="flex:1"><h2 style="font-size:17px">' + FG.escapeHTML(user.name) + '</h2>' +
            '<div class="small muted">' + FG.faDigits(user.phone) + ' • عضو از ' + FG.dateFa(user.loggedAt) + '</div></div>' +
          '<button class="btn btn-dark btn-sm" id="logoutBtn">' + icon('logout', 15) + ' خروج</button>' +
        '</div>' +
        '<div class="tabs" style="margin:0 0 22px">' +
          '<button class="tab-btn ' + (activeTab === 'orders' ? 'active' : '') + '" data-atab="orders">سفارش‌های من (' + fa(orders.length) + ')</button>' +
          '<button class="tab-btn ' + (activeTab === 'wishlist' ? 'active' : '') + '" data-atab="wishlist">علاقه‌مندی‌ها (' + fa(wish.length) + ')</button>' +
          '<button class="tab-btn ' + (activeTab === 'profile' ? 'active' : '') + '" data-atab="profile">اطلاعات حساب</button>' +
        '</div>' +
        '<div id="accountBody"></div></div>';

      function body() {
        const box = document.getElementById('accountBody');
        if (activeTab === 'orders') {
          box.innerHTML = orders.length ? '<div class="grid g-2">' + orders.slice(0, 12).map((o) => '<div class="card" style="padding:18px">' +
            '<div class="flex between" style="margin-bottom:10px"><b style="color:var(--gold-hi);letter-spacing:.05em">' + o.code + '</b><span class="st st-' + o.status + '">' + (FG.orders.STATUS[o.status] || {}).label + '</span></div>' +
            '<div class="small muted" style="margin-bottom:10px">' + FG.dateTimeFa(o.createdAt) + ' • ' + fa(o.items.length) + ' قلم</div>' +
            '<div class="flex between"><b style="font-size:13px">' + money(o.total) + ' <small class="muted" style="font-size:9px">تومان</small></b>' +
            '<a class="btn btn-ghost btn-sm" href="#/track/' + o.code + '">پیگیری</a></div></div>').join('') + '</div>' :
            '<div class="empty-state"><div class="ico">' + icon('receipt', 26) + '</div><h3>هنوز سفارشی ثبت نکرده‌اید</h3><a class="btn btn-gold" href="#/shop" style="margin-top:16px">شروع خرید</a></div>';
        } else if (activeTab === 'wishlist') {
          box.innerHTML = wish.length ? P.grid(wish, 'g-4') : '<div class="empty-state"><div class="ico">' + icon('heart', 26) + '</div><h3>لیست علاقه‌مندی‌ها خالی است</h3><p class="muted" style="margin-top:6px">محصولات مورد علاقه‌تان را با آیکون قلب ذخیره کنید.</p><a class="btn btn-gold" href="#/shop" style="margin-top:16px">مشاهده محصولات</a></div>';
          P.init(box);
        } else {
          box.innerHTML = '<div class="card" style="padding:24px;max-width:560px"><div class="form-grid">' +
            '<div class="field full"><label>نام و نام خانوادگی</label><input class="input" id="pfName" value="' + FG.escapeHTML(user.name) + '"></div>' +
            '<div class="field"><label>شماره موبایل</label><input class="input" id="pfPhone" value="' + FG.escapeHTML(user.phone) + '" inputmode="tel"></div>' +
            '<div class="field"><label>ایمیل</label><input class="input" id="pfEmail" value="' + FG.escapeHTML(user.email || '') + '" type="email"></div>' +
            '</div><button class="btn btn-gold" id="pfSave">' + icon('check', 16) + ' ذخیره تغییرات</button></div>';
          document.getElementById('pfSave').onclick = () => {
            const name = document.getElementById('pfName').value.trim();
            const phone = document.getElementById('pfPhone').value.trim();
            const email = document.getElementById('pfEmail').value.trim();
            if (name.length < 3) return UI.toast('نام را کامل وارد کنید', 'err');
            if (!/^09\d{9}$/.test(phone)) return UI.toast('شماره موبایل معتبر نیست', 'err');
            FG.DB.user = Object.assign({}, FG.DB.user, { name, phone, email });
            FG.save(); UI.toast('اطلاعات ذخیره شد', 'ok'); renderAccount();
          };
        }
      }
      body();
      view.querySelectorAll('[data-atab]').forEach((b) => b.addEventListener('click', () => {
        history.replaceState(null, '', '#/account?tab=' + b.dataset.atab);
        FG.render();
      }));
      document.getElementById('logoutBtn').onclick = () => { FG.auth.logout(); UI.toast('از حساب خارج شدید', 'info'); FG.render(); };
    }

    renderAccount();
  }

  FG.page('/cart', cartPage);
  FG.page('/checkout', checkoutPage);
  FG.page('/success/:code', successPage);
  FG.page('/track', trackPage);
  FG.page('/track/:code', trackPage);
  FG.page('/account', accountPage);
})();
