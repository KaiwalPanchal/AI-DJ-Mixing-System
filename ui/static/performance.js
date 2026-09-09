// AI Music Brain — performance layer: synthesized sampler pads, mix recording,
// and the keyboard shortcut map (spec 1.5 "Sampler", "Recording",
// "Keyboard shortcuts").
//
// Depends on globals from deck-controller.js (`audioCtx`, `masterGain`,
// `decks`, `initKnob`, `startBend`, `endBend`) and fx-rack.js (`toggleFx`).

// ============================ Sampler pads ==================================
//
// There is no sample library in this repo, so every pad is synthesized on the
// fly from oscillators and generated white noise — a real, distinct hit per
// pad, not a stub. Pads run into masterGain so they are heard through the
// master fader and captured by the recorder.

let noiseBuffer = null;
function getNoiseBuffer() {
  if (noiseBuffer) return noiseBuffer;
  const len = audioCtx.sampleRate * 2;
  noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return noiseBuffer;
}

function noiseVoice(dest, { duration, type, freq, q = 1, gain = 1, decay }) {
  const src = audioCtx.createBufferSource();
  src.buffer = getNoiseBuffer();
  const filter = audioCtx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const env = audioCtx.createGain();
  const t = audioCtx.currentTime;
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(gain, t + 0.003);
  env.gain.exponentialRampToValueAtTime(0.0001, t + (decay || duration));
  src.connect(filter);
  filter.connect(env);
  env.connect(dest);
  src.start(t);
  src.stop(t + duration + 0.05);
}

function toneVoice(dest, { wave = "sine", from, to, duration, gain = 1, glideTime }) {
  const osc = audioCtx.createOscillator();
  osc.type = wave;
  const t = audioCtx.currentTime;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + (glideTime || duration));
  const env = audioCtx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(gain, t + 0.004);
  env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(env);
  env.connect(dest);
  osc.start(t);
  osc.stop(t + duration + 0.05);
}

const SAMPLE_PADS = [
  {
    name: "KICK", key: "t",
    play: (d) => { toneVoice(d, { from: 150, to: 45, duration: 0.45, gain: 1.0, glideTime: 0.12 }); noiseVoice(d, { duration: 0.05, type: "lowpass", freq: 300, gain: 0.35, decay: 0.03 }); },
  },
  {
    name: "SNARE", key: "y",
    play: (d) => { noiseVoice(d, { duration: 0.22, type: "highpass", freq: 1400, gain: 0.8, decay: 0.18 }); toneVoice(d, { wave: "triangle", from: 220, to: 150, duration: 0.14, gain: 0.5 }); },
  },
  {
    name: "CLAP", key: "u",
    play: (d) => {
      [0, 0.014, 0.03].forEach((offset) => {
        setTimeout(() => noiseVoice(d, { duration: 0.18, type: "bandpass", freq: 1500, q: 1.1, gain: 1.4, decay: 0.13 }), offset * 1000);
      });
    },
  },
  {
    name: "HAT", key: "g",
    play: (d) => noiseVoice(d, { duration: 0.07, type: "highpass", freq: 8000, gain: 0.5, decay: 0.045 }),
  },
  {
    name: "OPEN HAT", key: "h",
    play: (d) => noiseVoice(d, { duration: 0.42, type: "highpass", freq: 7000, gain: 0.45, decay: 0.35 }),
  },
  {
    name: "TOM", key: "v",
    play: (d) => toneVoice(d, { wave: "sine", from: 260, to: 90, duration: 0.42, gain: 0.85, glideTime: 0.3 }),
  },
  {
    name: "ZAP", key: "b",
    play: (d) => toneVoice(d, { wave: "sawtooth", from: 900, to: 70, duration: 0.3, gain: 0.5 }),
  },
  {
    name: "SWEEP", key: "n",
    play: (d) => {
      const src = audioCtx.createBufferSource();
      src.buffer = getNoiseBuffer();
      const filter = audioCtx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 3;
      const t = audioCtx.currentTime;
      filter.frequency.setValueAtTime(300, t);
      filter.frequency.exponentialRampToValueAtTime(7000, t + 0.85);
      const env = audioCtx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(0.9, t + 0.4);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      src.connect(filter);
      filter.connect(env);
      env.connect(d);
      src.start(t);
      src.stop(t + 0.95);
    },
  },
];

const padGains = SAMPLE_PADS.map(() => {
  const g = audioCtx.createGain();
  g.gain.value = 0.8;
  g.connect(masterGain);
  return g;
});

function triggerPad(index) {
  if (audioCtx.state === "suspended") audioCtx.resume();
  const pad = SAMPLE_PADS[index];
  if (!pad) return;
  pad.play(padGains[index]);
  document.querySelectorAll(`[data-pad="${index}"]`).forEach((el) => {
    if (el.tagName !== "BUTTON") return;
    el.classList.add("hit", "pad-hit");
    setTimeout(() => el.classList.remove("hit", "pad-hit"), 130);
  });
}

const padGrid = document.getElementById("pad-grid");
if (padGrid) {
  SAMPLE_PADS.forEach((pad, i) => {
    const cell = document.createElement("div");
    cell.className = "pad-cell";
    cell.innerHTML = `
      <button class="sample-pad" data-pad="${i}">
        <span class="pad-name">${pad.name}</span>
        <span class="pad-key">KEY ${pad.key.toUpperCase()}</span>
      </button>
      <div class="pad-vol-row">
        <span class="hud-label">VOL</span>
        <div class="knob-wrap pot">
          <div class="knob-pointer"></div>
          <input type="range" class="knob-input pad-vol" data-pad="${i}" min="0" max="1.5" value="0.8" step="0.01" aria-label="${pad.name} volume" />
        </div>
      </div>
    `;
    padGrid.appendChild(cell);
    cell.querySelector(".sample-pad").addEventListener("click", () => triggerPad(i));
    const vol = cell.querySelector(".pad-vol");
    vol.addEventListener("input", () => { padGains[i].gain.value = parseFloat(vol.value); });
    initKnob(cell.querySelector(".knob-wrap"));
  });
}

// ============================ Mix recording =================================
//
// Tap the shared master stage with a MediaStreamDestination and hand the bytes
// to MediaRecorder. On stop the blob becomes a local object URL on a plain
// <a download> — no backend round-trip needed.

const recDest = audioCtx.createMediaStreamDestination();
masterGain.connect(recDest);

const recBtn = document.getElementById("rec-btn");
const recStatus = document.getElementById("rec-status");
const recDownload = document.getElementById("rec-download");
// Header REC indicator — driven only by the real MediaRecorder state below.
const recHud = document.getElementById("rec-hud");
const recClock = document.getElementById("rec-clock");
let mediaRecorder = null;
let recChunks = [];
let recStartedAt = 0;
let recTimer = null;

function pickMimeType() {
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
  return candidates.find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || "";
}

function startRecording() {
  if (audioCtx.state === "suspended") audioCtx.resume();
  const mimeType = pickMimeType();
  recChunks = [];
  mediaRecorder = new MediaRecorder(recDest.stream, mimeType ? { mimeType } : undefined);
  mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size) recChunks.push(e.data); };
  mediaRecorder.onstop = () => {
    const blob = new Blob(recChunks, { type: mediaRecorder.mimeType || "audio/webm" });
    const url = URL.createObjectURL(blob);
    recDownload.href = url;
    recDownload.download = `dj-mix-${new Date().toISOString().replace(/[:.]/g, "-")}.webm`;
    recDownload.hidden = false;
    recStatus.textContent = `Saved ${(blob.size / 1024).toFixed(0)} KB`;
  };
  mediaRecorder.start(250);
  recStartedAt = Date.now();
  recBtn.classList.add("recording");
  recBtn.textContent = "■ STOP REC";
  if (recHud) recHud.classList.add("is-recording");
  recTimer = setInterval(() => {
    const s = Math.floor((Date.now() - recStartedAt) / 1000);
    const clock = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    recStatus.textContent = `● Recording ${clock}`;
    if (recClock) recClock.textContent = clock.padStart(5, "0");
  }, 250);
}

function stopRecording() {
  if (mediaRecorder && mediaRecorder.state !== "inactive") mediaRecorder.stop();
  clearInterval(recTimer);
  recBtn.classList.remove("recording");
  recBtn.textContent = "● REC MIX";
  if (recHud) recHud.classList.remove("is-recording");
}

function toggleRecording() {
  if (mediaRecorder && mediaRecorder.state === "recording") stopRecording();
  else startRecording();
}

if (recBtn) {
  if (!window.MediaRecorder) {
    recBtn.disabled = true;
    recStatus.textContent = "MediaRecorder unsupported in this browser";
  } else {
    recBtn.addEventListener("click", toggleRecording);
  }
}

// ========================= Keyboard shortcuts ===============================
//
// Left hand drives deck A, right hand drives deck B, the middle cluster fires
// the sampler. Everything is documented in the on-screen legend below the
// console (toggle with "?" or the backtick key).

const KEY_MAP = {
  // --- Deck A (left hand) ---
  q: { label: "Play / Pause A", run: () => decks.a.toggle() },
  a: { label: "Cue A", run: () => decks.a.cue() },
  z: { label: "Loop A on/off", run: () => uiToggleLoop("a") },
  s: { label: "Beatjump A −4", run: (e) => decks.a.jumpBeats(e.shiftKey ? -16 : -4) },
  d: { label: "Beatjump A +4", run: (e) => decks.a.jumpBeats(e.shiftKey ? 16 : 4) },
  x: { label: "Reverse A", run: () => uiToggleReverse("a") },
  c: { label: "Brake A", run: () => decks.a.brake() },
  f: { label: "FX A on/off", run: () => toggleFx("a") },
  1: { label: "Hot cue A1", run: () => uiHotCue("a", 1) },
  2: { label: "Hot cue A2", run: () => uiHotCue("a", 2) },
  3: { label: "Hot cue A3", run: () => uiHotCue("a", 3) },
  4: { label: "Hot cue A4", run: () => uiHotCue("a", 4) },
  w: { label: "Pitch bend A −2% (hold)", hold: ["a", -2] },
  e: { label: "Pitch bend A +2% (hold)", hold: ["a", 2] },

  // --- Deck B (right hand) ---
  p: { label: "Play / Pause B", run: () => decks.b.toggle() },
  ";": { label: "Cue B", run: () => decks.b.cue() },
  "/": { label: "Loop B on/off", run: () => uiToggleLoop("b") },
  k: { label: "Beatjump B −4", run: (e) => decks.b.jumpBeats(e.shiftKey ? -16 : -4) },
  l: { label: "Beatjump B +4", run: (e) => decks.b.jumpBeats(e.shiftKey ? 16 : 4) },
  ".": { label: "Reverse B", run: () => uiToggleReverse("b") },
  ",": { label: "Brake B", run: () => decks.b.brake() },
  j: { label: "FX B on/off", run: () => toggleFx("b") },
  6: { label: "Hot cue B1", run: () => uiHotCue("b", 1) },
  7: { label: "Hot cue B2", run: () => uiHotCue("b", 2) },
  8: { label: "Hot cue B3", run: () => uiHotCue("b", 3) },
  9: { label: "Hot cue B4", run: () => uiHotCue("b", 4) },
  i: { label: "Pitch bend B −2% (hold)", hold: ["b", -2] },
  o: { label: "Pitch bend B +2% (hold)", hold: ["b", 2] },

  // --- Global ---
  r: { label: "Record mix on/off", run: () => toggleRecording() },
  "`": { label: "Show / hide this legend", run: () => toggleLegend() },
  "?": { label: "Show / hide this legend", run: () => toggleLegend() },
};

SAMPLE_PADS.forEach((pad, i) => {
  KEY_MAP[pad.key] = { label: `Sampler: ${pad.name}`, run: () => triggerPad(i) };
});

// Route keyboard actions through the same UI updates the buttons use, so the
// on-screen state (loop lamp, hot-cue lamp, REV lamp) never goes stale.
function uiToggleLoop(deckId) {
  const btn = document.querySelector(`.deck-btn[data-deck="${deckId}"][data-action="loop-toggle"]`);
  if (btn) btn.click();
}

function uiToggleReverse(deckId) {
  const btn = document.querySelector(`.deck-btn[data-deck="${deckId}"][data-action="reverse"]`);
  if (btn) btn.click();
}

function uiHotCue(deckId, n) {
  const btn = document.querySelector(`.hot-cue-btn[data-deck="${deckId}"][data-cue="${n}"]`);
  if (btn) btn.click();
}

const heldBendKeys = new Set();

const TYPING_INPUT_TYPES = new Set(["text", "search", "url", "email", "password", "number", "tel", "date", "time"]);

function isTypingTarget(el) {
  if (!el) return false;
  const tag = el.tagName;
  if (tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable) return true;
  // Sliders, knobs and the file pickers keep focus after you use them; they
  // aren't text fields, so they must not swallow the performance shortcuts.
  if (tag === "INPUT") return TYPING_INPUT_TYPES.has((el.type || "text").toLowerCase());
  return false;
}

window.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (isTypingTarget(e.target)) return;
  const entry = KEY_MAP[e.key.toLowerCase()] || KEY_MAP[e.key];
  if (!entry) return;
  e.preventDefault();
  if (entry.hold) {
    if (heldBendKeys.has(e.key.toLowerCase())) return; // ignore auto-repeat
    heldBendKeys.add(e.key.toLowerCase());
    startBend(entry.hold[0], entry.hold[1]);
    return;
  }
  if (e.repeat) return;
  entry.run(e);
});

window.addEventListener("keyup", (e) => {
  const key = e.key.toLowerCase();
  const entry = KEY_MAP[key];
  if (entry && entry.hold && heldBendKeys.has(key)) {
    heldBendKeys.delete(key);
    endBend(entry.hold[0]);
  }
});

// ======================= Performance pad modes ==============================
//
// The 4x2 pad grid on each deck is a view onto controls that already exist:
//   HOT CUE  -> the 4 real hot cues + a CLR pad each (static markup)
//   ROLL     -> the real deck loop, armed at a fixed beat length per pad
//   SLICER   -> not implemented (no slicing DSP) — the tab is disabled, not faked
//   SAMPLER  -> the same 8 synthesized one-shots as the sampler bank below
// No pad invents functionality the audio engine does not have.

const ROLL_LENGTHS = [0.25, 0.5, 1, 2, 4, 8, 16, 32];

function buildRollBank(bank) {
  const deckId = bank.dataset.deck;
  const deck = decks[deckId];
  bank.innerHTML = "";
  ROLL_LENGTHS.forEach((beats) => {
    const btn = document.createElement("button");
    btn.className = "pad roll-pad";
    btn.dataset.beats = String(beats);
    btn.innerHTML = `<span class="pad-num">${beats < 1 ? `1/${1 / beats}` : beats}</span><span class="pad-sub">beat${beats === 1 ? "" : "s"}</span>`;
    btn.addEventListener("click", () => {
        const alreadyOn = deck.loopOn && deck.loopBeats === beats;
      deck.setLoopBeats(beats);
      if (alreadyOn) {
        if (deck.loopOn) deck.toggleLoop();
      } else if (!deck.loopOn) {
        deck.toggleLoop();
      } else {
        // Loop already running at a different length: re-arm it from here.
        if (deck.playing) deck.play(deck._currentPosition());
      }
      syncLoopUI(deckId);
    });
    bank.appendChild(btn);
  });
}

// Keeps the loop stepper, the loop ON/OFF lamp and the ROLL pads showing the
// same real deck state no matter which control changed it.
function syncLoopUI(deckId) {
  const deck = decks[deckId];
  const valueEl = document.getElementById(`loop-value-${deckId}`);
  if (valueEl) valueEl.textContent = deck.loopBeats < 1 ? `1/${1 / deck.loopBeats}` : deck.loopBeats;
  const toggle = document.querySelector(`.hw-btn[data-deck="${deckId}"][data-action="loop-toggle"]`);
  if (toggle) {
    toggle.classList.toggle("loop-active", deck.loopOn);
    toggle.textContent = deck.loopOn ? "ON" : "OFF";
  }
  document.querySelectorAll(`.pad-bank[data-deck="${deckId}"][data-mode="roll"] .roll-pad`).forEach((p) => {
    p.classList.toggle("pad-lit", deck.loopOn && parseFloat(p.dataset.beats) === deck.loopBeats);
  });
}

function buildSamplerBank(bank) {
  bank.innerHTML = "";
  SAMPLE_PADS.forEach((pad, i) => {
    const btn = document.createElement("button");
    btn.className = "pad";
    btn.dataset.pad = String(i);
    btn.innerHTML = `<span class="pad-num">${pad.name}</span><span class="pad-sub">${pad.key.toUpperCase()}</span>`;
    btn.addEventListener("click", () => triggerPad(i));
    bank.appendChild(btn);
  });
}

document.querySelectorAll('.pad-bank[data-mode="roll"]').forEach(buildRollBank);
document.querySelectorAll('.pad-bank[data-mode="sampler"]').forEach(buildSamplerBank);
["a", "b"].forEach(syncLoopUI);

// The loop stepper and the ON/OFF button live in deck-controller.js; re-sync
// the pad lamps after either of them is used.
document.querySelectorAll(".stepper-btn, [data-action='loop-toggle']").forEach((btn) => {
  btn.addEventListener("click", () => syncLoopUI(btn.dataset.deck));
});

document.querySelectorAll(".pad-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    if (tab.disabled) return;
    const deckId = tab.dataset.deck;
    document.querySelectorAll(`.pad-tab[data-deck="${deckId}"]`).forEach((t) => t.classList.toggle("is-active", t === tab));
    document.querySelectorAll(`.pad-bank[data-deck="${deckId}"]`).forEach((bank) => {
      bank.hidden = bank.dataset.mode !== tab.dataset.mode;
    });
  });
});

// ---------------------------- Help overlay ---------------------------------

const legendEl = document.getElementById("shortcut-legend");
const helpToggle = document.getElementById("help-toggle");
const helpOverlay = document.getElementById("shortcut-overlay");
const helpClose = document.getElementById("help-close");

const LEGEND_GROUPS = [
  { title: "Deck A", keys: ["q", "a", "z", "s", "d", "w", "e", "x", "c", "f", "1", "2", "3", "4"] },
  { title: "Deck B", keys: ["p", ";", "/", "k", "l", "i", "o", ".", ",", "j", "6", "7", "8", "9"] },
  { title: "Sampler", keys: SAMPLE_PADS.map((p) => p.key) },
  { title: "Global", keys: ["r", "`"] },
];

function renderLegend() {
  if (!legendEl) return;
  legendEl.innerHTML = LEGEND_GROUPS.map((group) => `
    <div class="legend-group">
      <h4>${group.title}</h4>
      ${group.keys
        .map((k) => `<div class="legend-row"><kbd>${k === " " ? "Space" : k.toUpperCase()}</kbd><span>${(KEY_MAP[k] || {}).label || ""}</span></div>`)
        .join("")}
      ${group.title.startsWith("Deck") ? '<div class="legend-row legend-note">Hold Shift with the beatjump keys for ±16 beats.</div>' : ""}
    </div>
  `).join("");
}

function setLegendOpen(open) {
  if (!helpOverlay) return;
  helpOverlay.hidden = !open;
  if (helpToggle) helpToggle.setAttribute("aria-expanded", String(open));
}

function toggleLegend() {
  if (!helpOverlay) return;
  setLegendOpen(helpOverlay.hidden);
}

renderLegend();
if (helpToggle) helpToggle.addEventListener("click", toggleLegend);
if (helpClose) helpClose.addEventListener("click", () => setLegendOpen(false));
if (helpOverlay) {
  helpOverlay.addEventListener("click", (e) => { if (e.target === helpOverlay) setLegendOpen(false); });
}
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && helpOverlay && !helpOverlay.hidden) setLegendOpen(false);
});
