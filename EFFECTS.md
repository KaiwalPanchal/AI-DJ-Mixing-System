# What survives the fader?

From the repository root on Python 3.11 install with `python -m pip install -r requirements-workbench.txt`, then run
`python -m pytest -qrs -s app/tests/test_effect_probes.py app/tests/test_dsp_rack.py`.
The two preview checks generate four-second diagnostic WAVs at 24 kHz, pass through the real recipe lookup, renderer and limiter, then decode PCM16. The reference is an independent linear amplitude ramp through the same limiter, measured in float. No personal files or models. Locally 19 passed with no skips. The older library-dependent suite is separate.

## Bass Swap

Listen for one low source replacing the other halfway through, with much less simultaneous bass than the ramp. The spectrum below gives 40 Hz / 60 Hz amplitude relative to a 0.2 input on A / B. Each 250 ms FFT contains whole cycles.

| Window (s) | Swap | Linear |
|---|---|---|
| 1–1.25 | .976 / .003 | .719 / .281 |
| 1.75–2 | .976 / .003 | .531 / .469 |
| 2–2.25 | .000 / .889 | .469 / .531 |
| 3–3.25 | .000 / .889 | .219 / .781 |

Require owner above 80% and leakage below 12% in all four windows. This allows filter rolloff below the 120 Hz split and still rejects both the ramp and summed tones. Two 50 ms windows abutting the seam also require both 800 and 1200 Hz markers above 80% of their .05 input amplitude. This rejects a hard cut, silence and a 30 ms injected overlap. No guarantee of zero leakage near crossover.

## Echo Out

Listen for evenly spaced, fading copies after the outgoing channel closes. With a 0.4 impulse at 1.50 s and silent B, the 50 ms fade starts at 1.60 s. At 120 BPM each half-beat is 250 ms. The original implementation muted the delay output. All five peaks were zero.

| Peak in next 20 ms | 1.75 s | 2 s | 2.25 s | 2.5 s | 2.75 s |
|---|---|---|---|---|---|
| Fade before delay | .15399 | .08469 | .04657 | .02560 | .01407 |
| Linear | 0 | 0 | 0 | 0 | 0 |

First peak must match 0.4 × 0.7 mix × 0.55 feedback within .001. Each later ratio must be .55 ± .01, allowing PCM quantization. All peaks must clear .001, over 32 PCM steps. Constant tails and missing echoes fail. A second impulse at 3 s must stay muted along with any new repeats. All remaining samples must stay below .01. Browser and CLI previews use the detected outgoing tempo. A missed beat or half-tempo estimate will affect delay timing.

Measured locally, zero samples at either PCM16 rail or at float magnitude ≥1 in all four outputs. Absolute peaks for swap and reference were .30759 and .24975, for echo and reference .39999 and .25. This does not measure codec overshoot, perceived quality or limiter distortion.
