# SAR NB RES (`sarnbres.ca`)

Static bilingual (English / Canadian French) website for **Search and Rescue New Brunswick / Recherche et Sauvetage Nouveau-Brunswick** (**NBGSARA Inc. / ARSSNB Inc.**).

* **Zero build process:** Plain HTML, CSS, and vanilla JavaScript inside `site/`.
* **Cloudflare Workers deployment:** `wrangler.jsonc` serves static files from `site/` directly at the edge and routes `/api/*` to `worker/index.js`.
* **Strict security & portability:** Clean `_headers` CSP (no inline scripts or styles) and `_redirects` rules for legacy WordPress and external links.

---

## Repository Structure

* `site/` : Published static root (English pages at `/`, French pages under `/fr/`, shared assets under `/assets/`, plus `_headers` and `_redirects`).
* `worker/` : Cloudflare Worker API (`GET /api/health` and `POST /api/contact`).
* `wrangler.jsonc` : Cloudflare Workers configuration pointing `assets.directory` at `./site`.
* `_templates/` : Copy-paste starter HTML templates for new pages and annual reports (not deployed).
* `DEPLOYMENT.md` : Step-by-step instructions to connect GitHub to Cloudflare Workers, Turnstile, and email delivery.
* `DESIGN.md` : Colour tokens, typography, logo rules, and component classes.
* `AGENTS.md` : Writing style guide, bilingual parity rules, and CSP rules for maintainers and AI tools.

---

## Preview Locally

You can preview all static HTML pages with Python (no Node or build tools needed):

```bash
python3 -m http.server -d site 8000
```

Then open `http://localhost:8000` in your browser. To test `/api/health` and `/api/contact` locally with Cloudflare's runtime, run:

```bash
npx wrangler dev
```

---

## Adding or Editing Pages

1. Copy the matching English and French starter file from `_templates/` into `site/` and `site/fr/` (keep both languages in sync).
2. Write plain, warm, direct copy at a middle-to-high-school reading level, and avoid em-dashes (see `AGENTS.md`).
3. Keep all styles inside `site/assets/styles.css` (do not add `style="..."` attributes or inline `<script>` tags).
4. Add any new public pages to `site/sitemap.xml` and update `site/_redirects` if moving an existing URL.
