## Summary

Describe the manifest, site, CLI, or tooling change concisely.

## Checklist

- [ ] `python3 tools/build_registry.py --write && python3 tools/build_registry.py --check` passes.
- [ ] `node --check site/theme.js && node --check site/blood-sheet-fx.js && node --check site/app.js` passes (if `site/` changed).
- [ ] No fabricated metrics, stars, benchmarks, or unproven feature claims (`unknown` stays `unknown`).
- [ ] No inline `style=` attributes, external CDNs, or executable hooks inside `registry/`.
- [ ] Third-party icons (if added) have permissive licenses documented in `site/icons/ATTRIBUTION.md`.
