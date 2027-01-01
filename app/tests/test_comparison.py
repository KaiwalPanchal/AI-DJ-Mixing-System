import numpy as np
import pytest
import soundfile as sf

from app.music_brain.transition_renderer import preview_window
from e2e.compare import SR, compare, distance_ms


@pytest.mark.parametrize("cue", [0, .125, 1, 1.75])
def test_centered_click_with_missing_source_context(tmp_path, cue):
    y = np.zeros(SR*2)
    y[round(cue*SR)] = .4
    path = tmp_path / "click.wav"
    sf.write(path, y, SR)
    window = preview_window(path, cue, 2, SR)
    assert len(window) == 2*SR
    assert abs(np.argmax(window)-SR) <= 1
    assert np.count_nonzero(window) == 1


def test_same_beat_can_miss_the_phrase():
    assert distance_ms(.375, .875, .5) == 0
    assert distance_ms(.375, .875, 16) == 500


def test_blind_pair_is_level_matched_and_distinct(tmp_path):
    folder = tmp_path / "matched"
    row = compare(folder, "matched")
    assert row["choice"]["recipe"] == "Bass Swap"
    assert row["A"] in ("linear", "ranked")
    a, b = [sf.read(folder / f"{k}.wav")[0] for k in "AB"]
    assert a.shape == b.shape == (12*SR,)
    assert np.std(a-b) > .001
    assert np.mean(a*a) == pytest.approx(np.mean(b*b), rel=1e-6)
    for name in ("linear", "ranked"):
        assert row[name]["rails"] == 0
