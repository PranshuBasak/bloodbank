#!/usr/bin/env python3
"""Validate BloodBank declarative TOML manifests and generate static JSON API files."""

from __future__ import annotations

import argparse
import json
import re
import sys
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REGISTRY_DIR = ROOT / "registry"
APPS_DIR = REGISTRY_DIR / "apps"
SITE_DIR = ROOT / "site"
API_DIR = SITE_DIR / "api" / "v1"
BADGE_DIR = SITE_DIR / "badge"

ID_RE = re.compile(r"^[a-z0-9][a-z0-9._-]{0,63}$")
HTTPS_GH_RE = re.compile(r"^https://github\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$")
HTTPS_RE = re.compile(r"^https://[^\s]+$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")

ALLOWED_CATEGORIES = {
    "terminal",
    "development",
    "data",
    "system",
    "server",
    "ai",
    "desktop",
    "games",
    "learning",
    "library",
}
ALLOWED_KINDS = {"application", "library", "framework", "tool"}
ALLOWED_RELATIONS = {"direct", "partial", "similar"}
ALLOWED_PLATFORMS = {"linux", "macos", "windows", "ios", "android", "web"}
REQUIRED_APP_FIELDS = {"id", "name", "repository", "category", "kind", "description"}
ALLOWED_APP_FIELDS = REQUIRED_APP_FIELDS | {
    "subpath",
    "homepage",
    "license",
    "stars",
    "official",
    "gui",
    "binaries",
    "platforms",
    "features",
    "keywords",
    "alternatives_to",
    "sha256",
    "verified_source",
    "verified_at",
}


def load_toml(path: Path) -> dict:
    with path.open("rb") as fh:
        return tomllib.load(fh)


def validate_incumbents(data: dict) -> tuple[list[dict], list[str]]:
    errors: list[str] = []
    seen: set[str] = set()
    items = data.get("incumbent", [])
    if not isinstance(items, list) or not items:
        return [], ["incumbents.toml: expected non-empty [[incumbent]] list"]
    out: list[dict] = []
    for idx, entry in enumerate(items):
        if not isinstance(entry, dict):
            errors.append(f"incumbents.toml[{idx}]: entry must be a table")
            continue
        inc_id = entry.get("id", "")
        if not isinstance(inc_id, str) or not ID_RE.match(inc_id):
            errors.append(f"incumbents.toml[{idx}]: invalid id {inc_id!r}")
            continue
        if inc_id in seen:
            errors.append(f"incumbents.toml: duplicate id {inc_id!r}")
            continue
        seen.add(inc_id)
        name = entry.get("name", "")
        if not isinstance(name, str) or not name.strip():
            errors.append(f"incumbents.toml[{inc_id}]: missing name")
            continue
        out.append(
            {
                "id": inc_id,
                "name": name.strip(),
                "aliases": list(entry.get("aliases", [])),
                "commands": list(entry.get("commands", [])),
            }
        )
    out.sort(key=lambda x: x["id"])
    return out, errors


def validate_features(
    data: dict, incumbent_tokens: set[str]
) -> tuple[list[dict], list[str]]:
    errors: list[str] = []
    seen: set[str] = set()
    items = data.get("feature", [])
    if not isinstance(items, list) or not items:
        return [], ["features.toml: expected non-empty [[feature]] list"]
    out: list[dict] = []
    for idx, entry in enumerate(items):
        if not isinstance(entry, dict):
            errors.append(f"features.toml[{idx}]: entry must be a table")
            continue
        feat_id = entry.get("id", "")
        if not isinstance(feat_id, str) or not ID_RE.match(feat_id):
            errors.append(f"features.toml[{idx}]: invalid id {feat_id!r}")
            continue
        if feat_id in seen:
            errors.append(f"features.toml: duplicate id {feat_id!r}")
            continue
        seen.add(feat_id)
        desc = entry.get("description", "")
        if (
            not isinstance(desc, str)
            or not desc.strip()
            or "\n" in desc
            or len(desc) > 240
        ):
            errors.append(
                f"features.toml[{feat_id}]: description must be 1..240 single-line chars"
            )
            continue
        aliases = list(entry.get("aliases", []))
        for alias in aliases:
            if alias.lower() in incumbent_tokens:
                errors.append(
                    f"features.toml[{feat_id}]: alias {alias!r} collides with an incumbent token"
                )
        out.append(
            {
                "id": feat_id,
                "name": str(entry.get("name", "")).strip(),
                "aliases": aliases,
                "description": desc.strip(),
            }
        )
    out.sort(key=lambda x: x["id"])
    return out, errors


def validate_apps(
    incumbent_ids: set[str],
    feature_ids: set[str],
    blocked_ids: set[str],
) -> tuple[list[dict], list[str]]:
    errors: list[str] = []
    apps: list[dict] = []
    seen_ids: set[str] = set()
    if not APPS_DIR.exists():
        return [], [f"missing apps directory: {APPS_DIR}"]

    for path in sorted(APPS_DIR.glob("*.toml")):
        data = load_toml(path)
        unknown = set(data.keys()) - ALLOWED_APP_FIELDS
        if unknown:
            errors.append(f"{path.name}: unknown fields {sorted(unknown)}")
        missing = REQUIRED_APP_FIELDS - set(data.keys())
        if missing:
            errors.append(f"{path.name}: missing required fields {sorted(missing)}")
            continue

        app_id = data["id"]
        if not isinstance(app_id, str) or not ID_RE.match(app_id):
            errors.append(f"{path.name}: invalid id {app_id!r}")
            continue
        if app_id != path.stem:
            errors.append(
                f"{path.name}: id {app_id!r} does not match filename stem {path.stem!r}"
            )
        if app_id in seen_ids:
            errors.append(f"{path.name}: duplicate app id {app_id!r}")
            continue
        seen_ids.add(app_id)

        repo = data["repository"]
        if not isinstance(repo, str) or not HTTPS_GH_RE.match(repo):
            errors.append(
                f"{path.name}: repository must match https://github.com/owner/repo"
            )
        cat = data["category"]
        if cat not in ALLOWED_CATEGORIES:
            errors.append(f"{path.name}: invalid category {cat!r}")
        kind = data["kind"]
        if kind not in ALLOWED_KINDS:
            errors.append(f"{path.name}: invalid kind {kind!r}")
        desc = data["description"]
        if (
            not isinstance(desc, str)
            or not desc.strip()
            or "\n" in desc
            or len(desc) > 240
        ):
            errors.append(f"{path.name}: description must be 1..240 single-line chars")

        homepage = data.get("homepage", "")
        if homepage and (not isinstance(homepage, str) or not HTTPS_RE.match(homepage)):
            errors.append(f"{path.name}: homepage must be https:// URL")

        platforms = list(data.get("platforms", []))
        bad_plat = set(platforms) - ALLOWED_PLATFORMS
        if bad_plat:
            errors.append(f"{path.name}: invalid platforms {sorted(bad_plat)}")

        features = list(data.get("features", []))
        bad_feat = set(features) - feature_ids
        if bad_feat:
            errors.append(f"{path.name}: unknown feature ids {sorted(bad_feat)}")

        keywords = list(data.get("keywords", []))
        if len(keywords) > 12:
            errors.append(f"{path.name}: max 12 keywords allowed")

        replaces: list[dict] = []
        for alt in data.get("alternatives_to", []):
            if not isinstance(alt, dict):
                errors.append(f"{path.name}: alternatives_to entries must be tables")
                continue
            alt_id = alt.get("id", "")
            rel = alt.get("relation", "")
            if alt_id not in incumbent_ids:
                errors.append(f"{path.name}: unknown incumbent id {alt_id!r}")
            if rel not in ALLOWED_RELATIONS:
                errors.append(f"{path.name}: invalid relation {rel!r} for {alt_id!r}")
            replaces.append(
                {
                    "id": alt_id,
                    "relation": rel,
                    "note": str(alt.get("note", "")).strip(),
                }
            )

        verified_at = str(data.get("verified_at", "")).strip()
        if verified_at and not DATE_RE.match(verified_at):
            errors.append(f"{path.name}: verified_at must be YYYY-MM-DD")

        stars = data.get("stars", 0)
        if not isinstance(stars, int) or stars < 0:
            errors.append(f"{path.name}: stars must be a non-negative integer")
            stars = 0

        if app_id in blocked_ids:
            continue

        subpath = str(data.get("subpath", "")).strip()
        page_url = f"{repo}/tree/dev/{subpath}" if subpath else repo
        apps.append(
            {
                "id": app_id,
                "name": str(data["name"]).strip(),
                "repository": repo,
                "subpath": subpath,
                "url": page_url,
                "homepage": homepage,
                "category": cat,
                "kind": kind,
                "description": desc.strip(),
                "license": str(data.get("license", "")).strip(),
                "stars": stars,
                "official": bool(data.get("official", False)),
                "gui": bool(data.get("gui", False)),
                "binaries": list(data.get("binaries", [])),
                "platforms": platforms,
                "features": sorted(set(features)),
                "keywords": keywords,
                "replaces": replaces,
                "checksum_verified": bool(data.get("sha256")),
                "verified_source": str(data.get("verified_source", "")).strip(),
                "verified_at": verified_at,
            }
        )

    apps.sort(key=lambda a: (-a["stars"], not a["official"], a["id"]))
    return apps, errors


def build_outputs(
    apps: list[dict],
    incumbents: list[dict],
    features: list[dict],
    security: dict,
) -> dict[Path, str]:
    snapshot = max(
        (a["verified_at"] for a in apps if a["verified_at"]), default="2026-12-26"
    )

    by_incumbent: dict[str, list[dict]] = {inc["id"]: [] for inc in incumbents}
    cat_counts: dict[str, int] = {}
    feat_counts: dict[str, int] = {f["id"]: 0 for f in features}

    for app in apps:
        cat_counts[app["category"]] = cat_counts.get(app["category"], 0) + 1
        for fid in app["features"]:
            feat_counts[fid] = feat_counts.get(fid, 0) + 1
        for rep in app["replaces"]:
            if rep["id"] in by_incumbent:
                by_incumbent[rep["id"]].append(
                    {
                        "id": app["id"],
                        "name": app["name"],
                        "relation": rep["relation"],
                        "note": rep["note"],
                    }
                )

    inc_out = [
        {**inc, "alternatives": by_incumbent.get(inc["id"], [])} for inc in incumbents
    ]
    feat_out = [{**f, "apps": feat_counts.get(f["id"], 0)} for f in features]
    cats_out = [{"id": k, "apps": v} for k, v in sorted(cat_counts.items())]
    policy = security.get("policy", {})

    def dump(obj: dict) -> str:
        return json.dumps(obj, indent=2, ensure_ascii=False) + "\n"

    badge_svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" width="132" height="20" role="img" '
        'aria-label="Listed on BloodBank"><title>Listed on BloodBank</title>'
        '<clipPath id="r"><rect width="132" height="20" rx="3"/></clipPath>'
        '<g clip-path="url(#r)"><rect width="58" height="20" fill="#0A0A0A"/>'
        '<rect x="58" width="74" height="20" fill="#DC1F3A"/></g>'
        '<g fill="#F5F7FA" text-anchor="middle" font-family="ui-monospace,monospace" font-size="11">'
        '<text x="29" y="14">listed</text>'
        '<text x="95" y="14" font-weight="700">BloodBank</text></g></svg>\n'
    )

    return {
        API_DIR / "apps.json": dump({"schema": 1, "snapshot": snapshot, "items": apps}),
        API_DIR / "incumbents.json": dump(
            {"schema": 1, "snapshot": snapshot, "items": inc_out}
        ),
        API_DIR / "features.json": dump(
            {"schema": 1, "snapshot": snapshot, "items": feat_out}
        ),
        API_DIR / "categories.json": dump(
            {"schema": 1, "snapshot": snapshot, "items": cats_out}
        ),
        API_DIR / "security.json": dump(
            {"schema": 1, "snapshot": snapshot, "policy": policy}
        ),
        API_DIR / "index.json": dump(
            {
                "schema": 1,
                "snapshot": snapshot,
                "counts": {
                    "apps": len(apps),
                    "incumbents": len(incumbents),
                    "features": len(features),
                    "categories": len(cats_out),
                },
                "endpoints": {
                    "apps": "./api/v1/apps.json",
                    "incumbents": "./api/v1/incumbents.json",
                    "features": "./api/v1/features.json",
                    "categories": "./api/v1/categories.json",
                    "security": "./api/v1/security.json",
                },
            }
        ),
        BADGE_DIR / "apps.json": dump(
            {
                "schemaVersion": 1,
                "label": "bloodbank",
                "message": f"{len(apps)} apps",
                "color": "EF233C",
            }
        ),
        SITE_DIR / "badge.svg": badge_svg,
    }


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Validate and build BloodBank registry JSON files."
    )
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument(
        "--write", action="store_true", help="Write generated JSON and badge files."
    )
    mode.add_argument(
        "--check",
        action="store_true",
        help="Validate manifests and verify outputs match disk.",
    )
    args = parser.parse_args()

    incumbents, inc_err = validate_incumbents(
        load_toml(REGISTRY_DIR / "incumbents.toml")
    )
    inc_ids = {x["id"] for x in incumbents}
    inc_tokens = {x["id"].lower() for x in incumbents}
    for x in incumbents:
        for alias in x["aliases"]:
            inc_tokens.add(alias.lower())

    features, feat_err = validate_features(
        load_toml(REGISTRY_DIR / "features.toml"), inc_tokens
    )
    feat_ids = {x["id"] for x in features}

    security = load_toml(REGISTRY_DIR / "security.toml")
    blocked_ids = {
        str(b.get("app", ""))
        for b in security.get("policy", {}).get("block", [])
        if isinstance(b, dict)
        and b.get("app")
        and not b.get("versions")
        and not b.get("sha256")
    }

    apps, app_err = validate_apps(inc_ids, feat_ids, blocked_ids)
    errors = inc_err + feat_err + app_err
    if errors:
        for err in errors:
            print(f"ERROR: {err}", file=sys.stderr)
        return 1

    outputs = build_outputs(apps, incumbents, features, security)
    if args.write:
        for path, content in outputs.items():
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(content, encoding="utf-8")
        print(
            f"OK: validated {len(apps)} apps, {len(incumbents)} incumbents, {len(features)} features; wrote {len(outputs)} files."
        )
        return 0

    stale: list[str] = []
    for path, expected in outputs.items():
        if not path.exists() or path.read_text(encoding="utf-8") != expected:
            stale.append(str(path.relative_to(ROOT)))
    if stale:
        for rel in stale:
            print(
                f"STALE: {rel} (run: python3 tools/build_registry.py --write)",
                file=sys.stderr,
            )
        return 1

    print(
        f"OK: validated {len(apps)} apps, {len(incumbents)} incumbents, {len(features)} features; all {len(outputs)} outputs up to date."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
