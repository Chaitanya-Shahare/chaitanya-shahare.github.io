---
published: false
---
# Add a product page

Each product lives in its own folder and appears at `chaitanyashahare.com/<product>/`. It keeps its own look. This site is served by GitHub Pages from the **`hugoSite`** branch, so open pull requests against `hugoSite`. `main` is an old template and isn't published.

1. **Set the address in the product's kit:** `https://chaitanyashahare.com/<product>`, with no slash at the end. That is `url` in `site/app.mjs` or `siteUrl` in `config/product.json`, depending on the kit.
2. **Build the kit:** `node site/build.mjs`
3. **Bring it in, from a new branch of this repository:** `node _tools/add-product.mjs <product> <path to the kit>/site/dist`
4. **Look at it:** `python3 -m http.server 4173`, then open `http://localhost:4173/<product>/` at phone and desktop widths.
5. **Open a pull request against `hugoSite`.** Merging it publishes the page. GitHub Pages has no pull request previews, so put screenshots in the pull request.

Step 3 moves links and pictures under `/<product>/`, labels links to draft pages, and stops if a link is broken, a stand-in address is left, or a draft page isn't hidden from search. The home page and guides can be open to search before the legal pages are approved. Any static page works if it has an `index.html` and a canonical link.

To update a page, repeat steps 2 to 5. Don't edit the files in `<product>/` by hand: they are replaced each time.

## When a product is ready for the public

1. Fill in the kit's gaps and read its legal pages.
2. Run `node site/build.mjs --publish`, then step 3 with `--live` at the end. Both stop if anything is still a draft.
3. Check that the `Sitemap:` line step 3 prints is in `robots.txt`.

## Addresses for the app

| Page | Address |
|---|---|
| Home | `https://chaitanyashahare.com/<product>/` |
| Privacy | `https://chaitanyashahare.com/<product>/privacy/` |
| Terms | `https://chaitanyashahare.com/<product>/terms/` |
| Support | `https://chaitanyashahare.com/<product>/support/` |

Keep the slash at the end. Don't rename a folder after an app ships, because the app links to it.

## Limits

- `404.html` and `robots.txt` only work at the top of the site, so a product's own copies are left out.
- Every product shares one web address, so they also share cookies and browser storage with the home page, which uses PostHog. The product pages count visits in the same PostHog project, but without cookies or storage (`site/analytics.mjs` in each kit). A product's privacy page should describe its own pages, not the whole site.
- Hidden from search still means anyone with the link can open the page, and this repository is public.
