# Launch plan — what Akash does when he wakes up

Sahmati is already live: https://codewithpanda28.github.io/sahmati/
Nothing is sent, no payment link is live, no money has changed hands. This file is the order
of operations from here.

---

## The honest math first

$1,000,000 ≈ **₹8.8 crore**. Between midnight and morning, from zero audience, zero ad budget,
zero payment rails and one person:

- At ₹2,999/site → **29,343 paying sites**. At a *very good* cold-outreach rate of 2%
  (1 sale per 50 DMs), that is 1.47 million conversations. Not happening in one night — or one year, at that volume.
- At ₹14,999 done-for-you → **5,870 clients**.
- At ₹1,00,000 agency projects → **880 clients**.

So: **$1M by morning is not a real target** and nobody who tells you otherwise is being straight
with you. What *is* real:

| Target | What it takes | Probability |
|---|---|---|
| First ₹10k–20k in week 1 | 1–2 done-for-you setups (₹14,999 each) | high, if outreach starts today |
| ₹1L/month by month 2–3 | 20–30 Pro sites + 2 agency packs | possible with daily outreach |
| ₹25L–1Cr ARR over 12–18 months | agency channel + 300+ sites + 2 hires | a real business, not a night |
| $1M in one night | n/a | not a thing |

Everyone selling you "1M overnight" is selling a course. The numbers above are the actual
shape of the game.

---

## Hour 0–1: make it real (mandatory before any outreach)

1. Replace placeholders (see `DEPLOY.md` step 0): email + domain. If you buy `sahmati.in`
   today, use it; if not, the GitHub Pages URL works fine for now.
2. Send yourself a test from Studio: fill your details → **Print / Save PDF** the readiness report
   → confirm the notice looks right in English + Hindi.
3. Open the live site on your phone:
   - banner shows → "Necessary only" → reload → banner gone, analytics badge says LOAD NAHI HUI ✓
   - "Privacy settings" → "Accept all" → reload → LOADED ✓
4. Deploy the log worker (`DEPLOY.md` §4) — 5 minutes, free tier. It makes the ₹2,999 offer real.
5. Record a **90-second phone-screen video**: open the live site → tap Necessary only → show
   analytics stays blocked → open Studio → show notice in Hindi → show the PDF report.
   That video is the whole sales deck. Put it in WhatsApp status, LinkedIn, YouTube Shorts.

---

## Hour 1–3: first 30 leads (pick 2 verticals, not all)

Fastest to close in India (forms + money + reputation risk):

1. **Clinics / dental / diagnostic labs** — "patient form + WhatsApp"
2. **Coaching institutes** — "enquiry form + phone numbers, parents"

How to find them in 20 minutes (do it in a notebook / Google Sheet):

- Google Maps: `dentist in <your city>`, `coaching classes in <city>`, `gym in <city>`,
  `real estate agent in <city>`.
- Take businesses that (a) have a website, (b) have an enquiry form or WhatsApp button.
- Column to fill: name, site, phone/WhatsApp, vertical, **what you spotted** (GA present?
  "We use cookies" only? no notice? consent banner present but no reject?).
- 30 leads, 10 per vertical max. **No scraping tools** — just Maps + their public site.

Then run `OUTREACH.md` §5 (the free check) for the first 10 leads, and send §1A to 20–30.
Do not batch-blast. 20 personalised DMs in an hour beats 200 copy-paste ones every time.

---

## Day 1–7: the funnel

| Step | Volume/day | Expected |
|---|---|---|
| Free checks (report PDFs sent) | 10 | 3–4 replies |
| Personalised DMs/emails | 25 | 1–2 calls booked |
| Calls / voice notes | 2 | 1 sale per 2–3 calls |
| **Revenue** | | ₹2,999–₹15,000/day by day 4–5 |

Two offers only:

- **₹2,999/yr Pro** — hosted consent log + install on 1 site + notice updates.
- **₹14,999 done-for-you** — 5 sites' setup, audit call, install, report with their branding.
  (This is the one that pays this week. Push it first.)

Payment: UPI + GST invoice today. Add a Razorpay payment link as soon as KYC clears.

---

## Week 2: channels that don't need cold DMs

1. **Agency reseller** (`OUTREACH.md` §4) — 10 agencies → 100 client sites. One agency pack
   (₹19,999) equals 6.5 Pro sales for a third of the work.
2. **SEO** — the checklist article is live (`blog/dpdp-website-checklist.html`). Write 2 more:
   - "DPDP consent banner WordPress me kaise lagayein" (with screenshots)
   - "DPDP Rules 2025: 12-month / 18-month deadlines — kis pe kab lagu"
   Submit sitemap in Google Search Console, add the site to Bing Webmaster Tools.
3. **IndiaMART / JustDial-free? No.** Skip marketplaces; instead post the free check offer in
   2–3 local business WhatsApp/Facebook groups where you're already a member (read group rules first).
4. **Product Hunt / Show HN / r/IndiaSpeaks / r/india** — use §3A; post as a free tool with the
   honest "what it isn't" note. These bring traffic, not paying customers directly, but the
   backlinks help SEO.
5. **YouTube Short**: the 90-second screen recording above, titled "Aapki website par ye legally
   required hai (DPDP)".

---

## Week 3–4: turn it into a real business

- Add a paid self-serve checkout (Razorpay Payment Page / Cashfree) and move the pricing CTAs
  from `mailto:` to the payment link.
- Add testimonials only after real customers exist (with permission), never before.
- The **agency console is already built**: `agency.html` — client list with scores, kit per client,
  white-label monthly PDF report. What's still missing for the paid agency pack is a server-side
  consent count per client (Worker per client or one Worker with a `site` field).
- Price test: raise Pro to ₹3,999 for new customers; measure conversion for 2 weeks.

---

## What to measure weekly

- outreach sent, replies, calls, sales, ₹ collected
- % of landing visitors who open Studio
- Studio → downloaded snippet → actually installed (ask on the call; no tracking by design)

The only number that matters at the start: **how many free checks you sent today.**

---

## Files

- `marketing/POSITIONING.md` — ICP, message, objections
- `marketing/OUTREACH.md` — scripts (**drafts, not sent**), agency pitch, lead method
- `marketing/DEPLOY.md` — domains, payments, worker, pre-launch checklist
- `marketing/audit-offer.html` — print-ready one-pager for the ₹14,999 audit offer
- `marketing/LEGAL-NOTES.md` — what maps to which DPDP requirement + sources
