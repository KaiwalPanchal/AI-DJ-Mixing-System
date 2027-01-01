"""Run with python -m pytest -s app/tests/test_effect_probes.py."""
import numpy as np
import pytest
import soundfile as sf

from app.music_brain.dsp_rack import master
from app.music_brain.knowledge_parser import KnowledgeParser
from app.music_brain.recipe_matcher import TransitionCandidate
from app.music_brain.transition_renderer import render_preview

SR = 24000
N = 4 * SR


def render(folder, recipe, a, b):
    for name, samples in (("a", a), ("b", b)):
        sf.write(folder / f"{name}.wav", samples, SR, subtype="FLOAT")
    candidate = TransitionCandidate(KnowledgeParser().get(recipe), 0, 2, 2, 0, 0, 0, 0, "")
    output = folder / "effect.wav"
    render_preview(folder / "a.wav", folder / "b.wav", candidate, output, 4, SR, 120)
    wet, rate = sf.read(output)
    assert rate == SR and len(wet) == N
    ramp = np.linspace(0, 1, N)
    plain = master(a * (1 - ramp) + b * ramp, SR).audio
    for name, signal in (("effect", wet), ("linear", plain)):
        upper = 32767 / 32768 if name == "effect" else 1
        clipped = np.count_nonzero((signal <= -1) | (signal >= upper))
        print(recipe, name, "peak", round(float(max(abs(signal))), 5), "full-scale samples", clipped)
        assert np.isfinite(signal).all() and clipped == 0
    return wet, plain


def spectrum(signal):
    # Integer periods in every 250 ms window. Report amplitude relative to input.
    size = SR // 4
    return np.array([2 * abs(np.fft.rfft(signal[i:i+size])[[10, 15]]) / size / .2
                     for i in (SR, 2*SR-size, 2*SR, 3*SR)])


def check_swap(signal):
    # Narrow windows either side of the switch must keep both high markers
    # but reject a second bass source, even for a short overlap.
    size = SR // 20
    for start, unwanted in ((2*SR-size, 3), (2*SR, 2)):
        bins = 2 * abs(np.fft.rfft(signal[start:start+size])) / size
        assert bins[unwanted] < .12 * .2
        assert np.all(bins[[40, 60]] > .8 * .05)
    levels = spectrum(signal)
    assert np.all(levels[:2, 0] > .8) and np.all(levels[2:, 1] > .8)
    assert np.all(levels[:2, 1] < .12) and np.all(levels[2:, 0] < .12)


def test_swap(tmp_path):
    t = np.arange(N) / SR
    a, b = (.2 * np.sin(2 * np.pi * hz * t) for hz in (40, 60))
    a += .05 * np.cos(2 * np.pi * 800 * t)
    b += .05 * np.cos(2 * np.pi * 1200 * t)
    wet, plain = render(tmp_path, "Bass Swap", a, b)
    print("swap vs linear", spectrum(wet).round(3), spectrum(plain).round(3))
    check_swap(wet)
    hard_cut, _ = render(tmp_path, "Hard Cut", a, b)
    overlap = wet.copy()
    width = round(.015 * SR)
    overlap[2*SR-width:2*SR] += b[2*SR-width:2*SR]
    overlap[2*SR:2*SR+width] += a[2*SR:2*SR+width]
    for bad in (a+b, plain, hard_cut, overlap, np.zeros(N)):
        with pytest.raises(AssertionError):
            check_swap(bad)


def taps(signal):
    return np.array([np.max(abs(signal[i:i+SR//50]))
                     for i in range(3*SR//2 + SR//4, 3*SR, SR//4)])


def check_echo(signal):
    peaks = taps(signal)
    assert peaks[0] == pytest.approx(.4 * .7 * .55, abs=.001)
    assert peaks.min() > .001
    assert np.allclose(peaks[1:] / peaks[:-1], .55, atol=.01)


def test_echo(tmp_path):
    a = np.zeros(N)
    a[3*SR//2] = .4
    a[3*SR] = .4  # After fader close. Must never enter the delay line.
    wet, plain = render(tmp_path, "Echo Out", a, np.zeros(N))
    print("echo vs linear", taps(wet).round(5), taps(plain).round(5))
    check_echo(wet)
    assert max(abs(wet[3*SR:])) < .01
    for bad in (plain, np.zeros(N), np.ones(N)*.154):
        with pytest.raises(AssertionError):
            check_echo(bad)
