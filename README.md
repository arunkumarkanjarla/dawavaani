# DawaVaani

**From the doctor's word to the patient's voice.**

**HealthTech** · **DawaVaani Team**

> This repository presents the project: a website with an interactive walkthrough of the doctor and patient apps, the deck and design docs.
> All patients, doctors and readings shown are **synthetic**. DawaVaani is not a medical device and gives no medical advice.

---

## The idea in one paragraph

A **verified doctor** confirms a prescription on their phone in structured fields. It is **encrypted, digitally signed** and handed to the patient's phone through a **QR code**, with no internet needed. The patient's ordinary **₹10–15k Android phone** then **speaks the schedule** in Telugu, Hindi or English and **checks medicine packaging with the camera**. It can answer only four ways:

- *matches saved record*
- *does not match*
- *expiry warning*
- *not sure*

At the next visit, the doctor scans an adherence QR code and sees which doses were **recorded** as taken or missed.

```
Doctor confirms ──► Encrypted + signed QR (offline) ──► Patient hears & checks ──► Adherence QR back to doctor
       ▲                                                                                      │
       └──────────────────────────────── the loop closes at the next visit ◄─────────────────┘
```

## What's in this repo

| Path | What it is |
|---|---|
| `index.html` | Project website, including the **interactive walkthrough** (doctor phone + patient phone, 11 steps, Telugu / Hindi / English voice) |
| `presentation/DawaVaani-Idea-Deck.pdf` | Idea deck, 17 slides (PDF) |
| `presentation/DawaVaani-Idea-Deck.pptx` | Same deck, editable in PowerPoint |
| `docs/how-it-works.md` | Step-by-step flow for doctor, patient, caregiver |
| `docs/roles-and-permissions.md` | Every role, what it can and cannot do, permission matrix |
| `docs/safety-and-privacy.md` | AI limits, matching rule, encryption + signing, versions, DPDP notes |
| `docs/architecture.md` | Apps, modules, data model, QR payload, tech stack |
| `tools/deck/` | Script that generates the deck (PPTX + web slides) |

## View it

- **Repository:** https://github.com/arunkumarkanjarla/dawavaani.git
- **Website (once GitHub Pages is on):** https://arunkumarkanjarla.github.io/dawavaani/
- **Locally:** open `index.html` in any browser. No server or build step needed.

## Publish with GitHub Pages

1. Push this folder to a **public** repository named `dawavaani`.
2. Go to **Settings → Pages → Build and deployment → Deploy from a branch**, choose `main` and `/ (root)`, then **Save**.
3. After about a minute the site is live at https://arunkumarkanjarla.github.io/dawavaani/.

`.nojekyll` is included so GitHub Pages serves every file as-is.

## Rebuild the deck (optional)

```bash
cd tools/deck
npm install
npm run build          # writes ../../presentation/DawaVaani-Idea-Deck.pptx and deck.html
```

To regenerate the PDF, open `presentation/deck.html` in Chrome or Edge, choose **Print → Save as PDF**, and set margins to **None**.

## Core principles

- **AI never authors clinical data.** It doesn't invent symptoms, vitals, diagnoses or prescriptions. Every prescription field is confirmed by the doctor.
- **Prescribing only by verified registered medical practitioners.**
- **Matches saved record ≠ safe.** When anything is uncertain, the app answers **Not sure**. It never says "take a double dose".
- **Encrypted *and* signed.** Encryption gives privacy, the signature gives authenticity, and versioning prevents replay.
- **Adherence is recorded, not proven.**
- **Free for patients, no ads, no data sales.**
- Designed with India's DPDP Act & Rules 2025 and the Telemedicine Practice Guidelines in mind. We don't claim compliance before a legal review.

## Team

**DawaVaani Team**

## Credits

Website and deck are original work by the DawaVaani Team. Planned open-source components (credited in the app when it's built): Google ML Kit, CameraX, Room, SQLCipher, Tink, ZXing, pptxgenjs (deck generation).
