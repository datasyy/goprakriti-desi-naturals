# GoPrakriti Desi Naturals – website

Bilingual (English / తెలుగు) website for GoPrakriti Desi Naturals: farm-direct natural products, sold online and on WhatsApp.

## Pages
- `index.html` – home page
- `product.html` – product page (A2 Bilona Ghee)
- `checkout.html` – cart and checkout (demo, no real payments yet)

Every page opens in English; the English / తెలుగు switch in the header changes the language and remembers the choice.

## Deploy
Static site, no build step. Netlify publishes the repository root (see `netlify.toml`).

## Before going live
- Replace placeholders such as `[₹ price]`, `[Farmer name]`, `[number]` with real details.
- Add the WhatsApp number to the `https://wa.me/` links.
- Replace striped photo placeholders with real product and farm photos.

## Pages and editing
Each page (Home, Shop, Shop by dosha, Our farmers, Prakriti gyaan, Festival gifts, product, checkout) is built from
`src/<page>.en.html` and `src/<page>.te.html` with one shared header, Shop menu and footer:

    python3 tools/build_pages.py

Edit `src/`, then run the builder; do not edit the built `.html` files. Styles are in `site.css`.
The Shop menu groups, categories, farmers (only those who agreed to be shown) and gift boxes (a category with "gift"
in its name) come live from DATASYY (Digital Book → Stock → Categories → Menu group; Farmers tab).
