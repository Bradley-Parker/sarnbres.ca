# Deploying `sarnbres.ca` on Cloudflare Workers

This repository uses **Cloudflare Workers with Static Assets** (`wrangler.jsonc` + `worker/index.js` + `site/`). There is no static site generator or npm build step required. Static pages in `site/` are served directly from Cloudflare's edge cache for free (`\$0/month`, unlimited static requests), while `/api/*` requests run `worker/index.js` for the contact form and health checks.

---

## 1. Connect GitHub to Cloudflare Workers (Live & PR Previews)

1. Sign in to the [Cloudflare Dashboard](https://dash.cloudflare.com/) and go to **Compute (Workers & Pages) -> Workers & Pages**.
2. Click **Create** (or **Create application**) -> **Import a repository** (under **Workers**).
3. Connect GitHub and select `Bradley-Parker/sarnbres.ca`.
4. Confirm these project settings carefully:
   * **Project / Worker Name:** `sarnbres-ca` *(must match `"name": "sarnbres-ca"` in `wrangler.jsonc` so branch and PR preview builds match)*
   * **Production branch:** `main`
   * **Build command:** *(leave empty)*
   * **Deploy command:** `npx wrangler deploy` *(Cloudflare default)*
   * **Root directory:** *(leave empty / repository root)*
5. Click **Save and Deploy**.

Once deployed, Cloudflare gives you a `*.workers.dev` URL right away, plus an automatic preview URL for every branch or pull request you open on GitHub.

---

## 2. Configure Cloudflare Turnstile (Anti-Spam)

1. In the Cloudflare Dashboard, open **Turnstile** -> **Add Widget**.
2. Name it `sarnbres.ca Contact Form` and add hostnames:
   * `sarnbres.ca`
   * `*.workers.dev` (for testing PR previews)
3. Copy the **Site Key** and **Secret Key**.
4. In your Worker project (**Settings -> Variables and Secrets**), add an encrypted **Secret**:
   * `TURNSTILE_SECRET_KEY` = *(your Turnstile Secret Key)*
5. Add the public Turnstile widget and script tag to both `site/contact/index.html` and `site/fr/contact/index.html`:
   ```html
   <div class="cf-turnstile" data-sitekey="YOUR_PUBLIC_SITE_KEY"></div>
   <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
   ```
   *(The `site/_headers` CSP already allows `https://challenges.cloudflare.com` for both scripts and frames.)*

---

## 3. Configure the Contact Form Mailer (`worker/index.js`)

Until an email channel is enabled, submitting `/api/contact` returns HTTP `503` with a friendly notice so previews never crash. Choose **Option A** or **Option B** below.

### Option A: Native Cloudflare Email Sending (Recommended, `\$0/month`)

Because this site runs as a single Cloudflare Worker, the `send_email` binding attaches directly to `worker/index.js` with zero third-party vendor accounts or API keys. Sending to pre-verified board or team addresses is free on the Workers Free plan.

1. **Verify your recipient inbox:**
   * Go to **Compute (Workers & Pages) -> Email Service -> Email Routing -> Destination Addresses**.
   * Add your target association inbox (for example, `info@sarnbres.ca` or a board inbox) and click the verification link Cloudflare emails you.
2. **Onboard a sending domain:**
   * Go to **Compute (Workers & Pages) -> Email Service -> Email Sending -> Add Domain**.
   * Recommended: use a dedicated subdomain such as `mail.sarnbres.ca` so Cloudflare creates SPF/DKIM records there without touching the MX records on your main `@sarnbres.ca` email accounts.
3. **Enable the binding in `wrangler.jsonc`:**
   * Uncomment the `"send_email"` block in `wrangler.jsonc`:
     ```jsonc
     "send_email": [
       {
         "name": "CONTACT_EMAIL"
       }
     ]
     ```
4. **Add Environment Variables in Cloudflare Worker Settings -> Variables and Secrets:**
   * `CONTACT_FROM_EMAIL` = `noreply@mail.sarnbres.ca` *(must match your onboarded sending domain)*
   * `CONTACT_TO_EMAIL` = `info@sarnbres.ca` *(must be verified in Destination Addresses on the Free plan)*

### Option B: Resend API (Alternative, `\$0/month` starter tier)

Choose Option B if you want confirmation receipts emailed back to visitors on the free tier, or if you prefer not to onboard a Cloudflare Email Sending domain.

1. Verify `mail.sarnbres.ca` inside [Resend](https://resend.com/) and generate an API key.
2. In Cloudflare Worker **Settings -> Variables and Secrets**, add:
   * `RESEND_API_KEY` *(Secret)*
   * `CONTACT_FROM_EMAIL` = `noreply@mail.sarnbres.ca` *(Variable)*
   * `CONTACT_TO_EMAIL` = `info@sarnbres.ca` *(Variable)*

`worker/index.js` detects `RESEND_API_KEY` automatically when `CONTACT_EMAIL` is not bound.

---

## 4. Verify the Live Preview Deployment

After deploying, test these checks against your `*.workers.dev` preview URL:

1. **Health endpoint:** Open `/api/health` in your browser and confirm HTTP `200`:
   ```json
   {
     "ok": true,
     "service": "sarnbres-ca",
     "turnstileConfigured": true,
     "mailer": "cloudflare-email"
   }
   ```
2. **Legacy redirects (`site/_redirects`):**
   * `/joindre` redirects (`301`) to `/fr/rejoindre/`
   * `/lost/` redirects (`301`) to `/activation/`
   * `/fr/accueil/` redirects (`301`) to `/fr/`
   * `/news/2026/10/18/2025-year-in-review/` redirects (`301`) to `/news/2025-year-in-review/`
3. **Strict CSP headers (`site/_headers`):**
   * Open browser DevTools -> Console on `/`, `/fr/`, `/contact/`, and `/news/2025-year-in-review/` and verify zero CSP errors.
   * Run `curl -I https://YOUR-PREVIEW-URL/` and confirm `Content-Security-Policy` and `Strict-Transport-Security` headers are present.
4. **Contact form test:** Submit a test inquiry on `/contact/` and `/fr/contact/` and verify delivery to `CONTACT_TO_EMAIL` with `Reply-To` set to the sender's email.

---

## 5. Production Cutover (`sarnbres.ca`)

Keep your WordPress site live until all content is migrated and verified on the preview URL. When ready to cut over:

1. Make sure `sarnbres.ca` uses Cloudflare DNS nameservers.
2. In your Cloudflare Worker -> **Settings -> Domains & Routes**, click **Add -> Custom Domain** and add:
   * `sarnbres.ca`
   * `www.sarnbres.ca` *(optional: add a Cloudflare Bulk Redirect or Page Rule from `www.sarnbres.ca/*` to `https://sarnbres.ca/$1`)*
3. Cloudflare automatically provisions TLS certificates and updates DNS records in your zone.
4. Test `https://sarnbres.ca/`, `https://sarnbres.ca/fr/`, `https://sarnbres.ca/join`, and `https://sarnbres.ca/joindre` right after cutover.
