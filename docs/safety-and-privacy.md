# Safety and privacy

## 1. What AI may and may not do

| AI may | AI may never |
|---|---|
| Read text on a strip (on-device text recognition) | Invent symptoms, vital signs, diagnoses or prescriptions |
| Read barcodes and QR codes | Prescribe, change a dose, or advise a double dose |
| Turn doctor dictation into a **draft** in structured fields | Say a medicine is "safe to take" |
| Speak confirmed instructions aloud | Treat a text-recognition result as guaranteed medicine identity |
| | Suggest alternative medicines |

## 2. Doctor confirmation

- Every prescription item must be confirmed by the doctor before signing is possible.
- Dosing shorthand ("1-0-1", "BD", "TDS") is never accepted silently. If the draft can't be read with certainty, the field stays **empty** for the doctor to fill in.

## 3. Strip-matching rule

The app says **"Matches saved record"** only if **all** of these are true:

1. The medicine name and strength agree with a doctor-confirmed item.
2. The manufacturer agrees too, when it's readable.
3. The current time is inside that item's dose window.
4. The expiry date is readable and hasn't passed.
5. The photo resembles the strip photo saved at setup.

Otherwise the answer is **Does not match**, **Expiry warning** or **Not sure**. **Not sure** is the default.

**Test gate:** zero false "matches" on 20 deliberately mismatched strip/time pairs.

## 4. Encryption, signing and versions

- **A signature is not encryption.**
  - A digital signature proves who issued the prescription and that it hasn't changed, but it doesn't hide the contents.
  - Encryption hides the contents, but doesn't prove who issued them.
  - DawaVaani uses **both**.
- **Encryption:** the payload is AES-256-GCM authenticated encryption. Keys are protected by Android Keystore.
- **Signature:** Ed25519 over the header and ciphertext. The doctor's key lives in Android Keystore.
- **Trusted-doctor list:** patient apps verify offline against it. Revoked keys stop verifying once the list updates.
- **Versions:** every prescription has `rx_id`, `version`, `supersedes` and `issued_at`.
  - A newer version replaces an older one.
  - An older or revoked QR is rejected.
  - Edits always create a new version; nothing is overwritten.

## 5. Adherence wording

Dose logs show **what the patient or caregiver recorded**. The app never claims a tablet was swallowed.

## 6. Privacy measures

| Area | Measure |
|---|---|
| Data minimisation | Only the fields needed for care |
| Storage | Encrypted on the device (Room + SQLCipher; keys in Keystore) |
| Screens | Sensitive screens block screenshots (`FLAG_SECURE`) |
| Access | Role-based; device PIN or biometric unlock for the clinic app |
| Audit | Append-only audit log of reads and writes |
| Consent | Recorded, scoped and revocable; the patient decides who can see the dose log |
| Sync | Opt-in, Phase 2, hosted in India |
| Monetisation | **No ads, no sale of personal data, no pharmacy referral fees. Sponsors see aggregates only.** |
| Test data | Synthetic patients and doctors only; real strips used only to test text recognition |

## 7. Regulatory context (not legal advice)

- **Telemedicine Practice Guidelines (2020).** They apply to registered medical practitioners. Teleconsultation features must follow their consultation-type and drug-list rules, which is why teleconsultation is on the roadmap and not in the MVP.
- **Overseas doctors.** Clinical care in India needs valid Indian registration (NMC temporary registration is sponsored and purpose-limited). In DawaVaani, overseas professionals contribute education only.
- **DPDP Act 2023 and DPDP Rules 2025.**
  - The Rules were notified in November 2025, with obligations phased in.
  - The main data-fiduciary duties apply about 18 months after notification.
  - DawaVaani is designed for notice and consent, purpose limitation, minimisation, correction and erasure, breach handling and retention limits.
- **We don't claim legal compliance before a professional legal review.** Encryption alone isn't compliance.
