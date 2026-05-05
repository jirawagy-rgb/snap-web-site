# SNAP Componentization Roadmap

Last updated: 2026-05-03

## Goal

Keep the current static deployment model, but structure the project so new pages and sections can be added without large copy/paste edits.

## Stage 1: Stabilize Current Static Setup

1. Keep `index.html` as the single public entry page.
2. Keep shared behavior in `js/main.js` and shared constants in `js/site-config.js`.
3. Continue CSS split approach (`tokens`, `base`, `style`, `utilities`, `accessibility`).

Done when:

- Business constants are managed through `site-config.js`.
- Style and behavior edits are no longer done inline in HTML.

## Stage 2: Split Reusable HTML Blocks

1. Identify repeated blocks:

- Header + navigation
- Footer
- Cookie banner + cookie modal
- Repeated CTA patterns

2. Move repeated HTML into partial files under `partials/`:

- `partials/header.html`
- `partials/footer.html`
- `partials/cookie.html`

3. Add a lightweight assembly step using one static generator (recommended: Eleventy).

Done when:

- Shared blocks exist once and are included into final pages.
- Editing a shared block updates every page.

## Stage 3: Move Content to Data Files

1. Create `content/` JSON files for editable business content:

- `content/business.json` (phone, hours, address)
- `content/pricing.json` (pricing cards)
- `content/faq.json` (FAQ entries)

2. Render cards/lists from content files in templates.
3. Keep Czech copy in data files to avoid accidental text drift.

Done when:

- Non-technical updates are mostly data-only edits.
- Large section copy no longer requires touching template structure.

## Stage 4: Multi-page Growth

1. Add routes/pages only when needed:

- `services.html`
- `pricing.html`
- `contact.html`

2. Keep one shared design system and script bundle.
3. Add a basic link checker and smoke tests in CI.

Done when:

- New pages can be added without duplicating nav/footer/cookie markup.
- Build output remains static and host-friendly.

## Recommended Tooling Path

1. Start with current scripts:

- `npm run format`
- `npm run lint`

2. Add static generation only when page count or update frequency grows.
3. Keep migration reversible: generated HTML should still be deployable to any static host.

## Risks and Mitigations

- Risk: Over-engineering too early.
  Mitigation: Stay on Stage 1 until content/page growth forces Stage 2.

- Risk: SEO regressions during templating migration.
  Mitigation: Keep existing meta tags and JSON-LD in shared layout template and compare output HTML before launch.

- Risk: Broken interactions after splitting files.
  Mitigation: Keep `data-*` hooks stable and run smoke tests before deploy.
