# Mugdog – React storefront

React + Vite storefront modelled on the Shopify "Local" theme layout. The running storefront loads products directly from Shopify's Storefront API.

    npm install
    # Add Shopify settings to .env.local (see .env.example)
    npm run dev        # local dev
    npm run build      # production build in dist/

- GitHub Pages deploys automatically from `main` using `.github/workflows/deploy.yml`. Before the first deployment, set the repository Pages source to **GitHub Actions** in Settings → Pages.
- Add the repository variable `SHOPIFY_STORE_DOMAIN` and repository secret `SHOPIFY_STOREFRONT_ACCESS_TOKEN` in Settings → Secrets and variables → Actions so the deployed storefront can load its live catalog. These values are not committed.
- The published site will be at `https://arham993.github.io/mugdog-/`.
- `.env.local` needs `VITE_SHOPIFY_STORE_DOMAIN` and `VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN`.
- Use only a **public Storefront API access token** here. Vite exposes `VITE_` variables in browser code; never put an Admin API token or app secret in this file.
- Products, descriptions, tags, images, availability, prices, and variants are loaded from Shopify, including all product pages. Update products in Shopify to change the storefront catalog.
- Colours / fonts / radius: `src/theme.css` (`:root` tokens at the top).
- Store name, phone, WhatsApp, announcement bar, collections: `src/store.js`.
- The CSV export and `npm run data` script remain available for local data generation, but do not drive the live storefront.
- Collection filters are derived from Shopify product types, tags, and prices (Mugs, Beer Mugs, Tote Bags, Couple, Rakhi, Father's Day, Under ₹299…).
- Cart is saved in localStorage; checkout sends the order to WhatsApp. Shopify checkout/payment processing is not integrated.
