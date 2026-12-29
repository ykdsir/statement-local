# Maintenance

Statement Local is a static Vite app. Landing pages, sitemap entries, and prerendered HTML all come from `src/data/landingPages.ts`.

## Add a bank or format landing page

1. Open `src/data/landingPages.ts`.
2. Add one `LandingPage` object to `LANDING_PAGES` with a unique `path`, `title`, `description`, download or conversion `steps`, layout `notes`, and `faq` items.
3. Use `/banks/<name>-statement-to-csv` for banks and `/convert/<slug>` for formats.
4. Run `npm run generate:seo` to rewrite `public/sitemap.xml` from the same config.
5. Run `npm test` and `npm run build`. The build prerenders a static HTML file for every path in the config, including unique title, meta description, canonical tag, and FAQ JSON-LD.

Routes in `src/App.tsx`, the footer directory, and the home-page directory all read `LANDING_PAGES`, so no extra route list is required.

## Add a synthetic PDF regression case

1. Add a generator in `src/lib/samples.ts`, or build a fixture PDF in the test with `pdf-lib`.
2. Cover the new layout in `src/lib/samples.test.ts` or `src/lib/parseStatement.test.ts`.
3. Include both a clean running-balance case and a mismatched case when the layout has balances.
4. Run:

```bash
npm test
npm run build
```

## Configure the public site URL

`VITE_BASE_PATH` defaults to `/`. `VITE_SITE_URL` defaults to `https://statement-local.apps.grok.bot`.

For a GitHub Pages project site:

```bash
VITE_BASE_PATH=/statement-local/ VITE_SITE_URL=https://ykdsir.github.io/statement-local npm run build
```

These values control Vite `base`, client routing, canonical URLs, Open Graph tags, `sitemap.xml`, and `robots.txt`. The production build also writes `dist/404.html` from `dist/index.html` so GitHub Pages can serve unknown paths.

## Deploy to GitHub Pages

1. Push the repository to GitHub and enable Pages with GitHub Actions as the source.
2. The workflow in `.github/workflows/deploy-pages.yml` runs on pushes to `main` and on `workflow_dispatch`.
3. It builds with `VITE_BASE_PATH="/${{ github.event.repository.name }}/"` and `VITE_SITE_URL="https://${{ github.repository_owner }}.github.io/${{ github.event.repository.name }}"`.
4. After deploy, confirm each landing page returns HTTP 200 and that `sitemap.xml` uses the GitHub Pages URLs.

## Deploy `dist/` to Cloudflare Pages

`*.apps.grok.bot` sends `x-robots-tag: noindex`, so Google indexing needs a separate host such as Cloudflare Pages plus a custom domain.

1. Run `npm run build`.
2. In Cloudflare Pages, create a project from this repository or upload the `dist/` folder.
3. Set the build command to `npm run build` and the output directory to `dist`.
4. Attach the custom domain and confirm `https://<domain>/sitemap.xml` lists every landing page.
5. Submit that sitemap in Google Search Console.

The prerender step writes `dist/index.html` and `dist/<route>/index.html`, so Cloudflare Pages can serve each landing page as static HTML.

## Plug in checkout

Pro is a one-time $9 license for batch merge and `.xlsx` export.

1. After the merchant account is approved, create a Paddle or Creem checkout link for the $9 product.
2. Set `VITE_PRO_CHECKOUT_URL` to that `https://` URL in the host’s build environment.
3. Rebuild. The Pro modal primary button then opens the checkout URL directly.
4. Leave `VITE_PRO_CHECKOUT_URL` unset until checkout is ready. The modal stays honest: “One-time $9 launch offer — checkout link pending setup”, with the local preview key `STMT-LOCAL-PRO-PREVIEW`.

Do not add card inputs to this app. Payment stays on the provider’s checkout page.

## Optional analytics

Set `VITE_ANALYTICS_SCRIPT` to an `https://` script URL, such as the Cloudflare Web Analytics beacon URL, then rebuild. When the variable is unset, no analytics script is loaded. Export actions dispatch a `statement-local:analytics` browser event that a loaded analytics script can observe. Do not send statement contents or account numbers.
