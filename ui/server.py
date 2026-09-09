"""FastAPI backend exposing the Music Brain REST endpoints for the
interactive web workbench (spec 1.6 / 3.8): track upload + analysis, stem
separation, transition matching, preview rendering, and audio streaming.

Run with:
    uvicorn ui.server:app --reload
"""

from __future__ import annotations

import hashlib
import shutil
import uuid
from pathlib import Path
from typing import Dict, Optional

from fastapi import FastAPI, HTTPException, UploadFile
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from music_brain.analyzer import analyze as analyze_track
from music_brain.config import CACHE_DIR, ROOT_DIR
from music_brain.knowledge_parser import KnowledgeParser
from music_brain.recipe_matcher import RecipeMatcher, TransitionCandidate
from music_brain.stem_service import separate as separate_stems
from music_brain.transition_renderer import render_preview

UPLOAD_DIR = CACHE_DIR / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
STATIC_DIR = Path(__file__).resolve().parent / "static"

app = FastAPI(title="AI Music Brain", version="0.1.0")

_knowledge = KnowledgeParser()
_matcher = RecipeMatcher(_knowledge)

# In-memory registry: track_id -> absolute file path. Rebuilt on restart
# from UPLOAD_DIR's contents (see _load_registry_from_disk below).
_tracks: Dict[str, Path] = {}


def _load_registry_from_disk() -> None:
    for path in UPLOAD_DIR.glob("*"):
        if path.is_file():
            _tracks[path.stem] = path


_load_registry_from_disk()


def _track_path(track_id: str) -> Path:
    path = _tracks.get(track_id)
    if path is None or not path.exists():
        raise HTTPException(status_code=404, detail=f"Unknown track_id: {track_id}")
    return path


class MatchRequest(BaseModel):
    track_a_id: str
    track_b_id: str
    top_n: int = 3


class PreviewRequest(BaseModel):
    track_a_id: str
    track_b_id: str
    recipe: Optional[str] = None
    a_time: Optional[float] = None
    b_time: Optional[float] = None
    preview_seconds: float = 20.0


@app.post("/api/tracks")
async def upload_track(file: UploadFile):
    """Uploads a track, returns its track_id for use in every other endpoint."""
    suffix = Path(file.filename or "track").suffix or ".mp3"
    contents = await file.read()
    track_id = hashlib.sha256(contents).hexdigest()[:16]
    dest = UPLOAD_DIR / f"{track_id}{suffix}"
    dest.write_bytes(contents)
    _tracks[track_id] = dest
    return {"track_id": track_id, "filename": file.filename}


@app.get("/api/tracks")
def list_tracks():
    return {"tracks": [{"track_id": tid, "path": str(p)} for tid, p in _tracks.items()]}


@app.get("/api/tracks/{track_id}/analysis")
def get_analysis(track_id: str):
    path = _track_path(track_id)
    return analyze_track(path).to_dict()


@app.post("/api/tracks/{track_id}/separate")
def post_separate(track_id: str, stems: int = 4):
    path = _track_path(track_id)
    two_stems = "vocals" if stems == 2 else None
    result = separate_stems(path, two_stems=two_stems)
    return result.to_dict()


@app.get("/api/recipes")
def get_recipes():
    return {"recipes": [r.to_dict() for r in _knowledge.get_all()]}


@app.post("/api/match")
def post_match(req: MatchRequest):
    track_a = analyze_track(_track_path(req.track_a_id))
    track_b = analyze_track(_track_path(req.track_b_id))
    candidates = _matcher.match(track_a, track_b, top_n=req.top_n)
    return {"candidates": [c.to_dict() for c in candidates]}


@app.post("/api/preview")
def post_preview(req: PreviewRequest):
    track_a_path = _track_path(req.track_a_id)
    track_b_path = _track_path(req.track_b_id)

    track_a = analyze_track(track_a_path)
    track_b = analyze_track(track_b_path)
    candidates = _matcher.match(track_a, track_b, top_n=28)

    if req.recipe:
        candidate = next((c for c in candidates if c.recipe.name == req.recipe), None)
        if candidate is None:
            recipe = _knowledge.get(req.recipe)
            if recipe is None:
                raise HTTPException(status_code=400, detail=f"Unknown recipe: {req.recipe}")
            candidate = TransitionCandidate(
                recipe=recipe, score=0.0,
                a_time=req.a_time if req.a_time is not None else (candidates[0].a_time if candidates else 0.0),
                b_time=req.b_time if req.b_time is not None else (candidates[0].b_time if candidates else 0.0),
                camelot_score=0.0, bpm_score=0.0, phrase_score=0.0, vocal_penalty=0.0,
                explanation=f"Manually requested recipe: {req.recipe}",
            )
    elif candidates:
        candidate = candidates[0]
    else:
        raise HTTPException(status_code=400, detail="No transition candidates found for this pair")

    output_filename = f"preview_{req.track_a_id}_{req.track_b_id}_{candidate.recipe.slug}.mp3"
    output_path = CACHE_DIR / "previews" / output_filename
    result = render_preview(
        track_a_path, track_b_path, candidate,
        output_path=output_path, preview_seconds=req.preview_seconds,
    )
    return {
        "recipe": candidate.recipe.name,
        "explanation": candidate.explanation,
        "score": candidate.score,
        "audio_url": f"/api/audio/previews/{output_filename}",
        "duration_seconds": result.duration_seconds,
        "render_time_seconds": result.render_time_seconds,
        "peak_dbfs": result.peak_dbfs,
    }


@app.get("/api/audio/previews/{filename}")
def get_preview_audio(filename: str):
    path = CACHE_DIR / "previews" / filename
    if not path.exists():
        raise HTTPException(status_code=404, detail="Preview not found")
    return FileResponse(path, media_type="audio/mpeg")


@app.get("/api/audio/tracks/{track_id}")
def get_track_audio(track_id: str):
    path = _track_path(track_id)
    return FileResponse(path)


if STATIC_DIR.exists():
    app.mount("/", StaticFiles(directory=str(STATIC_DIR), html=True), name="static")
