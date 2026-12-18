# Outreach scripts — DRAFTS ONLY

> **⚠️ Ye sab drafts hain. Agent ne ek bhi message bheja nahi hai (rule: no sending without Akash).**
> Akash khud bheje — apna naam/email/phone daal ke. Har message ke upar "READY" mark karo jab bhej do.

Voice: Hinglish, short, no links in the first message to a stranger (WhatsApp blocks them if
too many links are reported). Send the link only after they reply "haan bhejo".

---

## 1. WhatsApp / DM — cold, to a business with a website (≤ 3 lines)

**1A. Short version (recommended first)**

> Namaste {naam} ji, {business} ki website dekhi. Ek chhoti si baat — aapki site par privacy notice
> aur consent banner hai? DPDP Rules ke baad form/site wale businesses ke liye ye required ho
> gaya hai. Main free me check kar sakta hoon — 1 minute lagta hai.

**1B. If they answer "kaise / kya?"**

> Aapki site ka link bhej dijiye. Main check karke bata deta hoon: kaun sa data aap leti site,
> notice me kya likha hai, aur analytics script consent se pehle chal rahi hai kya. Nahi chahiye
> to koi baat nahi — sirf reply me 2 line likhne hain.

**1C. After the check (the "value first" message)**

> {business} ki site par abhi ye 3 cheezein missing hain:
> 1. Privacy notice me sirf "We use cookies" likha hai — DPDP ke Section 5 ke 4 items chahiye
>    (kya data, kaise use karte ho, rights, Board me complaint).
> 2. Consent banner nahi hai — analytics script har visitor jaane se pehle chal jaati hai.
> 3. Grievance officer ka naam/contact notice me new hai.
>
> Ye sab 5 minute me fix ho sakta hai. Free studio se khud kar sakte ho, ya main ₹2,999 me
> laga deta hoon (saal bhar hosted consent log ke saath). Demo: {link}

**1D. Soft close (if no reply for 48h)**

> Namaste {naam} ji, bas yaad dila raha hoon — kal bheji thi privacy notice wali baat.
> Abhi bhi free check kar sakta hoon. Agar relevant nahi hai to bata dijiye, main dobara nahi ping karunga.

---

## 2. Cold email to a business owner

**Subject:** `{business} ki website par ek missing cheez — privacy notice`

> Hi {naam},
>
> Aapki website {url} dekhi. Aapki site par {form name, e.g. "enquiry form"} aur {analytics, e.g.
> "Google Analytics"} lag raha hai — matlab aap personal data (naam, phone, email) handle kar rahe hain.
>
> DPDP Rules 2025 ke baad, aisi site ke liye do cheezein sabse pehle dikhti hain:
>
> - **Privacy notice** jo Section 5 ke chaar items cover kare (kya data, kis liye, rights kaise
>   use karenge, Board me shikayat ka raasta) — English + ek Indian language me
> - **Consent banner** jisme "haan" ke saath "na" equally easy ho, aur analytics/marketing
>   scripts user ki haan ke baad hi load hon
>
> Maine ek chhota tool banaya hai jo ye 5 minute me kar deta hai (no signup, browser me hi chalta hai):
> {link}
>
> Main aapki site par free me 1-minute check karke bata sakta hoon ki kya missing hai.
> Bas "check karo" reply karo — main 2 din me list bhej deta hoon.
>
> Thik ho to,
> {Akash}
> {phone} · {email} · ThinkAIQ LLP

**Email 2 (48h later):**

> Hi {naam}, pichle mail ka sirf ek line me follow-up — {url} par privacy notice ka check
> karun? Time 2 minute lagega, koi charge nahi. Nahi chahiye to ignore kar dijiye.

---

## 3. LinkedIn / X post (from Akash's account)

**3A. Build-in-public post**

> 🙏 Aaj raat ek tool banaya: **Sahmati** — Indian websites ke liye DPDP consent banner + privacy notice.
>
> Jo hai:
> • 1 script, zero dependencies — 14 KB
> • Reject button, Accept jitna hi bada (koi dark pattern nahi)
> • Analytics/Marketing scripts consent ke bina load hi nahi hoti
> • Notice English + हिन्दी me (Section 5 ke chaaron items)
> • Consent log + CSV, optional Cloudflare Worker
> • Studio browser me chalta hai — signup nahi, server nahi
>
> Free hai, apni site par laga do: https://codewithpanda28.github.io/sahmati/
>
> DPDP Rules 2025 ke baad forms/analytics wali out har site pe ye lagu hota hai. Build kiya
> kyunki jo tools market me the wo USD-priced aur English-only the.
>
> Kya aapki site par consent banner hai? Comment me batao — main free me check kar dunga.

**3B. Short post (for X / Instagram story text)**

> DPDP Rules 2025: agar aapki website par form ya analytics hai, to privacy notice +
> consent banner legally required hai. 5 minute me lagane wala free tool banaya — बिना signup,
> Hindi + English notice. Link bio me.

---

## 4. Agency / reseller pitch (the highest-leverage channel)

**Target:** web design / SEO / digital marketing agencies with 10–50 SMB clients.

**Message (WhatsApp/email):**

> Hi {naam}, main {Akash}, ThinkAIQ se. Aapki agency {N} client websites manage karti hai.
>
> DPDP Rules 2025 ke baad har client site pe privacy notice + consent banner chahiye. Aapke
> liye ye ek naya retainers line ban sakta hai — bina naya kaam seekhe.
>
> Main aapko ek ready-to-use tool deta hoon (Sahmati): client ki site pe ek script, bilingual
> notice, consent log, aur ek readiness report jo aap client ko apne logo ke saath bhej sakte ho.
> Aap client se ₹5,000–10,000 le sakte ho per site, aur humein ₹1,500–2,000 per site dena.
>
> 10 sites ka pack ₹19,999/yr — aapki marzi, aap kitna charge karte ho.
>
> 15 minute ka call kar lete hain? Main aapke ek client site par live demo karke dikha dunga.

**Reseller price sheet (keep internal):**

| Pack | Our price | Suggested agency resale | Agency margin |
|---|---|---|---|
| 1 site | ₹2,999/yr | ₹5,000–8,000 | 2–2.6× |
| 5 sites | ₹11,999/yr | ₹25,000–40,000 | ~2–3× |
| 10 sites | ₹19,999/yr | ₹50,000–80,000 | ~2.5–4× |
| 25 sites | ₹39,999/yr | ₹1,00,000+ | ~2.5× |

White-label: the readiness report is print-to-HTML; agency can add its logo in the print CSS.

---

## 5. The "free check" (this is the product, not a script)

Do this before asking for money. It takes 3 minutes and closes more deals than any pitch:

1. Open their site → view-source (`Ctrl+U`) → search for `gtag`, `fbq`, `analytics`, `pixel`, `hotjar`, `clarity`.
2. Search for `cookie`, `consent`, `privacy` in the HTML.
3. Open Studio → fill their details → open Readiness report → **Print / Save as PDF**.
4. Send the PDF via WhatsApp/email with: *"Ye aapki site ka 1-minute report hai. Red wale points
   fix karne hain. Chaho to main kar dunga."*

Do NOT send a report with invented findings — only tick what you actually saw in their HTML.

---

## 6. Follow-up cadence (never more than 4 touches)

| Day | Touch |
|---|---|
| Day 0 | WhatsApp 1A (or email) |
| Day 2 | WhatsApp 1C — the 3 findings + offer |
| Day 5 | Email 2 (one line) |
| Day 9 | WhatsApp 1D (soft close) |
| After that | Stop. No reply = not now. Re-contact in 90 days. |

---

## 7. Compliance for us too

- No bulk-blast to scraped numbers. Personalised, one at a time, with a real reason.
- Include opt-out line in email. Honour it immediately.
- Don't WhatsApp someone who never shared their number publicly for business contact. Use the
  business's public number posted on their site/Google Business Profile, and identify yourself + the reason in the first line.
- Don't send messages at night. 10am–7pm.
