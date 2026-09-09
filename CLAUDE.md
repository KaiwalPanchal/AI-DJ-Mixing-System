# CLAUDE.md — Claude Code Project Instructions

> **Repository:** `AI-DJ-Mixing-System` (`DJAITest`)  
> **Dual Architecture:** Python Audio Processing Pipeline + Native Obsidian DJ Knowledge Base (`./DJ/`)  
> **Cross-Agent Compatibility:** Claude Code (`CLAUDE.md`), Antigravity (`AGENTS.md`), and OpenAI Codex (`CODEX.md`).

---

## 1. Project Overview & Quick Reference

This repository unites two complementary domains:
1. **Python AI Audio Mixing Pipeline:** Automates song selection (GPT-4o/Gemini), librosa acoustic feature extraction, phrase-boundary detection, Camelot harmonic scoring, 32-micro-step tempo warping, and scipy/pydub audio stitching (`output/mix.mp3`).
2. **Native Obsidian DJ Knowledge Base (`./DJ/`):** 78+ interconnected markdown notes covering music theory, acoustic physics, 28 standardized transition blueprints, 10 genre playbooks, energy management, crowd psychology, and artist case studies (Fred again.., Skrillex, Martin Garrix).

---

## 2. Environment & CLI Commands

### Python Virtual Environment
```bash
# Windows PowerShell
.\.venv\Scripts\Activate.ps1

# Install / update dependencies
pip install -r requirements.txt
```

### Execution Commands
```bash
# Run the full automated end-to-end DJ mixing pipeline
python run_pipeline.py

# Test individual pipeline stages
python structure_detector.py           # Librosa phrase & section boundary detection
python bpm_lookup.py                   # BPM enrichment & Spotify/local cache lookup
python generate_mixing_plan.py         # AI transition planning & Camelot scoring
python mixing_engine.py                # DSP crossfade, EQ filter & audio rendering
python waveform_visualizer.py          # Generate audio visual waveforms
```

---

## 3. The Obsidian DJ Knowledge Base (`./DJ/`)

The `./DJ/` directory contains ground-truth musical theory and transition specifications that inform all audio engineering in this repository.

### Quick Directory Navigation:
* `DJ/00 - Dashboard/` $\to$ [[DJ Wiki.md]], [[DJ - Start Here.md]], [[DJ - Learning Roadmap.md]], [[DJ - Wiki Overview.md]].
* `DJ/01 - Fundamentals/` $\to$ [[What Makes a Great DJ.md]], [[Rules vs Principles.md]], [[Beatmatching & Tempo.md]].
* `DJ/02 - Music Theory/` $\to$ [[Phrasing & Structure.md]] (32-beat phrases), [[Harmonic Mixing & Camelot System.md]].
* `DJ/03 - Track Anatomy/` $\to$ [[Track Anatomy & Structure.md]] (16 modular blocks, adapting pop radio edits).
* `DJ/04 - Core Techniques/` $\to$ [[EQ & Frequency Management.md]] (sub-bass ownership), [[Loops & Beat Jumps.md]].
* `DJ/05 - Transition Cookbook/` $\to$ 28 standardized 17-part recipes ([[Drop Swap.md]], [[Bass Swap.md]], [[Echo Out.md]], [[Double Drop.md]], [[Stems Transition.md]], [[Live Mashup.md]], etc.).
* `DJ/06 - Energy & Crowd/` $\to$ [[Energy Management & Dynamics.md]] (visual set curves), [[Reading the Room & Crowd Psychology.md]].
* `DJ/07 - Track Selection/` $\to$ [[Track Selection Framework.md]] (7 dimensions), [[DJ - What Do I Play Next.md]].
* `DJ/08 - Open Format/` $\to$ [[Open-Format DJing Guide.md]] (6 bridges), [[Genre Bridge Playbook.md]] (Pop $\leftrightarrow$ DnB, 128 $\leftrightarrow$ 174 BPM).
* `DJ/09 - Genre Playbooks/` $\to$ 10 playbooks (Pop, House, DnB, EDM, Hip-Hop, Trap, Dubstep, Future Bass, etc.).
* `DJ/10 - Creative DJing/` $\to$ [[Stems, Live Remixing & Ableton Integration.md]].
* `DJ/11 - Live Performance/` $\to$ [[Live Performance & Crisis Management.md]].
* `DJ/12 - Set Construction/` $\to$ [[Set Construction & Architecture.md]] (15m, 30m, 60m, 90m sets).
* `DJ/13 - DJ Case Studies/` $\to$ [[Fred again.. Case Study.md]], [[Skrillex Case Study.md]], [[Martin Garrix Case Study.md]], [[DJ Comparison Matrix.md]].
* `DJ/14 - Practice Lab/` $\to$ [[Practice Lab & Progressive Curriculum.md]], [[First 10 Practice Missions.md]].
* `DJ/15-17 Databases/` $\to$ Templates and populated logs for Tracks, Transitions, and Sets.
* `DJ/18 - Glossary/` $\to$ [[DJ Glossary.md]] (alphabetical with backlinks).
* `DJ/99 - Sources/` $\to$ [[Source Index.md]] (Tier 1–3 citations).

---

## 4. How Knowledge Base Theory Governs Code Implementation

When writing or modifying code in `mixing_engine.py`, `structure_detector.py`, or `generate_mixing_plan.py`:
1. **Phrasing & Snapping:** All transition entry/exit timestamps must snap to **8-bar (32-beat) phrase boundaries** (per [[Phrasing & Structure.md]]).
2. **Frequency Ownership & Low-End Cut:** Never allow two tracks to play sub-bass ($<120\text{ Hz}$) simultaneously. Implement high-pass filtering (butterworth / `scipy.signal`) to ensure only ONE track owns the low end during transitions (per [[EQ & Frequency Management.md]] and [[Bass Swap.md]]).
3. **Harmonic Key Scoring:** Use the 12-hour Camelot wheel distance function in `generate_mixing_plan.py`:
   * Distance $0$ (Same key): 1.0
   * Distance $\pm 1$ hour: 0.9
   * Relative Major/Minor ($\text{A} \leftrightarrow \text{B}$): 0.85
   * $+2$ Energy Boost: 0.8
   * Clashing keys ($\ge 3$ hours): Disallowed unless using Echo Out or Breakdown transition logic.
4. **BPM Gaps:** For BPM differences $\le 6\%$, use 32-micro-step pitch ramping. For massive gaps (e.g., 128 to 174 BPM), route through an **Echo Out** or **Breakdown Transition** rather than stretching audio.

---

## 5. Rules for Modifying Notes in `./DJ/`

1. **The 5 Pedagogical Questions:** Any conceptual guide must answer:
   * *What is it?*
   * *Why does it matter?*
   * *What does it sound/feel like?*
   * *How do I practice it?*
   * *When should I deliberately break the rule?*
2. **17-Part Transition Template:** All recipes in `05 - Transition Cookbook/` must follow the 17-part structure.
3. **Obsidian Wiki-Links:** Always link using double brackets (e.g., `[[Phrasing & Structure]]`, `[[Bass Swap]]`). Never use relative filesystem file paths in markdown bodies.
4. **Tagging:** Use the established hierarchy: `#dj/fundamental`, `#dj/technique`, `#dj/transition`, `#dj/music-theory`, `#dj/energy`, `#dj/open-format`, `#dj/genre/...`.
5. **Location Constraint:** All knowledge base markdown notes must remain inside `./DJ/`.

---

## 6. Full Cross-Agent Documentation

For extended details, review the master multi-agent specification in [`AGENTS.md`](file:///C:/Users/kaiwa/Documents/DJAITest/AGENTS.md).
