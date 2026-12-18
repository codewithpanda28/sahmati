# Deploy Sahmati

It's a static site. Any static host works. Total time: ~10 minutes.

## 0. What Akash needs to replace (3 placeholders)

Search the repo for these and replace before charging anyone money:

| Placeholder | Where | Replace with |
|---|---|---|
| `hello@sahmati.in` | `index.html`, `privacy.html`, `blog/dpdp-website-checklist.html`, `marketing/audit-offer.html` | the email that actually receives mail |
| `https://sahmati.in` | `index.html` (`og:image`), `sitemap.xml`, `robots.txt`, `privacy.html`, `blog/...` | real domain (or the GitHub Pages URL) |
| `data-site="Sahmati demo"` widget snippet | `index.html` | leave as is (it's the demo) |

One command to check what is left:

```bash
grep -rn "sahmati.in" --include="*.html" --include="*.xml" --include="*.txt" .
```

## 1. Live right now (already done at 13:50 IST)

GitHub Pages was enabled on the repo → **https://codewithpanda28.github.io/sahmati/**

To redeploy after edits:

```bash
cd sahmati
git add -A && git commit -m "update" && git push
```

Pages rebuilds in ~1 minute.

## 2. Custom domain (recommended, ₹700–900/year)

1. Buy `sahmati.in` (or `.co.in`, `.app`, `getsa...`) — GoDaddy / Namecheap / BigRock / Cloudflare Registrar.
2. Add a file `CNAME` in the repo root containing only the domain, e.g. `sahmati.in`.
3. At the DNS provider:
   - `A` records → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` for `www` → `codewithpanda28.github.io`
4. GitHub → repo Settings → Pages → Custom domain → enter the domain → tick Enforce HTTPS.
5. Replace `sahmati.in` in meta/sitemap/robots with your domain.

## 3. Alternative hosts (same files)

- **Cloudflare Pages:** connect the repo, build command empty, output directory `/`. Free, faster in India, gives analytics.
- **Netlify:** drag the `sahmati/` folder into app.netlify.com/drop.

## 4. Hosted consent log (this is the paid "Pro" feature)

```bash
cd sahmati/worker
wrangler login
wrangler kv namespace create CONSENT      # copy the id into wrangler.toml
wrangler secret put ADMIN_KEY             # pick a long random string
wrangler deploy
```

`wrangler.toml`:

```toml
name = "sahmati-consent-log"
main = "log-worker.js"
compatibility_date = "2026-01-01"

[[kv_namespaces]]
binding = "CONSENT"
id = "<paste id here>"
```

Then in the Studio → step 3 → *Consent log endpoint* → paste `https://<worker>.workers.dev/log`.

- Export records: `GET https://<worker>.workers.dev/export?key=<ADMIN_KEY>` → CSV
- Count: `GET https://<worker>.workers.dev/count?key=<ADMIN_KEY>`

**Per-client:** deploy one worker per client (free tier allows many), or add a `site` field check.

## 5. Payments (pick one when you have your first "yes")

Options that work for an Indian LLP with GST without heavy onboarding:

1. **UPI + invoice** (works today, zero setup): send a GST invoice with UPI ID + bank details; collect via UPI; mark paid manually.
2. **Razorpay Payment Page / Payment Link** (2–3 days KYC): create a ₹2,999 / ₹14,999 payment link, paste it into the pricing buttons when ready.
3. **Instamojo / Cashfree** similar.

Once a link exists, replace the two `mailto:` CTAs in `index.html#pricing` with the payment link. Keep the mailto as fallback.

## 6. Analytics (optional, after the consent widget is live)

Irony check: Sahmati's own site currently runs **no analytics at all** — that is deliberate, and a good story ("our own site tracks nothing until you say yes"). If you add GA4/Plausible later, gate it the same way:

```html
<script type="text/sahmati" data-purpose="analytics" src="/analytics.js"></script>
```

and enable `analytics` in the site's own widget config.

## 7. Pre-launch checklist

- [ ] Replace email + domain placeholders
- [ ] `node --test test/core.test.js` → 12 pass
- [ ] `node --test test/browser.test.mjs` → 8 pass
- [ ] Open the live site on a phone, tap "Necessary only", reload → banner must not come back
- [ ] Tap "Privacy settings" → "Accept all" → reload → analytics badge says LOADED
- [ ] Click "Download notice.html" from Studio → reads correctly in English and Hindi
- [ ] Deploy the log worker and confirm `POST /log` returns `{ok:true}`
