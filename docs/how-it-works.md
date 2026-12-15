# How DawaVaani works

DawaVaani is **two Android apps built from one codebase**:

| App | Used by | Runs on |
|---|---|---|
| **Clinic app** | Verified doctors and clinic staff | The clinic's Android phone |
| **Patient app** | Patients and caregivers | The family's budget Android phone (₹10–15k) |

The core loop needs **no internet and no server**. A backend for optional sync comes in Phase 2.

All names below are synthetic demo data.

---

## Part 1: Before the first patient (one time)

### 1. Doctor signs up

- The doctor enters their name, medical council, registration number and year, and uploads an ID.
- The account status is **pending**. While pending, prescribing and signing are switched off.

### 2. Verification

- A verification admin checks the registration against the official medical council register (NMC Indian Medical Register or the state council register).
- The admin records the evidence and the date, then approves.
- *Phase 2:* link the ABDM Healthcare Professionals Registry ID.

### 3. Signing key

- After approval, the clinic app creates a **signing key inside Android Keystore**. The key cannot be exported.
- The public key is added to the **trusted-doctor list**, which patient apps use to verify prescriptions offline.

---

## Part 2: At the clinic

### 4. Register the patient

The doctor or clinic staff enters a minimal record:
- Name, age, sex, village
- Optional phone number
- Known allergies

Consent is recorded for keeping the record and for sharing the prescription with the patient's phone.

### 5. Record the visit

- The doctor enters the complaint, measured vitals and **their own diagnosis**.
- Staff may type measured vitals; the doctor reviews them.
- **AI fills nothing clinical.**

### 6. Build the prescription

- The doctor taps or dictates.
- Dictation only creates a **draft** in structured fields:
  - medicine
  - strength
  - form
  - morning / afternoon / night count
  - before or after food
  - duration
  - start and end dates
  - special instructions
- Short forms like "1-0-1" are never accepted automatically. Anything unclear stays **empty** for the doctor to fill in.
- **Every item must be confirmed by the doctor.** The *Sign* button stays locked until then.

### 7. Sign and hand over

The prescription is:
- **encrypted** (so nobody can read it from the QR)
- **digitally signed** with the doctor's key (so it can't be forged or changed)
- stamped with a unique **Rx ID, timestamp and version**

It appears as a QR code on the doctor's screen. The family scans it with the patient app.

If the patient has no smartphone, the same QR can be printed on the paper prescription (Phase 2).

---

## Part 3: At home (patient app)

### 8. Import

The patient app verifies the QR offline:
1. Checks the signature against the trusted-doctor list.
2. Decrypts the contents.
3. Checks the version.

It then shows "**Verified: signed by Dr. A. Rao**" and saves the schedule.

It **rejects** the QR, with a spoken explanation, if any of these is true:
- the signature is broken
- the key is unknown or revoked
- the version is older than one already saved

### 9. Bind strip photos

The family photographs each medicine strip once, at the pharmacy or at home. The app reads the text on the pack (name, strength, manufacturer, expiry) and stores the photo. These photos become the pictures shown at every reminder.

### 10. Spoken reminders

At each dose time an alarm rings. The phone:
- speaks in Telugu, Hindi or English, e.g. "*It is time for your morning medicines. There are two medicines.*"
- shows big photos of the real strips with a ☀️ / 🌙 icon

One big button records the dose: **I took it** or **Not now**.

### 11. "Show me the strip"

The patient holds a strip to the camera. The app gives one of exactly four answers:

| Answer | When | Spoken example |
|---|---|---|
| ✓ **Matches saved record** | Name + strength (and manufacturer if readable) match, the time is inside the dose window, expiry is OK, and the photo resembles the saved strip | "This packaging matches your saved morning medicine record. Your doctor-confirmed schedule says one tablet after breakfast." |
| ✕ **Does not match** | The text read doesn't match any medicine due now | "This does not match your saved record. Please ask your pharmacist before taking it." |
| ⚠ **Expiry warning** | The expiry date has passed or is unreadable | "The date on this packet appears to have passed. Please ask your pharmacist." |
| ? **Not sure** | Anything is uncertain (glare, blur, partial text) | "I am not sure. Please ask your family or your pharmacist." |

The app **never** says a medicine is "safe to take" and never suggests a double dose. For a missed dose it says: "*please ask your doctor or pharmacist*".

### 12. Dose log and caregivers

- Every dose is marked as recorded by the **patient** or by a **caregiver**. Reminders nobody answered show as *not recorded*.
- With the patient's consent, a family member can be alerted (same-phone family mode in the MVP; remote alerts in Phase 2).

---

## Part 4: Back at the clinic

### 13. Adherence QR

At the follow-up visit, the patient app shows an **adherence QR** (signed by the patient's phone). The doctor scans it and sees recorded doses per medicine and time of day, for example "*night doses often not recorded*".

The screen is labelled **"recorded by patient / caregiver"**, because the app can't prove a tablet was swallowed.

### 14. Updating the prescription

- The doctor issues **version 2**, which supersedes version 1. The patient's phone replaces v1 with v2.
- If someone scans the old v1 QR again, it is **rejected**, so an old prescription can never overwrite a newer one.
- Edits always create a new version; nothing is silently overwritten.

---

## What is deliberately *not* in the prototype

- Teleconsultation and video calls (they must follow the Telemedicine Practice Guidelines; roadmap)
- Doctor discovery or a marketplace
- A global volunteer network (overseas professionals: educational content only)
- An open-ended AI health chatbot
