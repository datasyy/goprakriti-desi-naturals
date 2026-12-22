/* GoPrakriti digital catalogue: one product per page, swiped sideways like a magazine.
   Cover → contents → for each category an opener page, then one page per product → recipes → how to order.
   Price and stock come live from DATASYY (same store door as the website). "Add" uses the website's own basket
   (gp-cart); checkout.html places the order and DATASYY checks price and stock again.
   Nothing is sent from here: WhatsApp links open on the customer's own phone.
   Pictures: catalogue-photos.js. Recipes: catalogue-recipes.js. */
(function () {
  'use strict';
  var SHOP = 'goprakriti';
  var WA_NUMBER = '';   // shop's WhatsApp number with country code; empty = the customer picks the chat
  var API = { prd: 'https://qvhzzavdwdslkyutllbw.supabase.co/functions/v1/store', dev: 'https://yvgwzdedfzoqlwnhwpas.supabase.co/functions/v1/store' };
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var q = new URLSearchParams(location.search);
  if (q.get('api') === 'dev' || q.get('api') === 'prd') ls('gp-api', q.get('api'));
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || /^deploy-preview-/.test(location.hostname);
  var base = API[ls('gp-api') || (local ? 'dev' : 'prd')] || API.prd;
  var PHOTOS = window.GP_PHOTOS || { products: {}, categories: {} };
  var RECIPES = window.GP_RECIPES || [];

  var T = {
    en: { cat: 'CATALOGUE', edition: 'Winter 2026', coverP: 'Pure food from Telugu farms. Turn the pages, tap Add, and we bring it to your door.', swipe: 'Swipe to open',
      products: '{0} products', product1: '1 product', item1: '1 item', contents: 'Contents', inside: 'Inside this catalogue', page: 'Page {0}', add: 'Add', out: 'Out of stock',
      cod: 'Cash or UPI on delivery', min: 'Min. order {0}', del: 'Delivery {0}', items: '{0} items', checkout: 'Checkout', order: 'Order on WhatsApp',
      share: 'Share', shareP: 'Share this product', shareC: 'Share this category', shareR: 'Share this recipe', shareAll: 'Share the catalogue', waS: 'Send on WhatsApp',
      copy: 'Copy link', copied: 'Link copied', more: 'More apps', moreS: 'Messages, email and more', close: 'Close', allPages: 'All pages',
      added: '{0} added', addedN: '{0} items added', loading: 'Opening the catalogue…', fail: 'The catalogue could not be loaded. Please check your internet and try again.',
      waHi: 'Namaskaram GoPrakriti! I would like to order:', waAsk: 'Namaskaram GoPrakriti! I have a question about your products.', look: 'Look at this from GoPrakriti Desi Naturals',
      cook: 'Cook with GoPrakriti', cookS: 'Recipes made with what is in stock today', recipe: 'RECIPE', mins: '{0} min', serves: 'Serves {0}', fromHome: 'From your kitchen:', how: 'How to make',
      addAll: 'Add {0} to basket', addAllS: 'Untick what you already have', allIn: 'All added', inBag: 'In basket', use: 'use {0}',
      howT: 'How to order', how1: 'Tap Add on the pages you like. Your basket keeps them.', how2: 'Open the basket and place the order.', how3: 'Pay cash or UPI when it reaches your door.',
      minOrder: 'Minimum order', delivery: 'Delivery', openBag: 'Open basket', back: 'Back to website', prev: 'Previous page', next: 'Next page', sizes: 'Sizes' },
    te: { cat: 'కేటలాగ్', edition: 'శీతాకాలం 2026', coverP: 'తెలుగు పొలాల నుండి స్వచ్ఛమైన ఆహారం. పేజీలు తిప్పండి, జోడించండి, మేము మీ ఇంటికి తెస్తాం.', swipe: 'తెరవడానికి స్వైప్ చేయండి',
      products: '{0} ఉత్పత్తులు', product1: '1 ఉత్పత్తి', item1: '1 వస్తువు', contents: 'విషయ సూచిక', inside: 'ఈ కేటలాగ్‌లో', page: 'పేజీ {0}', add: 'జోడించండి', out: 'స్టాక్ లేదు',
      cod: 'డెలివరీకి నగదు లేదా UPI', min: 'కనీస ఆర్డర్ {0}', del: 'డెలివరీ {0}', items: '{0} వస్తువులు', checkout: 'ఆర్డర్ చేయండి', order: 'వాట్సాప్‌లో ఆర్డర్',
      share: 'పంచుకోండి', shareP: 'ఈ ఉత్పత్తిని పంపండి', shareC: 'ఈ విభాగాన్ని పంపండి', shareR: 'ఈ వంటకాన్ని పంపండి', shareAll: 'కేటలాగ్‌ను పంపండి', waS: 'వాట్సాప్‌లో పంపండి',
      copy: 'లింక్ కాపీ', copied: 'లింక్ కాపీ అయింది', more: 'ఇతర యాప్‌లు', moreS: 'మెసేజ్, ఈమెయిల్ మొదలైనవి', close: 'మూసివేయండి', allPages: 'అన్ని పేజీలు',
      added: '{0} జోడించాం', addedN: '{0} వస్తువులు జోడించాం', loading: 'కేటలాగ్ తెరుస్తున్నాం…', fail: 'కేటలాగ్ తెరవలేకపోయాం. ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.',
      waHi: 'నమస్కారం గో ప్రకృతి! నాకు ఇవి కావాలి:', waAsk: 'నమస్కారం గో ప్రకృతి! మీ ఉత్పత్తుల గురించి ఒక ప్రశ్న.', look: 'గో ప్రకృతి దేశీ నేచురల్స్ నుండి చూడండి',
      cook: 'గో ప్రకృతితో వంట', cookS: 'ఈరోజు స్టాక్‌లో ఉన్న వాటితో వంటకాలు', recipe: 'వంటకం', mins: '{0} ని.', serves: '{0} మందికి', fromHome: 'మీ వంటింటి నుండి:', how: 'తయారీ విధానం',
      addAll: '{0} బుట్టలో వేయండి', addAllS: 'ఇంట్లో ఉన్నవి తీసేయండి', allIn: 'అన్నీ జోడించాం', inBag: 'బుట్టలో ఉంది', use: '{0}',
      howT: 'ఆర్డర్ ఎలా చేయాలి', how1: 'నచ్చిన పేజీల్లో జోడించండి నొక్కండి. బుట్టలో ఉంటాయి.', how2: 'బుట్ట తెరిచి ఆర్డర్ చేయండి.', how3: 'ఇంటికి వచ్చినప్పుడు నగదు లేదా UPI తో చెల్లించండి.',
      minOrder: 'కనీస ఆర్డర్', delivery: 'డెలివరీ', openBag: 'బుట్ట తెరవండి', back: 'వెబ్‌సైట్‌కు', prev: 'వెనుక పేజీ', next: 'తర్వాత పేజీ', sizes: 'సైజులు' }
  };
  var lang = ls('gp-lang') === 'te' ? 'te' : 'en';
  function t(k, a) { if (k === 'products' && a === 1) k = 'product1'; if (k === 'items' && a === 1) k = 'item1'; return String(T[lang][k]).replace('{0}', a); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rs(n) { return '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 }); }
  var I = {
    left: '<path d="M15 6l-6 6 6 6"/>', right: '<path d="M9 6l6 6-6 6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
    cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M2.5 4h2.3l2.4 11.2h11.2L20.8 7.5H6"/>',
    wa: '<path d="M4 20l1.4-4.2A8 8 0 1 1 8.4 19z"/><path d="M9 9.5c.3 2 2.2 4.2 4.5 4.8l1-1.2 1.8.9-.4 1.4c-3.6.2-7.4-3.4-7.2-7l1.4-.4.9 1.8z"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>', grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    leaf: '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19L14 10"/>', check: '<path d="M5 12l5 5L20 7"/>', arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>'
  };
  function ic(n, s, c, w) { return '<svg width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="' + (c || 'currentColor') + '" stroke-width="' + (w || 1.9) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[n] + '</svg>'; }
  function photoOf(p) { return PHOTOS.products[(String(p.name || '').trim() + '|' + String(p.unit || '').trim()).toLowerCase()] || (/^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\//.test(p.image || '') ? p.image : ''); }

  /* ---------- data ---------- */
  var data = null, groups = [], menu = [], sel = {}, off = {}, pages = [], sec = null;
  function build(d) {
    var by = {}, list = [];
    (d.products || []).forEach(function (p) {
      var k = (p.category || '') + '|' + String(p.name || '').toLowerCase().trim();
      if (!by[k]) { by[k] = { key: k, name: p.name, category: p.category || '', description: '', sizes: [] }; list.push(by[k]); }
      by[k].sizes.push(p); if (!by[k].description && p.description) by[k].description = p.description;
    });
    list.forEach(function (g) { g.sizes.sort(function (a, b) { return a.price - b.price; }); g.inStock = g.sizes.some(function (x) { return x.in_stock; }); });
    groups = list;
    var gs = Array.isArray(d.groups) && d.groups.length ? d.groups : [{ name: '', categories: d.categories || [] }], seen = {};
    menu = gs.map(function (g) {
      return { name: g.name || '', cats: (g.categories || []).filter(function (c) { if (seen[c]) return false; seen[c] = 1; return groups.some(function (r) { return r.category === c; }); }) };
    }).filter(function (g) { return g.cats.length; });
    var rest = []; groups.forEach(function (r) { if (!seen[r.category] && rest.indexOf(r.category) < 0) rest.push(r.category); });
    if (rest.length) menu.push({ name: '', cats: rest });
  }
  function inCat(c) { return groups.filter(function (r) { return r.category === c; }).sort(function (a, b) { return Number(b.inStock) - Number(a.inStock) || Number(!!b.sizes.map(photoOf).filter(Boolean)[0]) - Number(!!a.sizes.map(photoOf).filter(Boolean)[0]) || a.name.localeCompare(b.name); }); }
  function catPhoto(c) { return PHOTOS.categories[c] || inCat(c).map(function (g) { return g.sizes.map(photoOf).filter(Boolean)[0]; }).filter(Boolean)[0] || ''; }
  function chosen(g) { return g.sizes.filter(function (x) { return x.id === sel[g.key]; })[0] || g.sizes.filter(function (x) { return x.in_stock; })[0] || g.sizes[0]; }
  function find(id) { return (data.products || []).filter(function (p) { return p.id === id; })[0]; }

  /* recipes: every GoPrakriti item must be in today's DATASYY stock; the first 5 that pass are in the book */
  function pick(ing) {
    var n = ing.n.toLowerCase().trim();
    var all = (data.products || []).filter(function (p) { return String(p.name || '').toLowerCase().trim() === n && (!ing.u || p.unit === ing.u); });
    return all.filter(function (p) { return p.in_stock; }).sort(function (a, b) { return a.price - b.price; })[0] || all[0] || null;
  }
  function resolve(r) { return r.shop.map(function (i) { return { ing: i, p: pick(i) }; }); }
  function ready() { return RECIPES.filter(function (r) { return resolve(r).every(function (x) { return x.p && x.p.in_stock; }); }).slice(0, 5); }
  function recipeImg(r) { if (r.img) return r.img; var x = resolve(r).filter(function (y) { return y.p && photoOf(y.p); })[0]; return x ? photoOf(x.p) : ''; }
  function rt(r) { return r[lang] || r.en; }

  /* basket (the website's own) */
  function cart() { try { var c = JSON.parse(ls('gp-cart') || '[]'); return Array.isArray(c) ? c : []; } catch (e) { return []; } }
  function setCart(c) { ls('gp-cart', JSON.stringify(c)); }
  function qtyOf(id) { var it = cart().filter(function (x) { return x.id === id; })[0]; return it ? it.qty : 0; }
  function change(p, by) {
    var c = cart(), it = c.filter(function (x) { return x.id === p.id; })[0];
    if (!it && by > 0) c.push({ id: p.id, name: p.name, unit: p.unit, price: p.price, image: (/^https:/.test(p.image || '') ? p.image : ''), qty: 1 });
    else if (it) { it.qty = Math.max(0, Math.min(50, it.qty + by)); if (!it.qty) c = c.filter(function (x) { return x !== it; }); }
    setCart(c);
  }
  function totals() { var c = cart(); return { n: c.reduce(function (s, x) { return s + x.qty; }, 0), sum: c.reduce(function (s, x) { return s + x.qty * x.price; }, 0) }; }

  /* links */
  function link(o) { var u = new URLSearchParams(); Object.keys(o).forEach(function (k) { if (o[k]) u.set(k, o[k]); }); return location.origin + location.pathname + (u.toString() ? '?' + u.toString() : ''); }
  function pageLink(i) { var p = pages[i] || {}; return p.kind === 'prod' ? link({ p: chosen(p.g).id }) : p.kind === 'recipe' ? link({ r: p.r.id }) : sec ? link({ c: sec }) : link({}); }
  function wa(text, to) { return 'https://wa.me/' + (to || '') + '?text=' + encodeURIComponent(text); }
  function orderText() {
    var c = cart(), lines = [t('waHi')];
    c.forEach(function (x) { lines.push('• ' + x.name + (x.unit ? ' (' + x.unit + ')' : '') + ' × ' + x.qty + ' = ' + rs(x.qty * x.price)); });
    lines.push(rs(totals().sum)); return lines.join('\n');
  }

  /* ---------- sections: first screen = cover + section tiles; a section = its products, one per page ---------- */
  var COOK = '__cook';
  function sectionPages(c) {
    if (c === COOK) return ready().map(function (r) { return { kind: 'recipe', r: r }; });
    return inCat(c).map(function (g) { return { kind: 'prod', g: g }; });
  }
  function secName(c) { return c === COOK ? t('cook') : c; }

  function homeHtml() {
    var tt = totals(), shots = [];
    groups.forEach(function (g) { var ph = g.inStock && g.sizes.map(photoOf).filter(Boolean)[0]; if (ph && shots.length < 4 && !shots.some(function (x) { return x.split('/').pop().split('-')[0] === ph.split('/').pop().split('-')[0]; })) shots.push(ph); });
    var tiles = function (cats) { return cats.map(function (c) {
      var ph = c === COOK ? (PHOTOS.categories['Millets'] || '') : catPhoto(c), n = c === COOK ? ready().length : inCat(c).length;
      return '<button type="button" class="tile" data-sec="' + esc(c) + '"><span class="ti">' + (ph ? '<img src="' + esc(ph) + '" alt="" loading="lazy">' : ic('leaf', 30, '#2E5A3B', 1.5)) + '</span>' +
        '<span class="tx"><b>' + esc(secName(c)) + '</b><small>' + esc(c === COOK ? t('products', n).replace(/ .*/, '') + ' ' + (lang === 'te' ? 'వంటకాలు' : 'recipes') : t('products', n)) + '</small></span></button>';
    }).join(''); };
    return '<div class="home"><header class="hhead"><div class="brand"><small>' + esc(t('cat')) + '</small><b>GoPrakriti</b></div>' +
      '<div class="lang" role="group" aria-label="Language / భాష"><button type="button" data-lang="en" aria-pressed="' + (lang === 'en') + '">EN</button><button type="button" data-lang="te" aria-pressed="' + (lang === 'te') + '">తె</button></div>' +
      '<button type="button" class="hb" data-share aria-label="' + esc(t('shareAll')) + '">' + ic('share', 18) + '</button>' +
      '<a class="hb" href="checkout.html" aria-label="' + esc(t('checkout')) + '">' + ic('cart', 19) + (tt.n ? '<span class="n">' + tt.n + '</span>' : '') + '</a></header>' +
      '<section class="hero"><div class="collage">' + shots.map(function (x) { return '<img src="' + esc(x) + '" alt="">'; }).join('') + '</div><div class="in"><h1>' + esc(lang === 'te' ? 'మా ఉత్పత్తులు' : 'Pure food from Telugu farms') + '</h1>' +
      '<p>' + esc(t('cod')) + ' · ' + esc(t('del', rs(data.delivery_charge))) + '</p></div></section>' +
      '<p class="pick">' + esc(lang === 'te' ? 'ఒక విభాగం ఎంచుకోండి' : 'Choose a section') + '</p>' +
      (ready().length ? '<div class="tiles">' + tiles([COOK]) + '</div>' : '') +
      menu.map(function (m) { return (m.name ? '<h3 class="gh">' + esc(m.name) + '</h3>' : '') + '<div class="tiles">' + tiles(m.cats) + '</div>'; }).join('') +
      '<div class="howto"><b>' + esc(t('howT')) + '</b><span>1. ' + esc(t('how1')) + '</span><span>2. ' + esc(t('how2')) + '</span><span>3. ' + esc(t('how3')) + '</span><span>' + esc(t('minOrder')) + ' ' + rs(data.min_order) + ' · ' + esc(t('delivery')) + ' ' + rs(data.delivery_charge) + '</span></div>' +
      '</div>' + bagHtml(true);
  }
  function pageHtml(p) {
    if (p.kind === 'prod') return '<div class="pg prod' + (chosen(p.g).in_stock ? '' : ' off') + '">' + prodInner(p.g) + '</div>';
    return '<div class="pg rp">' + recipeInner(p.r) + '</div>';
  }
  function prodInner(g) {
    var p = chosen(g), ph = photoOf(p) || g.sizes.map(photoOf).filter(Boolean)[0] || '', n = qtyOf(p.id);
    var sizes = g.sizes.length > 1 ? '<div class="sz" role="group" aria-label="' + esc(t('sizes')) + '">' + g.sizes.map(function (x) {
      return '<button type="button" data-size="' + esc(x.id) + '" data-key="' + esc(g.key) + '" aria-pressed="' + (x.id === p.id) + '"' + (x.in_stock ? '' : ' disabled') + '>' + esc(x.unit || '') + '</button>';
    }).join('') + '</div>' : (p.unit ? '<span class="unit">' + esc(p.unit) + '</span>' : '');
    var buy = !p.in_stock ? '<span class="out">' + esc(t('out')) + '</span>'
      : n ? '<span class="qty"><button type="button" data-dec="' + esc(p.id) + '" aria-label="−">−</button><span>' + n + '</span><button type="button" data-inc="' + esc(p.id) + '" aria-label="+">+</button></span>'
      : '<button type="button" class="add" data-inc="' + esc(p.id) + '">' + esc(t('add')) + '</button>';
    return '<div class="p-img">' + (ph ? '<img src="' + esc(ph) + '" alt="' + esc(g.name) + '" loading="lazy">' : '<div class="mono">' + ic('leaf', 44, '#2E5A3B', 1.4) + '<small>' + esc(g.category) + '</small><b>' + esc(g.name) + '</b></div>') +
      (p.in_stock ? '' : '<span class="tag">' + esc(t('out')) + '</span>') + '</div>' +
      '<div class="p-body"><div class="k">' + esc(g.category) + '</div><h2>' + esc(g.name) + '</h2>' + (g.description ? '<p class="d">' + esc(g.description) + '</p>' : '') + sizes +
      '<div class="buy"><span class="price">' + rs(p.price) + '</span><button type="button" class="wa1" data-share aria-label="' + esc(t('shareP')) + '">' + ic('wa', 22, '#1F7A4D') + '</button>' + buy + '</div></div>';
  }
  function recipeInner(r) {
    var x = rt(r), im = recipeImg(r), sum = 0, cnt = 0;
    var rows = resolve(r).map(function (it) {
      var p = it.p, has = p && p.in_stock, inb = has && qtyOf(p.id) > 0, on = has && !inb && !off[r.id + '|' + p.id], ph = p ? photoOf(p) : '';
      if (on) { sum += p.price; cnt++; }
      return '<div class="ri' + (has ? '' : ' off') + '">' + (ph ? '<img src="' + esc(ph) + '" alt="" loading="lazy">' : '<span class="ph0"></span>') +
        '<div class="n"><b>' + esc(p ? p.name : it.ing.n) + '</b><small>' + esc((p && p.unit ? p.unit + ' · ' : '') + t('use', it.ing.use)) + '</small></div>' +
        (has ? '<span class="pr">' + rs(p.price) + '</span>' + (inb ? '<span class="inb">' + esc(t('inBag')) + '</span>' : '<button type="button" class="tick" role="checkbox" aria-checked="' + on + '" data-tick="' + esc(r.id + '|' + p.id) + '" aria-label="' + esc(p.name) + '">' + (on ? ic('check', 16, '#fff') : '') + '</button>')
          : '<span class="out">' + esc(t('out')) + '</span>') + '</div>';
    }).join('');
    return '<div class="top">' + (im ? '<img src="' + esc(im) + '" alt="" loading="lazy">' : '') + '<div class="in"><div class="k">' + esc(t('recipe')) + ' · ' + esc(x.tag) + '</div><h2>' + esc(x.t) + '</h2><small>' + esc(t('mins', r.mins)) + ' · ' + esc(t('serves', r.serves)) + '</small></div></div>' +
      '<div class="body">' + rows + '<p class="home"><b>' + esc(t('fromHome')) + '</b> ' + esc(x.home.join(', ')) + '</p>' +
      '<p class="home" style="margin-top:12px"><b>' + esc(t('how')) + '</b></p><ol>' + x.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></div>' +
      '<div class="addall"><button type="button" data-addall="' + esc(r.id) + '"' + (cnt ? '' : ' disabled') + '><span>' + esc(cnt ? t('addAll', t('items', cnt)) : t('allIn')) + '<small>' + esc(t('addAllS')) + '</small></span><span>' + (cnt ? rs(sum) : '') + '</span></button></div>';
  }

  /* ---------- chrome ---------- */
  var root = document.getElementById('cv'), scroller = null, cur = 0, sheet = null, toastT = 0;
  function bagHtml(home) {
    var tt = totals(); if (!tt.n) return '';
    return '<div class="foot' + (home ? ' fhome' : '') + '"><div class="bagbar"><a class="go" href="checkout.html"><span>' + esc(t('items', tt.n)) + '<small>' + rs(tt.sum) + '</small></span><span>' + esc(t('checkout')) + ' ›</span></a>' +
      '<a class="wao" href="' + esc(wa(orderText(), WA_NUMBER)) + '" target="_blank" rel="noopener" aria-label="' + esc(t('order')) + '">' + ic('wa', 24, '#fff') + '</a></div></div>';
  }
  function hudHtml() {
    var tt = totals();
    return '<button type="button" class="hb" data-home aria-label="' + esc(lang === 'te' ? 'విభాగాలు' : 'All sections') + '">' + ic('left', 20) + '</button>' +
      '<div class="where"><b>' + esc(secName(sec)) + '</b><small>' + (cur + 1) + ' ' + (lang === 'te' ? '/' : 'of') + ' ' + pages.length + '</small></div>' +
      '<a class="hb" href="checkout.html" aria-label="' + esc(t('checkout') + ', ' + t('items', tt.n)) + '">' + ic('cart', 19) + (tt.n ? '<span class="n">' + tt.n + '</span>' : '') + '</a>' +
      '<div class="dots">' + pages.map(function (x, i) { return '<i' + (i === cur ? ' class="on"' : '') + '></i>'; }).join('') + '</div>';
  }
  function sheetHtml() {
    if (!sheet) return '';
    return '<div class="shade" data-close></div><div class="sheet" role="dialog" aria-label="' + esc(sheet.title) + '"><div class="grab"></div><div class="hd">' + esc(sheet.title) +
      '<button type="button" data-close aria-label="' + esc(t('close')) + '">' + ic('x') + '</button></div>' +
      '<a class="srow" href="' + esc(wa(sheet.text + '\n' + sheet.url)) + '" target="_blank" rel="noopener" data-close-after><span class="c g">' + ic('wa', 22, '#fff') + '</span><span><b>' + esc(t('waS')) + '</b><small>' + esc(sheet.label) + '</small></span></a>' +
      '<button type="button" class="srow" data-copy><span class="c">' + ic('copy') + '</span><span><b>' + esc(t('copy')) + '</b><small>' + esc(sheet.url.replace(/^https?:\/\//, '')) + '</small></span></button>' +
      (typeof navigator.share === 'function' ? '<button type="button" class="srow" data-more><span class="c">' + ic('share') + '</span><span><b>' + esc(t('more')) + '</b><small>' + esc(t('moreS')) + '</small></span></button>' : '') + '</div>';
  }
  function shareFor() {
    var p = sec ? pages[cur] || {} : {};
    if (p.kind === 'prod') { var x = chosen(p.g); return { title: t('shareP'), url: pageLink(cur), label: x.name + (x.unit ? ' · ' + x.unit : '') + ' · ' + rs(x.price), text: t('look') + ': ' + x.name + (x.unit ? ' (' + x.unit + ')' : '') + ' – ' + rs(x.price) }; }
    if (p.kind === 'recipe') return { title: t('shareR'), url: pageLink(cur), label: rt(p.r).t + ' · ' + t('mins', p.r.mins), text: rt(p.r).t + ' – ' + t('cook') };
    return { title: t('shareAll'), url: link({}), label: 'GoPrakriti · ' + t('products', groups.length), text: 'GoPrakriti Desi Naturals – ' + t('cat') };
  }

  /* ---------- render ---------- */
  function renderHome() {
    sec = null; pages = []; scroller = null; document.documentElement.lang = lang;
    root.innerHTML = '<div class="app"><div class="book">' + homeHtml() + '<div id="sheet">' + sheetHtml() + '</div></div></div>';
  }
  function renderSec(c, at) {
    sec = c; pages = sectionPages(c); if (!pages.length) return renderHome();
    document.documentElement.lang = lang;
    root.innerHTML = '<div class="app"><button type="button" class="arrow l" data-prev aria-label="' + esc(t('prev')) + '">' + ic('left', 26) + '</button>' +
      '<div class="book"><div class="pages" id="pages">' + pages.map(pageHtml).join('') + '</div><div class="hud" id="hud"></div><div id="foot"></div><div id="sheet"></div></div>' +
      '<button type="button" class="arrow r" data-next aria-label="' + esc(t('next')) + '">' + ic('right', 26) + '</button></div>';
    scroller = document.getElementById('pages');
    scroller.addEventListener('scroll', onScroll, { passive: true });
    cur = Math.max(0, Math.min(pages.length - 1, at || 0));
    scroller.scrollLeft = cur * scroller.clientWidth;
    chrome();
  }
  function chrome() {
    if (!sec) { document.getElementById('sheet').innerHTML = sheetHtml(); return; }
    var p = pages[cur] || {};
    document.getElementById('hud').innerHTML = hudHtml();
    document.getElementById('foot').innerHTML = p.kind === 'recipe' ? '' : bagHtml(false);
    document.getElementById('sheet').innerHTML = sheetHtml();
    var a = root.querySelector('.arrow.l'), b = root.querySelector('.arrow.r'); if (a) a.disabled = cur === 0; if (b) b.disabled = cur === pages.length - 1;
    root.querySelector('.book').classList.toggle('hasbag', !!(totals().n && p.kind !== 'recipe'));
  }
  function redraw(i) {
    var el = scroller && scroller.children[i]; if (!el) return;
    var tmp = document.createElement('div'); tmp.innerHTML = pageHtml(pages[i]);
    var nu = tmp.firstChild, body = el.querySelector('.body'), y = body ? body.scrollTop : 0;
    el.replaceWith(nu); var nb = nu.querySelector('.body'); if (nb) nb.scrollTop = y;
  }
  function redrawWith(id) { pages.forEach(function (p, i) { if ((p.kind === 'prod' && p.g.sizes.some(function (x) { return x.id === id; })) || p.kind === 'recipe') redraw(i); }); }
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false; if (!scroller) return;
      var i = Math.round(scroller.scrollLeft / scroller.clientWidth);
      if (i !== cur && i >= 0 && i < pages.length) { cur = i; chrome(); history.replaceState({ c: sec }, '', pageLink(cur)); }
    });
  }
  function go(i) {
    if (!scroller) return; i = Math.max(0, Math.min(pages.length - 1, i)); sheet = null;
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    scroller.scrollTo({ left: i * scroller.clientWidth, behavior: calm ? 'auto' : 'smooth' });
    chrome();
  }
  function openSec(c) { sheet = null; history.pushState({ c: c }, '', link({ c: c })); renderSec(c, 0); }
  function home() { sheet = null; history.pushState({}, '', link({})); renderHome(); window.scrollTo(0, 0); }
  function toast(m) {
    var host = root.querySelector('.book'), el = host.querySelector('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); host.appendChild(el); }
    el.textContent = m; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, 1800);
  }
  function refresh() { if (sec) { chrome(); } else { var y = root.querySelector('.home') ? root.querySelector('.home').scrollTop : 0; renderHome(); var h = root.querySelector('.home'); if (h) h.scrollTop = y; } }

  root.addEventListener('click', function (e) {
    var el = e.target.closest('button, a'); if (!el || !root.contains(el)) return;
    if (el.hasAttribute('data-sec')) return openSec(el.getAttribute('data-sec'));
    if (el.hasAttribute('data-home')) return home();
    if (el.hasAttribute('data-next')) return go(cur + 1);
    if (el.hasAttribute('data-prev')) return go(cur - 1);
    if (el.hasAttribute('data-lang')) { lang = el.getAttribute('data-lang'); ls('gp-lang', lang); return sec ? renderSec(sec, cur) : renderHome(); }
    if (el.hasAttribute('data-size')) { sel[el.getAttribute('data-key')] = el.getAttribute('data-size'); redraw(cur); return; }
    if (el.hasAttribute('data-inc') || el.hasAttribute('data-dec')) {
      var p = find(el.getAttribute('data-inc') || el.getAttribute('data-dec')); if (!p || !p.in_stock) return;
      var up = el.hasAttribute('data-inc'), first = up && !qtyOf(p.id);
      change(p, up ? 1 : -1); redrawWith(p.id); chrome(); if (first) toast(t('added', p.name + (p.unit ? ' (' + p.unit + ')' : ''))); return;
    }
    if (el.hasAttribute('data-tick')) { var k = el.getAttribute('data-tick'); off[k] = !off[k]; redraw(cur); return; }
    if (el.hasAttribute('data-addall')) {
      var r = RECIPES.filter(function (y) { return y.id === el.getAttribute('data-addall'); })[0], added = 0;
      resolve(r).forEach(function (it) { var pr = it.p; if (pr && pr.in_stock && !qtyOf(pr.id) && !off[r.id + '|' + pr.id]) { change(pr, 1); added++; } });
      redraw(cur); chrome(); if (added) toast(t('addedN', added)); return;
    }
    if (el.hasAttribute('data-share')) { sheet = shareFor(); return chrome(); }
    if (el.hasAttribute('data-close')) { sheet = null; return chrome(); }
    if (el.hasAttribute('data-close-after')) { setTimeout(function () { sheet = null; chrome(); }, 300); return; }
    if (el.hasAttribute('data-copy')) { var u = sheet.url; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast(t('copied')); }, function () { toast(u); }); return; }
    if (el.hasAttribute('data-more')) { navigator.share({ title: 'GoPrakriti', text: sheet.text, url: sheet.url }).catch(function () {}); return; }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sheet) { sheet = null; return chrome(); }
    if (!scroller) return;
    if (e.key === 'ArrowRight') go(cur + 1); else if (e.key === 'ArrowLeft') go(cur - 1); else if (e.key === 'Escape') home();
  });
  window.addEventListener('popstate', function (e) { var st = e.state || {}; sheet = null; if (st.c) renderSec(st.c, 0); else renderHome(); });
  window.addEventListener('resize', function () { if (scroller) scroller.scrollLeft = cur * scroller.clientWidth; });
  window.addEventListener('storage', function (e) { if (e.key === 'gp-cart') { if (sec) renderSec(sec, cur); else renderHome(); } });

  function start() {
    var pid = q.get('p'), rid = q.get('r'), cat = q.get('c');
    if (pid) { var g = groups.filter(function (x) { return x.sizes.some(function (s) { return s.id === pid; }); })[0]; if (g) { sel[g.key] = pid; var list = sectionPages(g.category); return renderSec(g.category, list.findIndex(function (x) { return x.g === g; })); } }
    if (rid) { var rl = sectionPages(COOK), j = rl.findIndex(function (x) { return x.r.id === rid; }); if (rl.length) return renderSec(COOK, Math.max(0, j)); }
    if (cat && (cat === COOK || groups.some(function (x) { return x.category === cat; }))) return renderSec(cat, 0);
    renderHome();
  }
  /* price and stock come live from DATASYY: on open, and again when the customer comes back (at most once a minute) */
  function load() { return fetch(base + '?shop=' + SHOP, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('load'); return r.json(); }); }
  var at = 0;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden || !data || Date.now() - at < 60000) return;
    load().then(function (d) {
      at = Date.now(); var keep = sec ? pages[cur] : null, key = keep && keep.kind === 'prod' ? keep.g.key : null; data = d; build(d);
      if (!sec) return renderHome(); var nl = sectionPages(sec), i = key ? nl.findIndex(function (x) { return x.kind === 'prod' && x.g.key === key; }) : -1; renderSec(sec, i >= 0 ? i : Math.min(cur, nl.length - 1));
    }, function () {});
  });
  root.innerHTML = '<p class="msg">' + esc(t('loading')) + '</p>';
  load().then(function (d) { at = Date.now(); data = d; build(d); start(); })
    .catch(function () { root.innerHTML = '<div class="msg">' + esc(t('fail')) + '<br><a href="' + esc(wa(t('waAsk'), WA_NUMBER)) + '">' + esc(t('order')) + '</a></div>'; });
})();
