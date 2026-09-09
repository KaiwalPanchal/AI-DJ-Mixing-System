"""Tests for ui.server (Phase 5 FastAPI web workbench) via FastAPI's
TestClient. Exercises the full loop from spec 4: upload -> analyze ->
match -> preview.
"""

import pytest
from fastapi.testclient import TestClient

from music_brain.config import ROOT_DIR
from ui.server import app

SAMPLE_A = ROOT_DIR / "songs" / "input.mp3"
SAMPLE_B = ROOT_DIR / "songs" / "input2.mp3"

pytestmark = pytest.mark.skipif(
    not (SAMPLE_A.exists() and SAMPLE_B.exists()), reason="sample tracks not present"
)

client = TestClient(app)


def _upload(path) -> str:
    with open(path, "rb") as f:
        res = client.post("/api/tracks", files={"file": (path.name, f, "audio/mpeg")})
    assert res.status_code == 200
    return res.json()["track_id"]


def test_get_recipes_returns_all_28():
    res = client.get("/api/recipes")
    assert res.status_code == 200
    assert len(res.json()["recipes"]) == 28


def test_upload_returns_track_id():
    track_id = _upload(SAMPLE_A)
    assert isinstance(track_id, str) and len(track_id) > 0


def test_upload_same_file_twice_returns_same_track_id():
    id1 = _upload(SAMPLE_A)
    id2 = _upload(SAMPLE_A)
    assert id1 == id2  # content-hashed track_id


def test_list_tracks_includes_uploaded():
    track_id = _upload(SAMPLE_A)
    res = client.get("/api/tracks")
    ids = [t["track_id"] for t in res.json()["tracks"]]
    assert track_id in ids


def test_analysis_endpoint_for_unknown_track_returns_404():
    res = client.get("/api/tracks/doesnotexist/analysis")
    assert res.status_code == 404


def test_analysis_endpoint_returns_analysis():
    track_id = _upload(SAMPLE_A)
    res = client.get(f"/api/tracks/{track_id}/analysis")
    assert res.status_code == 200
    payload = res.json()
    assert payload["bpm"] > 0
    assert "key" in payload


def test_match_endpoint_returns_candidates():
    id_a = _upload(SAMPLE_A)
    id_b = _upload(SAMPLE_B)
    res = client.post("/api/match", json={"track_a_id": id_a, "track_b_id": id_b, "top_n": 3})
    assert res.status_code == 200
    assert len(res.json()["candidates"]) == 3


def test_match_endpoint_unknown_track_404():
    id_a = _upload(SAMPLE_A)
    res = client.post("/api/match", json={"track_a_id": id_a, "track_b_id": "nope", "top_n": 3})
    assert res.status_code == 404


def test_preview_endpoint_end_to_end_and_audio_download():
    id_a = _upload(SAMPLE_A)
    id_b = _upload(SAMPLE_B)
    res = client.post("/api/preview", json={
        "track_a_id": id_a, "track_b_id": id_b, "recipe": "Bass Swap", "preview_seconds": 8.0,
    })
    assert res.status_code == 200
    payload = res.json()
    assert payload["recipe"] == "Bass Swap"
    assert payload["peak_dbfs"] <= 0.0

    audio_res = client.get(payload["audio_url"])
    assert audio_res.status_code == 200
    assert audio_res.headers["content-type"] == "audio/mpeg"


def test_preview_endpoint_unknown_recipe_400():
    id_a = _upload(SAMPLE_A)
    id_b = _upload(SAMPLE_B)
    res = client.post("/api/preview", json={
        "track_a_id": id_a, "track_b_id": id_b, "recipe": "Not A Recipe",
    })
    assert res.status_code == 400


def test_track_audio_download():
    track_id = _upload(SAMPLE_A)
    res = client.get(f"/api/audio/tracks/{track_id}")
    assert res.status_code == 200
