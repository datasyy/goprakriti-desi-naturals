/* GoPrakriti × DATASYY: products come live from the shop's DATASYY Digital Book, orders go back into it.
   Prices, totals and stock are always checked again by DATASYY when the order is placed.
   Test against DATASYY DEV: open any page with ?api=dev once (remembered on this browser); ?api=prd switches back. */
(function () {
  'use strict';
  var SHOP = 'goprakriti';
  var API = {
    prd: 'https://qvhzzavdwdslkyutllbw.supabase.co/functions/v1/store',
    dev: 'https://yvgwzdedfzoqlwnhwpas.supabase.co/functions/v1/store'
  };
  var q = new URLSearchParams(location.search);
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  if (q.get('api') === 'dev' || q.get('api') === 'prd') store('gp-api', q.get('api'));
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || /^deploy-preview-/.test(location.hostname);
  var base = API[store('gp-api') || (local ? 'dev' : 'prd')] || API.prd;

  var T = {
    en: { add: 'Add', added: 'Added', out: 'Out of stock', empty: 'Your basket is empty.', shop: 'See the products', remove: 'Remove',
      free: 'Free', cod: 'Cash or UPI on delivery', codHint: 'Pay at your door: cash or any UPI app', placing: 'Placing your order…',
      min: 'Minimum order', loadFail: 'Products could not be loaded. Please refresh, or order on WhatsApp.' },
    te: { add: 'జోడించండి', added: 'జోడించాం', out: 'స్టాక్ లేదు', empty: 'మీ బుట్ట ఖాళీగా ఉంది.', shop: 'ఉత్పత్తులు చూడండి', remove: 'తీసివేయండి',
      free: 'ఉచితం', cod: 'డెలివరీ సమయంలో నగదు లేదా UPI', codHint: 'ఇంటి దగ్గర చెల్లించండి: నగదు లేదా ఏదైనా UPI', placing: 'మీ ఆర్డర్ పంపుతున్నాం…',
      min: 'కనీస ఆర్డర్', loadFail: 'ఉత్పత్తులు లోడ్ కాలేదు. పేజీ రిఫ్రెష్ చేయండి లేదా వాట్సాప్‌లో ఆర్డర్ చేయండి.' }
  };
  function lang() { return store('gp-lang') === 'te' ? 'te' : 'en'; }
  function rupees(n) { return '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function safeImg(u) { return /^https:\/\/[a-z0-9.-]+\.supabase\.co\/storage\/v1\/object\/public\//i.test(u || '') ? u : ''; }

  function getCart() { try { var c = JSON.parse(store('gp-cart') || '[]'); return Array.isArray(c) ? c : []; } catch (e) { return []; } }
  function setCart(c) { store('gp-cart', JSON.stringify(c)); showCount(); }
  function count() { return getCart().reduce(function (n, x) { return n + (x.qty || 0); }, 0); }
  function showCount() {
    var n = count();
    document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = n; el.hidden = n === 0; });
    document.querySelectorAll('[data-cart-link]').forEach(function (el) {
      el.setAttribute('aria-label', (el.getAttribute('data-cart-link') === 'te' ? 'కార్ట్, ' : 'Cart, ') + n + (el.getAttribute('data-cart-link') === 'te' ? ' వస్తువులు' : ' items'));
    });
    document.querySelectorAll('[data-cart-text]').forEach(function (el) { el.textContent = el.getAttribute('data-cart-text') + ' · ' + n; });
  }
  function add(p, qty) {
    var c = getCart(), it = c.filter(function (x) { return x.id === p.id; })[0];
    if (it) it.qty = Math.min(50, it.qty + (qty || 1));
    else c.push({ id: p.id, name: p.name, unit: p.unit, price: p.price, image: p.image, qty: qty || 1 });
    setCart(c);
  }

  var catalog = null;
  function load() {
    if (catalog) return catalog;
    catalog = fetch(base + '?shop=' + SHOP).then(function (r) { if (!r.ok) throw new Error('load'); return r.json(); });
    return catalog;
  }

  /* Home page: "This season's harvest" grids. */
  function card(p, l) {
    var t = T[l], img = safeImg(p.image);
    return '<article style="background:#fff;border:1px solid #E8DAC3;border-radius:20px;overflow:hidden;display:flex;flex-direction:column' + (p.in_stock ? '' : ';opacity:.6') + '">' +
      (img ? '<img src="' + esc(img) + '" alt="' + esc(p.name) + '" loading="lazy" style="width:100%;height:220px;object-fit:cover;display:block">'
           : '<div class="ph" style="height:220px">' + esc(p.name) + '</div>') +
      '<div style="padding:20px 20px 0">' +
      (p.category ? '<span style="display:inline-block;font-size:12px;font-weight:700;color:#2E5A3B;background:#E4EEDF;border-radius:999px;padding:4px 10px">' + esc(p.category) + '</span>' : '') +
      '<h3 class="en" style="margin:12px 0 0;font-size:22px">' + esc(p.name) + '</h3>' +
      (p.description ? '<p style="margin:8px 0 0;font-size:14px;font-style:italic;color:#6B5A47;line-height:1.5">' + esc(p.description) + '</p>' : '') +
      '</div><div style="padding:16px 20px 20px;margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:8px">' +
      '<span style="font-weight:700;font-size:17px">' + rupees(p.price) + (p.unit ? '<span style="font-weight:400;font-size:13px;color:#6B5A47"> / ' + esc(p.unit) + '</span>' : '') + '</span>' +
      (p.in_stock ? '<button type="button" class="btn" data-add-id="' + esc(p.id) + '" style="background:#B4531A;color:#fff;min-height:44px;padding:0 18px;border:0;cursor:pointer">' + t.add + '</button>'
                  : '<span style="font-weight:700;font-size:14px;color:#6B5A47">' + t.out + '</span>') +
      '</div></article>';
  }
  function renderGrids(data) {
    document.querySelectorAll('[data-store-grid]').forEach(function (g) {
      if (!data.products.length) return;
      var l = g.getAttribute('data-store-grid') === 'te' ? 'te' : 'en';
      g.innerHTML = data.products.map(function (p) { return card(p, l); }).join('');
    });
  }

  /* Product page: its "Add to cart" adds the matching DATASYY product and shows its price. */
  function renderProduct(data) {
    document.querySelectorAll('[data-product-match]').forEach(function (el) {
      var key = el.getAttribute('data-product-match').toLowerCase();
      var p = data.products.filter(function (x) { return x.name.toLowerCase().indexOf(key) >= 0; })[0];
      var root = el.closest('[data-lang]') || document;
      if (!p) { el.hidden = true; return; }
      root.querySelectorAll('[data-product-price]').forEach(function (pr) { pr.textContent = rupees(p.price) + (p.unit ? ' / ' + p.unit : ''); });
      if (!p.in_stock) { el.textContent = T[lang()].out; el.setAttribute('aria-disabled', 'true'); el.style.opacity = '.6'; return; }
      el.setAttribute('data-add-id', p.id); el.setAttribute('data-go-checkout', '');
    });
  }

  /* Checkout. */
  var settings = { delivery_charge: 0, min_order: 0 };
  function totals() {
    var sub = getCart().reduce(function (n, x) { return n + x.price * x.qty; }, 0);
    return { sub: sub, del: sub > 0 ? Number(settings.delivery_charge || 0) : 0, total: sub > 0 ? sub + Number(settings.delivery_charge || 0) : 0 };
  }
  function renderCheckout() {
    var c = getCart(), t = totals();
    document.querySelectorAll('[data-cart-list]').forEach(function (box) {
      var l = box.getAttribute('data-cart-list') === 'te' ? 'te' : 'en', tx = T[l];
      box.innerHTML = c.length ? c.map(function (x) {
        var img = safeImg(x.image);
        return '<div style="display:flex;flex-wrap:wrap;gap:12px 16px;align-items:center;padding:16px 0;border-bottom:1px solid #F0E5D3">' +
          (img ? '<img src="' + esc(img) + '" alt="" style="width:72px;height:72px;border-radius:12px;object-fit:cover;flex:none">' : '<div class="ph" style="width:72px;height:72px;border-radius:12px;flex:none"></div>') +
          '<div style="flex:1 1 170px;min-width:0"><p class="en" style="margin:0;font-size:18px;line-height:1.3">' + esc(x.name) + '</p><p style="margin:4px 0 0;font-size:13px;color:#6B5A47">' + esc(x.unit || '') + ' · ' + rupees(x.price) + '</p>' +
          '<button type="button" data-cart-remove="' + esc(x.id) + '" style="margin-top:4px;background:none;border:0;padding:0;color:#B4531A;font:600 13px Mulish,sans-serif;cursor:pointer">' + tx.remove + '</button></div>' +
          '<div style="display:flex;align-items:center;gap:12px;margin-left:auto"><div style="display:flex;align-items:center;gap:6px"><button type="button" data-cart-qty="' + esc(x.id) + '" data-d="-1" aria-label="−" style="width:36px;height:36px;border-radius:999px;border:1px solid #D8C6A8;background:#fff;cursor:pointer">−</button>' +
          '<span style="min-width:22px;text-align:center;font-weight:700">' + x.qty + '</span>' +
          '<button type="button" data-cart-qty="' + esc(x.id) + '" data-d="1" aria-label="+" style="width:36px;height:36px;border-radius:999px;border:1px solid #D8C6A8;background:#fff;cursor:pointer">+</button></div>' +
          '<span style="font-weight:700;min-width:72px;text-align:right">' + rupees(x.price * x.qty) + '</span></div></div>';
      }).join('') : '<p style="padding:16px 0;margin:0;color:#4E3F2F">' + tx.empty + ' <a href="index.html#featured">' + tx.shop + '</a></p>';
    });
    document.querySelectorAll('[data-sum]').forEach(function (el) {
      var k = el.getAttribute('data-sum');
      el.textContent = k === 'del' ? (t.del ? rupees(t.del) : (t.sub ? T[lang()].free : '–')) : rupees(t[k]);
    });
    document.querySelectorAll('[data-min-note]').forEach(function (el) {
      var l = el.getAttribute('data-min-note') === 'te' ? 'te' : 'en';
      el.hidden = !(settings.min_order > 0 && t.sub < settings.min_order);
      el.textContent = T[l].min + ': ' + rupees(settings.min_order);
    });
    document.querySelectorAll('[data-place]').forEach(function (b) { b.disabled = !c.length; b.style.opacity = c.length ? '' : '.5'; });
  }
  function refreshCartPrices(data) {
    var byId = {}; data.products.forEach(function (p) { byId[p.id] = p; });
    setCart(getCart().filter(function (x) { return byId[x.id] && byId[x.id].in_stock; }).map(function (x) {
      var p = byId[x.id]; return { id: p.id, name: p.name, unit: p.unit, price: p.price, image: p.image, qty: x.qty };
    }));
  }

  function place(btn) {
    var root = btn.closest('[data-lang]') || document, l = root.getAttribute('data-lang') === 'te' ? 'te' : 'en';
    var f = {}; root.querySelectorAll('[data-f]').forEach(function (i) { f[i.getAttribute('data-f')] = i.value.trim(); });
    var err = root.querySelector('[data-order-error]');
    var cardPick = root.querySelector('[aria-label="Blessing card"] [aria-checked=true], [data-blessing] [aria-checked=true]');
    var address = [f.address, f.city, f.pincode].filter(Boolean).join(', ');
    var note = [f.note, cardPick ? 'Card: ' + cardPick.textContent.trim() : ''].filter(Boolean).join(' · ');
    var label = btn.innerHTML; btn.disabled = true; btn.textContent = T[l].placing; if (err) err.hidden = true;
    fetch(base, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
      shop: SHOP, name: f.name, phone: f.phone, address: address, note: note, website: f.website || '',
      items: getCart().map(function (x) { return { id: x.id, qty: x.qty }; }) }) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.j && res.j.error || 'Could not place the order.');
        setCart([]);
        document.querySelectorAll('[data-order-number]').forEach(function (el) { el.textContent = res.j.order_number; });
        document.querySelectorAll('[data-order-total]').forEach(function (el) { el.textContent = rupees(res.j.total); });
        document.querySelectorAll('[data-order-phone]').forEach(function (el) { el.textContent = f.phone; });
        document.querySelectorAll('[data-view=form]').forEach(function (v) { v.hidden = true; });
        document.querySelectorAll('[data-view=placed]').forEach(function (v) { v.hidden = false; });
        window.scrollTo(0, 0);
      })
      .catch(function (e) { if (err) { err.textContent = e.message; err.hidden = false; } btn.disabled = false; btn.innerHTML = label; catalog = null; load().then(function (d) { refreshCartPrices(d); renderCheckout(); }).catch(function () {}); });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-add-id]');
    if (a) {
      e.preventDefault();
      load().then(function (d) {
        var p = d.products.filter(function (x) { return x.id === a.getAttribute('data-add-id'); })[0];
        if (!p || !p.in_stock) return;
        add(p, 1);
        if (a.hasAttribute('data-go-checkout')) { location.href = 'checkout.html'; return; }
        var old = a.textContent; a.textContent = '✓ ' + T[lang()].added; setTimeout(function () { a.textContent = old; }, 1200);
      });
      return;
    }
    var qb = e.target.closest('[data-cart-qty]');
    if (qb) { var c = getCart(); c.forEach(function (x) { if (x.id === qb.getAttribute('data-cart-qty')) x.qty = Math.max(1, Math.min(50, x.qty + Number(qb.getAttribute('data-d')))); }); setCart(c); renderCheckout(); return; }
    var rb = e.target.closest('[data-cart-remove]');
    if (rb) { setCart(getCart().filter(function (x) { return x.id !== rb.getAttribute('data-cart-remove'); })); renderCheckout(); return; }
    var pb = e.target.closest('[data-place]');
    if (pb) { e.preventDefault(); e.stopImmediatePropagation(); if (!pb.disabled) place(pb); }
  }, true);

  showCount();
  var onCheckout = !!document.querySelector('[data-cart-list]');
  if (onCheckout) renderCheckout();
  if (document.querySelector('[data-store-grid],[data-product-match],[data-cart-list]')) {
    load().then(function (d) {
      settings = { delivery_charge: d.delivery_charge, min_order: d.min_order };
      renderGrids(d); renderProduct(d);
      if (onCheckout) { refreshCartPrices(d); renderCheckout(); }
    }).catch(function () {
      document.querySelectorAll('[data-store-grid]').forEach(function (g) {
        var l = g.getAttribute('data-store-grid') === 'te' ? 'te' : 'en';
        g.insertAdjacentHTML('beforebegin', '<p role="status" style="color:#8A3E12">' + T[l].loadFail + '</p>');
      });
    });
  }
})();
