# Person List (`person-list-oaks`)

Searchable, sortable person directory plugin for [OAKS v1](https://github.com/PeWu/oaks) hosts.

![Person List screenshot](assets/screenshot.png)

## Plugin Manifest

Load this plugin in any OAKS v1 shell using its versioned manifest URL:

- **v0.2.4 manifest:** https://pewu.github.io/person-list-oaks/v0.2.4/manifest.json

## Features

- **Unified search & filter:** Filter by name, birth/death date, or place in a single diacritic-insensitive multi-term search box
- **Auto-scroll & pinned selection:** Automatically scrolls to the selected person and keeps them visible with a clear badge even when excluded by the active filter
- **Configurable columns:** Independently toggle Last name, First name, Birth date, Birth place, Death date, and Death place
- **Sorting & sex color-coding:** Sort ascending/descending by Last name, First name, or Birth date directly via clickable column headers, with optional sex color-coding
- **Themes, localization & export:** Light/dark theme support, EN/PL localization, keyboard navigation, and standalone printable HTML export
- **Zero-egress offline bundle:** Runs inside `<iframe sandbox="allow-scripts">` with zero external network requests

## Development

```bash
pnpm install
pnpm dev          # Launch OAKS Dev Shell at http://127.0.0.1:4173/
pnpm typecheck    # Strict TypeScript check
pnpm test         # Run Vitest unit tests
pnpm build        # Bundle dist/plugin.js & emit assembled dist/manifest.json
pnpm validate     # Validate dist/manifest.json schema, SHA-256 & 3 MB size budget
```

## Releases

Pushing a version tag matching `package.json#version` (for example `v0.1.0`) triggers `.github/workflows/release.yml`, which formats, typechecks, tests, bundles, attaches a Sigstore SLSA build provenance attestation, and publishes an immutable versioned copy to GitHub Pages.

## License

Apache-2.0 — see [LICENSE](LICENSE).
