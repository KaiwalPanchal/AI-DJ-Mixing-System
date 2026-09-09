# CODEX.md — OpenAI Codex & Copilot Instructions

> **Repository:** `AI-DJ-Mixing-System` (`DJAITest`)  
> **Environment:** Windows PowerShell / Python 3.10+ / Librosa / Scipy / Pydub / OpenAI API  
> **Knowledge Base:** Embedded Obsidian DJ Knowledge Base (`./DJ/`)  
> **Cross-Agent Standard:** Multi-agent operating model alongside `AGENTS.md` and `CLAUDE.md`.

---

## 1. System Architecture & Pipeline Data Contracts

The codebase executes an automated, 5-stage DJ mixing pipeline with an integrated YouTube audio acquisition utility:

```mermaid
graph TD
    YT["YouTube Links / User Requests"] --> Downloader["YouTube_Audio_Downloader/downloader.py<br>(yt-dlp 320kbps MP3 to songs/)"]
    Downloader --> Songs["songs/ (Audio Library)"]
    Songs --> Stage1["1. track_analysis_openai_approach.py<br>(OpenAI GPT-4o song selection)"]
    Stage1 --> Stage2["2. bpm_lookup.py<br>(Librosa / Spotify metadata enrichment)"]
    Stage2 --> Stage3["3. structure_detector.py<br>(Chorus/verse & energy boundary detection)"]
    Stage3 --> Stage4["4. generate_mixing_plan.py<br>(Camelot key scoring & transition planning)"]
    Stage4 --> Stage5["5. mixing_engine.py<br>(32-step tempo warp, EQ filtering & audio render)"]
    Stage5 --> Output["output/mix.mp3"]
```

### Audio Acquisition Command:
```bash
python YouTube_Audio_Downloader/downloader.py -o songs "<youtube_url>"
```

### JSON Data Contracts
* `basic_setlist.json`: List of selected song names and file paths.
* `analyzed_setlist.json`: Extracted BPM, key, genre, and duration.
* `structure_data.json`: Timestamps for chorus, verse, breakdowns, builds, and downbeats.
* `mixing_plan.json`: Exact transition pairs, transition type, overlap start/end, and EQ curves.

---

## 2. Using the Embedded Obsidian DJ Knowledge Base (`./DJ/`)

When generating code or answering user questions, treat `./DJ/` as the ground-truth technical specification:

* **Phrasing & Alignment:** Reference `DJ/02 - Music Theory/Phrasing & Structure.md`. Transition points MUST align to 8-bar (32-beat) phrase boundaries.
* **Frequency Real Estate & EQ:** Reference `DJ/04 - Core Techniques/EQ & Frequency Management.md` and `DJ/05 - Transition Cookbook/Bass Swap.md`. Sub-bass ($<120\text{ Hz}$) must never overlap on two active channels. Apply high-pass Butterworth filtering (`scipy.signal`) to prevent comb filtering.
* **Camelot Wheel Harmonic Scoring:** Reference `DJ/02 - Music Theory/Harmonic Mixing & Camelot System.md`. Score compatibility using the 12-hour wheel distance matrix ($0 \to 1.0$, $\pm 1 \to 0.9$, $+2 \to 0.8$, $\ge 3 \to \text{disallow}$).
* **Transition Types & Mechanics:** Reference `DJ/05 - Transition Cookbook/` for 28 standardized recipes (Drop Swap, Bass Swap, Echo Out, Double Drop, Stems Transition, etc.).
* **Cross-Genre & Tempo Ramping:** Reference `DJ/08 - Open Format/Open-Format DJing Guide.md` and `DJ/08 - Open Format/Genre Bridge Playbook.md` for 128 $\leftrightarrow$ 174 BPM math and halftime/doubletime logic.

---

## 3. Rules for Modifying Code
1. **Preserve Audio Alignment Precision:** Ensure millisecond/sample-accurate transient placement when splicing audio arrays in `mixing_engine.py`.
2. **Handle DSP Artifacts:** Always apply gentle crossfade smoothing ($5\text{--}15\text{ ms}$) on cut transitions to eliminate digital audio zero-crossing clicks.
3. **Graceful Degradation:** If OpenAI API keys are absent or rate-limited, fall back to local Librosa acoustic heuristics.

---

## 4. Rules for Modifying the Knowledge Base (`./DJ/`)
1. **5 Pedagogical Questions:** Concepts must answer: What is it? Why does it matter? What does it sound/feel like? How do I practice it? When should I deliberately break the rule?
2. **17-Part Template:** All new transition recipes must use the standardized 17-part format in `05 - Transition Cookbook/`.
3. **Obsidian Wiki-Links:** Always format links as `[[Note Name]]`.
4. **All files in `./DJ/`:** Never create markdown notes outside `./DJ/` unless updating root agent guides.

---

## 5. Cross-Agent Compatibility Reference
* **Claude Code:** Uses [`CLAUDE.md`](file:///C:/Users/kaiwa/Documents/DJAITest/CLAUDE.md).
* **Antigravity (agy):** Uses [`AGENTS.md`](file:///C:/Users/kaiwa/Documents/DJAITest/AGENTS.md).
* **OpenAI Codex / Copilot:** Uses [`CODEX.md`](file:///C:/Users/kaiwa/Documents/DJAITest/CODEX.md) and [`AGENTS.md`](file:///C:/Users/kaiwa/Documents/DJAITest/AGENTS.md).
