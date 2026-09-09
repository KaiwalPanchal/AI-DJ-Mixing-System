// AI Music Brain — minimal interactive workbench frontend.
// Uploads two tracks, renders dual waveforms, requests AI transition
// suggestions, and plays back rendered previews (spec 1.6 / 3.8).

const state = { trackA: null, trackB: null };

const waveformA = WaveSurfer.create({ container: "#waveform-a", waveColor: "#6c5ce7", progressColor: "#a29bfe", height: 100 });
const waveformB = WaveSurfer.create({ container: "#waveform-b", waveColor: "#00b894", progressColor: "#55efc4", height: 100 });

const statusEl = document.getElementById("status");
const suggestBtn = document.getElementById("suggest-btn");
const renderBtn = document.getElementById("render-btn");
const candidatesEl = document.getElementById("candidates");
const previewSection = document.getElementById("preview-player");
const previewAudio = document.getElementById("preview-audio");
const previewExplanation = document.getElementById("preview-explanation");

function setStatus(text) {
  statusEl.textContent = text;
}

function maybeEnableSuggest() {
  suggestBtn.disabled = !(state.trackA && state.trackB);
}

async function uploadTrack(file, waveform, which) {
  setStatus(`Uploading ${which}...`);
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/tracks", { method: "POST", body: form });
  const data = await res.json();
  state[which === "Track A" ? "trackA" : "trackB"] = data.track_id;

  const url = URL.createObjectURL(file);
  waveform.load(url);

  setStatus(`${which} uploaded (${data.track_id}).`);
  maybeEnableSuggest();
}

document.getElementById("file-a").addEventListener("change", (e) => {
  if (e.target.files[0]) uploadTrack(e.target.files[0], waveformA, "Track A");
});

document.getElementById("file-b").addEventListener("change", (e) => {
  if (e.target.files[0]) uploadTrack(e.target.files[0], waveformB, "Track B");
});

suggestBtn.addEventListener("click", async () => {
  setStatus("Asking the Music Brain for transition suggestions...");
  candidatesEl.innerHTML = "";
  const res = await fetch("/api/match", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ track_a_id: state.trackA, track_b_id: state.trackB, top_n: 3 }),
  });
  const data = await res.json();
  setStatus(`Got ${data.candidates.length} suggestions.`);
  renderBtn.disabled = false;

  data.candidates.forEach((candidate) => {
    const card = document.createElement("div");
    card.className = "candidate-card";
    card.innerHTML = `
      <h3>${candidate.recipe}</h3>
      <div class="score">${candidate.score.toFixed(0)}% match</div>
      <p>${candidate.explanation}</p>
    `;
    card.addEventListener("click", () => previewCandidate(candidate));
    candidatesEl.appendChild(card);
  });
});

async function previewCandidate(candidate) {
  setStatus(`Rendering preview for ${candidate.recipe}...`);
  const res = await fetch("/api/preview", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      track_a_id: state.trackA,
      track_b_id: state.trackB,
      recipe: candidate.recipe,
    }),
  });
  const data = await res.json();
  previewAudio.src = data.audio_url;
  previewExplanation.textContent = data.explanation;
  previewSection.hidden = false;
  previewAudio.play();
  setStatus(`Previewing ${candidate.recipe} (rendered in ${(data.render_time_seconds * 1000).toFixed(0)}ms).`);
}
