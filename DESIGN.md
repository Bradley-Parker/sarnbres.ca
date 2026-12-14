# SAR NB RES (`sarnbres.ca`): Design System & Architecture Reference

This file documents the visual tokens, assets, and reusable HTML patterns implemented in `site/assets/styles.css` and `site/assets/site-shell.js`.

---

## 1. Brand Assets

* **Primary Crest (`>= 36px`):** `site/assets/images/sarnbres-logo.webp` (`256x256`) and `site/assets/images/sarnbres-logo-512.webp` (`512x512`). Use WebP in headers, governance cards, and footers so curved bilingual ring lettering renders identically across every device.
* **Favicon & Small Icons (`<= 32px`):** `site/assets/images/sarnbres-icon.svg` (strictly CSP-clean with presentation attributes instead of `<style>` blocks).
* **Self-Hosted Typography:** `site/assets/fonts/` bundles variable `.woff2` files for **Plus Jakarta Sans** (headings) and **Source Sans 3** (body copy), licensed under SIL OFL 1.1 (`site/assets/fonts/OFL-LICENSE.txt`).

---

## 2. Color Tokens (`site/assets/styles.css`)

| CSS Custom Property | Hex | Role |
| :--- | :--- | :--- |
| `--brand-forest-950` | `#0F231A` | Deep Warm Spruce (Hero, footer, headings, ink on gold buttons) |
| `--brand-forest-800` | `#193829` | New Brunswick Pine (Spotlight banners, secondary forest buttons) |
| `--brand-forest-700` | `#25523B` | Boreal Fir (Info borders, pine badges) |
| `--brand-forest-100` | `#E5EFE9` | Soft Pine Tint (Info callouts, training tags) |
| `--brand-gold-400` | `#E5B94C` | Crest Gold (Primary CTA fill with `#0F231A` text, footer top trim) |
| `--brand-gold-300` | `#F0CA67` | Sunlit Gold (Primary CTA hover state) |
| `--brand-gold-100` | `#FBF1D4` | Golden Wash (Active nav highlight, RSC badges, hover wash) |
| `--brand-amber-500` | `#DE7907` | Live-Site Autumn Amber (Header top trim, stat left borders) |
| `--brand-amber-700` | `#9A5004` | Accessible Autumn Amber (Eyebrow labels and text links on warm parchment) |
| `--emergency-bg` | `#8F1D1D` | 9-1-1 Emergency Crimson (Top emergency strip and alert border) |
| `--bg-page` | `#FAF6EE` | Warm Sunlit Parchment (Page canvas) |
| `--bg-surface` | `#FFFFFF` | Card & Header Surface |
| `--bg-subtle` | `#F3EAD6` | Warm Sand (Governance card, PDF download strip) |
| `--border-subtle` | `#DFD2B7` | Sand Hairline (Card dividers and input borders) |
| `--ink-primary` | `#181D19` | Primary Body Copy |
| `--ink-secondary` | `#47524A` | Secondary Body Copy & Dates |

---

## 3. Core Component Patterns

* **Shared Shell:** `<site-header lang="en|fr" current="..." alt-href="..."></site-header>` and `<site-footer lang="en|fr"></site-footer>`.
* **Canva Embeds:** Place Canva's `<iframe>` inside `<div class="canva-embed">...</div>` with zero inline `style` attributes, followed by `<div class="report-pdf-bar">` linking to a local backup PDF in `site/assets/reports/`.
* **FAQ Accordions:** Use native HTML `<details class="faq-item">` and `<summary>` elements (zero JavaScript needed).
* **Contact Form:** `<form id="contact-form" class="form-stack" action="/api/contact" method="post">` enhanced by `site/assets/contact-form.js` and handled server-side by `worker/index.js`.
