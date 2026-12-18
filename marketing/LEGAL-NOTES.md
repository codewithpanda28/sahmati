# Legal notes — what Sahmati does and does not cover

> **Not legal advice.** This is an engineering map of which product feature lines up with which
> obligation. For a paying client, get their lawyer to review; the note at the bottom tells you
> exactly what to ask. Sources: Digital Personal Data Protection Act, 2023; DPDP Rules, 2025
> (text on meity.gov.in). Verify the current rule dates from the gazette before quoting them.

## The obligation → feature map

| DPDP requirement | What it means in practice | Sahmati feature |
|---|---|---|
| **Notice** — DPDP Act 2023, s.5: a request for consent must come with a notice containing (i) an itemised description of the personal data, (ii) the purpose(s) of processing, (iii) how the Data Principal can exercise their rights and the grievance-redressal procedure, (iv) how to complain to the Data Protection Board of India | A privacy notice page with all four items, in plain language | Studio → **Privacy notice** (English + Hindi, both with all four items) |
| **Language** — DPDP Rules 2025, r.3: notice in English *and* an Indian language, plus a link to the Board's website | Two-language notice | Notice generator outputs an **English + हिन्दी** document (same four items in both) |
| **Consent** — s.6: free, specific, informed, unconditional, unambiguous, by clear affirmative action; withdrawal as easy as giving it; withdrawal does not invalidate prior processing | Banner with equal Accept/Reject, granular purposes, withdrawable any time, no pre-ticked boxes | **Consent widget**: 2 equal-size buttons, per-purpose switches (default **off**), "Privacy settings" re-open, `reset()` |
| **Consent before purpose** (do not process for non-consented purpose) | Analytics/marketing must not run before consent | `<script type="text/sahmati" data-purpose="analytics">` blocks execution until allowed |
| **Proof of consent** (accountability) | Be able to show who consented, when, to which notice version | **Consent record** in localStorage (`id`, `ts`, `v`, `choices`) + CSV export + optional Worker log (`POST /log`) |
| **Re-consent after change** | New purposes/notice → ask again | `data-version` bump invalidates the stored record; `data-expiry-days` re-asks after 180 days by default |
| **Grievance redressal** — Data Fiduciary must have a mechanism and publish a contact | Grievance officer name + email in the notice | Studio → grievance officer fields → written into notice + banner footer |
| **Processor disclosure** (transparency) | Name payment gateways, analytics, email/SMS tools | Studio → **processors** list → notice section 8 |
| **Retention** — erase when purpose is done unless law requires retention | State a period + basis | Studio → retention period + basis |
| **Children's data** — verifiable parental consent; no behavioural tracking or targeted ads directed at children | If the site can attract under-18s: no tracking, consider age check | Studio → children switches; notice section 10; readiness check flags `tracking: true` as **fail** |
| **Cross-border transfer** | Disclose foreign storage; only transfer where permitted | Studio → cross-border fields → notice section 9 |
| **Security safeguards + breach intimation** | Reasonable safeguards; notify the Board and affected users in the prescribed manner/time | **Not covered by the widget.** A 1-page runbook is in the readiness checklist; the rest is the business's job |

## What Sahmati explicitly does NOT do

- It does not encrypt, store or process the client's customer data.
- It does not delete data from the client's CRM / database.
- It does not produce vendor contracts (DPAs) — a template list of what to ask is below.
- It does not verify guardians' consent for children.
- It does not guarantee "compliance", and its readiness score is a **self-assessment**, not an audit.
- It does not file anything with the Data Protection Board.

## Say this to a client (and only this)

> "Sahmati aapki site ka notice, consent banner, scripts gating aur consent record deta hai.
> Ye DPDP ke jo kaam sabse pehle dikhte hain — notice aur consent — unhe cover karta hai.
> Security, retention operations, vendor contracts aur breach response aapke process par hain.
> Ye legal advice nahi hai — 15-minute lawyer review ke liye ek question list hand-over me hai."

## The 15-minute lawyer question list (give the client)

1. Hamare business par DPDP Act 2023 aur Rules 2025 ke kaun se obligations sabse pehle lagu hote hain, aur kis date se?
2. Kya hamara notice s.5 ke chaaron items properly cover karta hai (English + Hindi)?
3. Kya hamari consent mechanism "free, specific, informed, unconditional" test me pass karti hai (banner me barabar ke buttons, default off, withdrawal)?
4. Bachchon ka data ka case hamare business par banta hai? Agar haan, parental consent ka kya process chahiye?
5. Hamara retention period theek hai? Data delete karne ke liye kaun se records rakhne padenge?
6. Breach hone par kisko, kaise, kitni jaldi notify karna hoga?
7. Processors (payment gateway, cloud, email tool) ke saath contract me kya clauses hone chahiye?
8. Kya humein ek Data Protection Officer / grievance officer appoint karna hoga, aur uska naam notice me kaise aayega?
9. Cross-border transfer par hamara setup allowed hai? Koi restricted country list?
10. Ye notice + consent version 1 publish kar sakte hain? Koi minimum change chahiye?

## Sources (verify, don't quote from memory)

- DPDP Act 2023 (PDF/text): https://www.meity.gov.in/ (Digital Personal Data Protection Act, 2023)
- DPDP Rules 2025: https://www.meity.gov.in/ (notified by MeitY; phased implementation)
- India Code: https://www.indiacode.nic.in/
- Community reference: https://www.dpdpa.com/ (DPDPA.com — guides + templates, not official)

## Sanity lines to keep you out of trouble

- Never say "DPDP compliant", "certified", "approved", or "100% safe".
- Never claim a deadline has passed for a specific obligation unless you can show the gazette
  date. Say: "Rules 2025 phase obligations in over 2026–27; the safe move is to fix the visible
  parts now."
- Penalties: the Act's Schedule scales with the violation — up to ₹250 crore for security-safeguard
  failures, and lower (still crore-level) amounts for notice/consent and other lapses. Say "crores,"
  not a number you haven't verified for the specific breach.
