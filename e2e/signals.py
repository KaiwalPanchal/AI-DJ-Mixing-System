"""Nonmusical calibration signals. Run from the repository root."""
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path("data/cache/probes")
SR = 22050


def clicks(bpm, hz, offset=.125, duration=48):
    t = np.arange(SR * duration) / SR
    signal = .08 * np.sin(2 * np.pi * hz * t)
    for i, start in enumerate(np.arange(offset, duration - .05, 60 / bpm)):
        first = round(start * SR)
        burst = np.random.default_rng(i).uniform(-1, 1, SR // 40)
        signal[first:first+len(burst)] += burst * (.65 if i % 32 == 0 else .32)
    return signal


if __name__ == "__main__":
    ROOT.mkdir(parents=True, exist_ok=True)
    for name, signal in [("silent", np.zeros(8 * SR)),
                         ("out", clicks(120, 40)), ("in", clicks(120, 60))]:
        sf.write(ROOT / f"{name}.wav", signal, SR)
