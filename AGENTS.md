# AGENTS.md — AI Agent Operating Guide

> **Repository:** `AI-DJ-Mixing-System` (`DJAITest`)  
> **Dual Architecture:** Python Audio Processing Pipeline + Native Obsidian DJ Knowledge Base  
> **Last Updated:** September 2026

This guide instructs AI agents, autonomous coding assistants, and human engineers on how this repository is structured, how to navigate and query the embedded **Obsidian DJ Knowledge Base** (`./DJ/`), and how the DJ theory informs the **Python Mixing Engine** (`mixing_engine.py`, `structure_detector.py`, etc.).

---

## Multi-Agent Ecosystem Interoperability

This repository is pre-configured to work out-of-the-box across all leading AI coding assistants:

| AI Assistant / Environment | Configuration Entry Point | Role & Discovery Mechanism |
| :--- | :--- | :--- |
| **Claude Code** (`claude`) | [`CLAUDE.md`](CLAUDE.md) | Automatically loaded at startup by Claude Code CLI. Defines commands, test scripts, and coding style. |
| **Google Antigravity** (`agy`) | [`AGENTS.md`](AGENTS.md) | Natively loaded as an active workspace rule (`<RULE[...AGENTS.md]>`). Master repository operating guide. |
| **OpenAI Codex / Copilot** | [`CODEX.md`](CODEX.md) & [`.github/copilot-instructions.md`](.github/copilot-instructions.md) | Loaded by Codex, ChatGPT code interpreter, Cursor, and GitHub Copilot for DSP pipeline contracts. |

All three assistants share the identical ground-truth specifications in `./DJ/` and follow the same execution and coding discipline.

---

## 1. Repository Architecture Overview

This repository unites two complementary domains:

```
DJAITest/
├── .obsidian/                  # Standalone native Obsidian vault configuration
├── DJ/                         # The Interconnected DJ Knowledge Base (78+ Notes)
│   ├── 00 - Dashboard/         # Navigation hubs, start guide, roadmaps & overview
│   ├── 01 - Fundamentals/      # Mechanical, acoustic & ear-training rules
│   ├── 02 - Music Theory/      # Applied theory: phrasing, Camelot harmonic mixing
│   ├── 03 - Track Anatomy/     # Structural blocks across genres, pop adaptation
│   ├── 04 - Core Techniques/   # EQ real-estate, loops, beat jumps, hot cues, FX
│   ├── 05 - Transition Cookbook/# 28 standardized 17-part transition blueprints
│   ├── 06 - Energy & Crowd/    # Dynamic contrast, tension/release & crowd bio-feedback
│   ├── 07 - Track Selection/   # 7-dimensional evaluation matrix & real-time decision tree
│   ├── 08 - Open Format/       # 6 bridge mechanisms across disparate genres & BPMs
│   ├── 09 - Genre Playbooks/   # 10 dedicated genre playbooks (Pop, House, DnB, etc.)
│   ├── 10 - Creative DJing/    # Stems, live remixing, Ableton & hybrid setups
│   ├── 11 - Live Performance/  # Crisis management, trainwreck recovery, stage presence
│   ├── 12 - Set Construction/  # 8-stage narrative arc; 15m, 30m, 60m, 90m architectures
│   ├── 13 - DJ Case Studies/   # Fred again.., Skrillex, Martin Garrix & comparison matrix
│   ├── 14 - Practice Lab/      # 6-tier curriculum & 10 progressive practice missions
│   ├── 15 - Track Database/    # Standardized track analysis template & populated examples
│   ├── 16 - Transition Database/# Standardized transition log template & tested experiments
│   ├── 17 - Set Logs/          # Standardized set post-mortem template & real club logs
│   ├── 18 - Glossary/          # Alphabetical dictionary of DJ terminology with backlinks
│   └── 99 - Sources/           # Tier 1–3 research bibliography & verified citations
├── mixing_engine.py            # Core Python DSP audio stitching & transition renderer
├── structure_detector.py       # Librosa + AI musical section & candidate transition detector
├── generate_mixing_plan.py     # GPT-4o transition planning & prompt evaluation engine
├── bpm_lookup.py               # Spotify / Librosa BPM & metadata cache
├── waveform_visualizer.py      # Audio visualization generator
├── songs/                      # Local audio library (.mp3 files)
└── output/                     # Rendered audio mixes (.mp3)
```

---

## 2. The Obsidian DJ Knowledge Base (`./DJ/`)

### How to Navigate & Query the Vault
When a user asks questions about DJing, transition mechanics, song selection, track structure, or performance case studies, agents should consult the corresponding modular notes in `./DJ/`:

| If the User Asks About... | Look in Directory / Primary Note | Key Concepts Inside |
| :--- | :--- | :--- |
| **Where to begin learning** | `DJ/00 - Dashboard/DJ - Start Here.md` | Orientation protocol, first 5 transitions, mindset |
| **Structured curriculum** | `DJ/00 - Dashboard/DJ - Learning Roadmap.md` | 7 stages: concepts, techniques, listening, tests, exit criteria |
| **Complete vault index** | `DJ/00 - Dashboard/DJ - Wiki Overview.md` | Full inventory of all 78 notes, core techniques, next steps |
| **Central home dashboard** | `DJ/00 - Dashboard/DJ Wiki.md` | Navigation matrix, active skill state, favorite tools |
| **Core DJ mindset & ear training** | `DJ/01 - Fundamentals/` | `What Makes a Great DJ.md`, `Rules vs Principles.md`, `Listen Like a DJ.md` |
| **Manual beatmatching & Sync** | `DJ/01 - Fundamentals/Beatmatching & Tempo.md` | Pitch fader, nudging, phase alignment, professional sync utility |
| **Hardware / software concepts** | `DJ/01 - Fundamentals/DJ Equipment & Software Concepts.md` | Decks, channels, gain staging, slip mode, vinyl mode, stems |
| **Phrasing & bar counting** | `DJ/02 - Music Theory/Phrasing & Structure.md` | 4-beat bars, 8-bar (32-beat) phrases, why transitions feel wrong |
| **Harmonic mixing & Camelot** | `DJ/02 - Music Theory/Harmonic Mixing & Camelot System.md` | 12-hour wheel, $\pm 1$ shifts, $+2$ energy boost, tool not a rule |
| **Track sections & non-DJ songs** | `DJ/03 - Track Anatomy/Track Anatomy & Structure.md` | 16 modular blocks, adapting radio edits without intros |
| **EQ & frequency management** | `DJ/04 - Core Techniques/EQ & Frequency Management.md` | "Who owns the spectrum?", bass clashes, headroom, isolator mode |
| **Loops, beat jumps & cues** | `DJ/04 - Core Techniques/` | `Loops & Beat Jumps.md`, `Hot Cues & Performance Pads.md` |
| **Effects & delay usage** | `DJ/04 - Core Techniques/Effects (FX) Mastery.md` | Echo, reverb wash, filters, avoiding the "nervous flanger" |
| **Specific transition recipes** | `DJ/05 - Transition Cookbook/` | 28 standardized recipes (see list below) |
| **Energy curves & tension** | `DJ/06 - Energy & Crowd/Energy Management & Dynamics.md` | Tension, release, silence, 30m/60m/Festival/DnB visual curves |
| **Crowd reading & mistakes** | `DJ/06 - Energy & Crowd/Reading the Room & Crowd Psychology.md` | Non-verbal body feedback, fatigue, handling song requests |
| **What song to play next** | `DJ/07 - Track Selection/` | `Track Selection Framework.md` (7 dimensions), `DJ - What Do I Play Next.md` (Decision tree) |
| **Cross-genre / tempo jumps** | `DJ/08 - Open Format/` | `Open-Format DJing Guide.md` (6 bridges), `Genre Bridge Playbook.md` (Exact recipes) |
| **Genre-specific tactics** | `DJ/09 - Genre Playbooks/` | 10 playbooks: Pop, EDM, House, DnB, Hip-Hop, Trap, Dubstep, etc. |
| **Stems & Ableton Live** | `DJ/10 - Creative DJing/Stems, Live Remixing & Ableton Integration.md` | Real-time stems, ROI matrix, Ableton Link & hybrid setups |
| **Stage presence & emergencies** | `DJ/11 - Live Performance/Live Performance & Crisis Management.md` | 1-second trainwreck recovery, handling dead silence |
| **Building full sets** | `DJ/12 - Set Construction/Set Construction & Architecture.md` | 8-stage narrative arc; 15m, 30m, 60m, 90m blueprints |
| **Artist Case Studies** | `DJ/13 - DJ Case Studies/` | `Fred again.. Case Study.md`, `Skrillex Case Study.md`, `Martin Garrix Case Study.md`, `DJ Comparison Matrix.md` |
| **Practice drills & missions** | `DJ/14 - Practice Lab/` | `Practice Lab & Progressive Curriculum.md` (Levels 1–6), `First 10 Practice Missions.md` (Missions 01–10) |
| **Track & Set logging** | `DJ/15 - Track Database/`, `DJ/16 - Transition Database/`, `DJ/17 - Set Logs/` | Templates & reference archives for tracks, transitions, sets |
| **Terminology & Definitions** | `DJ/18 - Glossary/DJ Glossary.md` | Alphabetical compendium with backlinks |
| **Research citations** | `DJ/99 - Sources/Source Index.md` | Tier 1 (manuals, artist breakdowns), Tier 2, Tier 3 citations |

---

## 3. The 28 Transition Recipes in `05 - Transition Cookbook/`

Every file in `05 - Transition Cookbook/` strictly adheres to a **17-part standardized template**:
1. *Technique Name*
2. *What it is*
3. *What problem it solves*
4. *Musical principle*
5. *Setup*
6. *Step-by-step*
7. *When to use it*
8. *When NOT to use it*
9. *Best genres*
10. *Beginner difficulty (1–5)*
11. *Risk of sounding gimmicky (0–5)*
12. *Common mistakes*
13. *Advanced variation*
14. *Example scenario*
15. *Practice drill*
16. *Related techniques*
17. *Backlinks to other notes*

### Index of Available Transition Files:
* **Blends & EQ:** `Basic Blend.md`, `Long Blend.md`, `EQ Blend.md`, `Bass Swap.md`, `Filter Transition.md`.
* **Cuts & Drops:** `Quick Cut.md`, `Hard Cut.md`, `Drop Swap.md`, `Build-to-Drop Transition.md`, `Fake Drop.md`, `Double Drop.md`.
* **Spatial & FX:** `Echo Out.md`, `Reverb Transition.md`, `Breakdown Transition.md`, `Loop Transition.md`, `Loop Roll.md`, `Beat Jump Transition.md`, `Stutter Transition.md`, `Backspin (Spinback).md`.
* **Creative & Open-Format:** `Vocal Transition.md`, `Acapella Overlay.md`, `Instrumental Overlay.md`, `Drum Bridge.md`, `Genre Bridge.md`, `Tempo Bridge.md`, `Stems Transition.md`, `3-Deck Layering.md`, `Live Mashup.md`.

---

## 4. Bridging Knowledge Base Theory to Python Code

Agents working on the codebase (`mixing_engine.py`, `structure_detector.py`, `generate_mixing_plan.py`) should use the knowledge base as the ground-truth specification:

### A. Transition Timing & Phrasing
* **Theory Note:** `DJ/02 - Music Theory/Phrasing & Structure.md`
* **Code Implementation:** When `structure_detector.py` identifies candidate transition points, snap them to **8-bar (32-beat) phrase boundaries**. Ensure that incoming build-ups drop on Beat 1 of a new phrase.

### B. EQ Filtering & Low-End Management
* **Theory Note:** `DJ/04 - Core Techniques/EQ & Frequency Management.md` & `DJ/05 - Transition Cookbook/Bass Swap.md`
* **Code Implementation:** In `mixing_engine.py`, ensure that during overlapping transitions, the sub-bass ($<120\text{ Hz}$) is strictly allocated to only **one track** at a time using high-pass filtering (`scipy.signal` / butterworth filter) to prevent comb filtering and clipping.

### C. Harmonic Compatibility & Camelot Key Scoring
* **Theory Note:** `DJ/02 - Music Theory/Harmonic Mixing & Camelot System.md`
* **Code Implementation:** In `generate_mixing_plan.py`, score key compatibility using the Camelot 12-hour wheel:
  * Same key ($0$ distance): Score 1.0
  * Adjacent key ($\pm 1$ hour): Score 0.9
  * Relative Major/Minor ($\text{A} \leftrightarrow \text{B}$): Score 0.85
  * Energy Boost ($+2$ hours / whole tone): Score 0.8 (valid for high-energy drops)
  * Dissonant clash ($\ge 3$ hours): Disallow unless using an Echo Out, Breakdown, or Drum Bridge.

### D. Tempo Ramping & Open-Format Transitions
* **Theory Note:** `DJ/08 - Open Format/Open-Format DJing Guide.md` & `DJ/05 - Transition Cookbook/Tempo Bridge.md`
* **Code Implementation:** When BPM difference is $\le 6\%$, use 32 micro-step gradual tempo warping. When BPM difference is massive (e.g., 128 to 174 BPM), implement the **Echo Out** or **Breakdown Transition** logic instead of linear pitch stretching.

---

## 5. Rules for Agents Modifying the Knowledge Base

When adding or updating notes inside `DJ/`, agents must follow these rules:

1. **The 5 Pedagogical Questions:** Every conceptual guide must explicitly address:
   - *What is it?*
   - *Why does it matter?*
   - *What does it sound/feel like?*
   - *How do I practice it?*
   - *When should I deliberately break the rule?*
2. **Standardized Transition Template:** Any new transition added to `05 - Transition Cookbook/` must use the 17-part template described in Section 3.
3. **Obsidian Wiki-Links:** Always use standard Obsidian double-bracket links (e.g., `[[Phrasing & Structure]]`, `[[Bass Swap]]`, `[[Fred again.. Case Study]]`). Do not use raw relative filesystem paths inside the notes.
4. **Restrained Tagging:** Use the established tag hierarchy:
   - `#dj/fundamental`, `#dj/technique`, `#dj/transition`, `#dj/music-theory`
   - `#dj/energy`, `#dj/open-format`, `#dj/live`, `#dj/case-study`, `#dj/practice`
   - `#dj/genre/pop`, `#dj/genre/house`, `#dj/genre/dnb`, `#dj/genre/edm`, `#dj/genre/hiphop`
5. **No Speculation on Artists:** Clearly distinguish verified facts (documented gear/DAW workflows) from aesthetic interpretations. Cite sources in `DJ/99 - Sources/Source Index.md`.
6. **Keep All Notes in `./DJ/`:** Never create notes outside `./DJ/` unless specifically directed by the user.

---

## 6. Verification & Health Checks

Agents can verify the health of the vault by checking:
* **File count:** All 78+ notes present in `./DJ/`.
* **Configuration:** `.obsidian/app.json`, `.obsidian/core-plugins.json`, and `.obsidian/appearance.json` exist.
* **Vault Registration:** `C:\Users\kaiwa\Documents\DJAITest` registered in `%APPDATA%\obsidian\obsidian.json`.
* **Git Status:** `.obsidian/` and `DJ/` tracked locally.
