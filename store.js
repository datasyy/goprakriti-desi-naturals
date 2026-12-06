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
      min: 'Minimum order', loadFail: 'Products could not be loaded. Please refresh, or order on WhatsApp.',
      all: 'All', search: 'Search products', none: 'No products match. Try another word.', items: 'products', item: 'product', size: 'Size',
      allProducts: 'All products', other: 'Other', category: 'Category', seeAll: 'See all', findCat: 'Find a category' },
    te: { add: 'జోడించండి', added: 'జోడించాం', out: 'స్టాక్ లేదు', empty: 'మీ బుట్ట ఖాళీగా ఉంది.', shop: 'ఉత్పత్తులు చూడండి', remove: 'తీసివేయండి',
      free: 'ఉచితం', cod: 'డెలివరీ సమయంలో నగదు లేదా UPI', codHint: 'ఇంటి దగ్గర చెల్లించండి: నగదు లేదా ఏదైనా UPI', placing: 'మీ ఆర్డర్ పంపుతున్నాం…',
      min: 'కనీస ఆర్డర్', loadFail: 'ఉత్పత్తులు లోడ్ కాలేదు. పేజీ రిఫ్రెష్ చేయండి లేదా వాట్సాప్‌లో ఆర్డర్ చేయండి.',
      all: 'అన్నీ', search: 'ఉత్పత్తులు వెతకండి', none: 'ఏమీ దొరకలేదు. వేరే పదం ప్రయత్నించండి.', items: 'ఉత్పత్తులు', item: 'ఉత్పత్తి', size: 'పరిమాణం',
      allProducts: 'అన్ని ఉత్పత్తులు', other: 'ఇతరాలు', category: 'విభాగం', seeAll: 'అన్నీ చూడండి', findCat: 'విభాగం వెతకండి' }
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

  /* The same product in several sizes (Kankrej ghee 250 g / 500 g) is one card with size buttons. */
  /* Categories and their order are set by the shop in DATASYY (Digital Book → Products → Categories). */
  var CAT_ORDER = [];
  function catRank(c) { var i = CAT_ORDER.indexOf(c); return i < 0 ? 999 : i; }
  function groups(products) {
    var by = {}, list = [];
    products.forEach(function (p) {
      var k = (p.category || '') + '|' + p.name.toLowerCase();
      if (!by[k]) { by[k] = { name: p.name, category: p.category || '', description: p.description || '', image: '', featured: false, sizes: [] }; list.push(by[k]); }
      var g = by[k];
      g.sizes.push(p);
      if (!g.image && safeImg(p.image)) g.image = safeImg(p.image);
      if (p.featured) g.featured = true;
      if (!g.description && p.description) g.description = p.description;
    });
    list.forEach(function (g) {
      g.sizes.sort(function (a, b) { return a.price - b.price; });
      g.inStock = g.sizes.some(function (x) { return x.in_stock; });
    });
    return list.sort(function (a, b) { return catRank(a.category) - catRank(b.category) || a.name.localeCompare(b.name); });
  }
  function firstSize(g) { return g.sizes.filter(function (x) { return x.in_stock; })[0] || g.sizes[0]; }
  function sizeButtons(g, sel) {
    if (g.sizes.length < 2) return '';
    return '<div role="group" aria-label="' + T[lang()].size + '" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">' + g.sizes.map(function (x) {
      var on = x.id === sel.id;
      return '<button type="button" data-size="' + esc(x.id) + '" aria-pressed="' + on + '"' + (x.in_stock ? '' : ' disabled') +
        ' style="min-height:36px;padding:0 12px;border-radius:999px;cursor:pointer;font:700 13px Mulish,sans-serif;border:1.5px solid ' + (on ? '#2A1F14;background:#2A1F14;color:#FBF5EA' : '#D8C6A8;background:#fff;color:#2A1F14') + (x.in_stock ? '' : ';opacity:.45;text-decoration:line-through') + '">' + esc(x.unit || '') + '</button>';
    }).join('') + '</div>';
  }
  function priceHtml(p, big) {
    return '<span data-price style="font-weight:700;font-size:' + (big ? 17 : 16) + 'px;white-space:nowrap">' + rupees(p.price) +
      (p.unit ? '<span style="font-weight:400;font-size:13px;color:#6B5A47"> / ' + esc(p.unit) + '</span>' : '') + '</span>';
  }
  function addButton(p, l) {
    return p.in_stock ? '<button type="button" class="btn" data-add-id="' + esc(p.id) + '" style="background:#B4531A;color:#fff;min-height:44px;padding:0 18px;border:0;cursor:pointer;flex:none">' + T[l].add + '</button>'
      : '<span style="font-weight:700;font-size:14px;color:#6B5A47;flex:none">' + T[l].out + '</span>';
  }
  function chip(c) { return c ? '<span style="display:inline-block;font-size:12px;font-weight:700;color:#2E5A3B;background:#E4EEDF;border-radius:999px;padding:4px 10px">' + esc(c) + '</span>' : ''; }

  /* Home page: a few picks in big cards. */
  function card(g, l) {
    var p = firstSize(g);
    return '<article data-group style="background:#fff;border:1px solid #E8DAC3;border-radius:20px;overflow:hidden;display:flex;flex-direction:column' + (g.inStock ? '' : ';opacity:.6') + '">' +
      (g.image ? '<img src="' + esc(g.image) + '" alt="' + esc(g.name) + '" loading="lazy" style="width:100%;height:220px;object-fit:cover;display:block">' : '') +
      '<div style="padding:20px 20px 0">' + chip(g.category) +
      '<h3 class="en" style="margin:12px 0 0;font-size:22px">' + esc(g.name) + '</h3>' +
      (g.description ? '<p style="margin:8px 0 0;font-size:14px;font-style:italic;color:#6B5A47;line-height:1.5">' + esc(g.description) + '</p>' : '') +
      sizeButtons(g, p) +
      '</div><div data-buy style="padding:16px 20px 20px;margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:8px">' +
      priceHtml(p, true) + addButton(p, l) + '</div></article>';
  }
  /* Home page: the products the shop ticked "Feature on home page"; if none, the first products in the shop's order. */
  function picks(list, n) {
    var out = list.filter(function (g) { return g.featured && g.inStock; }).slice(0, n);
    if (!out.length) out = list.filter(function (g) { return g.inStock; }).slice(0, n);
    return out;
  }
  var allGroups = [];
  function renderGrids(data) {
    CAT_ORDER = Array.isArray(data.categories) ? data.categories : [];
    allGroups = groups(data.products);
    renderCatTiles();
    document.querySelectorAll('[data-store-grid]').forEach(function (g) {
      if (!allGroups.length) return;
      var l = g.getAttribute('data-store-grid') === 'te' ? 'te' : 'en';
      g.innerHTML = picks(allGroups, Number(g.getAttribute('data-limit')) || 8).map(function (x) { return card(x, l); }).join('');
    });
  }

  /* Home page "Shop by category" tiles: the shop's categories with product counts. */
  function renderCatTiles() {
    document.querySelectorAll('[data-store-cats]').forEach(function (box) {
      var l = box.getAttribute('data-store-cats') === 'te' ? 'te' : 'en', t = T[l], counts = {}, cats = [];
      allGroups.forEach(function (g) { if (g.category) { if (!counts[g.category]) cats.push(g.category); counts[g.category] = (counts[g.category] || 0) + 1; } });
      if (!cats.length) return;
      box.innerHTML = cats.map(function (c) {
        return '<a href="shop.html?c=' + encodeURIComponent(c) + '" style="display:flex;flex-direction:column;gap:6px;text-decoration:none;color:#2A1F14;background:#F3E7D3;border-radius:20px;padding:20px">' +
          '<span class="en" style="font-size:20px">' + esc(c) + '</span><span style="font-size:13px;color:#4E3F2F">' + counts[c] + ' ' + (counts[c] === 1 ? t.item : t.items) + '</span></a>';
      }).join('');
    });
  }

  /* Shop page: category chips, search, compact rows grouped by category. */
  function row(g, l) {
    var p = firstSize(g);
    return '<article data-group style="display:flex;gap:14px;background:#fff;border:1px solid #E8DAC3;border-radius:16px;padding:12px' + (g.inStock ? '' : ';opacity:.6') + '">' +
      (g.image ? '<img src="' + esc(g.image) + '" alt="" loading="lazy" style="width:72px;height:72px;border-radius:12px;object-fit:cover;flex:none">' : '') +
      '<div style="flex:1;min-width:0;display:flex;flex-direction:column">' +
      '<h3 class="en" style="margin:0;font-size:18px;line-height:1.3">' + esc(g.name) + '</h3>' +
      (g.description ? '<p style="margin:2px 0 0;font-size:13px;color:#6B5A47;line-height:1.4">' + esc(g.description) + '</p>' : '') +
      sizeButtons(g, p) +
      '<div data-buy style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px">' + priceHtml(p, false) + addButton(p, l) + '</div>' +
      '</div></article>';
  }
  var shopState = { cat: '', q: '', cq: '' };
  var ALL_LIMIT = 4;
  function matches(g) {
    var q = shopState.q.toLowerCase();
    return !q || (g.name + ' ' + g.description + ' ' + g.category).toLowerCase().indexOf(q) >= 0;
  }
  function catRows(cats, counts, total, t, filter) {
    var f = (filter || '').toLowerCase();
    var rows = [{ c: '', label: t.allProducts, n: total }].concat(cats.map(function (c) { return { c: c, label: c, n: counts[c] || 0 }; }))
      .filter(function (r) { return !f || !r.c || r.label.toLowerCase().indexOf(f) >= 0; });
    return rows.map(function (r) {
      var on = shopState.cat === r.c;
      return '<button type="button" data-cat="' + esc(r.c) + '" aria-pressed="' + on + '" style="display:flex;width:100%;justify-content:space-between;align-items:center;gap:8px;min-height:42px;padding:0 12px;border:0;border-radius:10px;cursor:pointer;text-align:left;font:' + (on ? 700 : 600) + ' 15px Mulish,\'Noto Sans Telugu\',sans-serif;background:' + (on ? '#B4531A;color:#fff' : 'transparent;color:#2A1F14') + (r.n ? '' : ';opacity:.5') + '">' +
        '<span>' + esc(r.label) + '</span><span style="font-weight:600;font-size:13px;color:' + (on ? '#fff' : '#6B5A47') + '">' + r.n + '</span></button>';
    }).join('');
  }
  function renderShop() {
    document.querySelectorAll('[data-shop]').forEach(function (box) {
      var l = box.getAttribute('data-shop') === 'te' ? 'te' : 'en', t = T[l];
      var cats = [], counts = {}, total = 0;
      allGroups.forEach(function (g) {
        if (g.category && cats.indexOf(g.category) < 0) cats.push(g.category);
        if (matches(g)) { counts[g.category] = (counts[g.category] || 0) + 1; total++; }
      });
      box.querySelectorAll('[data-shop-cats]').forEach(function (el) { el.innerHTML = catRows(cats, counts, total, t, ''); });
      box.querySelectorAll('[data-sheet-cats]').forEach(function (el) { el.innerHTML = catRows(cats, counts, total, t, shopState.cq); });
      box.querySelectorAll('[data-side-filter]').forEach(function (el) { el.hidden = cats.length <= 20; });
      box.querySelectorAll('[data-cat-label]').forEach(function (el) {
        el.textContent = (shopState.cat ? t.category + ': ' + shopState.cat : t.allProducts) + ' (' + (shopState.cat ? counts[shopState.cat] || 0 : total) + ')';
      });
      var shown = allGroups.filter(function (g) { return (!shopState.cat || g.category === shopState.cat) && matches(g); });
      var limit = !shopState.cat && !shopState.q;
      var out = box.querySelector('[data-shop-list]'), html = '', order = [], by = {};
      shown.forEach(function (g) { if (!by[g.category]) { by[g.category] = []; order.push(g.category); } by[g.category].push(g); });
      order.forEach(function (c) {
        var list = by[c], more = limit && list.length > ALL_LIMIT;
        html += '<section style="margin:0 0 32px"><div style="display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px;margin:0 0 12px">' +
          '<h2 class="en" style="margin:0;font-size:26px">' + esc(c || t.other) + ' <span style="font:600 14px Mulish,sans-serif;color:#6B5A47">' + list.length + ' ' + (list.length === 1 ? t.item : t.items) + '</span></h2>' +
          (more ? '<button type="button" data-cat="' + esc(c) + '" style="background:none;border:0;padding:8px 0;cursor:pointer;color:#B4531A;font:700 15px Mulish,sans-serif">' + t.seeAll + ' ' + list.length + ' →</button>' : '') + '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px">' +
          (more ? list.slice(0, ALL_LIMIT) : list).map(function (g) { return row(g, l); }).join('') + '</div></section>';
      });
      out.innerHTML = shown.length ? html : '<p role="status" style="margin:12px 0;color:#4E3F2F">' + t.none + '</p>';
    });
  }
  function openSheet(box, open) {
    var sh = box.querySelector('[data-cat-sheet]'); if (!sh) return;
    sh.hidden = !open; document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) { shopState.cq = ''; var f = sh.querySelector('[data-cat-filter]'); if (f) { f.value = ''; } renderShop(); if (f) f.focus(); }
    else { var b = box.querySelector('[data-cat-open]'); if (b) b.focus(); }
  }
  function initShop() {
    var c = new URLSearchParams(location.search).get('c');
    if (c && allGroups.some(function (g) { return g.category === c; })) shopState.cat = c;
    document.querySelectorAll('[data-shop-search]').forEach(function (i) {
      i.addEventListener('input', function () {
        shopState.q = i.value.trim();
        document.querySelectorAll('[data-shop-search]').forEach(function (o) { if (o !== i) o.value = i.value; });
        renderShop();
      });
    });
    document.querySelectorAll('[data-cat-filter]').forEach(function (i) {
      i.addEventListener('input', function () {
        shopState.cq = i.value.trim();
        var box = i.closest('[data-shop]'), t = T[box.getAttribute('data-shop') === 'te' ? 'te' : 'en'];
        renderShop(); i.focus();
      });
    });
    document.querySelectorAll('[data-side-filter] input').forEach(function (i) {
      i.addEventListener('input', function () {
        var f = i.value.trim().toLowerCase();
        i.closest('[data-shop]').querySelectorAll('[data-shop-cats] [data-cat]').forEach(function (b) {
          b.hidden = !!f && !!b.getAttribute('data-cat') && b.getAttribute('data-cat').toLowerCase().indexOf(f) < 0;
        });
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      document.querySelectorAll('[data-shop]').forEach(function (box) { var sh = box.querySelector('[data-cat-sheet]'); if (sh && !sh.hidden) openSheet(box, false); });
    });
    renderShop();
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
      }).join('') : '<p style="padding:16px 0;margin:0;color:#4E3F2F">' + tx.empty + ' <a href="shop.html">' + tx.shop + '</a></p>';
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
    var sz = e.target.closest('[data-size]');
    if (sz) {
      var art = sz.closest('[data-group]'), id = sz.getAttribute('data-size');
      var p = null; allGroups.forEach(function (g) { g.sizes.forEach(function (x) { if (x.id === id) p = x; }); });
      if (!p || !art) return;
      art.querySelectorAll('[data-size]').forEach(function (b) {
        var on = b === sz; b.setAttribute('aria-pressed', on);
        b.style.borderColor = on ? '#2A1F14' : '#D8C6A8'; b.style.background = on ? '#2A1F14' : '#fff'; b.style.color = on ? '#FBF5EA' : '#2A1F14';
      });
      var buy = art.querySelector('[data-buy]'), l = (art.closest('[data-lang]') || document.documentElement).getAttribute('data-lang') === 'te' ? 'te' : 'en';
      buy.innerHTML = priceHtml(p, !!art.closest('[data-store-grid]')) + addButton(p, l);
      return;
    }
    var co = e.target.closest('[data-cat-open],[data-cat-close]');
    if (co) { openSheet(co.closest('[data-shop]'), co.hasAttribute('data-cat-open')); return; }
    var cb = e.target.closest('[data-cat]');
    if (cb) {
      var box = cb.closest('[data-shop]');
      shopState.cat = cb.getAttribute('data-cat');
      try { history.replaceState(null, '', shopState.cat ? '?c=' + encodeURIComponent(shopState.cat) : location.pathname); } catch (er) { /* ignore */ }
      var sh = box && box.querySelector('[data-cat-sheet]');
      if (sh && !sh.hidden) openSheet(box, false);
      renderShop();
      var top = box && box.querySelector('[data-shop-top]');
      if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView();
      return;
    }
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
  if (document.querySelector('[data-store-grid],[data-product-match],[data-cart-list],[data-shop]')) {
    load().then(function (d) {
      settings = { delivery_charge: d.delivery_charge, min_order: d.min_order };
      renderGrids(d); renderProduct(d);
      if (document.querySelector('[data-shop]')) initShop();
      if (onCheckout) { refreshCartPrices(d); renderCheckout(); }
    }).catch(function () {
      document.querySelectorAll('[data-store-grid],[data-shop-list]').forEach(function (g) {
        var l = (g.getAttribute('data-store-grid') || (g.closest('[data-shop]') || g).getAttribute('data-shop')) === 'te' ? 'te' : 'en';
        g.insertAdjacentHTML('beforebegin', '<p role="status" style="color:#8A3E12">' + T[l].loadFail + '</p>');
      });
    });
  }
})();
