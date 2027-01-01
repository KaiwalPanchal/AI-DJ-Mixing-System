# Reproduce a two-deck audition

Run from the repository root using an activated, clean Python 3.11 environment and Node 22. The browser loads WaveSurfer from unpkg and fonts from Google. The server stays on loopback. No audio library, model, GPU or API key is needed. Use a clean checkout with no private cache or configured library before recording.

```sh
python -m pip install -r requirements-workbench.txt
npm ci
npx playwright install chromium
python e2e/signals.py
npx playwright test -c playwright.real.config.ts
```

Open the WebM under `test-results` to see the uninterrupted session. The [Real preview workflow](https://github.com/KaiwalPanchal/AI-DJ-Mixing-System/actions/workflows/preview.yml) saves this silent browser recording and the JSON report as the **workbench-walkthrough** artifact. Listen locally with `python -m uvicorn app.ui.server:app --host 127.0.0.1 --port 8000` and open http://127.0.0.1:8000. Keep the volume low.

1. Load `data/cache/probes/silent.wav` onto A and `in.wav` onto B. There are no automatic suggestions. Select Echo Out and **Preview at my points**. The status calls out the missing beat on A.
2. Replace A with `out.wav`. These 48-second diagnostics use 40 and 60 Hz tones and generated noise pulses at 120 BPM with an accent every 32 beats. They are not music. Both estimated tempos were 117.45 BPM. The workbench ranked Bass Swap 96.5 and Echo Out and Hard Cut 82 each. Scores are heuristic points, not probabilities. Click the first card.
3. Keep the same cues, choose Echo Out and press **Preview at my points**. Compare the outgoing repeats with the low-band handoff. The preview test checks player progress and compares decoded PCM from both URLs. The ordinary workbench spec substitutes analysis and matching responses. This separate test does neither.

## Local evidence

Windows, Ryzen 5 4600HS CPU, Python 3.11.12. Cached uv environment setup took 3.61 s excluding browser installation. npm ci took 18 s. Browser scenario 17.3 s including display pauses and cold analysis cache, 23.6 s including server and runner. From navigation, silent analysis arrived at 2.50 s, B at 3.29 s and replacement A at 7.48 s. Server renders took 2.24 s and 2.57 s. The RMS difference sampled every 200 decoded frames was 0.0562 on a full-scale-one signal. This proves different output, not preference. 48 focused Python tests passed.

The original preview request returned HTTP 500 because a type annotation was unresolved. Earlier ranking also offered 3-Deck Layering while rendering a two-track EQ fallback. Automatic workbench choices now use three distinct chains. Other manual cookbook choices can still share an EQ fallback. The wider CLI planner still lists all recipes. Default analysis has no vocal stem. It assumes the first detected beat anchors the phrase. [The comparison](COMPARISON.md) documents the early-cue fix. After padding, a separate warm-cache browser run passed in 22.9 s with RMS difference 0.0412. Full-set export and live deck automation are separate paths.
