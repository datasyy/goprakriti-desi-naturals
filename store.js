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
      allProducts: 'All products', other: 'Other', category: 'Category', seeAll: 'See all', findCat: 'Find a category',
      home: 'Home', shopT: 'Shop', more: 'More', moreIn: 'More in {0}', notFound: 'This category is not on our shelves right now. Choose another one below.',
      results: 'Results for “{0}”', delivery: 'Delivery {0}', freeDel: 'Free delivery', minOrder: 'Minimum order {0}', waAny: 'Order on WhatsApp anytime', hello: 'Namaskaram!',
      grows: 'Grows', farmersSoon: 'Our farmers’ stories are being added. Every pack’s QR code shows the farmers it came from.', giftsSoon: 'New gift boxes are being packed. Ask us on WhatsApp for this festival’s boxes.', products: '{0} products', product1: '1 product' },
    te: { add: 'జోడించండి', added: 'జోడించాం', out: 'స్టాక్ లేదు', empty: 'మీ బుట్ట ఖాళీగా ఉంది.', shop: 'ఉత్పత్తులు చూడండి', remove: 'తీసివేయండి',
      free: 'ఉచితం', cod: 'డెలివరీ సమయంలో నగదు లేదా UPI', codHint: 'ఇంటి దగ్గర చెల్లించండి: నగదు లేదా ఏదైనా UPI', placing: 'మీ ఆర్డర్ పంపుతున్నాం…',
      min: 'కనీస ఆర్డర్', loadFail: 'ఉత్పత్తులు లోడ్ కాలేదు. పేజీ రిఫ్రెష్ చేయండి లేదా వాట్సాప్‌లో ఆర్డర్ చేయండి.',
      all: 'అన్నీ', search: 'ఉత్పత్తులు వెతకండి', none: 'ఏమీ దొరకలేదు. వేరే పదం ప్రయత్నించండి.', items: 'ఉత్పత్తులు', item: 'ఉత్పత్తి', size: 'పరిమాణం',
      allProducts: 'అన్ని ఉత్పత్తులు', other: 'ఇతరాలు', category: 'విభాగం', seeAll: 'అన్నీ చూడండి', findCat: 'విభాగం వెతకండి',
      home: 'హోమ్', shopT: 'ఉత్పత్తులు', more: 'మరిన్ని', moreIn: '{0}లో మరిన్ని', notFound: 'ఈ విభాగం ప్రస్తుతం అందుబాటులో లేదు. కింద వేరొకటి ఎంచుకోండి.',
      results: '“{0}” కోసం ఫలితాలు', delivery: 'డెలివరీ {0}', freeDel: 'ఉచిత డెలివరీ', minOrder: 'కనీస ఆర్డర్ {0}', waAny: 'వాట్సాప్‌లో ఎప్పుడైనా ఆర్డర్ చేయండి', hello: 'నమస్కారం!',
      grows: 'పండిస్తారు', farmersSoon: 'మా రైతుల కథలు త్వరలో. ప్రతి ప్యాక్‌పై QR కోడ్ అది ఏ రైతుల నుండి వచ్చిందో చూపిస్తుంది.', giftsSoon: 'కొత్త కానుక పెట్టెలు సిద్ధమవుతున్నాయి. ఈ పండుగ పెట్టెల కోసం వాట్సాప్‌లో అడగండి.', products: '{0} ఉత్పత్తులు', product1: '1 ఉత్పత్తి' }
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
    renderMenus(data); renderStrip(data); renderGroupTiles(); renderFarmers(data); renderGifts(); renderCatLinks();
    document.querySelectorAll('[data-store-grid]').forEach(function (g) {
      if (!allGroups.length) return;
      var l = g.getAttribute('data-store-grid') === 'te' ? 'te' : 'en';
      g.innerHTML = picks(allGroups, Number(g.getAttribute('data-limit')) || 8).map(function (x) { return card(x, l); }).join('');
    });
  }

  /* Menus, Shop page, farmers and gifts. Categories, their menu groups and order are set by the shop in DATASYY
     (Digital Book → Stock → Categories). */
  function fmt(s, a) { return String(s).replace('{0}', a); }
  function langOf(el) { return (el.closest('[data-lang]') || document.documentElement).getAttribute('data-lang') === 'te' ? 'te' : 'en'; }
  function slug(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9ఀ-౿]+/g, '-').replace(/^-|-$/g, '') || 'more'; }
  function catHref(c) { return 'shop.html?c=' + encodeURIComponent(c).replace(/%20/g, '+'); }
  function isGift(c) { return /gift|కానుక/i.test(c || ''); }
  var menuGroups = [];
  function buildGroups(data) {
    var counts = {}, img = {};
    allGroups.forEach(function (g) { counts[g.category] = (counts[g.category] || 0) + 1; if (!img[g.category] && g.image) img[g.category] = g.image; });
    var list = Array.isArray(data.groups) && data.groups.length ? data.groups : [{ name: '', categories: CAT_ORDER }];
    var named = [], rest = null;
    list.forEach(function (g) {
      var cats = (g.categories || []).filter(function (c) { return counts[c]; }).map(function (c) { return { name: c, n: counts[c], img: img[c] || '' }; });
      if (!cats.length) return;
      var x = { name: g.name || '', cats: cats, n: cats.reduce(function (s, c) { return s + c.n; }, 0) };
      if (x.name) named.push(x); else rest = x;
    });
    if (rest) named.push(rest);
    menuGroups = named;
  }
  function groupName(g, t) { return g.name || (menuGroups.length > 1 ? t.more : t.allProducts); }
  function groupOf(cat) { return menuGroups.filter(function (g) { return g.cats.some(function (c) { return c.name === cat; }); })[0]; }
  function menuHtml(t) {
    return menuGroups.map(function (g) {
      return '<div class="mg"><h3><a href="shop.html#g-' + slug(g.name) + '">' + esc(groupName(g, t)) + '</a></h3>' +
        g.cats.map(function (c) { return '<a class="c" href="' + catHref(c.name) + '">' + esc(c.name) + '<span>' + c.n + '</span></a>'; }).join('') + '</div>';
    }).join('');
  }
  function renderMenus(data) {
    buildGroups(data);
    if (!menuGroups.length) return;
    document.querySelectorAll('[data-shop-menu],[data-shop-menu-m]').forEach(function (box) { box.innerHTML = menuHtml(T[langOf(box)]); });
  }
  function renderStrip(data) {
    document.querySelectorAll('[data-strip]').forEach(function (el) {
      var t = T[el.getAttribute('data-strip') === 'te' ? 'te' : 'en'], bits = [t.hello];
      var d = Number(data.delivery_charge || 0), m = Number(data.min_order || 0);
      bits.push(d > 0 ? fmt(t.delivery, rupees(d)) : t.freeDel);
      if (m > 0) bits.push(fmt(t.minOrder, rupees(m)));
      bits.push(t.waAny);
      el.innerHTML = '<span class="sloka" style="font-size:15px">ఓం</span>&nbsp; ' + esc(bits.join(' · '));
    });
  }
  function count1(n, t) { return n === 1 ? t.product1 : fmt(t.products, n); }
  function tile(href, title, sub, img) {
    return '<a class="tile' + (img ? '' : ' tile-text') + '" href="' + href + '">' + (img ? '<img src="' + esc(img) + '" alt="" loading="lazy">' : '') +
      '<b>' + esc(title) + '</b><span>' + esc(sub) + '</span></a>';
  }
  /* Home page: one tile per menu group. */
  function renderGroupTiles() {
    document.querySelectorAll('[data-store-groups]').forEach(function (box) {
      if (!menuGroups.length) return;
      var t = T[langOf(box)];
      box.innerHTML = menuGroups.map(function (g) {
        var img = ''; g.cats.forEach(function (c) { if (!img && c.img) img = c.img; });
        return tile('shop.html#g-' + slug(g.name), groupName(g, t), g.cats.map(function (c) { return c.name; }).join(', '), img);
      }).join('');
    });
  }
  /* Dosha and Gyaan pages: hide links to categories the shop does not have now. */
  function renderCatLinks() {
    if (!allGroups.length) return;
    document.querySelectorAll('[data-cat-link]').forEach(function (a) { a.hidden = !groupOf(a.getAttribute('data-cat-link')); });
  }

  /* Shop page: no category → the menu (groups with category tiles); ?c=X → that category; search → results. */
  function row(g, l) {
    var p = firstSize(g);
    return '<article data-group style="display:flex;gap:14px;background:#fff;border:1px solid #E8DAC3;border-radius:16px;padding:12px' + (g.inStock ? '' : ';opacity:.6') + '">' +
      (g.image ? '<img src="' + esc(g.image) + '" alt="" loading="lazy" style="width:80px;height:80px;border-radius:12px;object-fit:cover;flex:none">' : '') +
      '<div style="flex:1;min-width:0;display:flex;flex-direction:column">' +
      '<h3 class="en" style="margin:0;font-size:18px;line-height:1.3">' + esc(g.name) + '</h3>' +
      (g.description ? '<p style="margin:2px 0 0;font-size:13px;color:#6B5A47;line-height:1.4">' + esc(g.description) + '</p>' : '') +
      sizeButtons(g, p) +
      '<div data-buy style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px">' + priceHtml(p, false) + addButton(p, l) + '</div>' +
      '</div></article>';
  }
  var shopState = { cat: '', q: '' };
  function matches(g) {
    var q = shopState.q.toLowerCase();
    return !q || (g.name + ' ' + g.description + ' ' + g.category).toLowerCase().indexOf(q) >= 0;
  }
  function crumbs(box, t, parts) {
    box.querySelectorAll('[data-crumbs]').forEach(function (el) {
      el.innerHTML = '<a href="index.html">' + esc(t.home) + '</a>' + parts.map(function (p) {
        return '<span aria-hidden="true">›</span>' + (p[1] ? '<a href="' + p[1] + '">' + esc(p[0]) + '</a>' : '<span aria-current="page">' + esc(p[0]) + '</span>');
      }).join('');
    });
  }
  function menuView(t, note) {
    return (note ? '<p role="status" style="margin:0 0 20px;color:#8A3E12">' + esc(note) + '</p>' : '') + menuGroups.map(function (g) {
      return '<section id="g-' + slug(g.name) + '" style="margin:0 0 36px;scroll-margin-top:90px"><h2 class="en" style="margin:0 0 12px;font-size:26px">' + esc(groupName(g, t)) +
        ' <span style="font:600 14px Mulish,sans-serif;color:#6B5A47">' + esc(count1(g.n, t)) + '</span></h2><div class="tiles">' +
        g.cats.map(function (c) { return tile(catHref(c.name), c.name, count1(c.n, t), c.img); }).join('') + '</div></section>';
    }).join('');
  }
  function renderShop() {
    document.querySelectorAll('[data-shop]').forEach(function (box) {
      var l = box.getAttribute('data-shop') === 'te' ? 'te' : 'en', t = T[l];
      var view = box.querySelector('[data-shop-view]'), title = box.querySelector('[data-shop-title]'), sub = box.querySelector('[data-shop-sub]');
      sub.hidden = true;
      if (shopState.q) {
        var found = allGroups.filter(matches);
        title.textContent = fmt(t.results, shopState.q);
        crumbs(box, t, [[t.shopT, 'shop.html'], [shopState.q]]);
        view.innerHTML = found.length ? '<div class="rows">' + found.map(function (g) { return row(g, l); }).join('') + '</div>'
          : '<p role="status" style="margin:12px 0;color:#4E3F2F">' + t.none + '</p>';
        return;
      }
      var g = shopState.cat && groupOf(shopState.cat);
      if (!g) {
        title.textContent = t.shopT;
        crumbs(box, t, [[t.shopT]]);
        view.innerHTML = menuView(t, shopState.cat ? t.notFound : '');
        if (location.hash) { var target = document.getElementById(location.hash.slice(1)); if (target && target.closest('[data-lang]') === box.closest('[data-lang]')) target.scrollIntoView(); }
        return;
      }
      var list = allGroups.filter(function (x) { return x.category === shopState.cat; });
      title.textContent = shopState.cat;
      sub.textContent = count1(list.length, t); sub.hidden = false;
      crumbs(box, t, [[t.shopT, 'shop.html']].concat(groupName(g, t) === shopState.cat ? [] : [[groupName(g, t), 'shop.html#g-' + slug(g.name)]]).concat([[shopState.cat]]));
      var sibs = g.cats.length > 1 ? '<nav aria-label="' + esc(fmt(t.moreIn, groupName(g, t))) + '" class="chips">' + g.cats.map(function (c) {
        return '<a href="' + catHref(c.name) + '"' + (c.name === shopState.cat ? ' aria-current="page"' : '') + '>' + esc(c.name) + '</a>';
      }).join('') + '</nav>' : '';
      view.innerHTML = sibs + '<div class="rows">' + list.map(function (x) { return row(x, l); }).join('') + '</div>';
    });
  }
  function initShop() {
    shopState.cat = new URLSearchParams(location.search).get('c') || '';
    document.querySelectorAll('[data-shop-search]').forEach(function (i) {
      i.addEventListener('input', function () {
        shopState.q = i.value.trim();
        document.querySelectorAll('[data-shop-search]').forEach(function (o) { if (o !== i) o.value = i.value; });
        renderShop();
      });
    });
    renderShop();
  }

  /* Our farmers page: only farmers who agreed to be shown (name, village, crops). */
  function renderFarmers(data) {
    document.querySelectorAll('[data-store-farmers]').forEach(function (box) {
      var t = T[langOf(box)], f = Array.isArray(data.farmers) ? data.farmers : [];
      box.innerHTML = f.length ? f.map(function (x) {
        var crops = (x.crops || []).join(', ');
        return '<article style="background:#fff;border:1px solid #E8DAC3;border-radius:20px;padding:22px;display:flex;flex-direction:column;gap:6px">' +
          '<div style="width:48px;height:48px;border-radius:999px;background:#E4EEDF;color:#2E5A3B;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:18px" aria-hidden="true">' + esc((x.name || '?').trim().charAt(0)) + '</div>' +
          '<h2 class="en" style="margin:6px 0 0;font-size:22px">' + esc(x.name) + '</h2>' +
          (x.village ? '<p style="margin:0;color:#6B5A47">' + esc(x.village) + '</p>' : '') +
          (x.farming ? '<p style="margin:0;font-size:13px;font-weight:700;color:#2E5A3B">' + esc(x.farming) + '</p>' : '') +
          (crops ? '<p style="margin:6px 0 0;font-size:14px;color:#4E3F2F">' + esc(t.grows) + ': ' + esc(crops) + '</p>' : '') + '</article>';
      }).join('') : '<p style="margin:0;font-size:16px;color:#4E3F2F;grid-column:1/-1">' + esc(t.farmersSoon) + '</p>';
    });
  }
  /* Festival gifts page: products in the shop's gift categories (a category name with "gift"). */
  function renderGifts() {
    document.querySelectorAll('[data-store-gifts]').forEach(function (box) {
      var l = langOf(box), t = T[l], list = allGroups.filter(function (g) { return isGift(g.category); });
      box.innerHTML = list.length ? list.map(function (g) { return card(g, l); }).join('')
        : '<p style="margin:0;font-size:16px;color:#4E3F2F;grid-column:1/-1">' + esc(t.giftsSoon) + '</p>';
    });
  }

  /* Header: Shop menu (computer) and the phone menu. */
  function initHeader() {
    function closeAll(except) {
      document.querySelectorAll('[data-shop-toggle][aria-expanded=true],[data-menu-open][aria-expanded=true]').forEach(function (b) {
        if (b === except) return;
        b.setAttribute('aria-expanded', 'false');
        var p = document.getElementById(b.getAttribute('aria-controls')); if (p) p.hidden = true;
      });
    }
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-shop-toggle],[data-menu-open]');
      if (b) {
        var open = b.getAttribute('aria-expanded') !== 'true', p = document.getElementById(b.getAttribute('aria-controls'));
        closeAll(b);
        b.setAttribute('aria-expanded', String(open)); if (p) p.hidden = !open;
        if (b.hasAttribute('data-menu-open')) b.setAttribute('aria-label', open ? (langOf(b) === 'te' ? 'మెనూ మూసివేయండి' : 'Close menu') : (langOf(b) === 'te' ? 'మెనూ' : 'Menu'));
        return;
      }
      if (!e.target.closest('.sh-mega,.sh-mobile')) closeAll();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var open = document.querySelector('[data-shop-toggle][aria-expanded=true],[data-menu-open][aria-expanded=true]');
      if (open) { closeAll(); open.focus(); }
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
  initHeader();
  if (document.querySelector('[data-store-grid],[data-product-match],[data-cart-list],[data-shop],[data-shop-menu]')) {
    load().then(function (d) {
      settings = { delivery_charge: d.delivery_charge, min_order: d.min_order };
      renderGrids(d); renderProduct(d);
      if (document.querySelector('[data-shop]')) initShop();
      if (onCheckout) { refreshCartPrices(d); renderCheckout(); }
    }).catch(function () {
      document.querySelectorAll('[data-store-grid],[data-shop-view],[data-store-farmers],[data-store-gifts]').forEach(function (g) {
        var l = langOf(g);
        g.insertAdjacentHTML('beforebegin', '<p role="status" style="color:#8A3E12">' + T[l].loadFail + '</p>');
      });
    });
  }
})();
