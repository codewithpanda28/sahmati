# The only path to ₹8.8 crore ($1M): enterprise deals

Let's do the math honestly. ₹8.8 crore does not come from ₹2,999 → that needs 29,343 customers.
It comes from **9 deals at ~₹1 crore**, or **88 deals at ₹10 lakh**, or **3 deals at ₹3 crore**.

Nobody closes 9 crore-rupee deals in one night. But a 9-deal pipeline is a *real* target — and
it's the only shape of the problem where $1M is achievable at all for a two-person LLP with a
Dev shop. Everything below is built for that.

## Why an enterprise will pay ₹5L–₹15L for DPDP

DPDP is an **annual obligation**, not a one-time thing. Big buyers (hospitals, schools, NBFCs,
D2C brands, BPOs, SaaS) are being asked by their **auditors, board, or legal counsel** the same
four questions:

1. Do you have a DPDP notice that meets s.5, in English + an Indian language?
2. Do you have a consent mechanism and evidence for every non-essential purpose?
3. Who is your grievance officer, what's the response process and the register?
4. If a breach happens tomorrow, what's the notification runbook and who executes it?

The small-business product (Sahmati Pro) answers #1–#2. The **enterprise engagement** answers
all four, adds the audit trail, and hands over a report the board can accept. The deliverable is
a document worth ₹10 lakh because it protects against a Schedule fine that runs in crores.

## The offer ladder (enterprise)

| Package | Price | Contents | Delivery time |
|---|---|---|---|
| **DPDP Readiness Assessment** | ₹1,25,000 | Audit of 1–5 properties (site, app, CRM), notice/consent/retention gap report, board-ready PDF, 1-hour remote debrief | 7–10 days |
| **DPDP Compliance Program** | ₹4,99,000 | Assessment + full notice & consent rollout (web + app) + grievance register + data-principal request process + breach runbook + staff training session + 3-month support | 4–6 weeks |
| **Annual Retainer** | ₹8,00,000–15,00,000/yr | Everything above + quarterly review + notice updates + consent log hosting + incident retainer + one internal audit | 12 months |
| **Add-ons** | ₹50k–3L | DPO-as-a-service, processor contract review (with their lawyer), consent-log analytics, white-label widget for their own group companies | — |

Price anchor: a single Big-4 consulting firm charges ₹15L–40L for the same scope. You're at
₹1.25L–₹5L — an easy "yes" below the procurement threshold, and the client gets the same
deliverable.

## Who buys (in order of how fast they can say yes)

| Segment | Buyer title | Why they buy now | How to reach |
|---|---|---|---|
| **Hospitals / diagnostics chains** (10–200 beds, 5+ locations) | CIO, IT head, Hospital Administrator | Patient data, forms, WhatsApp, appointment systems — highest audit scrutiny | Hospital management associations, LinkedIn, the IT vendor they already use |
| **Schools / colleges / edtech** | Principal, IT coordinator, Dean | Minors' data (verifiable parental consent, no tracking) — the strictest part of DPDP | Conference lists, university directories, alumni |
| **NBFC / fintech / insurance brokers** | CISO, Compliance officer, Head of Ops | SGBI and regulator pressure; consent + breach notification | LinkedIn, local finance associations |
| **D2C brands (₹10 cr+ revenue)** | Founder / Head of Growth | Shopify forms, Meta Pixel before consent, email lists, cash-on-delivery data | LinkedIn, the agency that runs their ads |
| **BPO / IT services / SaaS** | CTO, DPO, Head of Delivery | Client contracts now demand DPDP clauses | LinkedIn, your own client network |
| **Manufacturing with dealer/HR portals** | Head of IT / HR | Employee data is personal data too | Your existing clients' referral network |

**Fastest first meeting: whoever you already sold something to.** Ask those 5–10 people:
"Who else that you know has the same DPDP question?"

## The sequence that closes an enterprise deal (30–45 days, realistic)

| Day | Step | Asset |
|---|---|---|
| 1 | 3-minute "what I saw" note (scanned site + 2 specific gaps) | bookmarklet report (`scan.html`) |
| 3 | Send the **1-page proposal** + the ₹1.25L assessment as the entry point | `marketing/enterprise-proposal.html` |
| 7 | 20-min call: ask about board/auditor questions, current privacy notice, incident history | call script in `ENTERPRISE-OUTREACH.md` |
| 10 | Send the **assessment SOW** at ₹1.25L with a 14-day validity | scope table |
| 14–21 | Deliver the assessment → present findings in person / 30-min call | readiness report + custom findings |
| 21 | Present the **₹4.99L Compliance Program** (the assessment fee is credited) | enterprise proposal (upsell page) |
| 30 | Close: advance 50%, GST invoice, procurement if needed | SOW |
| 45 | Collect and start the 4–6 week rollout | — |

**Conversion maths:** 30 qualified conversations → 8 assessments (₹1.25L × 8 = ₹10L) →
2 programmes (₹4.99L × 2 = ₹10L) → 1 retainer (₹8L) ≈ **₹28L in 45 days from one campaign**.
To reach ₹8.8 crore you need that running for ~12–18 months, or 9 simultaneous programmes from
senior relationships you don't have yet. That is the real shape of $1M for this business.

## What you need to add before the first enterprise meeting

1. **A one-page "we are not lawyers" line** — you partner with their lawyer; your job is the
   technical/organisational controls and the paperwork. Clear, honest, and it removes the #1 blocker.
2. **A client-facing report with your logo** — the Agency Console (`agency.html`) prints it with
   your agency name. Fill your agency details in `agency.html` first.
3. **A security questionnaire answer sheet** — 10 answers (encryption, retention, sub-processors,
   access controls, breach history: none). Put it in the proposal appendix.
4. **One warm intro per week** — your network is the only channel for the first 90 days.
5. **A GST invoice template** — your LLP is already registered.

## Where the enterprise product still needs building (this is the gap)

The free Sahmati kit already produces 2 of the 4 deliverables: bilingual notice + consent banner +
consent log + readiness report. For ₹4.99L the client will ask for things that don't exist yet:

- [ ] **Gap assessment report template** (20–30 pages, board-style): findings table, severity,
      evidence, fix, owner, deadline. Build from `buildReadiness` + a new long-form layout.
- [ ] **Data-principal request register** (access / correction / erasure) — spreadsheet + process.
- [ ] **Breach notification runbook** — 1 page + fillable table. (10 minutes to write, do it first.)
- [ ] **Grievance officer SOP** — intake form, response SLA, escalation.
- [ ] **Processor contract question list** — 12 questions to ask every vendor.
- [ ] **Staff training deck** — 15 slides, Hinglish, 45-minute session.

Those six items are 2–3 nights of work and they turn ₹1.25L and ₹4.99L from "a dev tool" into
"a programme a board can accept".
