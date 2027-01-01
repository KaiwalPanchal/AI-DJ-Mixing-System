"""Run python -m e2e.compare from the repository root."""
import argparse
import json
import secrets
import time
from pathlib import Path
from tempfile import mkdtemp

import numpy as np
import soundfile as sf

from app.music_brain.analyzer import analyze
from app.music_brain.dsp_rack import master
from app.music_brain.recipe_matcher import RecipeMatcher
from app.music_brain.transition_renderer import preview_window, render_preview
from e2e.signals import clicks, ROOT, SR

SECONDS = 12


def rms(y):
    return float(np.sqrt(np.mean(y.astype(float)**2)))


def pair(folder, case):
    tracks, paths, clocks = [], [], []
    for i, hz in enumerate((40, 60)):
        bpm = 136 if i and case == "tempo" else 120
        offset = .375 if i and case == "pickup" else .125
        y = clicks(bpm, hz, offset)
        # A weak pickup one beat ahead of the independently scheduled accents.
        if i and case == "pickup":
            y = np.concatenate([np.zeros(SR//2), y])[:len(y)]
            y[round(offset*SR):round(offset*SR)+220] += .16
            offset += .5
        stem = None
        if case == "speech":
            voice, rate = sf.read(ROOT / ("Zira.wav" if i else "David.wav"))
            if rate != SR or voice.ndim != 1:
                raise ValueError("Expected mono speech at 22050 Hz")
            stem = folder / f"voice{i}.wav"
            speech = np.resize(voice, len(y)) * .35
            sf.write(stem, speech, SR)
            y += speech
        path = folder / f"input{i}.wav"
        sf.write(path, y, SR, subtype="FLOAT")
        paths.append(path)
        tracks.append(analyze(path, vocals_stem_path=stem, use_cache=False))
        clocks.append((offset, 60/bpm))
    return paths, tracks, clocks


def linear(paths, candidate, output):
    x, y = [preview_window(p, cue, SECONDS, SR)
            for p, cue in zip(paths, (candidate.a_time, candidate.b_time))]
    ramp = np.linspace(0, 1, len(x))
    sf.write(output, master(x*(1-ramp) + y*ramp, SR).audio, SR)


def distance_ms(t, first, period):
    return round(abs((t-first+period/2) % period - period/2)*1000, 2)


def compare(folder, case):
    folder.mkdir()
    paths, tracks, clocks = pair(folder, case)
    ranked = RecipeMatcher().auditions(*tracks)
    candidate = ranked[0]
    cues = [candidate.a_time, candidate.b_time]
    # Compare the old clamped midpoint with the current centered source grid
    # at the actual midpoint too, independent of the estimated beat tracker.
    report = dict(case=case, choice=candidate.to_dict(),
                  tied_top=[r.recipe.name for r in ranked if r.score == candidate.score],
                  bpm=[t.bpm for t in tracks],
                  cue_ms=[distance_ms(t, o, p) for t, (o, p) in zip(cues, clocks)],
                  phrase_ms=[distance_ms(t, o, 32*p) for t, (o, p) in zip(cues, clocks)],
                  old_midpoint_ms=[distance_ms(max(t, SECONDS/2), o, p)
                               for t, (o, p) in zip(cues, clocks)])
    outputs = {}
    for name in ("ranked", "linear"):
        output = folder / (name + ".wav")
        start = time.perf_counter()
        try:
            if name == "ranked":
                render_preview(*paths, candidate, output, SECONDS, SR, tracks[0].bpm)
            else:
                linear(paths, candidate, output)
            elapsed = time.perf_counter() - start
            y, rate = sf.read(output)
            if rate != SR or len(y) != SR*SECONDS or not np.isfinite(y).all() or not rms(y):
                raise ValueError("invalid or silent render")
            report[name] = dict(seconds=round(elapsed, 4), peak=round(float(max(abs(y))), 5),
                                rails=int(np.sum((y <= -1) | (y >= 32767/32768))))
            outputs[name] = y
        except Exception as exc:
            report[name] = dict(error=str(exc))
    if len(outputs) == 2:
        names = list(outputs)
        secrets.SystemRandom().shuffle(names)
        target = min(map(rms, outputs.values()))
        for letter, name in zip("AB", names):
            y = outputs[name] * (target/rms(outputs[name]))
            sf.write(folder / (letter + ".wav"), y, SR, subtype="FLOAT")
            # Local signal discontinuity diagnostic only. A click can be intentional.
            mid = len(y)//2
            report[name]["mid_step"] = round(float(max(abs(np.diff(y[mid-44:mid+45])))), 5)
        report["A"] = names[0]
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--speech", action="store_true")
    args = parser.parse_args()
    ROOT.mkdir(parents=True, exist_ok=True)
    root = Path(mkdtemp(prefix="compare-", dir=ROOT))
    cases = ["matched", "tempo", "pickup"] + (["speech"] if args.speech else [])
    rows = []
    for case in cases:
        row = compare(root / case, case)
        rows.append(row)
        (root / "key.json").write_text(json.dumps(rows, indent=2), encoding="utf-8")
        print(case, row["choice"]["recipe"], row["choice"]["vocal_penalty"],
              row["cue_ms"], row["phrase_ms"], row["old_midpoint_ms"], row["ranked"], row["linear"])
    print(root)
    if any("A" not in row for row in rows):
        raise SystemExit(1)
