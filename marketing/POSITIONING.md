# Positioning — Sahmati

## One line

> **Sahmati** gives an Indian website a DPDP-ready consent banner, a bilingual privacy notice
> and a consent log in 5 minutes — one script, no signup, no server, nothing tracked.

## The wedge (why this can sell in India, now)

1. **Deadline-driven demand.** DPDP Act 2023 is in force and the DPDP Rules 2025 phase in
   obligations through 2026–27. Compliance is not a "nice to have" — it is a legal duty with
   penalties that go up to ₹50 crore. Deadline-driven demand is the easiest demand to sell into.
2. **The incumbents are priced for Europe.** CookieYes, Termly, Cookiebot, OneTrust are USD-priced,
   cookie-centric and English-only. None of them generates a Hindi notice with Indian legal
   items (grievance officer, Data Protection Board of India, Section 5 notice items).
3. **The small Indian business has nothing.** Most SMB sites run on WordPress/Wix/Shopify with
   either no banner, or a broken "We use cookies" line. A ₹2,999 one-time fee is an easy yes;
   a ₹30,000/year enterprise tool is not.
4. **Agencies have many sites each.** One agency that installs it on 20 client sites is worth
   20 subscriptions. Agencies are the fastest channel (see `OUTREACH.md` §5).

## Who it's for (ICP)

**Primary — "the site that collects leads":**

| Segment | Examples | Why they'll pay |
|---|---|---|
| Clinics & dentists | single-doctor clinics, diagnostic labs | patient enquiry forms + WhatsApp; reputation risk |
| Coaching institutes | NEET/JEE/UPSC coaching | career/education data, parents, forms + phone numbers |
| D2C & local retail | boutiques, gyms, pharmacies, restaurants with ordering | UPI payments + customer data |
| Real-estate agents & builders | brokers, small builders | "lead forms" are the whole business |
| B2B SMBs | manufacturers, traders, exporters | enquiry forms + GST invoice |

**Secondary — the buyer with a budget and many sites:**

- Web design / SEO / digital-marketing **agencies** in India (reseller: install for clients, charge ₹5,000–15,000 each)
- Startup founders / SaaS builders (often already have a lawyer-reviewed policy; they want the
  consent banner pasted into the product, not a consultant)

**Who is NOT the buyer:**

- Big enterprises (they have procurement, M&A lawyers, OneTrust)
- Sites that only do SEO without any forms/tracking (no data → nothing to sell, and ethically don't
  scare them)
- Anyone under ₹1,00,000/month revenue is still a lead — just sell at the Free/Very-cheap tier or
  through agency resale.

## What we sell (the ladder)

| Rung | Offer | Price | Effort |
|---|---|---|---|
| Free | Widget + Studio, self-serve | ₹0 | 0 |
| Pro | Hosted consent log + install + notice updates | ₹2,999/yr/site | ~30 min |
| Done-for-you / Audit | "DPDP website audit + fix" — we install, generate notice, check scripts, handover report | ₹14,999 (5 sites) | ~3–4 h |
| Agency partner | 10-site pack + white-label report | ₹39,999/yr | ~1 day, recurring |

The **₹14,999 done-for-you** is the fastest revenue: it doesn't need a payment gateway, works
through UPI + GST invoice, and can be delivered tonight with the files in this repo.

## The message (use these exact lines)

- **Hook (short, for WhatsApp/LinkedIn):** "Aapki website par privacy notice + consent banner hai? DPDP Rules 2025 ke baad ye legally required hai. 5 minute me laga deta hoon — free tool hai."
- **Proof (demo):** https://codewithpanda28.github.io/sahmati/ — "Banner par 'Necessary only' dabao, reload karo. Analytics script load nahi hogi."
- **Differentiators (say them in this order):**
  1. Hindi + English notice — "Google Translate wala nahi, proper दोनों भाषा वाला."
  2. Reject button is the same size as Accept — "Koi dark pattern nahi."
  3. Runs in the browser — "Aapka data kahin nahi jaata."
  4. Consent log — "Audit ke time proof dikha sakte ho."
  5. Price — "₹2,999/saal, ya ek baar ₹14,999 me hum laga denge."

## Objection handling (truthful — no overclaiming)

| Objection | Response |
|---|---|
| "Kya DPDP mere pe lagu hota hai?" | "Agar aapki site par ek bhi form / WhatsApp / analytics hai jo personal data leta hai, to haan — personal data ka matlab hi phone number, naam, email hai." |
| "Meri site chhoti hai, koi dekhne wala nahi." | "Notice ki demand customer ke dekhne pe nahi, law ke lagu hone pe hai. Aur aapki site par form hai to aap data handle kar rahe ho." |
| "Already cookie banner hai." | "Wo 'We use cookies' wala banner hai, notice nahi. Usme Section 5 ke 4 items nahi hain, aur analytics consent se pehle hi chal raha hoga. 5 min me check kar deta hoon." |
| "Legal notice lawyer se banwana chahiye." | "Sahi baat hai. Ye template hai, lawyer ki jagah nahi. Aap lawyer ko review ke liye bhej do — notice me sab sections already hain, unka time bachega." |
| "Itna hi kaam hai, free tools bhi hain." | "Free tools English-only hain, reject button chhota hota hai, aur consent log nahi hota. Sahmati Hindi me notice deta hai aur proof rakhta hai." |
| "Guarantee doge compliance ki?" | "Nahi. Koi tool DPDP compliance ki guarantee nahi de sakta — main jhooth nahi bolunga. Ye notice + consent ka kaam pakka karta hai. Security, retention, breach process aapke side hai — wo bhi checklist me dikha deta hoon." |
| "₹2,999 mehenga hai" | "Ek lawyer ka letter 15 min ka ₹5,000+ hota hai. Yahan saal bhar ka log + notice hai. Chaho to free version khud laga lo." |

## Claims we do NOT make

- No "100% compliant", no "certified", no "approved by DPDP".
- No fake testimonials, no fake "X sites protected" counters, no fake countdown.
- No scare line like "₹50 crore fine aapki site ko" without the honest caveat that the maximum
  penalty is for serious breaches and the Board decides based on gravity.
- We do not say the DPDP Rules deadlines have "passed" — say they *phase in through 2026–27*
  and that the safe move is to fix the visible parts now.

## Brand voice

Hinglish, direct, grounded. Short sentences. No jargon without a translation. Treat the reader
like a smart shop owner, not a lawyer. "Samajh gaya, ye kaam ho jaata hai" > "leverage best-in-class".

## Static assets

- Landing: https://codewithpanda28.github.io/sahmati/
- SEO article: https://codewithpanda28.github.io/sahmati/blog/dpdp-website-checklist.html
- OG image: `assets/og.png`
- One-pager (print/send as PDF): `marketing/audit-offer.html`
