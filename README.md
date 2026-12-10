# Mugdog – React storefront

React + Vite client-preview storefront modelled on the Shopify "Local" theme layout. The GitHub Pages preview is a separate static site: it does not publish to Shopify or modify the Shopify store.

    npm install
    npm run dev        # local dev
    npm run build      # production build in dist/

- GitHub Pages deploys automatically from `main` using `.github/workflows/deploy.yml`. Before the first deployment, set the repository Pages source to **GitHub Actions** in Settings → Pages.
- The Pages preview uses the bundled catalog in `src/data/products.json`, so it needs no Shopify credentials or API access. It shows the exported product data and is intended for client review.
- GitHub Pages is configured to publish at `https://mugdog.in/` using `public/CNAME`. Configure the domain's DNS to point to GitHub Pages in your DNS provider, and set the repository Pages source to **GitHub Actions**.
- To load live product data during local development, set `VITE_SHOPIFY_STORE_DOMAIN` to the Shopify `.myshopify.com` domain and `VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN` in `.env.local` (see `.env.example`). The public website domain `mugdog.in` is configured with the hosting provider, not as the Shopify API domain. This is read-only Storefront API access; never use an Admin API token or app secret.
- Products, descriptions, tags, images, availability, prices, and variants load from Shopify locally only when those settings are present. Without them, the app uses the bundled catalog.
- Colours / fonts / radius: `src/theme.css` (`:root` tokens at the top).
- Store name, phone, WhatsApp, announcement bar, collections: `src/store.js`.
- The CSV export and `npm run data` script remain available for updating the bundled preview catalog.
- Collection filters are derived from product types, tags, and prices (Mugs, Beer Mugs, Tote Bags, Couple, Rakhi, Father's Day, Under ₹299…).
- Cart is saved in localStorage; checkout sends the order to WhatsApp. Shopify checkout/payment processing is not integrated.
