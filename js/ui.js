/* ============================================================
   FARZAD GALLERY — UI kit: icons, toast, modal, charts
   ============================================================ */
(function () {
  'use strict';
  const FG = window.FG;

  /* ---------- icons ---------- */
  const P = {
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/>',
    cart: '<circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2.5 3h2.2l2.5 12.4a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L21.5 7H6"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.3a2 2 0 0 1 2.1-.4c1 .3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    shield: '<path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    truck: '<path d="M1 3h13v13H1z"/><path d="M14 8h4l3 3v5h-7z"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M10 11v6M14 11v6"/>',
    star: '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    checkCircle: '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
    arrowLeft: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none"/>',
    telegram: '<path d="m21.5 3.5-3 17c-.2 1-.8 1.2-1.6.8l-4.5-3.3-2.2 2.1c-.2.2-.4.4-.9.4l.3-4.6 8.4-7.6c.4-.3-.1-.5-.6-.2L7.1 13.2 2.6 11.8c-1-.3-1-1 .2-1.5l17.3-6.7c.8-.3 1.6.2 1.4 1.9z"/>',
    whatsapp: '<path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.6A8.5 8.5 0 1 1 21 11.5z"/><path d="M8.5 8.7c.3-.7 1-.7 1.2-.3l.7 1.4c.1.3 0 .5-.2.7l-.5.5c.5 1 1.3 1.8 2.3 2.3l.5-.5c.2-.2.4-.3.7-.2l1.4.7c.4.2.4.9-.3 1.2-1.5.7-3.6-.3-4.9-1.6s-2.3-3.4-1.6-4.9z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 5-7"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    tag: '<path d="M20.6 13.4 12 22 2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 21c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M17.5 15c2.4.6 4 2.6 4 6"/>',
    package: '<path d="M16.5 9.4 7.5 4.2M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    eye: '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    print: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    sparkles: '<path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    gem: '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M9 3l3 18M15 3l-3 18"/>',
    scale: '<path d="M12 3v18M7 21h10"/><path d="m5 7 3-4 3 4M5 7a3 3 0 0 0 6 0M13 7l3-4 3 4M13 7a3 3 0 0 0 6 0"/>',
    receipt: '<path d="M4 2v20l2-1.5L8 22l2-1.5L12 22l2-1.5L16 22l2-1.5L20 22V2l-2 1.5L16 2l-2 1.5L12 2l-2 1.5L8 2 6 3.5z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    filter: '<path d="M22 3H2l8 9.5V19l4 2v-8.5z"/>',
    home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2h-4v-7h-6v7H5a2 2 0 0 1-2-2z"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-5M12 8h.01"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    coins: '<circle cx="8" cy="8" r="6"/><path d="M18.1 10.5a6 6 0 1 1-7.6 7.6"/>',
    wallet: '<path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5z"/><path d="M3 7h18M16 12h5"/>',
    percent: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>',
    external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14 21 3"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3"/><path d="M1 14h6M9 8h6M17 16h6"/>',
  };

  /* ---------- brand mark ---------- */
  let bmSeq = 0;
  function logoMark(size, cls) {
    const s = size || 38;
    const id = 'bm' + (++bmSeq);
    return '<span class="brand-mark ' + (cls || '') + '" style="width:' + s + 'px;height:' + s + 'px" aria-hidden="true">' +
      '<svg viewBox="0 0 64 64" fill="none">' +
        '<defs><linearGradient id="' + id + '" x1="10" y1="6" x2="55" y2="60" gradientUnits="userSpaceOnUse">' +
          '<stop stop-color="#8a6a24"/><stop offset=".3" stop-color="#f7e7a3"/><stop offset=".58" stop-color="#d4af37"/><stop offset="1" stop-color="#8a6a24"/>' +
        '</linearGradient></defs>' +
        '<circle cx="32" cy="32" r="30" stroke="url(#' + id + ')" stroke-opacity=".5" stroke-width="1"/>' +
        '<circle cx="32" cy="32" r="26" stroke="url(#' + id + ')" stroke-width="1.1" stroke-dasharray="1.5 3" opacity=".75"/>' +
        '<path d="M32 13.5 45 26.5 32 50.5 19 26.5Z" stroke="url(#' + id + ')" stroke-width="1.8" stroke-linejoin="round"/>' +
        '<path d="M19 26.5h26M32 13.5l-5.8 13L32 50.5l5.8-24L32 13.5" stroke="url(#' + id + ')" stroke-width=".9" opacity=".8"/>' +
        '<circle cx="32" cy="26.5" r="1.5" fill="#f7e7a3"/>' +
      '</svg></span>';
  }

  function icon(name, size, cls) {
    const s = size || 20;
    const body = P[name] || P.info;
    return '<svg class="' + (cls || '') + '" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  }

  /* ---------- toast ---------- */
  function toast(msg, type, ms) {
    let wrap = document.getElementById('toasts');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'toasts';
      document.body.appendChild(wrap);
    }
    const t = document.createElement('div');
    t.className = 'toast ' + (type || 'info');
    const ic = type === 'ok' ? 'checkCircle' : type === 'err' ? 'info' : 'sparkles';
    t.innerHTML = '<span class="t-ico">' + icon(ic, 16) + '</span><span>' + FG.escapeHTML(msg) + '</span>';
    wrap.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 350); }, ms || 3200);
  }

  /* ---------- modal ---------- */
  let modalEl = null, overlayEl = null;
  function ensureModal() {
    if (modalEl) return;
    overlayEl = document.createElement('div');
    overlayEl.className = 'overlay';
    overlayEl.id = 'modal-overlay';
    modalEl = document.createElement('div');
    modalEl.className = 'modal';
    modalEl.id = 'modal';
    document.body.appendChild(overlayEl);
    document.body.appendChild(modalEl);
    overlayEl.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  }
  function openModal(html, opts) {
    ensureModal();
    const o = opts || {};
    modalEl.innerHTML = '<div class="modal-head"><h3>' + (o.title || '') + '</h3><button class="modal-close" aria-label="بستن">' + icon('close', 16) + '</button></div>' + html;
    modalEl.querySelector('.modal-close').addEventListener('click', closeModal);
    modalEl.style.width = o.wide ? 'min(760px,94vw)' : '';
    overlayEl.classList.add('open');
    modalEl.classList.add('open');
    document.body.style.overflow = 'hidden';
    return modalEl;
  }
  function closeModal() {
    if (!modalEl) return;
    overlayEl.classList.remove('open');
    modalEl.classList.remove('open');
    document.body.style.overflow = '';
  }

  /* ---------- confirm ---------- */
  function confirmDialog(message, opts) {
    return new Promise((resolve) => {
      const o = opts || {};
      const m = openModal(
        '<p style="color:var(--muted);font-size:13px;line-height:2;margin-bottom:24px">' + FG.escapeHTML(message) + '</p>' +
        '<div class="flex" style="justify-content:flex-end;gap:10px">' +
        '<button class="btn btn-dark btn-sm" data-x>انصراف</button>' +
        '<button class="btn btn-gold btn-sm" data-y>' + FG.escapeHTML(o.ok || 'تأیید') + '</button></div>',
        { title: o.title || 'تأیید عملیات' }
      );
      m.querySelector('[data-x]').onclick = () => { closeModal(); resolve(false); };
      m.querySelector('[data-y]').onclick = () => { closeModal(); resolve(true); };
    });
  }

  /* ---------- charts (SVG) ---------- */
  function smoothPath(points) {
    if (points.length < 2) return '';
    let d = 'M' + points[0][0] + ',' + points[0][1];
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i], p1 = points[i + 1];
      const cx = (p0[0] + p1[0]) / 2;
      d += ' C' + cx + ',' + p0[1] + ' ' + cx + ',' + p1[1] + ' ' + p1[0] + ',' + p1[1];
    }
    return d;
  }

  function lineChart(values, opts) {
    const o = opts || {};
    const w = o.w || 320, h = o.h || 150;
    const pad = o.pad != null ? o.pad : 8;
    if (!values || values.length < 2) return '<div style="height:' + h + 'px"></div>';
    const min = Math.min(...values), max = Math.max(...values);
    const span = max - min || 1;
    const pts = values.map((v, i) => [
      pad + (i / (values.length - 1)) * (w - pad * 2),
      h - pad - ((v - min) / span) * (h - pad * 2),
    ]);
    const line = smoothPath(pts);
    const area = line + ' L' + pts[pts.length - 1][0] + ',' + (h - pad) + ' L' + pts[0][0] + ',' + (h - pad) + ' Z';
    const id = 'g' + Math.random().toString(36).slice(2, 8);
    const color = o.color || '#d4af37';
    const last = pts[pts.length - 1];
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" style="width:100%;height:' + h + 'px;overflow:visible">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + color + '" stop-opacity=".28"/>' +
      '<stop offset="1" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs>' +
      (o.grid !== false ? '<g stroke="rgba(255,255,255,.05)" stroke-width="1">' +
        [0.25, 0.5, 0.75].map((f) => '<line x1="0" y1="' + (pad + f * (h - pad * 2)) + '" x2="' + w + '" y2="' + (pad + f * (h - pad * 2)) + '"/>').join('') + '</g>' : '') +
      '<path d="' + area + '" fill="url(#' + id + ')"/>' +
      '<path d="' + line + '" fill="none" stroke="' + color + '" stroke-width="2.2" stroke-linecap="round" vector-effect="non-scaling-stroke"/>' +
      '<circle cx="' + last[0] + '" cy="' + last[1] + '" r="4" fill="' + color + '"/>' +
      '<circle cx="' + last[0] + '" cy="' + last[1] + '" r="8" fill="' + color + '" opacity=".18"/>' +
      '</svg>';
  }

  function sparkline(values, w, h, color) {
    if (!values || values.length < 2) return '';
    const width = w || 90, height = h || 28, pad = 2;
    const min = Math.min(...values), max = Math.max(...values);
    const span = max - min || 1;
    const pts = values.map((v, i) => [
      pad + (i / (values.length - 1)) * (width - pad * 2),
      height - pad - ((v - min) / span) * (height - pad * 2),
    ]);
    return '<svg width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '"><path d="' + smoothPath(pts) + '" fill="none" stroke="' + (color || '#d4af37') + '" stroke-width="1.6" stroke-linecap="round"/></svg>';
  }

  function donut(segments, opts) {
    const o = opts || {};
    const size = o.size || 170, stroke = o.stroke || 22;
    const r = (size - stroke) / 2;
    const c = size / 2;
    const total = segments.reduce((s, x) => s + x.value, 0) || 1;
    let acc = 0;
    let circles = '';
    segments.forEach((seg, i) => {
      const frac = seg.value / total;
      const dash = frac * 2 * Math.PI * r;
      const gap = 2 * Math.PI * r - dash;
      circles += '<circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="none" stroke="' + seg.color + '" stroke-width="' + stroke + '" stroke-dasharray="' + Math.max(0, dash - 2) + ' ' + (gap + 2) + '" stroke-dashoffset="' + (-acc * 2 * Math.PI * r) + '" stroke-linecap="round" transform="rotate(-90 ' + c + ' ' + c + ')" opacity="' + (seg.opacity || 1) + '"/>';
      acc += frac;
    });
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '">' +
      '<circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="none" stroke="rgba(255,255,255,.05)" stroke-width="' + stroke + '"/>' +
      circles + '</svg>';
  }

  function bars(values, opts) {
    const o = opts || {};
    const w = o.w || 420, h = o.h || 170, pad = 6;
    const max = Math.max(...values, 1);
    const gap = o.gap || 8;
    const bw = (w - pad * 2 - gap * (values.length - 1)) / values.length;
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;height:' + h + 'px">' +
      values.map((v, i) => {
        const bh = Math.max(3, (v / max) * (h - pad * 2));
        const x = pad + i * (bw + gap);
        const y = h - pad - bh;
        return '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + bh + '" rx="4" fill="' + (o.color || 'url(#barGold)') + '" opacity="' + (i === values.length - 1 ? 1 : 0.55) + '"/>';
      }).join('') +
      '<defs><linearGradient id="barGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e27a"/><stop offset="1" stop-color="#8a6a24"/></linearGradient></defs></svg>';
  }

  function countUp(el, target, dur, suffix) {
    const start = performance.now();
    const from = 0;
    function step(t) {
      const p = Math.min(1, (t - start) / (dur || 900));
      const eased = 1 - Math.pow(1 - p, 3);
      const val = from + (target - from) * eased;
      el.textContent = FG.money(val) + (suffix || '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- misc ---------- */
  function qrLike(text, size) {
    // decorative pseudo-QR for invoice / footer
    const s = size || 96, cells = 21;
    let hash = 0;
    for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
    let rects = '';
    for (let y = 0; y < cells; y++) {
      for (let x = 0; x < cells; x++) {
        hash = (hash * 1103515245 + 12345) >>> 0;
        if ((hash >> 16) % 3 === 0) rects += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
      }
    }
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 ' + cells + ' ' + cells + '" fill="#0a0806" style="background:#f5ecd7;border-radius:8px;padding:3px">' + rects + '</svg>';
  }

  window.FGUI = { icon, logoMark, toast, openModal, closeModal, confirm: confirmDialog, lineChart, sparkline, donut, bars, countUp, qrLike, ICONS: P };
})();
