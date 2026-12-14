# Maintainer & AI Agent Instructions (`sarnbres.ca`)

Follow these rules whenever editing, translating, or adding pages in this repository.

---

## 1. Core Technical Rules

* **Zero Build Step:** All deployed website files live inside `site/`. Never add npm packages, Webpack, Vite, Hugo, Jekyll, Tailwind CDN scripts, or build tools that compile HTML. Every `.html` file in `site/` must work when served directly as static files.
* **Strict CSP (`site/_headers`):**
  * **Zero** inline `<script>` tags inside `.html` files. External scripts come only from `/assets/*.js` (or `https://challenges.cloudflare.com/turnstile/v0/api.js` on contact pages).
  * **Zero** inline `style="..."` attributes in `.html`, `.js`, or `.svg` files.
  * **Zero** inline `on*=` event handlers (`onclick`, `onload`, etc.).
  * **Zero** `<style>` blocks inside `.svg` files (`site/assets/images/*.svg` must use presentation attributes like `fill`, `stroke`, and `font-family`).
  * For Canva embeds, place the `<iframe>` inside `<div class="canva-embed">...</div>` and strip Canva's inline `style` wrapper.
* **Shared Header & Footer:** Use `<site-header lang="en|fr" current="..." alt-href="..."></site-header>` and `<site-footer lang="en|fr"></site-footer>` (defined in `site/assets/site-shell.js`), always keeping a compact `<noscript>` fallback `<nav>` right after `<site-header>`.

---

## 2. Bilingual Parity & URL Rules

Every public page must exist in both English and Canadian French with matching `<link rel="alternate" hreflang="...">` tags and reciprocal `alt-href` switchers:

| Section | English Canonical | French Canonical |
| :--- | :--- | :--- |
| Home | `/` (`site/index.html`) | `/fr/` (`site/fr/index.html`) |
| Teams | `/teams/` | `/fr/equipes/` |
| Join | `/join/` | `/fr/rejoindre/` |
| Activation | `/activation/` | `/fr/activation/` |
| News & Reports | `/news/` | `/fr/nouvelles/` |
| Annual Reviews & Posts | `/news/<slug>/` | `/fr/nouvelles/<slug>/` |
| Support | `/support/` | `/fr/soutenir/` |
| Contact | `/contact/` | `/fr/contact/` |

* Never use country flag emojis (`🇬🇧` / `🇫🇷`) in language switchers; use clean `Français` / `English` labels.
* Never remove existing `301` redirect rules from `site/_redirects` (`/joindre`, `/lost/`, `/fr/accueil/`, `/news/YYYY/MM/DD/...`).
* Use `SAR NB RES` as the primary public name and note the legal entity (`New Brunswick Ground Search and Rescue Association Inc. (NBGSARA)` in English, `Association de recherche et de sauvetage au sol du Nouveau-Brunswick Inc. (ARSSNB)` in French) in governance, support, contact, and footer copy.

---

## 3. Logo Asset Rule

* **Primary brand marks (`>= 36px`):** Use `/assets/images/sarnbres-logo.webp` (`256x256`) or `sarnbres-logo-512.webp` (`512x512`).
* **Small icons & favicons (`<= 32px`):** Use `/assets/images/sarnbres-icon.svg`.

---

## 4. Voice, Tone & Editorial Style Guide

* **Target Reader:** Anyone from an 18-year-old student recruit to a 55-year-old retired teacher or tradesperson.
* **Tone:** Warm, clear, direct, and practical, like a well-written Canadian community newspaper or a Parks Canada visitor guide.
* **Reading Level:** Middle and high school. Keep sentences short, active, and conversational.
* **Punctuation Rule:** Avoid em-dashes. Use periods to split long thoughts, or use commas, colons, or parentheses instead.
* **Plain Language:** Replace stiff words ("utilize", "statutory mandate", "in times of crisis", "leverage") with everyday phrasing ("use", "role", "during emergencies", "rely on").
* **French Parity:** Write natural, welcoming Canadian French at the same reading level. Avoid em-dashes in French copy too.
