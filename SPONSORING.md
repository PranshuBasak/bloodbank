# Sponsoring and Sustainability

Portuguese version: [SPONSORING.pt-BR.md](./SPONSORING.pt-BR.md)

BloodBank is an open-source catalog, static JSON API, and CLI for software written in Blood.

## Hard Guarantees

- Open-source listings are always free.
- Sponsorship never changes organic search ranking, feature claims (`unknown` stays `unknown`), or security verification status.
- Static JSON APIs (`/api/v1/*.json`), badges (`/badge.svg`), and `/llms.txt` stay publicly readable without keys or paywalls.

## Ways to Support (Pre-Launch Checklist)

Once the public GitHub repository and custom domain are live:

1. **Author badge adoption**: maintainers of listed Blood apps can add the static badge (`/badge.svg`) to their README.
2. **GitHub Sponsors / Open Collective**: add `.github/FUNDING.yml` pointing to the maintainer's real funding profile to cover domain, CI, and checksum-verification costs.
3. **Labeled sponsored slots & newsletter**: offer clearly marked `Sponsored` placements on the landing page or in a weekly `This Week in Blood` digest, isolated from organic catalog rankings.
4. **Optional future services (post-traction)**: managed cross-platform signed builds/SBOMs, private team registries, or optional Merchant-of-Record checkout solely for commercial desktop apps.

## Badge Snippet

Replace `<BLOODBANK_URL>` with the deployed origin:

```markdown
[![Listed on BloodBank](<BLOODBANK_URL>/badge.svg)](<BLOODBANK_URL>/)
```
