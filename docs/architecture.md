# Architecture

## Overview

```
┌──────────────── Clinic phone ────────────────┐          ┌──────────────── Patient phone ───────────────┐
│ Compose UI (doctor / staff)                  │          │ Compose UI (voice-first, large buttons)      │
│ Patient & visit records                      │          │ QR import → signature + version check        │
│ Structured Rx builder  ◄─ dictation draft    │  QR  ──► │ Schedule + reminders (AlarmManager)          │
│ Field-by-field confirmation                  │          │ Strip binding (CameraX + ML Kit OCR/barcode) │
│ Encrypt (AEAD) + sign (Ed25519, Keystore)    │          │ Match rules → 4 answers → TextToSpeech       │
│ Adherence QR reader                    ◄──── │ ◄── QR   │ Dose log → adherence QR                      │
│ Room + SQLCipher · audit log                 │          │ Room + SQLCipher                             │
└──────────────────────────────────────────────┘          └──────────────────────────────────────────────┘
                     │  (Phase 2, opt-in)
                     ▼
        FastAPI + PostgreSQL (India-hosted): sync outbox · doctor verification · trusted-key list
        & revocation · consent records · audit
```

## Android modules (one codebase, two flavours: `clinic` and `patient`)

| Module | Responsibility |
|---|---|
| `core-data` | Room entities, SQLCipher, migrations |
| `core-crypto` | Tink AEAD, Ed25519 signing and verification, Keystore wrappers, trusted-key list |
| `rx-builder` | Structured prescription model, dictation → draft, confirmation state machine |
| `rx-qr` | Compact payload encoding, multi-QR when large, ZXing generate and scan |
| `capture` | CameraX, multi-frame capture, glare and blur detection |
| `ocr-match` | ML Kit text and barcode, field extraction, match rules → 4 answers |
| `voice` | TextToSpeech (te-IN, hi-IN, en-IN), pre-recorded fallback phrases, SpeechRecognizer for dictation |
| `schedule` | Dose windows, alarms (WorkManager / AlarmManager), dose events |
| `adherence` | Summaries and adherence QR |
| `perf` | On-screen panel: latency, memory, battery, temperature |

## Data model (core)

```
doctor(id, user_id, name, council, reg_number, reg_year, hpr_id NULL,
       verification_state[pending|verified|rejected|expired], verified_at, verified_by, key_id)
patient(id, clinic_id, name, sex, birth_year, phone NULL, village NULL, created_at)
consent(id, patient_id, grantee_role, grantee_id, scope, granted_at, revoked_at)
allergy(id, patient_id, substance, reaction, recorded_by)
visit(id, patient_id, doctor_id, at, complaint, temp_c, bp_sys, bp_dia, pulse, spo2,
      sugar, exam_notes, diagnosis_text, followup_on, version, signed_hash)
prescription(id, visit_id, doctor_id, rx_id, version, supersedes, issued_at, signature, revoked_at)
rx_item(id, prescription_id, drug_name, strength, form, morning, afternoon, night,
        food[before|after|na], duration_days, start_on, end_on, instructions, confirmed_by_doctor)
-- patient phone
schedule_item(id, rx_item_ref, strip_photo_path, strip_text, manufacturer, expiry_date)
dose_event(id, schedule_item_id, due_at, status[taken|not_now|not_recorded], recorded_by[patient|caregiver], recorded_at)
audit_log(id, actor_id, action, entity, entity_id, at, device_id)   -- append-only
```

## Prescription QR payload (illustrative)

```json
{
  "rx_id": "RX-2026-000123",
  "version": 2,
  "supersedes": 1,
  "issued_at": "2026-12-18T10:42:00+05:30",
  "doctor": { "id": "DOC-0007", "key_id": "k-2026-01" },
  "patient_ref": "P-000045",
  "items": [
    { "drug": "Amlodipine", "strength": "5 mg", "form": "tablet",
      "slots": { "morning": 1, "afternoon": 0, "night": 0 },
      "food": "after", "days": 30, "confirmed": true }
  ],
  "enc": "AES-256-GCM over items + patient_ref",
  "sig": "Ed25519 over header + ciphertext"
}
```

## Sync rules (Phase 2)

- The phones are the system of record in the MVP.
- Phase 2 adds an outbox with idempotency keys.
- Clinical records are **versioned**. An edit creates a new version and needs the doctor's re-signature.
- Prescription versions only move forward. An older version can never overwrite a newer one.
- When the same visit is edited on two devices, a conflict marker is created for the doctor to resolve.

## Tech stack

- **Android:** Kotlin, Jetpack Compose, CameraX, Google ML Kit (Text Recognition v2, Barcode Scanning), Android TextToSpeech, Android SpeechRecognizer
- **Storage and security:** Room + SQLCipher, Android Keystore, Tink, ZXing
- **Background work:** WorkManager / AlarmManager
- **Backend (Phase 2):** FastAPI, PostgreSQL, Redis (rate limits only), India-hosted object storage

## Performance targets (to be measured, not claimed)

- Strip check (capture → answer) on a ₹10–15k phone: measured and reported
- No always-on models and no background camera, so the app stays light on battery
- Measured on a budget phone and on the iQOO 16 with HackTracker
