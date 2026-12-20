#!/usr/bin/env python3
"""Fetch live LLM pricing from OpenRouter (no auth required) and build daily snapshots + changelog."""

from __future__ import annotations

import datetime as dt
import json
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
SNAP_DIR = DATA_DIR / "snapshots"
LATEST_PATH = DATA_DIR / "models-latest.json"
CHANGELOG_PATH = DATA_DIR / "changelog.json"
OPENROUTER_URL = "https://openrouter.ai/api/v1/models"
KST = dt.timezone(dt.timedelta(hours=9))


def to_per_million(val) -> float | None:
    if val is None or val == "":
        return None
    try:
        num = float(val)
    except (TypeError, ValueError):
        return None
    if num < 0:
        return None
    return round(num * 1_000_000, 6)


def normalize_models(raw_models: list[dict]) -> list[dict]:
    items = []
    for m in raw_models:
        mid = str(m.get("id") or "").strip()
        if not mid:
            continue
        pricing = m.get("pricing") or {}
        prompt = to_per_million(pricing.get("prompt"))
        completion = to_per_million(pricing.get("completion"))
        if prompt is None or completion is None:
            continue
        cache_read = to_per_million(pricing.get("input_cache_read"))
        cache_write = to_per_million(pricing.get("input_cache_write"))
        provider = mid.split("/", 1)[0] if "/" in mid else "other"
        ctx = int(m.get("context_length") or 0)
        created = m.get("created")
        items.append(
            {
                "id": mid,
                "name": str(m.get("name") or mid).strip(),
                "provider": provider,
                "context_length": ctx,
                "prompt_per_1m": prompt,
                "completion_per_1m": completion,
                "cache_read_per_1m": cache_read,
                "cache_write_per_1m": cache_write,
                "created": created if isinstance(created, (int, float)) else None,
            }
        )
    items.sort(key=lambda x: (x["provider"], x["id"]))
    return items


def compute_diff(prev_models: list[dict], curr_models: list[dict], date_str: str) -> dict:
    prev_map = {m["id"]: m for m in prev_models}
    curr_map = {m["id"]: m for m in curr_models}

    added = [
        {
            "id": mid,
            "name": curr_map[mid]["name"],
            "prompt_per_1m": curr_map[mid]["prompt_per_1m"],
            "completion_per_1m": curr_map[mid]["completion_per_1m"],
        }
        for mid in sorted(curr_map.keys() - prev_map.keys())
    ]
    removed = [
        {"id": mid, "name": prev_map[mid]["name"]}
        for mid in sorted(prev_map.keys() - curr_map.keys())
    ]
    price_changes = []
    for mid in sorted(curr_map.keys() & prev_map.keys()):
        old = prev_map[mid]
        new = curr_map[mid]
        changed_fields = {}
        for field in ("prompt_per_1m", "completion_per_1m", "cache_read_per_1m", "cache_write_per_1m"):
            ov = old.get(field)
            nv = new.get(field)
            if ov == nv:
                continue
            if ov is not None and nv is not None and abs(ov - nv) < 1e-6:
                continue
            changed_fields[field] = {"old": ov, "new": nv}
        if changed_fields:
            price_changes.append(
                {
                    "id": mid,
                    "name": new["name"],
                    "changes": changed_fields,
                }
            )
    return {
        "date": date_str,
        "added_count": len(added),
        "removed_count": len(removed),
        "price_change_count": len(price_changes),
        "added": added[:50],
        "removed": removed[:50],
        "price_changes": price_changes[:100],
    }


def fetch_raw_models() -> list[dict]:
    req = urllib.request.Request(
        OPENROUTER_URL,
        headers={"User-Agent": "ai-coding-breakeven/1.0 (+local-snapshot)"},
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    data = payload.get("data")
    if not isinstance(data, list) or len(data) == 0:
        raise RuntimeError("OpenRouter returned empty or unexpected models payload")
    return data


def update_snapshot(date_str: str | None = None, raw_models: list[dict] | None = None) -> dict:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    SNAP_DIR.mkdir(parents=True, exist_ok=True)

    now_kst = dt.datetime.now(KST)
    today = date_str or now_kst.strftime("%Y-%m-%d")
    fetched_at = now_kst.isoformat(timespec="seconds")

    if raw_models is None:
        raw_models = fetch_raw_models()
    models = normalize_models(raw_models)

    snap_files = sorted(p for p in SNAP_DIR.glob("*.json") if p.stem < today)
    prev_date = None
    prev_models = []
    if snap_files:
        prev_path = snap_files[-1]
        prev_date = prev_path.stem
        prev_payload = json.loads(prev_path.read_text(encoding="utf-8"))
        prev_models = prev_payload.get("models") or []

    snapshot = {
        "source": OPENROUTER_URL,
        "snapshot_date": today,
        "fetched_at": fetched_at,
        "model_count": len(models),
        "models": models,
    }

    today_snap_path = SNAP_DIR / f"{today}.json"
    today_snap_path.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    LATEST_PATH.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Load existing changelog entries (dedupe by date)
    entries = []
    if CHANGELOG_PATH.exists():
        try:
            existing = json.loads(CHANGELOG_PATH.read_text(encoding="utf-8"))
            entries = [e for e in (existing.get("entries") or []) if e.get("date") != today]
        except Exception:
            entries = []

    if prev_date:
        diff = compute_diff(prev_models, models, today)
        diff["compared_to"] = prev_date
        entries.insert(0, diff)
    else:
        entries.insert(
            0,
            {
                "date": today,
                "compared_to": None,
                "baseline": True,
                "model_count": len(models),
                "added_count": 0,
                "removed_count": 0,
                "price_change_count": 0,
                "added": [],
                "removed": [],
                "price_changes": [],
            },
        )

    changelog = {
        "updated_at": fetched_at,
        "source": OPENROUTER_URL,
        "total_snapshots": len(list(SNAP_DIR.glob("*.json"))),
        "entries": entries[:90],
    }
    CHANGELOG_PATH.write_text(json.dumps(changelog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return {
        "snapshot_date": today,
        "model_count": len(models),
        "compared_to": prev_date,
        "added": entries[0]["added_count"],
        "removed": entries[0]["removed_count"],
        "price_changes": entries[0]["price_change_count"],
    }


def main() -> int:
    try:
        res = update_snapshot()
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1
    print(json.dumps(res, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
