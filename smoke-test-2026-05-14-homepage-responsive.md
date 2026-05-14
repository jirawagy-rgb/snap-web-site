# Smoke Test: 2026-05-14 Homepage Responsive Validation

This record covers the redesigned homepage and the responsive Playwright smoke
coverage for the first-time visitor path on `/`.

## Automated Checks

- `npm run build`: passed. Eleventy generated the homepage, services, FAQ,
  contact, and privacy policy pages into `_site/`.
- `npm run format:check`: passed.
- `npm run lint`: passed, including JavaScript, CSS, generated HTML, and the root
  `index.html` artifact.
- `npm run test:e2e`: passed after allowing the local Eleventy test server to
  bind to port 8080. The first sandboxed attempt timed out because Eleventy could
  not listen on `0.0.0.0:8080` and reported `EPERM`.

## Responsive Browser Checks

Playwright ran `e2e/responsive.spec.js` against Chromium at these configured
viewports:

- 390px x 844px: passed.
- 768px x 1024px: passed.
- 1280px x 900px: passed.

The test verified that the homepage `main` content renders, at least one visible
phone link is present, and the document has no horizontal overflow. Screenshot
snapshots were compared for each viewport, with the embedded map iframe masked.

## Manual Browser Checks

Run as a separate headed Chromium pass in WSL2 after the automated smoke test.
The review used the active local dev server at `http://127.0.0.1:8080/`.

- Page identity: passed. Title rendered as
  `SNAP – Servis telefonů, tabletů, notebooků a PC | Nový Bor`.
- First meaningful screen: passed. The homepage hero rendered at 390px, 768px,
  and 1280px.
- Horizontal overflow: passed. No horizontal document overflow was detected at
  390px, 768px, or 1280px.
- Mobile navigation: passed. At 390px, the menu button opened the navigation and
  `aria-expanded` changed to `true`.
- FAQ interaction: passed. The first FAQ item expanded at each checked viewport.
- Cookie settings: passed. The cookie banner appeared in a fresh session, the
  settings modal opened, and saving closed the modal.
- Console health: passed. No browser console warnings, errors, or page errors
  were captured during the headed pass.

Screenshots were captured outside the repository for review:

- `/tmp/snap-homepage-390.png`
- `/tmp/snap-homepage-390-nav-open.png`
- `/tmp/snap-homepage-768.png`
- `/tmp/snap-homepage-1280.png`
- `/tmp/snap-homepage-cookie-settings.png`

## Environment Notes

- Environment: Ubuntu 24.04.4 LTS on WSL2.
- Node: v22.22.2.
- npm: 10.9.7.
- Playwright browser: Chromium through `@playwright/test`.
