# Lessons Learned and Future-Proof Checklist

Portuguese version: [LESSONS_LEARNED.pt-BR.md](./LESSONS_LEARNED.pt-BR.md)

Concrete engineering, security, audit, and debugging lessons captured while building BloodBank (`v0.1.0-alpha`, Blood `v0.0.24`), kept here so future changes stay fast, safe, and predictable.

## 1. Blood `v0.0.24` & Nix / WSL2 Speed

- **No `nixpkgs` Blood package yet**: PR `#606197` (`0.0.19`) was merged on `2026-12-23` and reverted 12h later (`#606380`). Pin `github:grisetio/blood-nix` (same commit in `flake.nix` and `devenv.lock`) and set `cachix.enable = false;` when not in Nix `trusted-users`.
- **No hosted Blood app registry yet**: `blood pkg` manages git library dependencies, not binaries. Ship CLIs via GitHub Releases (`SHA256SUMS`), `flake.nix` (`nix run`), Homebrew taps, and checksum-verified install scripts.
- **Compiler/lint habits that prevent retries**:
  - Workspace-relative paths in `Batch.include` (`pkg/core/*.blood`).
  - Borrowed params need `.clone()` when moved; add `@derive(Copy)` when `lint[unmarked_copy]` triggers.
  - Use `loop { let .Some(x) = ... else { break } }` instead of `while (let ...)`.
  - Break line right after opening `"""` in multiline strings; use `${x.y}` braces for field interpolation.
  - Wrap `std.sys.Fs.exists` in `try ... catch`; prefer `for ... else` over boolean flags (`lint[manual_for_else]`).
  - Pass entry symbol (`bloodbank.main`) to `blood build`, not file path.
- **WSL2 `/mnt/*` I/O tax**: scanning Windows NTFS mounts on `PATH` took `1.55s`. Skipping `/mnt/*` by default (`BLOODBANK_SCAN_MNT=1` opt-in) dropped `bloodbank transfuse` to `0.01s` (155x faster).

## 2. Security, Privacy & Audit Boundaries

- **Pre-alpha crypto/TLS rule**: Blood `std.crypto`, BLAKE3 in `std.hash`, `pkg/bls`, `pkg/jwt`, `pkg/kzg`, `pkg/merkle`, `pkg/secp256k1`, `pkg/tls`, `pkg/tls/io`, and `pkg/http/tls` are unaudited. Delegate remote HTTPS and SHA-256 checks to system `curl --proto '=https' --tlsv1.2` + `sha256sum`, and fail closed (`exit 1`) until artifacts are pinned.
- **Declarative-only registry**: zero scripts or shell hooks in `registry/`; `unknown` stays `unknown` (never `no`); zero fabricated metrics, stars, or benchmarks.
- **Strict CSP (`default-src 'none'`)**: never emit `style="..."` HTML attributes or `setAttribute("style", ...)` (blocked by `style-src 'self'`). Enforce with CI grep guards. CSSOM updates (`el.style.width = ...`) stay allowed.
- **Third-party icon audit**: verify permissive licenses (MIT/Apache-2.0/BSD/CC0), inspect SVGs against `<script>`, `foreignObject`, `javascript:`, `on*=`, and external URLs, check `viewBox` aspect ratios (banners vs square icons), record in `site/icons/ATTRIBUTION.md`, and render via `<img>`.
- **Sponsorship isolation**: never tie paid placements to organic ranking, feature claims, or verification badges.

## 3. Frontend & `BloodSheetFX` Bug Prevention

- **Overlay CSS inheritance**: elements outside an inner wrapper (e.g. `.blood-sheet`) lose CSS variables, `font-family`, `a`, `::selection`, and `:focus-visible`. Define tokens and base typography on `:root` and `html, body`.
- **Double scrollbars**: toggle `overflow: hidden` on both `html` and `body` (`is-locked`). Inside centered modals, set `overflow: hidden` on the modal, `flex-shrink: 0` on its header, and `overflow: auto; min-height: 0` on the inner table wrapper.
- **Close-animation race**: store and `clearTimeout` close timers before reopening an overlay so rapid close+reopen within 180ms never hides the new window or unlocks scroll.
- **Light-mode contrast inside dark plates**: use `pal.plateFg` (not page-ground `pal.good`) for LEDs and oscilloscope traces rendered inside dark halftone plates or CRT screens.
- **Disabled controls & modal placement**: always style `:disabled` explicitly; show multi-app comparison tables in centered modals instead of appending them below long grids.
- **Scribble cable geometry**: `scribble(route, seed, wobble)` needs `1 + 3*M` control points (4 = 1 cubic, 7 = 2 cubics). Route buses above horizontal rows via `ResizeObserver` so wires never cross plates.
- **Theme-locked CI guards**: enforce strict Blood monochrome + crimson + parchment tokens via CI grep so off-theme colors do not creep back in.

## 4. Dual-Host Deployment & Tooling Habits

- **`packages.blood` + dual hosting**: claim `bank.bloodpkgs.org` on Cloudflare Pages **before** opening the 1-line PR to `infinitytmbots/packages.blood` (prevents subdomain takeover). Keep zero `site/CNAME` on the GitHub Pages mirror (`pedrobrantes.github.io/bloodbank/`) and use relative `./` URLs everywhere. Ship both `site/_headers` (Cloudflare) and `<meta>` CSP (GitHub Pages).
- **Verify external status at the source**: confirm `nixpkgs` or upstream PR status directly via GitHub API rather than web-search summaries.
- **Local debugging shortcuts**: pass `--noproxy 127.0.0.1` to `curl` for localhost behind session proxies, use `fd` instead of `find`, bound `git log -n N`, use `python3 - <<'PY'` heredocs for inline scripts, and wrap nested Markdown code examples in 4 backticks.

## 5. Fast Checklist Before Any PR or Release

1. `python3 tools/build_registry.py --check`
2. `node --check site/theme.js && node --check site/blood-sheet-fx.js && node --check site/app.js`
3. CSP, palette, and SVG static guards (matches `.github/workflows/ci.yml`)
4. `nix-instantiate --parse flake.nix devenv.nix` (and `nix flake check` when Blood changes)
5. `blood check --all-errors && blood lint && blood test && blood build bloodbank.main -o build/bloodbank`
6. Check `site/` in both `dark` and `light` themes (plus `prefers-reduced-motion`) after `Ctrl+Shift+R`.
