#!/usr/bin/env python3
"""Sync CatPaw Rex collection -> decrypted Forward widgets + official compact .fwd.

Zero third-party Python dependencies (stdlib + `node --check`).
"""

from __future__ import annotations

import argparse
import concurrent.futures
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG_PATH = ROOT / "config.json"
STATE_PATH = ROOT / "state.json"
WIDGETS_DIR = ROOT / "widgets"

FWD_ENTRY_FIELDS = (
    "id",
    "title",
    "description",
    "requiredVersion",
    "version",
    "author",
    "url",
)


def sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def http_get_bytes(url: str, timeout: int = 30, retries: int = 3) -> tuple[bytes, dict]:
    last_err: Exception | None = None
    for attempt in range(1, retries + 1):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return resp.read(), dict(resp.headers.items())
        except Exception as exc:
            last_err = exc
            if attempt < retries:
                time.sleep(1.5 * attempt)
    raise RuntimeError(f"GET {url} failed after {retries} attempts: {last_err}")


def decrypt_url(decrypt_api: str, module_url: str, timeout: int = 60, retries: int = 3) -> str:
    payload = json.dumps({"url": module_url}).encode("utf-8")
    last_err: Exception | None = None
    for attempt in range(1, retries + 1):
        try:
            req = urllib.request.Request(
                decrypt_api,
                data=payload,
                headers={
                    "Content-Type": "application/json",
                    "User-Agent": "Mozilla/5.0",
                },
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                if data.get("error"):
                    raise RuntimeError(f"decrypt API error: {data['error']}")
                plaintext = data.get("plaintext")
                if not isinstance(plaintext, str) or not plaintext.strip():
                    raise RuntimeError(f"unexpected decrypt response keys: {list(data.keys())}")
                return plaintext
        except Exception as exc:
            last_err = exc
            if attempt < retries:
                time.sleep(2.0 * attempt)
    raise RuntimeError(f"decrypt failed for {module_url}: {last_err}")


def extract_widget_metadata(js_text: str) -> dict:
    """Safely extract top-level string fields from WidgetMetadata using JSON/regex.

    Avoids executing untrusted JS; reads the initial JSON object literal and any
    final `WidgetMetadata=Object.assign({},WidgetMetadata,{...})` override.
    """
    meta: dict = {}

    # 1. Try initial `var WidgetMetadata = { ... }` JSON literal on first lines
    m = re.search(r"^\s*(?:var\s+|let\s+|const\s+)?WidgetMetadata\s*=\s*(\{[^\n]+)", js_text, re.M)
    if m:
        candidate = m.group(1).strip()
        if candidate.endswith(";"):
            candidate = candidate[:-1].strip()
        try:
            obj = json.loads(candidate)
            if isinstance(obj, dict):
                meta.update(obj)
        except json.JSONDecodeError:
            pass

    # 2. Fallback regex extraction for key fields if initial block wasn't strict JSON
    if not meta.get("id"):
        for field in ("id", "title", "version", "requiredVersion", "author", "description"):
            fm = re.search(
                rf'["\']?{field}["\']?\s*:\s*["\']([^"\']*)["\']',
                js_text[:6000],
            )
            if fm and not meta.get(field):
                meta[field] = fm.group(1)

    # 3. Respect trailing `WidgetMetadata=Object.assign({},WidgetMetadata,{...})` overrides
    for om in re.finditer(
        r"WidgetMetadata\s*=\s*Object\.assign\(\s*\{\s*\}\s*,\s*WidgetMetadata\s*,\s*(\{[^\n;]+\})\s*\)",
        js_text,
    ):
        try:
            override = json.loads(om.group(1))
            if isinstance(override, dict):
                meta.update({k: v for k, v in override.items() if v is not None})
        except json.JSONDecodeError:
            pass

    # 4. Also detect final full reassignment `WidgetMetadata = {"iconurl":...}` (seen in drive.accounts)
    for rm in re.finditer(r"^WidgetMetadata\s*=\s*(\{\"[^\n;]+\})\s*;?\s*$", js_text, re.M):
        try:
            override = json.loads(rm.group(1))
            if isinstance(override, dict):
                meta.update(override)
        except json.JSONDecodeError:
            pass

    return meta


def node_check_js(js_text: str, label: str) -> None:
    with tempfile.NamedTemporaryFile("w", suffix=".js", encoding="utf-8", delete=False) as tf:
        tf.write(js_text)
        tmp_path = tf.name
    try:
        res = subprocess.run(["node", "--check", tmp_path], capture_output=True, text=True)
        if res.returncode != 0:
            raise RuntimeError(f"node --check failed for {label}: {res.stderr.strip()[:400]}")
    finally:
        try:
            os.unlink(tmp_path)
        except OSError:
            pass


def validate_js(js_text: str, meta_id: str, config: dict, label: str) -> None:
    if "REXENC" in js_text[:200]:
        raise RuntimeError(f"{label} still contains REXENC encrypted header")
    if "WidgetMetadata" not in js_text[:1000]:
        raise RuntimeError(f"{label} is missing WidgetMetadata declaration")
    node_check_js(js_text, label)

    required_markers = config.get("accounts_safety_checks", {}).get(meta_id, [])
    for marker in required_markers:
        if marker not in js_text:
            raise RuntimeError(
                f"SAFETY STOP: {label} ({meta_id}) is missing expected token-storage marker {marker!r}. "
                "Refusing to overwrite automatically so user credentials are not lost."
            )


def normalize_filename(meta_id: str, config: dict) -> str:
    overrides = config.get("filename_map", {})
    if meta_id in overrides:
        return overrides[meta_id]
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", meta_id).strip("-").lower()
    if not slug:
        slug = "module"
    return f"{slug}.js"


def resolve_base_url(config: dict, cli_base_url: str | None) -> str:
    if cli_base_url:
        return cli_base_url.rstrip("/")
    base = str(config.get("raw_base_url", "")).rstrip("/")
    if "OWNER/REPO" in base and os.environ.get("GITHUB_REPOSITORY"):
        branch = config.get("branch", "main")
        return f"https://raw.githubusercontent.com/{os.environ['GITHUB_REPOSITORY']}/{branch}/widgets"
    return base


def build_compact_fwd(config: dict, base_url: str, entries: list[dict]) -> dict:
    order_ids = config.get("order_ids", [])
    order_rank = {wid: i for i, wid in enumerate(order_ids)}

    ordered = sorted(
        entries,
        key=lambda e: (order_rank.get(e["id"], 10_000), e.get("upstream_index", 10_000)),
    )

    widgets_out = []
    for e in ordered:
        item = {
            "id": str(e["id"]),
            "title": str(e.get("title") or e["id"]),
            "description": str(e.get("description") or ""),
            "requiredVersion": str(e.get("requiredVersion") or "0.0.1"),
            "version": str(e.get("version") or "0.0.0"),
            "author": str(e.get("author") or ""),
            "url": f"{base_url}/{e['filename']}",
        }
        # Strict 7-field official compact format assertion
        assert tuple(item.keys()) == FWD_ENTRY_FIELDS
        widgets_out.append(item)

    fwd = {
        "title": config["fwd_title"],
        "description": config["fwd_description_template"].format(count=len(widgets_out)),
        "icon": config["fwd_icon"],
        "widgets": widgets_out,
    }
    return fwd


def load_local_cache_index(cache_dir: Path) -> dict[str, Path]:
    """Map WidgetMetadata.id -> decrypted .js path from a local folder."""
    index: dict[str, Path] = {}
    if not cache_dir.is_dir():
        raise RuntimeError(f"local cache dir not found: {cache_dir}")
    for p in sorted(cache_dir.glob("*.js")):
        txt = p.read_text(encoding="utf-8", errors="replace")
        if "REXENC" in txt[:200]:
            continue
        meta = extract_widget_metadata(txt)
        if meta.get("id"):
            index[str(meta["id"])] = p
    return index


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync CatPaw Rex -> Forward GitHub repo")
    parser.add_argument("--force", action="store_true", help="Re-decrypt all modules even if unchanged")
    parser.add_argument("--check-only", action="store_true", help="Read-only check; do not modify files")
    parser.add_argument("--base-url", default=None, help="Override raw base URL in .fwd")
    parser.add_argument("--use-local-cache", default=None, help="Seed from already-decrypted .js directory")
    args = parser.parse_args()

    config = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    state = json.loads(STATE_PATH.read_text(encoding="utf-8")) if STATE_PATH.exists() else {"modules": {}}
    prev_by_url = {m["upstream_url"]: m for m in state.get("modules", {}).values() if m.get("upstream_url")}
    prev_by_title = {m["title"]: m for m in state.get("modules", {}).values() if m.get("title")}

    base_url = resolve_base_url(config, args.base_url)
    WIDGETS_DIR.mkdir(parents=True, exist_ok=True)

    print(f"Fetching upstream collection: {config['collection_url']}", flush=True)
    col_bytes, _ = http_get_bytes(config["collection_url"])
    col_text = col_bytes.decode("utf-8")
    col = json.loads(col_text)
    upstream_widgets = col.get("widgets", [])
    col_hash = sha256_text(col_text)

    if not upstream_widgets:
        raise RuntimeError("Upstream collection contains 0 widgets; aborting.")

    print(f"Upstream title={col.get('title')!r}, count={len(upstream_widgets)}", flush=True)

    local_cache: dict[str, Path] = {}
    if args.use_local_cache:
        local_cache = load_local_cache_index(Path(args.use_local_cache))
        print(f"Loaded {len(local_cache)} decrypted modules from local cache.", flush=True)

    # Map upstream url -> cached file by matching title/id if local cache provided
    # Determine which upstream entries actually need decrypting
    to_fetch: list[tuple[int, dict]] = []
    reused: list[dict] = []

    for idx, uw in enumerate(upstream_widgets, 1):
        u_url = uw["url"]
        u_ver = str(uw.get("version") or "")
        u_title = str(uw.get("title") or "")
        prev = prev_by_url.get(u_url) or prev_by_title.get(u_title)

        can_reuse = (
            not args.force
            and not args.use_local_cache
            and prev is not None
            and prev.get("upstream_url") == u_url
            and str(prev.get("version") or "") == u_ver
            and (WIDGETS_DIR / prev["filename"]).is_file()
        )
        if can_reuse:
            reused.append({**prev, "upstream_index": idx, "upstream_widget": uw})
        else:
            to_fetch.append((idx, uw))

    print(f"Plan: reuse={len(reused)}, fetch/update={len(to_fetch)}", flush=True)

    if args.check_only:
        for idx, uw in to_fetch:
            prev = prev_by_url.get(uw["url"]) or prev_by_title.get(uw.get("title", ""))
            old_ver = prev.get("version") if prev else "NEW"
            print(f"  [UPDATE] #{idx:02d} {uw.get('title')} : {old_ver} -> {uw.get('version')}")
        return 0

    def fetch_one(item: tuple[int, dict]) -> dict:
        idx, uw = item
        u_url = uw["url"]
        u_title = str(uw.get("title") or "")

        plaintext: str | None = None
        source_kind = "decrypt_api"

        # Try local cache first when explicitly supplied
        if local_cache:
            # Match via known title/id mapping from manifest or previous state
            manifest_path = Path(args.use_local_cache).parent / "manifest.json"
            matched_id = None
            if manifest_path.is_file():
                mf = json.loads(manifest_path.read_text(encoding="utf-8"))
                for mm in mf.get("modules", []):
                    if mm.get("url") == u_url or mm.get("title") == u_title:
                        matched_id = mm.get("meta_id")
                        break
            if matched_id and matched_id in local_cache:
                plaintext = local_cache[matched_id].read_text(encoding="utf-8")
                source_kind = "local_cache"

        if plaintext is None:
            plaintext = decrypt_url(config["decrypt_api"], u_url)

        meta = extract_widget_metadata(plaintext)
        meta_id = str(meta.get("id") or "").strip()
        if not meta_id:
            raise RuntimeError(f"Could not extract WidgetMetadata.id for {u_title} ({u_url})")

        filename = normalize_filename(meta_id, config)
        validate_js(plaintext, meta_id, config, filename)

        entry = {
            "id": meta_id,
            "title": str(meta.get("title") or u_title),
            "description": str(meta.get("description") if meta.get("description") not in (None, "") else uw.get("description", "")),
            "requiredVersion": str(meta.get("requiredVersion") or uw.get("requiredVersion") or "0.0.1"),
            "version": str(meta.get("version") or uw.get("version") or "0.0.0"),
            "author": str(meta.get("author") if meta.get("author") not in (None, "") else uw.get("author", "")),
            "filename": filename,
            "upstream_url": u_url,
            "upstream_title": u_title,
            "upstream_version": str(uw.get("version") or ""),
            "upstream_index": idx,
            "sha256": sha256_text(plaintext),
            "size_bytes": len(plaintext.encode("utf-8")),
            "source_kind": source_kind,
            "_plaintext": plaintext,
        }
        return entry

    fetched: list[dict] = []
    errors: list[str] = []
    max_workers = int(config.get("max_workers", 3))

    if to_fetch:
        with concurrent.futures.ThreadPoolExecutor(max_workers=max_workers) as pool:
            futs = {pool.submit(fetch_one, item): item for item in to_fetch}
            for fut in concurrent.futures.as_completed(futs):
                idx, uw = futs[fut]
                try:
                    entry = fut.result()
                    fetched.append(entry)
                    print(
                        f"  [OK] #{idx:02d} {entry['title']} -> {entry['filename']} "
                        f"(v{entry['version']}, {entry['size_bytes']} B, {entry['source_kind']})",
                        flush=True,
                    )
                except Exception as exc:
                    msg = f"#{idx:02d} {uw.get('title')} ({uw.get('url')}): {exc}"
                    errors.append(msg)
                    print(f"  [ERR] {msg}", file=sys.stderr, flush=True)

    # Atomic guard: if ANY module failed, do NOT overwrite .fwd or state.json
    if errors:
        print(f"\nABORTED: {len(errors)} module(s) failed validation/decryption. Existing repo files kept intact.", file=sys.stderr)
        return 1

    # Combine & deduplicate by WidgetMetadata.id (avoid duplicate-id Forward import failures)
    combined_by_id: dict[str, dict] = {}
    for e in reused + fetched:
        eid = e["id"]
        if eid in combined_by_id:
            print(f"  [DEDUP] Skipping duplicate id {eid!r} ({e.get('upstream_title') or e.get('title')})", flush=True)
            continue
        combined_by_id[eid] = e

    # Write new/changed .js files first
    written_files = 0
    for e in fetched:
        if e["id"] not in combined_by_id or combined_by_id[e["id"]] is not e:
            continue
        out_path = WIDGETS_DIR / e["filename"]
        if not out_path.exists() or sha256_text(out_path.read_text(encoding="utf-8")) != e["sha256"]:
            out_path.write_text(e["_plaintext"], encoding="utf-8")
            written_files += 1

    # Remove stale files in widgets/ that are no longer in the collection?
    # Keep safe: only warn, don't blindly delete user-added files unless explicitly tracked.
    active_filenames = {e["filename"] for e in combined_by_id.values()}
    active_filenames.add(config["fwd_filename"])
    for p in sorted(WIDGETS_DIR.glob("*.js")):
        if p.name not in active_filenames:
            print(f"  [NOTE] Untracked/old file kept in widgets/: {p.name}", flush=True)

    # Build and write official compact 7-field .fwd last (atomic switch)
    fwd = build_compact_fwd(config, base_url, list(combined_by_id.values()))
    fwd_path = WIDGETS_DIR / config["fwd_filename"]
    fwd_text = json.dumps(fwd, ensure_ascii=False, indent=2) + "\n"
    fwd_changed = (not fwd_path.exists()) or (fwd_path.read_text(encoding="utf-8") != fwd_text)
    if fwd_changed:
        fwd_path.write_text(fwd_text, encoding="utf-8")

    # Save state.json (strip _plaintext)
    clean_modules = {}
    for eid in sorted(combined_by_id.keys()):
        item = {k: v for k, v in combined_by_id[eid].items() if not k.startswith("_") and k != "upstream_widget"}
        clean_modules[eid] = item

    new_state = {
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "collection_url": config["collection_url"],
        "collection_sha256": col_hash,
        "module_count": len(clean_modules),
        "versions": sorted({m["version"] for m in clean_modules.values()}),
        "base_url": base_url,
        "modules": clean_modules,
    }
    state_changed = True
    if STATE_PATH.exists():
        old_state = json.loads(STATE_PATH.read_text(encoding="utf-8"))
        if (
            old_state.get("collection_sha256") == new_state["collection_sha256"]
            and old_state.get("modules") == new_state["modules"]
            and old_state.get("base_url") == new_state["base_url"]
        ):
            state_changed = False
    if state_changed:
        STATE_PATH.write_text(json.dumps(new_state, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(
        f"\nDONE: {len(clean_modules)} modules | versions={new_state['versions']} | "
        f"js_written={written_files} | fwd_changed={fwd_changed} | state_changed={state_changed}",
        flush=True,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
