# AI DJ Mixing System · transition workbench

A DJ preparing a set can audition a transition, see why it ranked first, then change the effect or pin different cues before committing to a mix.

This is **Kaiwal Panchal’s fork** of [Kuchi Chaitanya Krishna Deepak’s automated mixing pipeline](https://github.com/kckDeepak/AI-DJ-Mixing-System). The upstream [MIT license](LICENSE) and copyright remain in place.

## Try one decision

On the included signal generator, two 120 BPM pulse trains carry different low tones. The analyzer estimates 117.45 BPM on both. The workbench recommends **Bass Swap** at 96.5 points because the estimated tempos agree and the estimated keys are adjacent. But what if the outgoing sound should linger? Click the first card, then choose **Echo Out → Preview at my points** without changing the cues. The lower-ranked choice (82 points) leaves fading repeats. The decision belongs to the DJ.

Measured locally, Chromium played both previews. Rendering took 2.24 and 2.57 seconds. These generated diagnostics test the signal path. They cannot establish which transition people prefer. [Recording instructions, recovery and timings](WORKBENCH.md) · [Bass spectra and echo decay](EFFECTS.md)

### First playback

Use Python 3.11 in an activated clean environment. From a new directory, or skip the first two lines in an existing checkout, run

```sh
git clone https://github.com/KaiwalPanchal/AI-DJ-Mixing-System.git
cd AI-DJ-Mixing-System
python -m pip install -r requirements-workbench.txt
python e2e/signals.py
python -m uvicorn app.ui.server:app --host 127.0.0.1 --port 8000
```

Open http://127.0.0.1:8000. Start at low volume. Load **out.wav** onto A and **in.wav** onto B from `data/cache/probes`. Wait for three cards. Follow the comparison above. Shift-click a waveform to pin a point, then preview again. The matcher snaps manual times to estimated phrase boundaries. Clear points to reset. Supply your own permitted material for a musical audition.

The browser fetches WaveSurfer and fonts from public CDNs. Uploaded audio, analysis and previews stay in the local cache. Keep the unauthenticated server on loopback. No API key, language model, GPU or source separation is required for this demo.

## What Kaiwal added

| Contribution | What to inspect |
|---|---|
| [Music Brain and workbench](https://github.com/KaiwalPanchal/AI-DJ-Mixing-System/commit/a59df21ed4e75116d53712b20fe22983824b332a) | Track analysis, cookbook scoring and preview rendering |
| [Interactive console](https://github.com/KaiwalPanchal/AI-DJ-Mixing-System/commit/2646b08) | Manual overrides, decks, sampler and effects |
| [Live transition maker](https://github.com/KaiwalPanchal/AI-DJ-Mixing-System/commit/4883c0a) | Select a suggestion and inspect its live controls |
| [Library and set archive](https://github.com/KaiwalPanchal/AI-DJ-Mixing-System/commit/fbef982) | Local library discovery and saved performance logs |

## How the decision works

1. [Analysis](app/music_brain/analyzer.py) estimates beats, key and structure with librosa and signal heuristics. It assumes four beats per bar and counts phrases from the first detected beat. A pickup can shift the grid.
2. [Ranking](app/music_brain/recipe_matcher.py) weights harmonic compatibility, tempo, phrase and vocal activity. The phrase term is fixed and normal uploads provide no vocal stem. The displayed percentage is a rule score. It has no probability calibration.
3. [Workbench](app/ui/server.py) suggests Bass Swap, Echo Out and Hard Cut in score order. The CLI planner has a broader cookbook. Some manual recipes share a generic EQ fallback. [Rendering](app/music_brain/transition_renderer.py) uses numerical DSP and a limiter. Early cues can shift when preview windows hit the start of a file. A good rank does not guarantee alignment.
4. Optional [Demucs separation](app/music_brain/stem_service.py) requires model weights and additional dependencies. The separate [legacy batch pipeline](app/legacy_pipeline) can call external models and incur charges. Neither was exercised in the preview run.

For background on the original batch workflow see the [historical guide](https://github.com/KaiwalPanchal/AI-DJ-Mixing-System/blob/73d23087c650a271dc0bb42e7acc3382c3c4cd82/README.md). Its performance claims have not been independently verified. [Report a problem in this fork](https://github.com/KaiwalPanchal/AI-DJ-Mixing-System/issues).
