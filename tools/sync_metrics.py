#!/usr/bin/env python3
"""Fetch live GitHub repository metrics into registry/metrics.json and daily history.

Separates dynamic GitHub telemetry (stars, forks, created_at, pushed_at, latest release)
from declarative manifests in registry/apps/*.toml to avoid merge conflicts with community PRs.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import subprocess
import sys
import tomllib
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APPS_DIR = ROOT / "registry" / "apps"
METRICS_PATH = ROOT / "registry" / "metrics.json"
HISTORY_DIR = ROOT / "registry" / "history"
REPO_RE = re.compile(r"^https://github\.com/([A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+)$")

# Source-code extensions measured when computing Blood % (GitHub Linguist does not index .blood yet).
CODE_EXTS = {
    ".blood",
    ".rs",
    ".go",
    ".c",
    ".h",
    ".cc",
    ".cpp",
    ".cxx",
    ".hpp",
    ".hh",
    ".zig",
    ".py",
    ".js",
    ".jsx",
    ".mjs",
    ".cjs",
    ".ts",
    ".tsx",
    ".mts",
    ".cts",
    ".css",
    ".scss",
    ".html",
    ".sh",
    ".bash",
    ".zsh",
    ".ps1",
    ".bat",
    ".cmd",
    ".sql",
    ".wgsl",
    ".glsl",
    ".swift",
    ".kt",
    ".kts",
    ".java",
    ".rb",
    ".php",
    ".lua",
    ".nix",
    ".pl",
    ".r",
    ".cs",
    ".m",
    ".mm",
    ".dart",
    ".scala",
    ".ex",
    ".exs",
    ".hs",
    ".ml",
    ".mli",
    ".svelte",
    ".vue",
    ".astro",
    ".asm",
    ".s",
    ".ll",
}
IGNORED_PARTS = {
    ".git",
    "node_modules",
    "vendor",
    "dist",
    "build",
    "target",
    ".next",
    "out",
    "__pycache__",
}


def repo_targets() -> dict[str, set[str]]:
    targets: dict[str, set[str]] = {}
    for path in sorted(APPS_DIR.glob("*.toml")):
        data = tomllib.loads(path.read_text(encoding="utf-8"))
        match = REPO_RE.match(str(data.get("repository", "")))
        if not match:
            continue
        slug = match.group(1)
        subpaths = targets.setdefault(slug, set())
        sub = str(data.get("subpath") or "").strip().strip("/")
        if sub:
            subpaths.add(sub)
    return dict(sorted(targets.items(), key=lambda kv: kv[0].lower()))


def compute_blood_stats(tree_items: list[dict], prefix: str = "") -> dict:
    norm_prefix = f"{prefix.strip('/')}/" if prefix.strip("/") else ""
    blood_bytes = 0
    code_bytes = 0
    blood_files = 0
    code_files = 0
    for item in tree_items:
        if item.get("type") != "blob":
            continue
        rel = str(item.get("path") or "")
        if norm_prefix and not rel.startswith(norm_prefix):
            continue
        local_rel = rel[len(norm_prefix) :] if norm_prefix else rel
        parts = local_rel.split("/")
        if any(part in IGNORED_PARTS for part in parts[:-1]):
            continue
        name = parts[-1]
        dot = name.rfind(".")
        if dot <= 0:
            continue
        ext = name[dot:].lower()
        if ext not in CODE_EXTS:
            continue
        size = int(item.get("size") or 0)
        code_bytes += size
        code_files += 1
        if ext == ".blood":
            blood_bytes += size
            blood_files += 1
    pct = round((blood_bytes / code_bytes) * 100.0, 1) if code_bytes > 0 else None
    return {
        "blood_pct": pct,
        "blood_files": blood_files,
        "code_files": code_files,
        "blood_bytes": blood_bytes,
        "code_bytes": code_bytes,
    }


def fetch_json_urllib(url: str, token: str | None) -> tuple[int, dict | list | None]:
    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "bloodbank-metrics-sync/1.0",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as err:
        return err.code, None


def fetch_json_curl(url: str, token: str | None) -> tuple[int, dict | list | None]:
    # Pass Authorization header via stdin (--config -) so tokens never appear in process args.
    config_lines = [
        f'url = "{url}"',
        'header = "Accept: application/vnd.github+json"',
        'header = "User-Agent: bloodbank-metrics-sync/1.0"',
        'header = "X-GitHub-Api-Version: 2022-11-28"',
    ]
    if token:
        config_lines.append(f'header = "Authorization: Bearer {token}"')
    proc = subprocess.run(
        [
            "curl",
            "-sS",
            "-L",
            "--proto",
            "=https",
            "--tlsv1.2",
            "--max-time",
            "20",
            "--config",
            "-",
            "-w",
            "\n%{http_code}",
        ],
        input="\n".join(config_lines) + "\n",
        capture_output=True,
        text=True,
        check=False,
    )
    if proc.returncode != 0:
        return 0, None
    body, _, code_str = proc.stdout.rpartition("\n")
    try:
        code = int(code_str.strip())
    except ValueError:
        return 0, None
    if code != 200 or not body.strip():
        return code, None
    try:
        return code, json.loads(body)
    except json.JSONDecodeError:
        return code, None


def fetch_json(
    url: str, token: str | None, client: str
) -> tuple[int, dict | list | None]:
    if client == "curl":
        return fetch_json_curl(url, token)
    return fetch_json_urllib(url, token)


def iso_date(raw: object) -> str:
    if isinstance(raw, str) and len(raw) >= 10:
        return raw[:10]
    return ""


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Sync live GitHub metrics for BloodBank."
    )
    parser.add_argument(
        "--http-client",
        choices=("urllib", "curl"),
        default="urllib",
        help="HTTP client backend (default: urllib; use curl on restricted proxy CAs).",
    )
    parser.add_argument(
        "--date",
        default=dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d"),
        help="Snapshot date in YYYY-MM-DD (UTC).",
    )
    parser.add_argument(
        "--skip-releases",
        action="store_true",
        help="Skip fetching /releases/latest for each repository.",
    )
    parser.add_argument(
        "--skip-trees",
        action="store_true",
        help="Skip fetching recursive git trees for Blood source percentage.",
    )
    args = parser.parse_args()

    if not re.match(r"^\d{4}-\d{2}-\d{2}$", args.date):
        print(f"ERROR: invalid --date {args.date!r}", file=sys.stderr)
        return 1

    token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN") or None
    targets = repo_targets()
    repos = list(targets.keys())
    existing: dict[str, dict] = {}
    if METRICS_PATH.exists():
        old = json.loads(METRICS_PATH.read_text(encoding="utf-8"))
        if isinstance(old.get("repos"), dict):
            existing = old["repos"]

    out_repos: dict[str, dict] = {}
    failures: list[str] = []

    for slug, subpaths in targets.items():
        key = slug.lower()
        code, data = fetch_json(
            f"https://api.github.com/repos/{slug}", token, args.http_client
        )
        if code != 200 or not isinstance(data, dict):
            failures.append(f"{slug} (HTTP {code})")
            if key in existing:
                out_repos[key] = existing[key]
            continue

        license_obj = data.get("license")
        spdx = ""
        if isinstance(license_obj, dict):
            raw_spdx = str(license_obj.get("spdx_id") or "")
            if raw_spdx and raw_spdx != "NOASSERTION":
                spdx = raw_spdx

        rel_tag = ""
        rel_at = ""
        if not args.skip_releases:
            rcode, rdata = fetch_json(
                f"https://api.github.com/repos/{slug}/releases/latest",
                token,
                args.http_client,
            )
            if rcode == 200 and isinstance(rdata, dict):
                rel_tag = str(rdata.get("tag_name") or "")
                rel_at = iso_date(rdata.get("published_at") or rdata.get("created_at"))
        elif key in existing:
            rel_tag = str(existing[key].get("latest_release_tag") or "")
            rel_at = str(existing[key].get("latest_release_at") or "")

        default_branch = str(data.get("default_branch") or "main")
        blood_stats = existing.get(key, {}).get("blood_stats")
        subpath_stats = existing.get(key, {}).get("subpaths") or {}
        tree_truncated = bool(existing.get(key, {}).get("tree_truncated", False))
        if not args.skip_trees:
            tcode, tdata = fetch_json(
                f"https://api.github.com/repos/{slug}/git/trees/{default_branch}?recursive=1",
                token,
                args.http_client,
            )
            if (
                tcode == 200
                and isinstance(tdata, dict)
                and isinstance(tdata.get("tree"), list)
            ):
                tree_truncated = bool(tdata.get("truncated", False))
                tree_items = tdata["tree"]
                blood_stats = compute_blood_stats(tree_items)
                if subpaths:
                    subpath_stats = {
                        sub: compute_blood_stats(tree_items, sub)
                        for sub in sorted(subpaths)
                    }
                else:
                    subpath_stats = {}

        entry: dict = {
            "repo": slug,
            "stars": int(data.get("stargazers_count") or 0),
            "forks": int(data.get("forks_count") or 0),
            "open_issues": int(data.get("open_issues_count") or 0),
            "archived": bool(data.get("archived") or False),
            "created_at": iso_date(data.get("created_at")),
            "pushed_at": iso_date(data.get("pushed_at")),
            "license": spdx,
            "default_branch": default_branch,
            "latest_release_tag": rel_tag,
            "latest_release_at": rel_at,
            "tree_truncated": tree_truncated,
        }
        if isinstance(blood_stats, dict):
            entry["blood_stats"] = blood_stats
        if subpath_stats:
            entry["subpaths"] = subpath_stats
        out_repos[key] = entry

    # Abort only if every repo failed (e.g. outage/rate limit); keep partial successes.
    if not out_repos or (len(failures) == len(repos)):
        print(
            f"ERROR: failed to sync any repository ({', '.join(failures[:5])})",
            file=sys.stderr,
        )
        return 1

    sorted_repos = dict(sorted(out_repos.items()))
    metrics_doc = {
        "schema": 1,
        "snapshot": args.date,
        "source": "github-rest-api",
        "repos": sorted_repos,
    }
    METRICS_PATH.parent.mkdir(parents=True, exist_ok=True)
    METRICS_PATH.write_text(
        json.dumps(metrics_doc, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )

    HISTORY_DIR.mkdir(parents=True, exist_ok=True)
    history_doc = {
        "date": args.date,
        "repos": {k: v["stars"] for k, v in sorted_repos.items()},
    }
    history_path = HISTORY_DIR / f"{args.date}.json"
    history_path.write_text(
        json.dumps(history_doc, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )

    print(
        f"OK: synced {len(sorted_repos) - len(failures)}/{len(repos)} repos for {args.date}"
        + (f" (fallback/skipped: {', '.join(failures)})" if failures else "")
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
