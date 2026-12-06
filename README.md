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
