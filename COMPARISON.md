# Does the top suggestion beat a linear ramp?

On four diagnostic pairs **the ramp rendered faster in 4/4**. Both methods shared the same cue errors. The recommended effect changes the signal, with no evidence yet that DJs prefer it.

## Reproduce

Use the Python 3.11 setup in [the walkthrough](WORKBENCH.md). Run `python -m e2e.compare` for three pairs. For the fourth, run `powershell -NoProfile -File e2e/speech.ps1` from the project root on Windows with the offline David and Zira desktop voices, then `python -m e2e.compare --speech`. No microphone, music or external API. Generated files stay in a new directory under data/cache/probes. See key.json there for settings, candidate explanations, levels and individual attempts. Run `python -m pytest -q app/tests/test_comparison.py` for alignment and level checks.

We selected one controlled case per failure mode. The source generator fixes the pulse clock independently of librosa. Every 32nd beat has an accent. A is 120 BPM. B is 120, 136, 120 with a weak pickup, or 120 with speech over both tracks. The fourth case passes the original synthetic speech tracks as isolated stems to the activity detector. No separation model or singing was evaluated. Default browser matching does not receive these stems.

Both arms use the same selected cues, 12 s mono windows at 22,050 Hz, limiter and PCM16 WAV. The reference is a linear amplitude ramp. Source loading, effects, limiting and encoding are timed once per arm on a Ryzen 5 4600HS. Analysis is excluded. Ranked runs first, so caching may favor linear. Neither arm time-stretches. Cue error is absolute distance in ms to the nearest scheduled pulse or accent on each source grid. It measures selection, not the audibility of a beat after effects. Echo Out begins its fade at 40% and can mute the outgoing beat before the midpoint.

| Case | Top choice | Beat ms A/B | Phrase ms A/B | Seconds ranked/linear | Peak ranked/linear |
|---|---|---:|---:|---:|---:|
| Matched | Bass Swap | 11/14 | 11/14 | .280/.216 | .944/.656 |
| Tempo gap | Echo Out | 11/14 | 11/14 | .285/.215 | .718/.656 |
| Pickup | Echo Out | 11/20 | 11/480 | .276/.222 | .716/.549 |
| Speech | Bass Swap | 35/14 | 35/14 | .264/.211 | .944/.589 |

Measured locally. 0/8 render failures and 0 PCM rail hits across 2,116,800 samples. Limiting can hide overload. Peak and local step size do not establish distortion or quality. Padded pre-roll now centers the incoming cue. Previously B's source grid was 125–140 ms off beat at the midpoint, now 14–20 ms. This improvement applies equally to both arms. The pickup still got full phrase credit despite a one-beat phrase mistake. Avoid a long blend there. Manual cues snap back to the same faulty grid. Echo Out and Hard Cut tied for first on tempo and pickup. Stable alphabetical cookbook order picked Echo Out in both, so the ranking did not distinguish these effects. Speech carried a 0.13 overlap penalty, yet Bass Swap won. It leaves both voices in the high band. Audition a cut or move the entry before relying on it.

## Blind walkthrough

For each case use only A.wav and B.wav in a neutral player. Keep key.json and the named renders hidden until scores are locked. The runner independently shuffles assignments and attenuates the louder file to equal whole-clip RMS. This is approximate level control, not perceptual loudness matching. Start quietly, keep playback level fixed, counterbalance first play and record A, B or tie plus a timing, overlap or texture reason. Then reveal the key. Report preferences and ties per pair, listener experience and repeat consistency separately from DSP failures. No feedback collected. A future test needs licensed music, independent phrase annotations and unfamiliar listeners.
