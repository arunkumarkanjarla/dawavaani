# Roles and permissions

Access is role-based. Every read and write of a patient record goes into an append-only audit log.

## Roles

### Doctor (verified registered medical practitioner)

- **Does:**
  - Registers patients
  - Records visits, vitals and their own diagnosis
  - Builds and confirms prescriptions
  - Signs and issues QR codes
  - Reviews adherence
  - Issues new versions or revokes prescriptions
- **Never:**
  - Signs while verification is pending, rejected or expired
  - Sees another clinic's patients without consent
  - Lets AI fill any clinical field

### Doctor (pending verification)

- **Does:** registers patients and records visits.
- **Never:** prescribes or signs.

### Clinic staff

- **Does:**
  - Logs in with their own PIN
  - Registers patients and records consent
  - Enters measured vitals for the doctor to review
  - Helps families install the app and scan QR codes
- **Never:** diagnoses, prescribes or signs.

### Patient

- **Does:**
  - Imports prescriptions
  - Hears reminders and checks strips
  - Records doses
  - Shows the adherence QR
  - Grants or withdraws caregiver access
- **Never:** edits the doctor's prescription. Gets no diagnosis, dose change or "safe to take" message from the app.

### Caregiver / family

- **Does:**
  - Helps with setup
  - Records doses on the patient's behalf (marked as caregiver-recorded)
  - Receives alerts, with consent
- **Never:** changes prescriptions or sees clinic records.

### Pharmacist (Phase 2)

- **Does:**
  - Reads the prescription QR the patient shows
  - Helps photograph the dispensed strips
  - Handles "not sure" and "expiry warning" cases
- **Never:** edits prescriptions, receives referral fees, or uses patient data for marketing.

### Verification admin

- **Does:**
  - Checks council registers and records the evidence
  - Approves, rejects or suspends doctors
  - Re-verifies every year
  - Revokes signing keys
- **Never:** sees patient records.

### Sponsor / NGO (roadmap)

- **Does:** funds consultation vouchers. Partner NGOs decide who is eligible. Sees aggregate counts only.
- **Never:** sees individual data or uses data for advertising.

### Educational contributor (roadmap)

- **Does:** writes reviewed, general health content. This includes overseas professionals.
- **Never:** gives patient-specific advice or provides clinical care.

## Permission matrix (prototype)

| Action | Verified doctor | Pending doctor | Clinic staff | Patient | Caregiver | Verifier |
|---|---|---|---|---|---|---|
| Register patient / record consent | ✓ | ✓ | ✓ | – | – | ✕ |
| Enter vitals | ✓ | ✓ | ✓ | – | – | ✕ |
| Diagnosis and prescription | ✓ | ✕ | ✕ | ✕ | ✕ | ✕ |
| Sign and issue QR | ✓ | ✕ | ✕ | ✕ | ✕ | ✕ |
| Import Rx, reminders, strip check | – | – | – | ✓ | ✓ (consent) | ✕ |
| Record dose | – | – | – | ✓ | ✓ (marked) | ✕ |
| Approve / suspend doctors | ✕ | ✕ | ✕ | ✕ | ✕ | ✓ |
| View audit log | own actions | own actions | own actions | – | – | ✓ |

## Why informal providers aren't prescribers

Many rural primary-care visits in India go to providers without formal medical qualifications. A prescription tool that unqualified people can use would digitise unsafe prescribing. So **prescribing and signing are limited to verified registered medical practitioners**.

Any role for informal providers (for example referral logging or training) is a policy question. It would be decided with health departments and NGOs, and isn't a default app feature.
