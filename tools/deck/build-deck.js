/* Builds the DawaVaani idea deck in two renderings from ONE slide description:
 *   1) presentation/DawaVaani-Idea-Deck.pptx  (pptxgenjs, editable in PowerPoint)
 *   2) presentation/deck.html                 (web slides; printed to PDF with Edge/Chrome headless)
 * Usage: node build-deck.js <output presentation folder>
 */
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");

const OUT = path.resolve(process.argv[2] || "presentation");
const W = 13.333, H = 7.5, PX = 96;

// ---------------- palette & fonts ----------------
const K = {
  pine: "0F4C45", pine2: "16675D", pine3: "1F8A7C", pineCard: "1A5C54",
  mint: "E6F2EE", mint2: "F3F9F7", tur: "E9A23B", turSoft: "FDF1DC", turInk: "6D4207",
  ink: "17282A", muted: "566866", line: "D6E3DF", white: "FFFFFF", onDark: "D6EBE6",
  ok: "1E8E5A", okSoft: "E3F5EC", bad: "C0392B", badSoft: "FBE7E4", warn: "B7700F", warnSoft: "FDF0D9",
  uns: "56606B", unsSoft: "ECEFF2", phone: "0D1716"
};
const HEAD = "Cambria", BODY = "Calibri", MONO = "Courier New";
const THEME = {
  name: "DawaVaani", headFontFace: HEAD, bodyFontFace: BODY,
  colors: { dk1: K.ink, lt1: K.white, dk2: K.pine, lt2: K.mint, accent1: K.tur, accent2: K.pine3, accent3: K.ok,
            accent4: K.bad, accent5: K.warn, accent6: K.uns, hlink: K.pine2, folHlink: K.pine3 }
};

// ---------------- element constructors ----------------
// paragraph: {runs:[{t,b,i,c,f}], size, color, bullet, after, align, font, bold, italic}
const P = (t, o = {}) => ({ runs: Array.isArray(t) ? t : [{ t }], ...o });
const text = (x, y, w, h, paras, o = {}) => ({ k: "text", x, y, w, h, paras: (Array.isArray(paras) ? paras : [P(paras)]).map((p) => (typeof p === "string" ? P(p) : p)), o });
const rect = (x, y, w, h, o = {}) => ({ k: "rect", x, y, w, h, o });
const oval = (x, y, d, o = {}) => ({ k: "oval", x, y, w: d, h: d, o });
const table = (x, y, w, colW, rows, o = {}) => ({ k: "table", x, y, w, colW, rows, o });
const num = (x, y, d, n, fill = K.tur, color = K.ink) => [oval(x, y, d, { fill }), text(x, y, d, d, [P(String(n), { align: "center", bold: true, size: Math.round(d * 30) })], { valign: "middle", color })];

// ---------------- shared slide chrome ----------------
const TITLE = { x: 0.6, y: 0.42, w: 12.13, h: 0.8 };
const title = (t, dark) => text(TITLE.x, TITLE.y, TITLE.w, TITLE.h, [P(t, { size: 34, bold: true, font: HEAD, color: dark ? K.white : K.pine })], { valign: "middle" });
const lead = (t, dark) => text(0.6, 1.28, 12.13, 0.62, [P(t, { size: 16, color: dark ? K.onDark : K.muted })]);
const card = (x, y, w, h, dark) => rect(x, y, w, h, dark ? { fill: K.pineCard, radius: 0.14 } : { fill: K.white, line: K.line, radius: 0.14, shadow: true });

// ---------------- slides ----------------
const slides = [];
const add = (s) => slides.push(s);

// 1 — cover
add({
  dark: true, section: "Idea", notes: "DawaVaani turns a doctor's confirmed prescription into spoken, camera-checked daily guidance on a budget phone, offline, and brings recorded adherence back to the doctor.",
  els: [
    ...["HealthTech"].flatMap((b, i) => {
      const x = 0.6, w = 1.6;
      return [rect(x, 0.6, w, 0.42, { fill: i === 2 ? K.turSoft : K.pineCard, radius: 0.21 }),
              text(x, 0.6, w, 0.42, [P(b, { size: 13, bold: true, align: "center", color: i === 2 ? K.turInk : K.white })], { valign: "middle" })];
    }),
    text(0.6, 1.55, 7.0, 1.2, [P("DawaVaani", { size: 60, bold: true, font: HEAD, color: K.white })], { valign: "middle" }),
    text(0.6, 2.8, 7.0, 0.6, [P("From the doctor's word to the patient's voice.", { size: 24, italic: true, font: HEAD, color: K.tur })]),
    text(0.6, 3.65, 6.7, 2.0, [P("An offline Prescription-to-Voice Loop. A verified doctor's confirmed prescription travels by encrypted, signed QR to a patient's ₹10–15k Android phone, which speaks the schedule in Telugu, Hindi or English and checks medicine strips with the camera.", { size: 17, color: K.onDark })]),
    text(0.6, 6.25, 6.7, 0.5, [P([{ t: "Team: ", b: true }, { t: "DawaVaani Team" }], { size: 14, color: K.white })]),
    rect(7.85, 0.95, 4.88, 5.65, { fill: K.pineCard, radius: 0.2 }),
    ...[["Doctor confirms", "Every prescription field confirmed by a verified doctor."],
        ["Secure offline handoff", "Encrypted + signed QR. No internet, no typing."],
        ["Patient hears & checks", "Spoken reminders; camera checks the strip."],
        ["Back to the doctor", "Doses recorded as taken or missed."]].flatMap(([h, d], i) => {
      const y = 1.2 + i * 1.3;
      return [...num(8.1, y + 0.05, 0.55, i + 1),
              text(8.85, y, 3.7, 1.2, [P(h, { size: 17, bold: true, color: K.white, after: 2 }), P(d, { size: 14, color: K.onDark })])];
    })
  ]
});

// 2 — problem
add({
  section: "Problem", notes: "Polypharmacy is common in older adults in India. The prescription is written once, often in English. Non-readers depend on memory or family. The doctor rarely learns what happened.",
  els: [
    title("Written once. Followed alone, every day"),
    lead("Older patients often take several medicines. The prescription is in English, strips look alike, the expiry date is tiny — and many patients cannot read."),
    ...[["Widespread", "Polypharmacy is widely prevalent among older adults in India; about 28% use potentially inappropriate medication.", "Systematic review & meta-analysis (2021)"],
        ["Complex", "Complex regimens and poor understanding are recognised reasons why patients do not take medicines as prescribed.", "Adherence studies in Indian older adults"],
        ["Unseen", "The doctor rarely learns what actually happened at home until the patient returns unwell.", "To validate in doctor & caregiver interviews"]].flatMap(([s, b, src], i) => {
      const x = 0.6 + i * 4.16, w = 3.86;
      return [card(x, 2.2, w, 3.55), text(x + 0.3, 2.45, w - 0.6, 0.7, [P(s, { size: 30, bold: true, font: HEAD, color: K.pine })], { valign: "middle" }),
              text(x + 0.3, 3.25, w - 0.6, 1.8, [P(b, { size: 16, color: K.ink })]),
              text(x + 0.3, 5.15, w - 0.6, 0.45, [P("Source: " + src, { size: 11, color: K.muted })])];
    }),
    rect(0.6, 6.05, 12.13, 0.72, { fill: K.mint, radius: 0.12 }),
    text(0.85, 6.05, 11.7, 0.72, [P([{ t: "Who we build for: ", b: true }, { t: "older, low-literacy patients on ₹10–15k Android phones — and the small clinics that treat them." }], { size: 16, color: K.pine })], { valign: "middle" })
  ]
});

// 3 — gap
const Y = { t: "Yes", c: K.ok, b: true }, N = { t: "No", c: K.bad, b: true }, PT = (t) => ({ t, c: K.warn, b: true });
add({
  notes: "Each building block exists in the market. None connects a doctor-confirmed prescription to voice-first, camera-assisted guidance for non-readers, offline, and back to the doctor.",
  els: [
    title("Every piece exists. The loop does not"),
    lead("Comparison by tool category, based on public product descriptions — not an exhaustive market study."),
    table(0.6, 2.1, 12.13, [2.83, 1.86, 1.86, 1.86, 1.86, 1.86], [
      ["Existing tool type", "Doctor-confirmed prescription", "Works for non-readers", "Offline phone-to-phone", "Checks the strip in hand", "Adherence back to doctor"],
      ["Clinic EMR / AI scribe apps", Y, N, N, N, PT("Partly")],
      ["Government teleconsultation", Y, PT("Partly"), N, N, N],
      ["Pill reminder apps", { t: "Typed by user", c: K.bad, b: true }, N, N, N, N],
      ["Read-aloud / vision assist apps", N, Y, N, PT("Reads text only"), N],
      [{ t: "DawaVaani", b: true }, Y, Y, Y, { t: "Matches saved record", c: K.ok, b: true }, { t: "Yes (recorded)", c: K.ok, b: true }]
    ], { highlightLast: true }),
    text(0.6, 6.25, 12.13, 0.5, [P([{ t: "Our innovation is the closed loop: ", b: true, c: K.pine }, { t: "doctor-confirmed prescription → encrypted, signed offline QR → spoken, camera-checked dose → recorded adherence back to the doctor." }], { size: 16, color: K.ink })])
  ]
});

// 4 — loop
add({
  dark: true, section: "Solution", notes: "Two Android apps from one codebase: clinic app and patient app. The core loop needs no server.",
  els: [
    title("The Prescription-to-Voice Loop", true),
    lead("Two Android apps from one codebase — a clinic app for verified doctors and a patient app for patients and caregivers.", true),
    ...[["Doctor confirms", "Structured fields: medicine, strength, morning–afternoon–night, food, duration. Dictation only drafts; the doctor confirms every field."],
        ["Secure offline handoff", "Encrypted for privacy, signed for authenticity, with ID, timestamp and version. Scanned and verified offline."],
        ["Patient hears & checks", "Spoken reminders with photos of the patient's own strips. Camera check gives one of four answers."],
        ["Back to the doctor", "Adherence QR at follow-up shows doses recorded as taken or missed — not proof of swallowing."]].flatMap(([h, b], i) => {
      const x = 0.6 + i * 3.1, w = 2.83;
      return [card(x, 2.15, w, 3.9, true), ...num(x + 0.28, 2.42, 0.6, i + 1),
              text(x + 0.28, 3.2, w - 0.5, 0.75, [P(h, { size: 18, bold: true, color: K.white })], { valign: "top" }),
              text(x + 0.28, 3.95, w - 0.5, 2.0, [P(b, { size: 14, color: K.onDark })])];
    }),
    text(0.6, 6.3, 12.13, 0.5, [P("↺  The loop closes at the next visit — two phones, no internet, no retyping.", { size: 18, italic: true, font: HEAD, color: K.tur })])
  ]
});

// 5 — doctor app
const phoneMock = (x, y, w, h, header, headerFill, headerColor, rows) => {
  const els = [rect(x, y, w, h, { fill: K.phone, radius: 0.35 }), rect(x + 0.14, y + 0.14, w - 0.28, h - 0.28, { fill: "F6FAF9", radius: 0.25 }),
               rect(x + 0.14, y + 0.4, w - 0.28, 0.5, { fill: headerFill }),
               text(x + 0.35, y + 0.4, w - 0.6, 0.5, [P(header, { size: 14, bold: true, color: headerColor })], { valign: "middle" })];
  rows.forEach((r, i) => {
    const ry = y + 1.08 + i * 0.78;
    els.push(rect(x + 0.3, ry, w - 0.6, 0.66, { fill: r.fill || K.white, line: r.line || K.line, radius: 0.1 }));
    els.push(text(x + 0.45, ry, w - 0.9, 0.66, [P([{ t: r.a, b: true }, { t: r.b ? "\n" + r.b : "" }], { size: 11, color: r.color || K.ink })], { valign: "middle" }));
  });
  return els;
};
add({
  notes: "Only verified registered medical practitioners can prescribe. Dictation creates a draft; unclear fields stay empty; signing is blocked until every item is confirmed.",
  els: [
    title("Doctor app: confirm every field"),
    lead("Used by verified registered medical practitioners at small clinics. Works offline."),
    ...[["Log in", "Verified doctor unlocks with PIN or fingerprint"],
        ["Register patient", "Minimal record; consent recorded"],
        ["Record the visit", "Complaint, measured vitals, the doctor's own diagnosis"],
        ["Draft the prescription", "Dictate or tap → structured fields"],
        ["Confirm each item", "Unclear fields stay empty — never guessed"],
        ["Sign", "Encrypted, signed QR appears on screen"]].flatMap(([h, d], i) => {
      const y = 2.1 + i * 0.68;
      return [...num(0.6, y + 0.04, 0.48, i + 1, K.mint, K.pine), text(1.3, y, 6.5, 0.62, [P([{ t: h + " — ", b: true, c: K.pine }, { t: d }], { size: 15, color: K.ink })], { valign: "middle" })];
    }),
    rect(0.6, 6.25, 7.2, 0.55, { fill: K.turSoft, radius: 0.1 }),
    text(0.8, 6.25, 6.9, 0.55, [P([{ t: "Safety: ", b: true }, { t: "AI never invents symptoms, vitals, diagnoses or medicines." }], { size: 14, color: K.turInk })], { valign: "middle" }),
    ...phoneMock(8.9, 1.45, 3.35, 5.25, "Prescription · draft", K.pine, K.white, [
      { a: "Amlodipine 5 mg   ✓ Confirmed", b: "1–0–0 · after food · 30 days", fill: "F4FBF7", line: K.ok },
      { a: "Metformin 500 mg   ✓ Confirmed", b: "1–0–1 · after food · 30 days", fill: "F4FBF7", line: K.ok },
      { a: "Atorvastatin 10 mg   Draft", b: "0–0–1 · after food · 30 days", fill: "FFFAF1", line: K.warn },
      { a: "Sign & create QR (locked)", b: "1 item still needs confirmation", fill: "DDE6E4", line: "DDE6E4", color: K.muted }
    ]),
    text(8.9, 6.72, 3.35, 0.3, [P("Synthetic demo data", { size: 10, color: K.muted, align: "center" })])
  ]
});

// 6 — handoff
add({
  notes: "Signature proves origin and integrity but does not hide content; encryption hides content but does not prove origin. We use both, plus versioning to stop replay of old prescriptions.",
  els: [
    title("Secure offline handoff"),
    lead("A digital signature is not encryption. The prescription QR is both — and it is versioned."),
    ...[["Encrypted", "Privacy", "Contents are unreadable without the patient app. Patient data is never in plain text inside the QR."],
        ["Signed", "Authenticity", "Proves which verified doctor issued it and that nothing was changed. Verified offline against the trusted-doctor list."],
        ["Versioned", "No replay", "Unique ID, timestamp and version. A newer prescription supersedes the older one; old or revoked QRs are rejected."]].flatMap(([h, tag, b], i) => {
      const x = 0.6 + i * 4.16, w = 3.86;
      return [card(x, 2.15, w, 3.0), text(x + 0.3, 2.35, w - 0.6, 0.6, [P([{ t: h + "  " }, { t: "→ " + tag, c: K.pine3, i: true }], { size: 22, bold: true, font: HEAD, color: K.pine })], { valign: "middle" }),
              text(x + 0.3, 3.05, w - 0.6, 2.0, [P(b, { size: 15, color: K.ink })])];
    }),
    rect(0.6, 5.35, 12.13, 1.5, { fill: "0F2321", radius: 0.12 }),
    text(0.9, 5.45, 11.6, 1.35, [P("QR payload (illustrative)", { size: 12, bold: true, color: K.tur, after: 4 }),
      P("rx_id · version · supersedes · issued_at · doctor.key_id · items[drug, strength, slots, food, days]", { size: 13, font: MONO, color: "D9EFE9" }),
      P("payload: AES-256-GCM ciphertext · signature: Ed25519 over header + ciphertext", { size: 13, font: MONO, color: "D9EFE9" })])
  ]
});

// 7 — patient app
const verdicts = [["✓  Matches saved record", "“This packaging matches your saved morning medicine record. Your doctor-confirmed schedule says one tablet after breakfast.”", K.okSoft, K.ok, "145E3C"],
                  ["✕  Does not match", "“This does not match your saved record. Please ask your pharmacist before taking it.”", K.badSoft, K.bad, "7D2117"],
                  ["⚠  Expiry warning", "“The date on this packet appears to have passed. Please ask your pharmacist.”", K.warnSoft, K.warn, "6D4207"],
                  ["?  Not sure", "Default whenever any check is uncertain: “Please ask your family or pharmacist.”", K.unsSoft, K.uns, "33393F"]];
add({
  notes: "The patient app is voice-first. The camera check compares name and strength (and manufacturer when readable) with the doctor-confirmed record. Only four answers are possible.",
  els: [
    title("Patient app: hear it, show it, record it"),
    lead("Voice-first, no reading needed, large buttons — designed for a ₹10–15k phone, fully offline."),
    ...phoneMock(0.6, 1.95, 3.35, 4.85, "Morning medicines · 8:00", K.tur, K.ink, [
      { a: "Amlodipine 5 mg — 1 tablet", b: "photo of your own strip" },
      { a: "Metformin 500 mg — 1 tablet", b: "photo of your own strip" },
      { a: "Listen  (Telugu · Hindi · English)", fill: K.turSoft, line: K.tur },
      { a: "I took it          Not now", fill: K.mint, line: K.pine3 }
    ]),
    text(4.35, 2.05, 8.4, 0.45, [P("Hold a strip to the camera — only four possible answers:", { size: 16, bold: true, color: K.pine })]),
    ...verdicts.flatMap(([h, s, bg, ln, ink], i) => {
      const x = 4.35 + (i % 2) * 4.25, y = 2.65 + Math.floor(i / 2) * 2.0, w = 4.0;
      return [rect(x, y, w, 1.8, { fill: bg, line: ln, lineW: 2, radius: 0.12 }),
              text(x + 0.22, y + 0.12, w - 0.44, 1.6, [P(h, { size: 16, bold: true, color: ink, after: 4 }), P(s, { size: 13, color: ink })])];
    }),
    text(4.35, 6.72, 8.4, 0.45, [P("Missed dose → “please ask your doctor or pharmacist”. Never a double dose, never “safe to take”.", { size: 13, italic: true, color: K.muted })])
  ]
});

// 8 — roles
add({
  section: "Trust & safety", notes: "Role-based access. Prescribing only for verified registered medical practitioners. Pharmacist is Phase 2.",
  els: [
    title("Who uses it — and their limits"),
    lead("Role-based access with an audit log. Prescribing is only for verified registered medical practitioners."),
    ...[["Doctor (verified RMP)", "Records visits, builds and signs prescriptions, reviews adherence.", "Cannot sign while verification is pending."],
        ["Clinic staff", "Registers patients, records consent, enters measured vitals.", "Cannot diagnose, prescribe or sign."],
        ["Patient", "Imports QR, hears reminders, checks strips, records doses.", "Gets no diagnosis or dose advice from AI."],
        ["Caregiver / family", "Helps setup, records doses on behalf (marked), alerts with consent.", "Cannot change the prescription."],
        ["Pharmacist  (Phase 2)", "Reads the patient's Rx QR, helps photograph dispensed strips.", "Cannot edit; no referral fees."],
        ["Verification admin", "Checks council registers, approves, suspends, re-verifies yearly.", "Cannot see patient records."]].flatMap(([h, does, never], i) => {
      const x = 0.6 + (i % 3) * 4.16, y = 2.15 + Math.floor(i / 3) * 2.35, w = 3.86;
      return [card(x, y, w, 2.1), text(x + 0.25, y + 0.15, w - 0.5, 1.85, [P(h, { size: 17, bold: true, color: K.pine, after: 4 }),
        P([{ t: "Does: ", b: true, c: K.ok }, { t: does }], { size: 14, color: K.ink, after: 3 }), P([{ t: "Never: ", b: true, c: K.bad }, { t: never }], { size: 14, color: K.ink })])];
    })
  ]
});

// 9 — verification
add({
  notes: "MVP: manual verification against the official medical council register. Phase 2: link the ABDM Healthcare Professionals Registry. Overseas professionals contribute education only.",
  els: [
    title("How a doctor becomes able to sign"),
    lead("No informal providers as prescribers. Verification is recorded, repeated yearly, and reversible."),
    ...[["Sign up", "Name, council, registration number & year, ID document. Status: pending."],
        ["Check register", "Admin checks the official medical council register; evidence and date recorded."],
        ["Create key", "Signing key generated inside Android Keystore; it never leaves the phone."],
        ["Trust key", "Public key added to the trusted-doctor list patient apps use offline."],
        ["Re-verify", "Yearly re-check. Suspension or a lost phone revokes the key."]].flatMap(([h, b], i) => {
      const x = 0.6 + i * 2.46, w = 2.2;
      return [card(x, 2.25, w, 3.2), ...num(x + 0.22, 2.45, 0.5, i + 1), text(x + 0.22, 3.1, w - 0.4, 0.5, [P(h, { size: 17, bold: true, color: K.pine })]),
              text(x + 0.22, 3.6, w - 0.4, 1.8, [P(b, { size: 14, color: K.ink })]),
              ...(i < 4 ? [text(x + w, 3.55, 0.26, 0.5, [P("→", { size: 20, bold: true, color: K.tur, align: "center" })], { valign: "middle" })] : [])];
    }),
    rect(0.6, 5.8, 5.95, 1.0, { fill: K.mint, radius: 0.12 }),
    text(0.85, 5.8, 5.5, 1.0, [P([{ t: "Phase 2: ", b: true }, { t: "link the ABDM Healthcare Professionals Registry ID (sandbox access to be applied for)." }], { size: 14, color: K.pine })], { valign: "middle" }),
    rect(6.78, 5.8, 5.95, 1.0, { fill: K.turSoft, radius: 0.12 }),
    text(7.03, 5.8, 5.5, 1.0, [P([{ t: "Overseas doctors: ", b: true }, { t: "educational content only. Clinical care in India needs valid Indian registration." }], { size: 14, color: K.turInk })], { valign: "middle" })
  ]
});

// 10 — safety
add({
  notes: "AI assists reading and speaking only. Matching requires name and strength agreement, dose window, and photo similarity. Default is Not sure.",
  els: [
    title("AI helps read and speak. It never decides"),
    card(0.6, 1.6, 5.9, 4.35),
    text(0.9, 1.8, 5.4, 4.0, [P("AI never…", { size: 20, bold: true, font: HEAD, color: K.bad, after: 8 }),
      ...["invents symptoms, vitals, diagnoses or prescriptions", "prescribes, changes a dose or advises a double dose", "says a medicine is “safe to take”", "treats OCR text as guaranteed medicine identity", "suggests alternative medicines"].map((s) => P(s, { size: 17, color: K.ink, bullet: true, after: 6 }))]),
    card(6.83, 1.6, 5.9, 4.35),
    text(7.13, 1.8, 5.4, 4.0, [P("“Matches” only if ALL are true", { size: 20, bold: true, font: HEAD, color: K.ok, after: 8 }),
      ...["Medicine name and strength agree with the doctor-confirmed record", "Manufacturer agrees too, when readable", "Current time is inside that dose window", "Expiry date is readable and not passed", "Photo resembles the saved strip"].map((s) => P(s, { size: 17, color: K.ink, bullet: true, after: 6 })),
      P("Anything else → “Does not match” or “Not sure”.", { size: 15, bold: true, color: K.pine })]),
    rect(0.6, 6.2, 12.13, 0.6, { fill: K.turSoft, radius: 0.1 }),
    text(0.85, 6.2, 11.7, 0.6, [P([{ t: "Law: ", b: true }, { t: "designed with India's DPDP Act & Rules 2025 and the Telemedicine Practice Guidelines in mind. No compliance claimed before legal review." }], { size: 14, color: K.turInk })], { valign: "middle" })
  ]
});

// 11 — phone central
add({
  dark: true, section: "Technology", notes: "The phone does everything: camera, on-device recognition, secure hardware, voice. We will measure on a budget phone and on the iQOO 16.",
  els: [
    title("Two phones. No servers. No internet", true),
    lead("The phone is not a window to a cloud service — it is the whole system.", true),
    ...[["Camera", "Medicine strips, expiry dates, prescription QR, adherence QR."],
        ["On-device AI", "Text recognition and barcode/QR reading run offline."],
        ["Secure hardware", "Doctor keys in Android Keystore; encrypted local database."],
        ["Voice", "Telugu, Hindi, English speech; dictation drafts for doctors."]].flatMap(([h, b], i) => {
      const x = 0.6 + (i % 2) * 3.65, y = 2.15 + Math.floor(i / 2) * 2.15, w = 3.4;
      return [card(x, y, w, 1.95, true), text(x + 0.25, y + 0.2, w - 0.5, 1.6, [P(h, { size: 19, bold: true, color: K.white, after: 6 }), P(b, { size: 15, color: K.onDark })])];
    }),
    rect(8.15, 2.15, 4.58, 4.1, { fill: K.tur, radius: 0.18 }),
    text(8.45, 2.4, 4.0, 1.2, [P("₹10–15k", { size: 54, bold: true, font: HEAD, color: K.ink })], { valign: "middle" }),
    text(8.45, 3.65, 4.0, 2.5, [P("Designed for the phone families own.", { size: 17, bold: true, color: K.ink, after: 8 }),
      P("We will measure speed, memory, battery and temperature on a budget phone and on the iQOO 16 — and report misses as well as hits.", { size: 15, color: K.ink })]),
    text(0.6, 6.5, 12.13, 0.4, [P("No heavy AI models · no always-on processes · light on battery", { size: 15, italic: true, color: K.tur })])
  ]
});

// 12 — architecture
add({
  notes: "Clinic app and patient app share one Kotlin codebase with two flavours. Backend is optional and Phase 2.",
  els: [
    title("Architecture: offline-first, on-device"),
    lead("Deterministic rules where safety matters; AI only for reading text and speech."),
    ...[["Clinic app", "MVP", K.pine2, ["Patient & visit records", "Structured prescription builder", "Dictation → draft → confirm", "Encrypt + sign → QR", "Adherence QR reader", "Room + SQLCipher, Keystore, audit log"]],
        ["Patient app", "MVP", K.tur, ["QR import, signature & version check", "Voice schedule (text-to-speech)", "Reminders (alarms)", "Strip photo binding", "ML Kit OCR + barcode, match rules", "Dose log, adherence QR"]],
        ["Backend", "Phase 2", K.uns, ["FastAPI + PostgreSQL, India-hosted", "Opt-in sync (outbox, idempotency)", "Doctor verification workflow", "Trusted-key list & revocation", "Consent records, audit"]]].flatMap(([h, tag, c, items], i) => {
      const x = 0.6 + i * 4.16, w = 3.86;
      return [rect(x, 2.1, w, 3.85, { fill: K.white, line: c, lineW: 2.5, radius: 0.14 }),
              text(x + 0.25, 2.25, w - 0.5, 0.5, [P([{ t: h + "  " }, { t: tag, c, i: true }], { size: 19, bold: true, font: HEAD, color: K.pine })], { valign: "middle" }),
              text(x + 0.25, 2.85, w - 0.5, 3.0, items.map((s) => P(s, { size: 14, color: K.ink, bullet: true, after: 4 })))];
    }),
    text(0.6, 6.1, 12.13, 0.35, [P("Clinic app  ⇄  encrypted, signed QR  ⇄  Patient app        ·        backend optional, later", { size: 14, bold: true, color: K.pine2, align: "center" })]),
    text(0.6, 6.5, 12.13, 0.4, [P([{ t: "Stack: ", b: true }, { t: "Kotlin · Jetpack Compose · CameraX · Google ML Kit · Android TTS & SpeechRecognizer · Room + SQLCipher · Keystore · Tink · ZXing · WorkManager" }], { size: 13, color: K.muted, align: "center" })])
  ]
});

// 13 — impact
add({
  section: "Impact", notes: "Hard safety gate: zero false matches on twenty deliberately mismatched strip and time pairs.",
  els: [
    title("What we will measure — and report honestly"),
    lead("Every number reported with misses, not only successes. Synthetic patients only; real strips only for text recognition."),
    card(0.6, 2.1, 7.4, 4.7),
    text(0.9, 2.3, 6.9, 4.4, [P("Metrics", { size: 20, bold: true, font: HEAD, color: K.pine, after: 8 }),
      ...["Packaging-match accuracy (name, strength, expiry) on 50 real strips", "False “matches” on 20 deliberately mismatched strip/time pairs", "Doctor time to issue a confirmed prescription vs. handwriting", "Steps for a non-reader to check a medicine (consenting volunteers)", "Speed, memory, battery, temperature — budget phone and iQOO 16"].map((s) => P(s, { size: 18, color: K.ink, bullet: true, after: 16 }))]),
    rect(8.33, 2.1, 4.4, 4.7, { fill: K.pine, radius: 0.16 }),
    text(8.6, 2.35, 3.9, 1.6, [P("0", { size: 96, bold: true, font: HEAD, color: K.tur })], { valign: "middle" }),
    text(8.6, 4.0, 3.9, 2.6, [P("false “matches” allowed", { size: 20, bold: true, color: K.white, after: 8 }),
      P("Safety requirement: 20 mismatched strip/time pairs must all return “does not match” or “not sure”.", { size: 15, color: K.onDark })])
  ]
});

// 14 — business
add({
  notes: "All business points are hypotheses to test. Health care, including preventive health care, is an eligible CSR activity under Schedule VII.",
  els: [
    title("Free for patients. Sustainable for clinics"),
    lead("Business model hypotheses — to be tested with clinics and partners."),
    ...[["Patient app", "Free forever. No ads, no sale of personal data."],
        ["Clinic app", "Free basic tier; paid multi-device, sync and reports."],
        ["Hospitals", "Discharge-medicine follow-up programmes."],
        ["Sponsored care", "Roadmap: CSR health budgets and NGOs fund consultation vouchers via a transparent, audited ledger."]].flatMap(([h, b], i) => {
      const x = 0.6 + i * 3.1, w = 2.83;
      return [card(x, 2.15, w, 2.9), ...num(x + 0.25, 2.4, 0.5, i + 1, K.mint, K.pine), text(x + 0.25, 3.05, w - 0.5, 0.5, [P(h, { size: 17, bold: true, color: K.pine })]),
              text(x + 0.25, 3.6, w - 0.5, 1.4, [P(b, { size: 14, color: K.ink })])];
    }),
    rect(0.6, 5.35, 5.95, 1.45, { fill: K.mint, radius: 0.12 }),
    text(0.85, 5.45, 5.5, 1.25, [P("Team edge", { size: 16, bold: true, color: K.pine, after: 4 }), P("Experience building healthcare call-centre systems supports follow-up services for clinics.", { size: 14, color: K.ink })]),
    rect(6.78, 5.35, 5.95, 1.45, { fill: K.badSoft, radius: 0.12 }),
    text(7.03, 5.45, 5.5, 1.25, [P("Never", { size: 16, bold: true, color: K.bad, after: 4 }), P("Ads on medical data · data sales · pharmacy referral fees · sponsors seeing individual records.", { size: 14, color: K.ink })])
  ]
});

// 17 — close
add({
  dark: true, section: "Close", notes: "DawaVaani turns the doctor's confirmed prescription into guidance every patient can hear, check and follow, on the phone they already own, offline.",
  els: [
    text(0.6, 1.2, 12.13, 1.0, [P("DawaVaani", { size: 54, bold: true, font: HEAD, color: K.white })], { valign: "middle" }),
    text(0.6, 2.25, 12.13, 0.7, [P("From the doctor's word to the patient's voice — and back.", { size: 28, italic: true, font: HEAD, color: K.tur })]),
    text(0.6, 3.3, 11.0, 1.3, [P("A doctor's confirmed prescription that every patient can hear, check and follow — on the ₹10–15k phone they already own, with no internet, and with AI that never invents a medicine.", { size: 19, color: K.onDark })]),
    rect(0.6, 4.95, 12.13, 1.55, { fill: K.pineCard, radius: 0.16 }),
    text(0.9, 5.05, 11.6, 1.35, [P([{ t: "Team: ", b: true }, { t: "DawaVaani Team" }], { size: 16, color: K.white, after: 6 }),
      P([{ t: "Project site: ", b: true }, { t: "https://github.com/arunkumarkanjarla/dawavaani.git" }], { size: 16, color: K.white, after: 6 }),
      P("All patients, doctors and readings shown are synthetic. Not a medical device; no medical advice.", { size: 13, italic: true, color: K.onDark })])
  ]
});

// ======================= PPTX RENDERER =======================
async function buildPptx(file) {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.title = "DawaVaani — Idea Deck";
  pres.subject = "DawaVaani · HealthTech";
  pres.author = "Team DawaVaani";
  pres.theme = { headFontFace: HEAD, bodyFontFace: BODY };
  const footer = (dark) => [
    { text: { text: "DawaVaani · HealthTech", options: { x: 0.6, y: 7.05, w: 8, h: 0.3, fontSize: 10, color: dark ? "9FC8BF" : K.muted, fontFace: BODY, margin: 0 } } }
  ];
  pres.defineSlideMaster({ title: "DV_LIGHT", background: { color: K.white }, objects: footer(false),
    slideNumber: { x: 12.3, y: 7.05, w: 0.45, h: 0.3, fontSize: 10, color: K.muted, fontFace: BODY, align: "right" } });
  pres.defineSlideMaster({ title: "DV_DARK", background: { color: K.pine }, objects: footer(true),
    slideNumber: { x: 12.3, y: 7.05, w: 0.45, h: 0.3, fontSize: 10, color: "9FC8BF", fontFace: BODY, align: "right" } });

  let n = 0;
  for (const s of slides) {
    n++;
    if (s.section) pres.addSection({ title: s.section });
    const sl = pres.addSlide({ masterName: s.dark ? "DV_DARK" : "DV_LIGHT", sectionTitle: currentSection(s) });
    for (const e of s.els) drawPptx(pres, sl, e, n);
    if (s.notes) sl.addNotes(s.notes);
  }
  await pres.writeFile({ fileName: file });
}
let _sec = "Idea";
function currentSection(s) { if (s.section) _sec = s.section; return _sec; }

function drawPptx(pres, sl, e, n) {
  const id = (k) => `s${n}-${k}-${Math.round(e.x * 100)}-${Math.round(e.y * 100)}`;
  if (e.k === "rect" || e.k === "oval") {
    const o = e.o;
    const shape = e.k === "oval" ? pres.shapes.OVAL : (o.radius ? pres.shapes.ROUNDED_RECTANGLE : pres.shapes.RECTANGLE);
    const opts = { x: e.x, y: e.y, w: e.w, h: e.h, fill: { color: o.fill || K.white }, objectName: id(e.k),
      line: o.line ? { color: o.line, width: o.lineW || 0.75 } : { type: "none" } };
    if (o.radius) opts.rectRadius = Math.min(o.radius / Math.min(e.w, e.h), 0.5);
    if (o.shadow) opts.shadow = { type: "outer", blur: 8, offset: 2, angle: 90, color: "0F4C45", opacity: 0.12 };
    sl.addShape(shape, opts);
  } else if (e.k === "text") {
    const runs = [];
    e.paras.forEach((p, pi) => {
      p.runs.forEach((r, ri) => {
        const o = { fontSize: p.size || 14, color: r.c || p.color || e.o.color || K.ink, bold: r.b ?? p.bold ?? false, italic: r.i ?? p.italic ?? false,
                    fontFace: r.f || p.font || BODY, align: p.align || e.o.align || "left" };
        if (ri === 0 && p.bullet) o.bullet = { indent: 16 };
        if (p.after !== undefined) o.paraSpaceAfter = p.after;
        if (ri === p.runs.length - 1 && pi < e.paras.length - 1) o.breakLine = true;
        runs.push({ text: r.t, options: o });
      });
    });
    sl.addText(runs, { x: e.x, y: e.y, w: e.w, h: e.h, margin: 0, valign: e.o.valign || "top", isTextBox: true, objectName: id("text"), lineSpacingMultiple: 1.0 });
  } else if (e.k === "table") {
    const rows = e.rows.map((row, ri) => row.map((c) => {
      const cell = typeof c === "string" ? { t: c } : c;
      const head = ri === 0, hl = e.o.highlightLast && ri === e.rows.length - 1;
      return { text: cell.t, options: { bold: head || !!cell.b, color: head ? K.pine : (cell.c || K.ink), fill: { color: head ? K.mint : hl ? K.turSoft : K.white },
        fontSize: head ? 13 : 14, fontFace: BODY, valign: "middle", margin: [0.06, 0.1, 0.06, 0.1] } };
    }));
    sl.addTable(rows, { x: e.x, y: e.y, w: e.w, colW: e.colW, rowH: 0.6, border: { type: "solid", pt: 0.75, color: K.line }, objectName: id("table") });
  }
}

// ======================= HTML RENDERER =======================
function buildHtml(file) {
  const px = (v) => (v * PX).toFixed(1) + "px";
  const pt = (v) => (v * 96 / 72).toFixed(2) + "px";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])).replace(/\n/g, "<br>");
  const fam = (f) => f === HEAD ? "Cambria, Georgia, serif" : f === MONO ? "'Courier New', monospace" : "Calibri, Carlito, Arial, sans-serif";
  const el = (e) => {
    const box = `left:${px(e.x)};top:${px(e.y)};width:${px(e.w)};height:${px(e.h)};`;
    if (e.k === "rect" || e.k === "oval") {
      const o = e.o;
      const r = e.k === "oval" ? "50%" : (o.radius ? px(o.radius) : "0");
      return `<div class="sh" style="${box}background:#${o.fill || K.white};border-radius:${r};${o.line ? `border:${(o.lineW || 0.75) * 96 / 72}px solid #${o.line};` : ""}${o.shadow ? "box-shadow:0 2px 8px rgba(15,76,69,.12);" : ""}"></div>`;
    }
    if (e.k === "text") {
      const ps = e.paras.map((p) => {
        const inner = p.runs.map((r) => `<span style="color:#${r.c || p.color || e.o.color || K.ink};font-weight:${(r.b ?? p.bold) ? 700 : 400};font-style:${(r.i ?? p.italic) ? "italic" : "normal"};font-family:${fam(r.f || p.font || BODY)}">${esc(r.t)}</span>`).join("");
        return `<p class="${p.bullet ? "bl" : ""}" style="font-size:${pt(p.size || 14)};text-align:${p.align || e.o.align || "left"};margin:0 0 ${pt(p.after || 0)};color:#${p.color || K.ink}">${inner}</p>`;
      }).join("");
      const jc = e.o.valign === "middle" ? "center" : e.o.valign === "bottom" ? "flex-end" : "flex-start";
      return `<div class="tx" style="${box}justify-content:${jc}">${ps}</div>`;
    }
    if (e.k === "table") {
      const head = e.rows[0];
      const cols = e.colW.map((w) => `<col style="width:${px(w)}">`).join("");
      const trs = e.rows.map((row, ri) => `<tr>${row.map((c) => {
        const cell = typeof c === "string" ? { t: c } : c;
        const hl = e.o.highlightLast && ri === e.rows.length - 1;
        const tag = ri === 0 ? "th" : "td";
        return `<${tag} style="color:#${ri === 0 ? K.pine : cell.c || K.ink};font-weight:${ri === 0 || cell.b ? 700 : 400};background:#${ri === 0 ? K.mint : hl ? K.turSoft : K.white};font-size:${pt(ri === 0 ? 13 : 14)}">${esc(cell.t)}</${tag}>`;
      }).join("")}</tr>`).join("");
      void head;
      return `<table class="tb" style="left:${px(e.x)};top:${px(e.y)};width:${px(e.w)}"><colgroup>${cols}</colgroup>${trs}</table>`;
    }
    return "";
  };
  const body = slides.map((s, i) => `<section class="slide ${s.dark ? "dark" : ""}" aria-label="Slide ${i + 1}">
${s.els.map(el).join("\n")}
<div class="ft">DawaVaani · HealthTech</div><div class="pn">${i + 1}</div>
</section>`).join("\n");
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>DawaVaani — Idea Deck</title>
<link rel="icon" href="../assets/img/favicon.svg" type="image/svg+xml">
<style>
@page { size: 13.333in 7.5in; margin: 0; }
html, body { margin: 0; background: #2a3a38; }
.wrap { padding: 24px 0; }
.frame { margin: 0 auto 24px; width: min(1280px, 96vw); aspect-ratio: 16 / 9; position: relative; overflow: hidden; box-shadow: 0 8px 30px rgba(0,0,0,.35); }
.slide { position: absolute; left: 0; top: 0; width: 1280px; height: 720px; background: #fff; transform-origin: 0 0; overflow: hidden;
  font-family: Calibri, Carlito, Arial, sans-serif; line-height: 1.18; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.slide.dark { background: #${K.pine}; }
.sh, .tx, .tb { position: absolute; box-sizing: border-box; }
.tx { display: flex; flex-direction: column; overflow: visible; }
.tx p { white-space: normal; }
.tx p.bl { padding-left: 21px; position: relative; }
.tx p.bl::before { content: "•"; position: absolute; left: 2px; }
.tb { border-collapse: collapse; table-layout: fixed; }
.tb th, .tb td { border: 1px solid #${K.line}; padding: 6px 10px; height: 57.6px; box-sizing: border-box; vertical-align: middle; text-align: left; font-family: Calibri, Carlito, Arial, sans-serif; line-height: 1.15; }
.ft { position: absolute; left: 57.6px; top: 676.8px; font-size: 13.3px; color: #${K.muted}; }
.pn { position: absolute; right: 55px; top: 676.8px; font-size: 13.3px; color: #${K.muted}; }
.dark .ft, .dark .pn { color: #9FC8BF; }
.bar { position: sticky; top: 0; z-index: 5; background: #0b2b27; color: #e3f1ee; font: 600 14px Calibri, Arial, sans-serif; padding: 10px 16px; display: flex; gap: 16px; justify-content: center; }
.bar a { color: #E9A23B; }
@media print {
  html, body { background: #fff; }
  .bar { display: none; }
  .wrap { padding: 0; }
  .frame { width: 13.333in; height: 7.5in; margin: 0; box-shadow: none; page-break-after: always; break-after: page; aspect-ratio: auto; }
  .frame:last-child { page-break-after: auto; break-after: auto; }
  .slide { transform: scale(1) !important; }
}
</style></head><body>
<div class="bar"><span>DawaVaani — Idea Deck (${slides.length} slides)</span><a href="DawaVaani-Idea-Deck.pdf">PDF</a><a href="DawaVaani-Idea-Deck.pptx">PPTX</a><a href="../index.html">Project site</a></div>
<div class="wrap">
${body.split('<section').filter(Boolean).map((sec) => `<div class="frame"><section${sec}</div>`).join("\n")}
</div>
<script>
function fit(){document.querySelectorAll('.frame').forEach(function(f){var s=f.querySelector('.slide');if(matchMedia('print').matches){s.style.transform='';return;}s.style.transform='scale('+(f.clientWidth/1280)+')';});}
addEventListener('resize',fit);addEventListener('load',fit);fit();
</script>
</body></html>`;
  fs.writeFileSync(file, html, "utf8");
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const pptxFile = path.join(OUT, "DawaVaani-Idea-Deck.pptx");
  await buildPptx(pptxFile);
  buildHtml(path.join(OUT, "deck.html"));
  const themePath = process.env.APPLY_THEME;
  if (themePath) {
    const { applyTheme } = require(themePath);
    await applyTheme(pptxFile, THEME);
  }
  console.log("Built", slides.length, "slides →", OUT);
})().catch((e) => { console.error(e); process.exit(1); });
