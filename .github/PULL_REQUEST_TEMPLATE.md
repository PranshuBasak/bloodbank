## Summary

Describe the manifest, site, CLI, or tooling change concisely.

## Checklist

- [ ] `python3 tools/build_registry.py --write && python3 tools/build_registry.py --check` passes.
- [ ] `bash tools/check_blood_boundaries.sh` passes (toolchain pin, `caps` limits, no unaudited crypto/TLS, shell syntax).
- [ ] `node --check site/theme.js && node --check site/blood-sheet-fx.js && node --check site/app.js` passes (if `site/` changed).
- [ ] `blood check --all-errors`, `blood lint`, `blood test`, and `bash tests/run_cli_e2e.sh` pass (if `pkg/` or `apps/` changed).
- [ ] New modules stay short (`<100` lines when practical) and changes are split into focused Conventional Commits.
- [ ] No fabricated metrics, stars, benchmarks, or unproven feature claims (`unknown` stays `unknown`).
- [ ] No inline `style=` attributes, external CDNs, or executable hooks inside `registry/`.
- [ ] Third-party icons (if added) have permissive licenses documented in `site/icons/ATTRIBUTION.md`.
