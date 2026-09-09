# Master Implementation Prompt: AI Music Brain Engine & DJ Assistant

> **Target Repository:** `AI-DJ-Mixing-System` (`DJAITest`)  
> **Inputs & References:**  
> - Functional Spec: `C:\Users\kaiwa\Downloads\ai_dj_assistant_spec.md`  
> - Ground-Truth Knowledge Base: `./DJ/` (78+ markdown notes, 28 transition recipes)  
> - Existing Python DSP Pipeline: `mixing_engine.py`, `structure_detector.py`, `bpm_lookup.py`  
> - Agent Ecosystem: Google Antigravity (`AGENTS.md`), Claude Code (`CLAUDE.md`), OpenAI Codex (`CODEX.md`)

---

## 1. System Mission & Core Objective

Build the **AI Music Brain**, an intelligent audio workbench and transition recommendation engine that bridges the theoretical music and DJ rules in `./DJ/` with the interactive stem manipulation and DSP capabilities outlined in `ai_dj_assistant_spec.md`.

### Key System Characteristics:
1. **Interactive Offline Workbench (Not Real-Time Performance):** Users load 2+ tracks, inspect separated stems, explore AI-suggested transition blueprints, audition instantaneous 15-second transition previews (<500ms latency), and render full polished mixes.
2. **Knowledge-Driven Transition Intelligence:** Transition recommendations are not generic volume crossfades. They are direct programmatic executions of the **28 standardized recipes** in `DJ/05 - Transition Cookbook/` (e.g., `Bass Swap`, `Stems Transition`, `Echo Out`, `Drop Swap`, `Filter Transition`).
3. **Dual Human & Agent Co-Pilot Architecture:**
   - **For Humans:** A clean web interface (FastAPI + Wavesurfer.js) featuring dual waveforms, stem volume faders, hot cues, candidate transition cards with plain-English rationales, and instant preview playback.
   - **For Coding Agents (Antigravity):** A modular Python SDK and CLI interface allowing agents to analyze audio, query the knowledge base, test acoustic phase alignment, execute DSP operations, and build automated sets.

---

## 2. Directory Structure to Implement

Create a new, modular package `music_brain/` inside the workspace while maintaining full interoperability with the existing root scripts:

```
DJAITest/
├── DJ/                                 # Ground-truth Obsidian Knowledge Base
│   ├── 02 - Music Theory/              # Camelot key, phrasing & 32-beat boundaries
│   ├── 04 - Core Techniques/           # EQ real estate, loops, effects mastery
│   └── 05 - Transition Cookbook/       # 28 standardized 17-part transition recipes
│
├── music_brain/                        # The New Core AI Music Brain Package
│   ├── __init__.py
│   ├── config.py                       # Paths, cache directories, model settings
│   ├── knowledge_parser.py             # Parses & indexes ./DJ/ markdown notes into executable recipes
│   ├── analyzer.py                     # BPM, beatgrid, downbeats, Camelot key, energy & vocal map
│   ├── stem_service.py                 # Demucs (htdemucs_ft) 4-stem / 2-stem separation with disk caching
│   ├── recipe_matcher.py               # Evaluates track pairs against 28 recipes; ranks & explains choices
│   ├── dsp_rack.py                     # Spotify Pedalboard C++ FX rack (3-band EQ, HP/LP sweeps, delays, reverbs)
│   ├── transition_renderer.py          # Renders micro-previews (15s) and full master mixes
│   └── agent_bridge.py                 # Python API & CLI interface for Antigravity / external scripts
│
├── ui/                                 # Interactive Web Workbench (Spec 1.6)
│   ├── server.py                       # FastAPI backend exposing the Music Brain REST endpoints
│   └── static/                         # Lightweight HTML5 + Wavesurfer.js frontend
│       ├── index.html
│       ├── app.js
│       └── style.css
│
├── cache/                              # Persistent local storage (gitignored)
│   ├── stems/                          # Cached Demucs stems by audio file hash
│   ├── analysis/                       # Cached JSON analysis data
│   └── previews/                       # Rendered transition preview snippets (.mp3)
│
├── MUSIC_BRAIN_IMPLEMENTATION_PROMPT.md # This master document
└── AGENTS.md                           # System operating rules
```

---

## 3. Detailed Component Specifications

### 3.1 Knowledge Parser (`music_brain/knowledge_parser.py`)
- **Purpose:** Read all 28 recipe markdown files in `DJ/05 - Transition Cookbook/` at startup.
- **Parsing Logic:**
  - Extract YAML frontmatter (`difficulty`, `tags`).
  - Parse standardized markdown sections: `Musical principle`, `Setup`, `Step-by-step`, `When to use it`, `When NOT to use it`, `Best genres`, `Risk of sounding gimmicky`.
  - Compile into an in-memory dictionary of structured `TransitionRecipe` objects.
  - Automatically tag each recipe with required acoustic prerequisites (e.g., `requires_stems: True`, `max_bpm_delta: 0.05`, `camelot_compatible_only: True`).

### 3.2 Stem Service (`music_brain/stem_service.py`)
- **Purpose:** Provide 4-stem (`vocals`, `drums`, `bass`, `other`) and 2-stem (`vocals`, `instrumental`) separation using Meta AI's Demucs (`htdemucs` / `htdemucs_ft`).
- **Optimization & Caching:**
  - Compute SHA-256 hash of the input audio file.
  - Check `cache/stems/{hash}/`. If stems already exist, return paths instantly without re-processing.
  - Support `two_stems="vocals"` mode for 2x faster separation when full stem deconstruction is not required.
  - Provide asynchronous background job tracking with progress reporting.

### 3.3 Audio Analyzer (`music_brain/analyzer.py`)
- **Analysis Outputs:**
  1. **Tempo & Beatgrid:** Detect BPM and exact beat timestamps array `[t0, t1, ...]`. Identify downbeats (Beat 1 of every 4-beat bar).
  2. **Phrase Boundaries:** Group bars into 8-bar (32-beat) and 16-bar (64-beat) phrase markers per `DJ/02 - Music Theory/Phrasing & Structure.md`.
  3. **Camelot Key Detection:** Extract chroma features, calculate correlation with major/minor key profiles, and map to Camelot notation ($1\text{A} - 12\text{B}$).
  4. **Ground-Truth Vocal Presence Map:** Calculate moving RMS energy of the Demucs `vocals.wav` stem. Flag sections where vocal RMS $> -38\text{ dBFS}$ as active vocal regions.
  5. **Energy Curve & Structure:** Compute moving LUFS/RMS loudness and spectral flux to segment the track into `intro`, `verse`, `chorus`, `breakdown`, `drop`, and `outro`.

### 3.4 Recipe Matcher & Scorer (`music_brain/recipe_matcher.py`)
- **The "DJ Brain" Heuristics:**
  - Given **Track A** (outgoing) and **Track B** (incoming):
    1. **Camelot Key Distance:** Score 1.0 for same key, 0.9 for $\pm 1$ hour, 0.85 for relative major/minor, 0.8 for $+2$ energy boost, 0.1 for clashes $\ge 3$ hours (per `DJ/02 - Music Theory/Harmonic Mixing & Camelot System.md`).
    2. **BPM Difference:** Seamless ($\le 3\%$), Ramping ($\le 6\%$), Cut/Echo required ($> 6\%$).
    3. **Phrase Boundary Alignment:** Find candidate transition points where Track A ends a phrase (e.g. chorus end, breakdown) and Track B begins a phrase (intro or verse start).
    4. **Vocal Collision Penalty:** Severely penalize overlaps where both tracks have active vocal presence, UNLESS a stem recipe mutes one vocal.
  - **Ranking Output:** Return the top 3 recommended transition blueprints, each with:
    - Recipe Name (e.g., `Bass Swap`, `Acapella Overlay`, `Echo Out`, `Filter Transition`).
    - Overall Compatibility Score ($0 - 100\%$).
    - Recommended Start and End Timestamps (snapped to phrase downbeats).
    - Plain-English Explanation explaining *why* this transition works musically.

### 3.5 Studio DSP Rack (`music_brain/dsp_rack.py`)
- **Engine:** Spotify's `pedalboard` library (`pip install pedalboard`) + `scipy.signal`.
- **Capabilities:**
  1. **3-Band Isolator EQ & Crossover:** Highpass, lowpass, and bandpass biquads. Strict Linkwitz-Riley 4th-order crossover at $120\text{ Hz}$ for instantaneous sub-bass swaps with zero frequency overlap (per `DJ/04 - Core Techniques/EQ & Frequency Management.md`).
  2. **Filter Sweeps:** Time-varying high-pass and low-pass sweeps with resonance.
  3. **Spatial Effects:** Studio `Delay` (synchronized to beat subdivisions: 1/2 beat, 3/4 beat) and `Reverb` (wet/dry automation) for echo-outs and breakdowns.
  4. **Stem Level Balancing:** Independent gain control per stem.
  5. **Mastering & Headroom:** 32-bit float internal mixing passed through a transparent peak limiter (`threshold_db=-0.5`) to eliminate digital clipping.

### 3.6 Transition & Mix Renderer (`music_brain/transition_renderer.py`)
- **Dual-Mode Rendering:**
  - **Micro-Preview Mode:** Extracts only the 16-bar transition overlap window ($\sim 15 - 30$ seconds), applies the DSP envelopes, and exports an `.mp3` snippet in $< 500\text{ ms}$. This powers the instant preview in the UI.
  - **Full Master Mix Mode:** Stitches the complete set of tracks according to the mixing plan and exports the finalized multi-track mix.

### 3.7 Agent Bridge & CLI (`music_brain/agent_bridge.py`)
- Provide a clear Python API and CLI tool:
  ```bash
  # CLI Commands for Antigravity & developer terminal
  python -m music_brain.agent_bridge analyze songs/track1.mp3
  python -m music_brain.agent_bridge separate songs/track1.mp3 --stems 4
  python -m music_brain.agent_bridge match songs/track1.mp3 songs/track2.mp3
  python -m music_brain.agent_bridge preview songs/track1.mp3 songs/track2.mp3 --recipe "Bass Swap" --out preview.mp3
  ```

### 3.8 Interactive Web Workbench (`ui/`)
- A lightweight FastAPI server hosting a single-page interactive UI:
  - **Dual Waveforms:** Rendered via `wavesurfer.js` showing beatgrid lines, phrase markers, and cue points.
  - **Stem Deck:** 4 faders per track (Vocals, Drums, Bass, Other) with Mute/Solo buttons.
  - **Transition Candidate Cards:** Interactive cards showing the top AI recommendations from the Recipe Matcher.
  - **Preview Player:** Audio player loading the rendered 15-second transition snippet with instant play/pause.
  - **Render Mix Button:** Exports the master audio file.

---

## 4. Phased Implementation Roadmap

### Phase 1: Core Foundation & Knowledge Ingestion
- [ ] Create `music_brain/` package directory structure.
- [ ] Implement `knowledge_parser.py` to scan `DJ/05 - Transition Cookbook/` and build the structured recipe dictionary.
- [ ] Add unit tests verifying that all 28 recipes are correctly parsed with their tags and principles.

### Phase 2: Stem Separation & Audio Analysis Engine
- [ ] Implement `stem_service.py` with Demucs integration, hashing, and cache lookup in `cache/stems/`.
- [ ] Implement `analyzer.py` combining Librosa/Madmom for BPM, beatgrid, downbeats, Camelot key, and Demucs vocal stem RMS analysis.
- [ ] Create JSON caching in `cache/analysis/` to avoid re-analyzing tracks.

### Phase 3: DSP Rack & Transition Snippet Renderer
- [ ] Add `pedalboard` to `requirements.txt`.
- [ ] Implement `dsp_rack.py` with 3-band EQ, 120Hz sub-bass crossover, HPF/LPF filter sweeps, delay, and reverb.
- [ ] Implement `transition_renderer.py` for micro-preview generation (<500ms render time for 15s clips).
- [ ] Build automated DSP tests verifying:
  - Low-end sub-bass $<120\text{ Hz}$ is never owned by two tracks at once during a Bass Swap.
  - Master audio never exceeds $0\text{ dBFS}$ clipping.

### Phase 4: Recipe Matcher & Agent Bridge
- [ ] Implement `recipe_matcher.py` with multi-criteria scoring (Camelot, BPM, phrase boundaries, vocal collision).
- [ ] Implement `agent_bridge.py` exposing CLI commands and a clean Python SDK for coding agents.
- [ ] Update `AGENTS.md` and `CLAUDE.md` with instructions on how AI agents can invoke `music_brain`.

### Phase 5: Interactive Web UI Workbench
- [ ] Build `ui/server.py` using FastAPI with endpoints for track upload, analysis, stem control, matching, preview, and rendering.
- [ ] Build `ui/static/` using Wavesurfer.js for dual waveform visualization, stem control sliders, and candidate selection.
- [ ] Verify the complete end-to-end loop: Load 2 songs $\to$ Demucs separates stems $\to$ Brain suggests 3 transitions $\to$ User clicks preview $\to$ Listens in $<1$s $\to$ Renders full mix.

---

## 5. Verification & Acceptance Criteria

When this implementation is complete, verify against these checks:
1. **Knowledge Grounding:** The system correctly identifies and executes recipes from `DJ/05 - Transition Cookbook/` without falling back to naive linear volume crossfades.
2. **Sub-Bass Protection:** A spectral analysis of any rendered transition confirms zero low-end clash ($<120\text{ Hz}$) across the transition downbeat.
3. **Phrase Snapping:** All transition entry points, cuts, and EQ swaps land precisely on Beat 1 of an 8-bar (32-beat) phrase.
4. **Fast Auditioning:** Generating a 15-second transition snippet preview takes less than 1.5 seconds on CPU and under 500ms with GPU.
5. **Agent Usability:** Running `python -m music_brain.agent_bridge match <song1> <song2>` outputs structured JSON suitable for consumption by Antigravity or any autonomous script.
