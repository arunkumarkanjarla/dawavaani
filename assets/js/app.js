/* DawaVaani concept site — interactive walkthrough (no dependencies).
   Everything here is a web SIMULATION of the planned Android apps, using synthetic data. */
(function () {
  "use strict";

  // ---------------- state ----------------
  const state = {
    step: 0,
    lang: "te",
    confirmed: new Set(),      // confirmed prescription item ids
    scenario: null,            // strip check scenario
    replayTried: false
  };

  // ---------------- synthetic data ----------------
  const DOCTOR = { name: "Dr. A. Rao", council: "State Medical Council (demo)", reg: "DEMO-12345", key: "k-2026-01" };
  const PATIENT = { name: "Lakshmamma", age: 68, sex: "F", village: "Demo village, Telangana", id: "P-000045" };
  const RX = [
    { id: "amlo", drug: "Amlodipine", strength: "5 mg", slots: "1 – 0 – 0", food: "After food", days: "30 days", when: "morning" },
    { id: "metf", drug: "Metformin", strength: "500 mg", slots: "1 – 0 – 1", food: "After food", days: "30 days", when: "morning + night" },
    { id: "ator", drug: "Atorvastatin", strength: "10 mg", slots: "0 – 0 – 1", food: "After food", days: "30 days", when: "night" }
  ];

  // Spoken phrases (to be reviewed by native speakers before user testing)
  const SAY = {
    reminder: {
      te: "లక్ష్మమ్మ గారు, ఉదయం మందుల సమయం అయింది. రెండు మందులు ఉన్నాయి.",
      hi: "लक्ष्मम्मा जी, सुबह की दवा का समय हो गया है। दो दवाइयाँ हैं।",
      en: "Lakshmamma, it is time for your morning medicines. There are two medicines."
    },
    match: {
      te: "ఈ ప్యాకెట్ మీ సేవ్ చేసిన ఉదయం మందు రికార్డుతో సరిపోతుంది. డాక్టర్ నిర్ధారించిన షెడ్యూల్ ప్రకారం, టిఫిన్ తర్వాత ఒక మాత్ర.",
      hi: "यह पैकेट आपकी सुबह की दवा के सेव किए गए रिकॉर्ड से मेल खाता है। डॉक्टर द्वारा पुष्टि किए गए शेड्यूल के अनुसार नाश्ते के बाद एक गोली।",
      en: "This packaging matches your saved morning medicine record. Your doctor-confirmed schedule says one tablet after breakfast."
    },
    nomatch: {
      te: "ఇది మీ సేవ్ చేసిన రికార్డుతో సరిపోలడం లేదు. వేసుకునే ముందు దయచేసి ఫార్మసిస్ట్‌ని అడగండి.",
      hi: "यह आपके सेव किए गए रिकॉर्ड से मेल नहीं खाता। लेने से पहले कृपया फार्मासिस्ट से पूछें।",
      en: "This does not match your saved record. Please ask your pharmacist before taking it."
    },
    expired: {
      te: "హెచ్చరిక: ఈ ప్యాకెట్ మీద గడువు తేదీ దాటిపోయినట్లు ఉంది. దయచేసి ఫార్మసిస్ట్‌ని అడగండి.",
      hi: "चेतावनी: इस पैकेट पर समाप्ति तिथि निकल चुकी लगती है। कृपया फार्मासिस्ट से पूछें।",
      en: "Expiry warning: the date on this packet appears to have passed. Please ask your pharmacist."
    },
    unsure: {
      te: "నాకు ఖచ్చితంగా తెలియడం లేదు. దయచేసి మీ కుటుంబ సభ్యులను లేదా ఫార్మసిస్ట్‌ని అడగండి.",
      hi: "मुझे पक्का पता नहीं है। कृपया अपने परिवार या फार्मासिस्ट से पूछें।",
      en: "I am not sure. Please ask your family or your pharmacist."
    },
    missed: {
      te: "ఒక మోతాదు తప్పిపోతే, మీ డాక్టర్ లేదా ఫార్మసిస్ట్‌ని అడగండి.",
      hi: "अगर कोई खुराक छूट जाए, तो अपने डॉक्टर या फार्मासिस्ट से पूछें।",
      en: "If you miss a dose, please ask your doctor or pharmacist."
    }
  };
  const LANG_CODE = { te: "te-IN", hi: "hi-IN", en: "en-IN" };
  const UI = {
    morning: { te: "ఉదయం మందులు", hi: "सुबह की दवा", en: "Morning medicines" },
    took: { te: "✓ వేసుకున్నాను", hi: "✓ ले ली", en: "✓ I took it" },
    notnow: { te: "తర్వాత", hi: "बाद में", en: "Not now" },
    play: { te: "🔊 వినండి", hi: "🔊 सुनें", en: "🔊 Listen" },
    show: { te: "📷 ప్యాకెట్ చూపించండి", hi: "📷 पैकेट दिखाएँ", en: "📷 Show me the strip" }
  };
  const t = (o) => o[state.lang] || o.en;

  // ---------------- helpers ----------------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function speak(text) {
    if (!("speechSynthesis" in window)) { toast("Speech is not available in this browser. On Android, the phone's text-to-speech is used."); return; }
    const code = LANG_CODE[state.lang];
    const u = new SpeechSynthesisUtterance(text);
    u.lang = code;
    u.rate = 0.9;
    const voices = speechSynthesis.getVoices();
    const v = voices.find((x) => x.lang && x.lang.toLowerCase().startsWith(code.toLowerCase().slice(0, 2)));
    if (v) u.voice = v;
    else if (voices.length) toast("No " + code + " voice in this browser — on Android the phone's own " + code + " voice is used.");
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }

  // illustrative QR-like pattern (NOT a real QR code)
  function drawQR(canvas, seedStr) {
    const n = 25, px = 6;
    canvas.width = n * px; canvas.height = n * px;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    let seed = 0; for (const ch of seedStr) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    ctx.fillStyle = "#0d1716";
    const finder = (x, y) => {
      ctx.fillRect(x * px, y * px, 7 * px, 7 * px);
      ctx.fillStyle = "#fff"; ctx.fillRect((x + 1) * px, (y + 1) * px, 5 * px, 5 * px);
      ctx.fillStyle = "#0d1716"; ctx.fillRect((x + 2) * px, (y + 2) * px, 3 * px, 3 * px);
    };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const inF = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
      if (!inF && rnd() > 0.52) ctx.fillRect(x * px, y * px, px, px);
    }
    finder(0, 0); finder(n - 7, 0); finder(0, n - 7);
  }

  // ---------------- screen fragments ----------------
  const status = (right) => `<div class="statusbar"><span>10:42</span><span>${right || "✈ Offline · 🔋 78%"}</span></div>`;
  const docBar = (title) => `${status()}<div class="appbar doc"><span>${title}</span><span>👩‍⚕️</span></div>`;
  const patBar = (title) => `${status()}<div class="appbar pat"><span>${title}</span><span>🔊</span></div>`;
  const idlePat = (msg) => `${patBar("DawaVaani")}<div class="idle"><div><span class="ico">📱</span>${msg}</div></div>`;
  const idleDoc = (msg) => `${docBar("DawaVaani Clinic")}<div class="idle"><div><span class="ico">🏥</span>${msg}</div></div>`;

  function rxCards(interactive) {
    return RX.map((r) => {
      const ok = state.confirmed.has(r.id);
      return `<div class="rx-item ${ok ? "ok" : ""}">
        <div class="rx-field"><span class="rx-name">${r.drug} ${r.strength}</span>
          ${ok ? '<span class="s-tag t-ok">Confirmed</span>' : (interactive ? `<button class="mini-btn" data-confirm="${r.id}">Confirm</button>` : '<span class="s-tag t-warn">Draft</span>')}</div>
        <div class="rx-meta">Tablet · ${r.slots} (M–A–N) · ${r.food} · ${r.days}</div>
      </div>`;
    }).join("");
  }

  // ---------------- steps ----------------
  const STEPS = [
    {
      short: "Verified doctor", who: "Doctor + verifier", active: "doc",
      title: "Only a verified doctor can prescribe",
      body: `<p>${DOCTOR.name} signed up with their council and registration number. A verification admin checked it against the official medical council register and approved it.</p>
             <p>A signing key was then created inside the phone's secure hardware (Android Keystore). Its public key is on the trusted-doctor list that patient apps use to verify prescriptions offline.</p>`,
      safety: "<b>Safety:</b> while verification is pending, prescribing and signing are switched off. Informal providers are not onboarded as prescribers.",
      doc: () => `${docBar("DawaVaani Clinic")}<div class="sbody">
          <div class="s-card"><h5>${DOCTOR.name}</h5>
            <div class="s-row"><span>Council</span><span>${DOCTOR.council}</span></div>
            <div class="s-row"><span>Reg. no.</span><span>${DOCTOR.reg}</span></div>
            <div class="s-row"><span>Status</span><span class="s-tag t-ok">✓ Verified RMP</span></div>
            <div class="s-row"><span>Signing key</span><span>🔐 Keystore · ${DOCTOR.key}</span></div>
          </div>
          <div class="s-card"><h5>Today</h5><div class="s-row"><span>Patients waiting</span><span>3</span></div><div class="s-row"><span>Follow-ups due</span><span>1</span></div></div>
          <button class="s-btn">+ New patient</button>
          <p class="s-muted">Prescribing enabled · works offline</p></div>`,
      pat: () => idlePat("No prescription yet.<br>Scan your doctor's QR to begin.")
    },
    {
      short: "Register patient", who: "Doctor or clinic staff", active: "doc",
      title: "Register the patient — with consent",
      body: `<p>The doctor or clinic staff creates a minimal record: name, age, sex, village, optional phone. Consent for storing the record and sharing the prescription with the patient's phone is recorded.</p>
             <p>Known allergies are noted. Every action is written to an append-only audit log under the user's own login.</p>`,
      safety: "<b>Privacy:</b> only the fields needed for care are collected. Data is encrypted on the clinic phone (SQLCipher, key in Keystore).",
      doc: () => `${docBar("New patient")}<div class="sbody">
          <div class="s-card"><h5>Patient</h5>
            <div class="s-row"><span>Name</span><span>${PATIENT.name}</span></div>
            <div class="s-row"><span>Age / sex</span><span>${PATIENT.age} / ${PATIENT.sex}</span></div>
            <div class="s-row"><span>Village</span><span>${PATIENT.village}</span></div>
            <div class="s-row"><span>Phone</span><span>optional</span></div>
            <div class="s-row"><span>Allergies</span><span>None known</span></div></div>
          <div class="s-card"><h5>Consent</h5><div class="s-row"><span>Record &amp; share Rx</span><span class="s-tag t-ok">✓ Given (verbal, witnessed)</span></div></div>
          <button class="s-btn">Save patient</button>
          <p class="s-muted">Synthetic demo data</p></div>`,
      pat: () => idlePat("No prescription yet.<br>Scan your doctor's QR to begin.")
    },
    {
      short: "Visit & vitals", who: "Doctor", active: "doc",
      title: "The doctor records the visit",
      body: `<p>The doctor enters the complaint, measured vitals and their own diagnosis. Staff may type measured vitals; the doctor reviews them.</p>
             <p>Fields are typed or dictated by the doctor. Nothing clinical is generated by AI.</p>`,
      safety: "<b>Safety:</b> AI never invents symptoms, vital signs or diagnoses. Every clinical field comes from the clinician.",
      doc: () => `${docBar("Visit · " + PATIENT.name)}<div class="sbody">
          <div class="s-card"><h5>Complaint</h5><p class="s-muted" style="margin:0">Follow-up for blood pressure and sugar; mild headache (as told by patient).</p></div>
          <div class="s-card"><h5>Vitals (measured)</h5>
            <div class="s-row"><span>BP</span><span>152 / 94 mmHg</span></div>
            <div class="s-row"><span>Pulse</span><span>82 / min</span></div>
            <div class="s-row"><span>Fasting sugar</span><span>148 mg/dL</span></div>
            <div class="s-row"><span>Entered by</span><span>Clinic staff · reviewed ✓</span></div></div>
          <div class="s-card"><h5>Diagnosis (doctor)</h5><p style="margin:0">Hypertension; type 2 diabetes (known)</p></div>
          <p class="s-muted">Synthetic demo data</p></div>`,
      pat: () => idlePat("No prescription yet.<br>Scan your doctor's QR to begin.")
    },
    {
      short: "Prescription", who: "Doctor", active: "doc", gate: true,
      title: "Structured prescription — confirm every field",
      body: `<p>The doctor dictates or taps. Speech recognition only creates a <b>draft</b> in structured fields: medicine, strength, morning–afternoon–night, food, duration.</p>
             <p><b>Try it:</b> tap <b>Confirm</b> on each medicine on the doctor phone. The prescription cannot be signed until every item is confirmed.</p>`,
      safety: "<b>Safety:</b> “1-0-1” style text is never auto-accepted. Anything unclear stays as an empty field for the doctor to fill — never guessed.",
      doc: () => {
        const all = state.confirmed.size === RX.length;
        return `${docBar("Prescription · draft")}<div class="sbody">
          <div class="bubble">🎙 “Amlodipine five mg, one in the morning after food… Metformin five hundred, morning and night… Atorvastatin ten at night… thirty days.”</div>
          ${rxCards(true)}
          <button class="s-btn" id="signBtn" ${all ? "" : "disabled"}>🔐 Sign &amp; create QR</button>
          <p class="s-muted">${all ? "All fields confirmed by doctor." : (RX.length - state.confirmed.size) + " item(s) still need your confirmation."}</p></div>`;
      },
      pat: () => idlePat("No prescription yet.<br>Scan your doctor's QR to begin.")
    },
    {
      short: "Encrypt, sign, QR", who: "Doctor → patient", active: "both",
      title: "Encrypted, signed QR — handed over offline",
      body: `<p>The confirmed prescription is <b>encrypted</b> (so the contents stay private) and <b>digitally signed</b> with the doctor's key (so it cannot be forged or altered).</p>
             <p>It carries a unique ID, timestamp and version number. The patient's family scans it — no internet, no typing.</p>`,
      safety: "<b>Why both?</b> A signature proves who issued it, but does not hide it. Encryption hides it, but does not prove who issued it.",
      doc: () => `${docBar("Prescription ready")}<div class="sbody">
          <div class="qr-box"><canvas id="qrDoc" aria-label="Illustrative QR code"></canvas></div>
          <div class="s-card">
            <div class="s-row"><span>Rx ID</span><span>RX-2026-000123</span></div>
            <div class="s-row"><span>Version</span><span>v1</span></div>
            <div class="s-row"><span>Issued</span><span>18 Dec, 10:42</span></div>
            <div class="s-row"><span>Encrypted</span><span class="s-tag t-ok">✓</span></div>
            <div class="s-row"><span>Signed</span><span class="s-tag t-ok">✓ ${DOCTOR.key}</span></div></div>
          <p class="s-muted">Illustrative pattern — not a real QR code.</p></div>`,
      pat: () => `${patBar("Scan doctor's QR")}<div class="sbody">
          <div class="viewfinder"><div class="scanline"></div><span>Point at the doctor's QR…</span></div>
          <p class="s-muted" style="text-align:center">✈ Works in airplane mode</p></div>`
    },
    {
      short: "Import offline", who: "Patient / family", active: "pat",
      title: "The patient's phone verifies and saves it",
      body: `<p>The patient app checks the signature against the trusted-doctor list, decrypts the payload, checks the version, and saves the schedule — fully offline.</p>
             <p>Then the family photographs each strip once (at the pharmacy or at home). These photos become the pictures the patient sees at every reminder.</p>`,
      safety: "<b>Safety:</b> an unknown key, a revoked key, a broken signature or an older version is rejected with a clear spoken message.",
      doc: () => idleDoc("Prescription handed over.<br>Next follow-up: 17 Jan"),
      pat: () => `${patBar("Prescription saved")}<div class="sbody">
          <div class="verdict ok"><span class="big">✓ Verified</span><span class="spoken">Signed by ${DOCTOR.name} (verified doctor) · RX-2026-000123 · v1</span></div>
          <div class="s-card"><h5>Your medicines (30 days)</h5>
            <div class="s-row"><span>☀️ Morning</span><span>Amlodipine, Metformin</span></div>
            <div class="s-row"><span>🌙 Night</span><span>Metformin, Atorvastatin</span></div></div>
          <div class="s-card"><h5>Strip photos</h5>
            <div class="strip-grid"><div class="strip s1">Amlodipine 5<span>📷 saved</span></div><div class="strip s2">Metformin 500<span>📷 saved</span></div><div class="strip s3">Atorvastatin 10<span>📷 saved</span></div><div class="strip" style="background:#eef2f1;color:#566866">+ add<span>photo</span></div></div></div></div>`
    },
    {
      short: "Voice reminder", who: "Patient", active: "pat",
      title: "At dose time, the phone speaks",
      body: `<p>An alarm fires. The phone speaks in the patient's language and shows big photos of the real strips with a sun or moon icon. Change the language above and press <b>Listen</b>.</p>
             <p>One big button records the dose: <b>I took it</b> or <b>Not now</b>.</p>`,
      safety: "<b>Accessibility:</b> no reading needed, large buttons, high contrast, simple words. Works on a ₹10–15k Android phone.",
      doc: () => idleDoc("Clinic phone idle.<br>Patient is at home."),
      pat: () => `${patBar(t(UI.morning))}<div class="sbody">
          <div class="dose-time"><span class="ico">☀️</span>${t(UI.morning)} · 8:00</div>
          <div class="strip-grid"><div class="strip s1">Amlodipine 5<span>1 tablet</span></div><div class="strip s2">Metformin 500<span>1 tablet</span></div></div>
          <button class="s-btn yel big" data-say="reminder">${t(UI.play)}</button>
          <button class="s-btn big">${t(UI.took)}</button>
          <button class="s-btn alt">${t(UI.notnow)}</button>
          <button class="s-btn alt" data-goto="7">${t(UI.show)}</button></div>`
    },
    {
      short: "Strip check", who: "Patient", active: "pat",
      title: "“Show me the strip” — four possible answers",
      body: `<p>The patient holds a strip to the camera. On-device text recognition reads it; rules compare <b>name + strength</b> (and manufacturer if readable) with the saved record, check the dose window and expiry, and compare with the saved photo.</p>
             <p><b>Try it:</b> pick a strip on the patient phone, then press Listen.</p>`,
      safety: "<b>Safety:</b> “Matches saved record” is not a promise the medicine is safe. If anything is uncertain the answer is <b>Not sure</b>. Target: zero false matches in our mismatch tests.",
      doc: () => idleDoc("Clinic phone idle.<br>Patient is at home."),
      pat: () => {
        const sc = state.scenario;
        const V = {
          match: ["ok", "✓ Matches saved record", "Amlodipine 5 mg · morning · expiry OK"],
          nomatch: ["bad", "✕ Does not match", "Read: Telmisartan 40 mg — not in your saved record"],
          expired: ["warn", "⚠ Expiry warning", "Read: EXP 08/2026"],
          unsure: ["unsure", "? Not sure", "Text unreadable (glare / blur)"]
        };
        const v = sc ? V[sc] : null;
        return `${patBar("Show me the strip")}<div class="sbody">
          <div class="viewfinder" style="height:110px"><div class="scanline"></div><span>📷 Camera</span></div>
          <div class="scenario">
            <button data-sc="match" class="${sc === "match" ? "on" : ""}">Correct strip</button>
            <button data-sc="nomatch" class="${sc === "nomatch" ? "on" : ""}">Wrong strip</button>
            <button data-sc="expired" class="${sc === "expired" ? "on" : ""}">Expired strip</button>
            <button data-sc="unsure" class="${sc === "unsure" ? "on" : ""}">Blurry photo</button></div>
          ${v ? `<div class="verdict ${v[0]}"><span class="big">${v[1]}</span><span class="s-muted">${v[2]}</span><span class="spoken">“${esc(t(SAY[sc]))}”</span></div>
                 <button class="s-btn yel" data-say="${sc}">${t(UI.play)}</button>` : '<p class="s-muted" style="text-align:center">Choose a strip to simulate a camera check.</p>'}
          </div>`;
      }
    },
    {
      short: "Dose log", who: "Patient / caregiver", active: "pat",
      title: "Doses are recorded — not assumed",
      body: `<p>Each dose is recorded by the patient (tap or voice) or by a caregiver, and marked with who recorded it. Unanswered reminders show as “not recorded”.</p>
             <p>With consent, a family member can be alerted when a dose is not recorded.</p>`,
      safety: "<b>Safety:</b> for a missed dose the app only says “please ask your doctor or pharmacist”. It never suggests a double dose.",
      doc: () => idleDoc("Clinic phone idle.<br>Patient is at home."),
      pat: () => {
        const row = (label, arr) => `<span class="h">${label}</span>` + arr.map((x) => `<span class="c ${x}">${x === "y" ? "✓" : x === "n" ? "✕" : "–"}</span>`).join("");
        return `${patBar("This week")}<div class="sbody">
          <div class="s-card"><div class="week"><span></span><span class="h">M</span><span class="h">T</span><span class="h">W</span><span class="h">T</span><span class="h">F</span><span class="h">S</span><span class="h">S</span>
            ${row("☀️", ["y", "y", "y", "y", "y", "y", "y"])}${row("🌙", ["y", "y", "n", "y", "y", "n", "u"])}</div></div>
          <div class="s-card"><div class="s-row"><span>Recorded by</span><span>Patient 11 · Caregiver 2</span></div><div class="s-row"><span>Not recorded</span><span>1</span></div></div>
          <div class="verdict unsure"><span class="big">Missed a dose?</span><span class="spoken">“${esc(t(SAY.missed))}”</span></div>
          <button class="s-btn yel" data-say="missed">${t(UI.play)}</button></div>`;
      }
    },
    {
      short: "Back to doctor", who: "Patient → doctor", active: "both",
      title: "The loop closes at the follow-up visit",
      body: `<p>At the next visit the patient's phone shows an <b>adherence QR</b>. The doctor scans it and sees the recorded doses per medicine and time of day — offline.</p>
             <p>The doctor can now act on real information, for example by asking why the evening dose is often missed.</p>`,
      safety: "<b>Honest data:</b> labelled “recorded by patient/caregiver” — the app cannot prove a tablet was swallowed.",
      doc: () => `${docBar("Follow-up · " + PATIENT.name)}<div class="sbody">
          <div class="s-card"><h5>Recorded adherence · 30 days</h5>
            <div class="s-row"><span>☀️ Amlodipine</span><span>27 / 30</span></div><div class="bar"><i style="width:90%"></i></div>
            <div class="s-row"><span>☀️ Metformin</span><span>27 / 30</span></div><div class="bar"><i style="width:90%"></i></div>
            <div class="s-row"><span>🌙 Metformin</span><span>20 / 30</span></div><div class="bar"><i style="width:67%"></i></div>
            <div class="s-row"><span>🌙 Atorvastatin</span><span>20 / 30</span></div><div class="bar"><i style="width:67%"></i></div></div>
          <div class="s-card"><div class="s-row"><span>Pattern</span><span>Night doses often not recorded</span></div><div class="s-row"><span>Source</span><span>Recorded by patient / caregiver</span></div></div></div>`,
      pat: () => `${patBar("Show to your doctor")}<div class="sbody">
          <div class="qr-box"><canvas id="qrPat" aria-label="Illustrative adherence QR"></canvas></div>
          <p class="s-muted" style="text-align:center">Adherence summary · 30 days · encrypted &amp; signed by this phone</p></div>`
    },
    {
      short: "Update & replay", who: "Doctor → patient", active: "both",
      title: "New version supersedes the old — replays are rejected",
      body: `<p>The doctor issues <b>version 2</b> (for example, a changed timing). The patient's phone replaces v1 with v2.</p>
             <p><b>Try it:</b> on the patient phone, try scanning the <b>old v1 QR</b> again — it is rejected, so an old prescription can never overwrite a newer one.</p>`,
      safety: "<b>Sync rule:</b> versions only move forward; edits create new versions; revoked keys stop verifying. Nothing is silently overwritten.",
      doc: () => `${docBar("Prescription v2")}<div class="sbody">
          <div class="qr-box"><canvas id="qrDoc2" aria-label="Illustrative QR code v2"></canvas></div>
          <div class="s-card"><div class="s-row"><span>Rx ID</span><span>RX-2026-000123</span></div>
            <div class="s-row"><span>Version</span><span>v2 (supersedes v1)</span></div>
            <div class="s-row"><span>Change</span><span>Doctor-confirmed ✓</span></div></div></div>`,
      pat: () => `${patBar("Prescription")}<div class="sbody">
          <div class="verdict ok"><span class="big">✓ Updated to v2</span><span class="spoken">Signed by ${DOCTOR.name} · v1 archived</span></div>
          <button class="s-btn alt" id="replayBtn">Scan old v1 QR again</button>
          ${state.replayTried ? `<div class="verdict bad"><span class="big">✕ Rejected</span><span class="spoken">This is an older version (v1). Your newer prescription (v2) is kept.</span></div>` : ""}
          </div>`
    }
  ];

  // ---------------- render ----------------
  function renderStepper() {
    const nav = $("#stepper");
    nav.innerHTML = STEPS.map((s, i) => `<button data-step="${i}" class="${i === state.step ? "on" : ""} ${i < state.step ? "done" : ""}">
      <span class="who">${i + 1}. ${esc(s.who)}</span><b>${esc(s.short)}</b></button>`).join("");
    const on = nav.querySelector("button.on");
    // scroll only the step bar sideways — never the page (scrollIntoView made the page jump on load)
    if (on) nav.scrollTo({ left: on.offsetLeft - nav.clientWidth / 2 + on.offsetWidth / 2, behavior: "smooth" });
  }

  function render() {
    const s = STEPS[state.step];
    $("#screenDoc").innerHTML = s.doc();
    $("#screenPat").innerHTML = s.pat();
    $("#phoneDoc").classList.toggle("active", s.active === "doc" || s.active === "both");
    $("#phonePat").classList.toggle("active", s.active === "pat" || s.active === "both");
    $("#narrWho").textContent = "Step " + (state.step + 1) + " of " + STEPS.length + " · " + s.who;
    $("#narrTitle").textContent = s.title;
    $("#narrBody").innerHTML = s.body;
    $("#narrSafety").innerHTML = s.safety;
    $("#prevBtn").disabled = state.step === 0;
    $("#nextBtn").textContent = state.step === STEPS.length - 1 ? "Start again ↺" : "Next step →";
    const q1 = $("#qrDoc"); if (q1) drawQR(q1, "RX-2026-000123-v1");
    const q2 = $("#qrPat"); if (q2) drawQR(q2, "ADH-P-000045-30d");
    const q3 = $("#qrDoc2"); if (q3) drawQR(q3, "RX-2026-000123-v2");
    renderStepper();
  }

  function go(i) {
    if (i > state.step && STEPS[state.step].gate && state.confirmed.size < RX.length) {
      toast("The doctor must confirm every prescription item before it can be signed.");
      return;
    }
    // jumping past the gate from the stepper: mark items confirmed so later screens are consistent
    if (i > 3) RX.forEach((r) => state.confirmed.add(r.id));
    state.step = Math.max(0, Math.min(STEPS.length - 1, i));
    if (state.step === 7 && !state.scenario) state.scenario = null;
    render();
  }

  // ---------------- events ----------------
  document.addEventListener("click", (e) => {
    const el = e.target.closest("button, a");
    if (!el) return;
    if (el.dataset.step !== undefined) {
      const target = +el.dataset.step;
      if (target > 3 && state.step <= 3 && state.confirmed.size < RX.length) {
        toast("Confirm the prescription first (step 4) — or use Next.");
        go(3);
        return;
      }
      go(target);
    } else if (el.dataset.confirm) {
      state.confirmed.add(el.dataset.confirm); render();
    } else if (el.id === "signBtn") {
      go(4);
    } else if (el.dataset.sc) {
      state.scenario = el.dataset.sc; render(); speak(t(SAY[state.scenario]));
    } else if (el.dataset.say) {
      speak(t(SAY[el.dataset.say]));
    } else if (el.dataset.goto) {
      go(+el.dataset.goto);
    } else if (el.id === "replayBtn") {
      state.replayTried = true; render();
    } else if (el.id === "nextBtn") {
      if (state.step === STEPS.length - 1) { state.confirmed.clear(); state.scenario = null; state.replayTried = false; go(0); }
      else go(state.step + 1);
    } else if (el.id === "prevBtn") {
      go(state.step - 1);
    } else if (el.dataset.lang) {
      state.lang = el.dataset.lang;
      $$(".lang-switch button").forEach((b) => b.classList.toggle("on", b === el));
      render();
    } else if (el.dataset.role) {
      $$("#roleTabs button").forEach((b) => b.classList.toggle("on", b === el));
      $$(".role-panel").forEach((p) => p.classList.toggle("on", p.dataset.panel === el.dataset.role));
    } else if (el.id === "menuBtn") {
      const list = $("#navList"); const open = list.classList.toggle("open");
      el.setAttribute("aria-expanded", String(open));
    }
  });
  $$("#navList a").forEach((a) => a.addEventListener("click", () => $("#navList").classList.remove("open")));
  if ("speechSynthesis" in window) speechSynthesis.getVoices();

  render();
})();
