# Person List (`person-list-oaks`)

Searchable, sortable person list plugin for [OAKS v1](https://github.com/PeWu/oaks).

## Features

- **Unified search & filtering:** Filter people by name, birth/death/event date (including year ranges like `1850-1900`), and place in a single diacritic-insensitive search box.
- **Always-visible selection:** Automatically scrolls to the selected person when selection changes. If the selected person does not match the active filter, they remain pinned at the top of the list with a clear "Not in filter" indicator.
- **Configurable columns:** Show or hide Last name, First name, Birth date, Birth place, Death date, and Death place from the OAKS settings panel.
- **Configurable sex color-coding:** Toggle sex color-coding, choose between full-row tint and left accent bar styles, and customize colors for Male, Female, Non-binary, and Unknown.
- **Flexible sorting:** Sort ascending or descending by Last name, First name, or Date of birth via column headers, the toolbar control, or settings.
- **Light & dark themes + EN/PL localization:** Adapts automatically to the host shell's theme and locale.
- **Printable export:** Exports the currently filtered and sorted table as standalone HTML.
- **Zero-egress offline bundle:** Runs inside `<iframe sandbox="allow-scripts">` with zero external network requests.

## Development

```bash
pnpm install
pnpm dev          # Launch OAKS Dev Shell at http://127.0.0.1:4173/
pnpm typecheck    # Strict TypeScript check
pnpm test         # Run unit tests
pnpm build        # Bundle dist/plugin.js & emit assembled dist/manifest.json
pnpm validate     # Validate dist/manifest.json schema, SHA-256 & 3 MB size budget
```

## License

Apache-2.0
