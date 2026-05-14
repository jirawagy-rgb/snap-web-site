# SNAP Componentization Roadmap

Last updated: 2026-05-12

## Goal

Keep the static deployment model while maintaining enough shared structure that
new pages and sections can be added without large copy/paste edits.

## Completed

- Eleventy now assembles the site from Nunjucks templates and shared partials.
- Shared header, footer, cookie UI, and runtime JavaScript live outside page
  templates.
- Editable business, pricing, FAQ, and services content live in `content/*.json`.
- The site has grown beyond the homepage to services, FAQ, contact, and privacy
  policy pages.
- Tailwind styles are authored in `css/input.css` and compiled into
  `css/site.css`.
- HTML linting covers the generated homepage, services, FAQ, contact, and privacy
  policy pages.

## Current Structure

- Page templates: `index.njk`, `sluzby.njk`, `faq.njk`, `kontakt.njk`, and
  `zasady-osobnich-udaju.njk`.
- Shared fragments: `partials/`.
- Data files: `content/business.json`, `content/pricing.json`,
  `content/faq.json`, and `content/services.json`.
- Static assets and generated CSS are passed through by `.eleventy.js`.

## Next Improvements

1. Add a lightweight link check for internal routes and anchor targets.
2. Add repeatable browser smoke coverage for 390px, 768px, and 1280px viewports.
3. Consider a shared page layout wrapper if more standalone pages are added.
4. Move additional repeated CTA or card patterns into partials only when
   duplication becomes costly.
5. Document any future data schema changes in the README before relying on them
   in templates.

## Operating Rules

- Keep deployment host-friendly by shipping `_site/` as static output.
- Prefer content JSON updates when a section is already data-driven.
- Keep navigation, cookie, and footer changes in shared partials.
- Keep generated files intentional: do not hand-edit `_site/`, and do not
  hand-edit `css/site.css`.
- Keep validation records factual: passed command output, manual viewport
  coverage, and skipped checks should be easy to distinguish.

## Risks and Mitigations

- Risk: Shared partial changes affect every page.
  Mitigation: Run `npm run build`, `npm run format:check`, `npm run lint`, and
  the smoke checklist before deployment.

- Risk: SEO regressions during templating migration.
  Mitigation: Keep page-level meta tags and JSON-LD explicit in templates, then
  compare generated output before launch.

- Risk: Visual drift as new pages are added.
  Mitigation: Reuse the existing design tokens and component patterns in
  `css/input.css` before adding new styles.
