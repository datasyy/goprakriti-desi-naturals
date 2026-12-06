#!/usr/bin/env python3
"""Builds the website pages from src/<page>.<en|te>.html with one shared header, menu and footer.

Run from the repo folder:  python3 tools/build_pages.py
Edit page content in src/, then run this again. Do not edit the built .html files directly.
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

PAGES = [
    # file, title, description, which menu item is current
    ('index', 'GoPrakriti Desi Naturals | Pure food from Telugu farms',
     'Bilona ghee, forest honey, wood-pressed oils and millets, direct from farmers. Order online or on WhatsApp.', ''),
    ('shop', 'Shop | GoPrakriti Desi Naturals',
     'Shop A2 cow ghee, desi rice, millets, spices, oils and natural care products from Telugu farms.', 'shop'),
    ('dosha', 'Shop by dosha | GoPrakriti Desi Naturals',
     'Vata, Pitta and Kapha: foods from our farms that suit your nature, the Ayurveda way.', 'dosha'),
    ('farmers', 'Our farmers | GoPrakriti Desi Naturals',
     'Meet the farmers who grow our ghee, rice, millets and spices.', 'farmers'),
    ('gyaan', 'Prakriti gyaan | GoPrakriti Desi Naturals',
     'Yoga, Ayurveda and sattvic living: simple ideas for every day.', 'gyaan'),
    ('gifts', 'Festival gifts | GoPrakriti Desi Naturals',
     'Festival gift boxes from GoPrakriti, packed with blessings.', 'gifts'),
    ('product', 'A2 Desi Cow Bilona Ghee | GoPrakriti Desi Naturals',
     'A2 desi cow bilona ghee, churned the traditional way.', 'shop'),
    ('checkout', 'Your order | GoPrakriti Desi Naturals',
     'Check your basket and place your order. Pay cash or UPI on delivery.', ''),
]

T = {
    'en': {
        'strip': 'Namaskaram! Order on WhatsApp anytime',
        'shop': 'Shop', 'dosha': 'Shop by dosha', 'farmers': 'Our farmers', 'gyaan': 'Prakriti gyaan', 'gifts': 'Festival gifts',
        'all': 'All products', 'menu': 'Menu', 'close': 'Close menu', 'main': 'Main', 'wa': 'WhatsApp', 'wa_long': 'Order on WhatsApp',
        'cart': 'Cart, 0 items', 'brand': '<span class="en" style="font-size:22px">GoPrakriti</span><span class="en" style="font-size:10px;letter-spacing:3px;color:#6B5A47">DESI NATURALS</span>',
        'f_about': 'Pure food from the farms of the Telugu land, offered with gratitude.', 'f_shop': 'Shop', 'f_more': 'About',
        'f_contact': 'Contact', 'f_wa': 'WhatsApp: [number]', 'home': 'Home',
    },
    'te': {
        'strip': 'నమస్కారం! వాట్సాప్‌లో ఎప్పుడైనా ఆర్డర్ చేయండి',
        'shop': 'ఉత్పత్తులు', 'dosha': 'దోషం ప్రకారం', 'farmers': 'మా రైతులు', 'gyaan': 'ప్రకృతి జ్ఞానం', 'gifts': 'పండుగ కానుకలు',
        'all': 'అన్ని ఉత్పత్తులు', 'menu': 'మెనూ', 'close': 'మెనూ మూసివేయండి', 'main': 'ముఖ్య మెనూ', 'wa': 'వాట్సాప్', 'wa_long': 'వాట్సాప్‌లో ఆర్డర్',
        'cart': 'కార్ట్, 0 వస్తువులు', 'brand': '<span class="serif" style="font-size:22px">గో ప్రకృతి</span><span class="en" style="font-size:10px;letter-spacing:3px;color:#6B5A47">DESI NATURALS</span>',
        'f_about': 'తెలుగు నేల పొలాల నుండి స్వచ్ఛమైన ఆహారం, కృతజ్ఞతతో.', 'f_shop': 'ఉత్పత్తులు', 'f_more': 'మా గురించి',
        'f_contact': 'సంప్రదించండి', 'f_wa': 'వాట్సాప్: [నంబర్]', 'home': 'హోమ్',
    },
}

CHEV = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
LOGO = '<svg width="40" height="40" viewBox="0 0 44 44" fill="none" stroke="#B4531A" stroke-width="1.6" aria-hidden="true"><path d="M22 34c-6-4-9-9-9-15 4 1 7 4 9 8 2-4 5-7 9-8 0 6-3 11-9 15z"/><path d="M22 34c-2-6-2-13 0-22 2 9 2 16 0 22z"/><path d="M8 34h28"/></svg>'
WA = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20l1.5-4A8 8 0 1 1 9 19.5z"/></svg>'
BAG = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 7h14l-1.5 12h-11z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>'
BURGER = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
LINKS = [('dosha', 'dosha.html'), ('farmers', 'farmers.html'), ('gyaan', 'gyaan.html'), ('gifts', 'gifts.html')]


def lang_toggle(l):
    return ('<div class="lang" role="group" aria-label="Language / భాష">'
            f'<button type="button" aria-pressed="{str(l == "en").lower()}" data-set-lang="en">English</button>'
            f'<button type="button" aria-pressed="{str(l == "te").lower()}" data-set-lang="te">తెలుగు</button></div>')


def header(l, cur):
    t = T[l]
    nav = ''.join(f'<a href="{href}"{" aria-current=page" if cur == key else ""}>{t[key]}</a>' for key, href in LINKS)
    mob = ''.join(f'<a class="m" href="{href}"{" aria-current=page" if cur == key else ""}>{t[key]}</a>' for key, href in LINKS)
    shopcur = ' data-current' if cur == 'shop' else ''
    return f'''<div class="strip" data-strip="{l}"><span class="sloka" style="font-size:15px">ఓం</span>&nbsp; {t["strip"]}</div>
<header class="sh">
<div class="wrap sh-row">
<button type="button" class="sh-burger" data-menu-open aria-expanded="false" aria-controls="m-{l}" aria-label="{t["menu"]}">{BURGER}</button>
<a href="index.html" class="sh-logo" aria-label="GoPrakriti, {t["home"]}">{LOGO}<span style="display:flex;flex-direction:column;line-height:1.15">{t["brand"]}</span></a>
<nav class="sh-nav" aria-label="{t["main"]}">
<button type="button" class="sh-shopbtn" data-shop-toggle aria-expanded="false" aria-controls="sm-{l}"{shopcur}>{t["shop"]}{CHEV}</button>
{nav}
</nav>
<div class="sh-tools">
{lang_toggle(l)}
<a class="btn sh-wa" href="https://wa.me/" style="background:#1F7A4D;color:#fff;min-height:44px;padding:0 18px">{WA}{t["wa"]}</a>
<a href="checkout.html" class="cart" data-cart-link="{l}" aria-label="{t["cart"]}">{BAG}<span data-cart-count hidden>0</span></a>
</div>
</div>
<div class="sh-mega" id="sm-{l}" hidden><div class="sh-mega-in" data-shop-menu="{l}"><div class="mg"><a class="c" href="shop.html">{t["all"]}</a></div></div>
<div class="sh-mega-foot"><a href="shop.html">{t["all"]} →</a><a href="gifts.html">{t["gifts"]}</a></div></div>
<div class="sh-mobile" id="m-{l}" data-menu hidden>
{lang_toggle(l)}
<details{" open" if cur == "shop" else ""}><summary>{t["shop"]}{CHEV}</summary><div data-shop-menu-m="{l}"><div class="mg"><a class="c" href="shop.html">{t["all"]}</a></div></div></details>
{mob}
<a class="btn" href="https://wa.me/" style="background:#1F7A4D;color:#fff;width:100%;justify-content:center;margin-top:8px">{WA}{t["wa_long"]}</a>
</div>
</header>
'''


def footer(l):
    t = T[l]
    return f'''<footer style="background:#2A1F14;color:#C9B9A0;padding:56px 0 32px;font-size:14px">
<div class="wrap">
<div style="display:flex;flex-wrap:wrap;gap:40px;justify-content:space-between">
<div style="flex:1 1 280px">
<p class="en" style="margin:0;font-size:24px;color:#F6EEDC">GoPrakriti Desi Naturals</p>
<p style="margin:8px 0 0;line-height:1.6">{t["f_about"]}</p>
<p class="sloka" style="margin:16px 0 0;font-size:17px;color:#E9A877">లోకాః సమస్తాః సుఖినో భవంతు</p>
</div>
<div style="display:flex;flex-direction:column;gap:8px"><span style="color:#F6EEDC;font-weight:700">{t["f_shop"]}</span><a href="shop.html" style="color:#C9B9A0">{t["all"]}</a><a href="dosha.html" style="color:#C9B9A0">{t["dosha"]}</a><a href="gifts.html" style="color:#C9B9A0">{t["gifts"]}</a></div>
<div style="display:flex;flex-direction:column;gap:8px"><span style="color:#F6EEDC;font-weight:700">{t["f_more"]}</span><a href="farmers.html" style="color:#C9B9A0">{t["farmers"]}</a><a href="gyaan.html" style="color:#C9B9A0">{t["gyaan"]}</a></div>
<div style="display:flex;flex-direction:column;gap:8px"><span style="color:#F6EEDC;font-weight:700">{t["f_contact"]}</span><span>{t["f_wa"]}</span><span>FSSAI Lic. [number]</span><span>GSTIN [number]</span></div>
</div>
<p style="margin:40px 0 0;border-top:1px solid #4A3B2B;padding-top:20px;font-size:13px">© 2026 GoPrakriti Desi Naturals</p>
</div>
</footer>
'''


LANG_SCRIPT = '''<script>(function(){
var K='gp-lang';
function getL(){try{return localStorage.getItem(K)||'en'}catch(e){return 'en'}}
function apply(l){var d=document.querySelectorAll('[data-lang]');for(var i=0;i<d.length;i++){d[i].hidden=d[i].getAttribute('data-lang')!==l}document.documentElement.lang=l}
function setL(l){try{localStorage.setItem(K,l)}catch(e){}apply(l)}
document.addEventListener('click',function(e){
var t=e.target.closest('[data-set-lang],[data-pick]');if(!t)return;
if(t.hasAttribute('data-set-lang')){setL(t.getAttribute('data-set-lang'));return}
var g=t.closest('[role=radiogroup]');var a=g.querySelector('[aria-checked=true]');
if(a&&a!==t){var s=a.style.cssText;a.style.cssText=t.style.cssText;t.style.cssText=s;a.setAttribute('aria-checked','false');t.setAttribute('aria-checked','true')}
var lbl=t.querySelector('span');var b=t.closest('[data-lang]');
if(lbl&&b){var x=b.querySelectorAll('[data-pay-label]');for(var i=0;i<x.length;i++)x[i].textContent=lbl.textContent}
});
apply(getL());
})();
</script>'''


def page(name, title, desc, cur):
    body = ''
    for l in ('en', 'te'):
        with open(os.path.join(ROOT, 'src', f'{name}.{l}.html'), encoding='utf-8') as f:
            main = f.read().strip()
        hidden = '' if l == 'en' else ' hidden'
        body += f'''<div data-lang="{l}"{hidden}>
<div class="page">
{header(l, cur)}<main>
{main}
</main>
{footer(l)}</div>
</div>

'''
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#2E5A3B">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Marcellus&family=Mulish:wght@400;600;700&family=Noto+Sans+Telugu:wght@400;600;700&family=Tiro+Telugu&display=swap" rel="stylesheet">
<link rel="stylesheet" href="site.css">
</head>
<body>
<!-- Built by tools/build_pages.py from src/{name}.en.html and src/{name}.te.html. Edit those, not this file. -->
{body}{LANG_SCRIPT}
<script src="store.js" defer></script>
</body>
</html>
'''


if __name__ == '__main__':
    for name, title, desc, cur in PAGES:
        with open(os.path.join(ROOT, f'{name}.html'), 'w', encoding='utf-8') as f:
            f.write(page(name, title, desc, cur))
        print('built', name + '.html')
