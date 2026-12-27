> Language: **English** | [Portugues (BR)](./author-outreach.pt-BR.md)

# Author Outreach Template (Respectful, Non-Spammy)

Use only after `https://bank.bloodpkgs.org/` is live. Send manually to interested maintainers (never bulk-spam issues).

## Short GitHub Issue / Discussion Note

Title: `Listed <app-name> on BloodBank (manifest review)`

````markdown
Hi! We indexed **<app-name>** in [BloodBank](https://bank.bloodpkgs.org/), an open-source, zero-tracking catalog and CLI for apps written in Blood.

- Manifest: `https://github.com/pedrobrantes/bloodbank/blob/main/registry/apps/<id>.toml`
- API entry: `https://bank.bloodpkgs.org/api/v1/apps.json`

We keep unknown capabilities marked `unknown` rather than guessing. If any field (description, license, replaced tool, or verifiable features) should be updated or removed, please open a quick PR or comment here and we will update it promptly.

If you'd like to display the static badge in your README (completely optional):

```markdown
[![Listed on BloodBank](https://bank.bloodpkgs.org/badge.svg)](https://bank.bloodpkgs.org/)
```
````

## Rules

- Personalize `<app-name>` and `<id>` — verify the manifest actually matches the latest README before sending.
- Stop immediately if a maintainer declines or asks for removal; honor removal PRs within 24 hours.
