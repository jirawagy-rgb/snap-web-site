# Repository Guidelines

## Project Structure & Module Organization

This repository contains a static website for SNAP servis. Eleventy assembles the
site from Nunjucks templates: `index.njk` for the homepage and `sluzby.njk` for
the services page at `/sluzby/`. Shared HTML fragments live in `partials/`, and
editable Czech business content lives in `content/*.json`. The Eleventy config in
`.eleventy.js` registers global data for `business`, `pricing`, `faq`, and
`services`, and passes `css/` and `js/` through to the generated site.

Generated output is written to `_site/`, including `_site/index.html` and
`_site/sluzby/index.html`. Do not edit `_site/` files directly. The root
`index.html` is also linted as a public/static HTML artifact; prefer changing the
Nunjucks sources, partials, content JSON, CSS, and JS first, then keep any public
artifact updates intentional.

Styles are built with Tailwind CSS from `css/input.css` into the generated
`css/site.css` bundle that Eleventy passes through to `_site/`. Keep Tailwind
theme tokens, base rules, component utilities, accessibility rules, and
JavaScript state hooks in `css/input.css`; do not edit generated `css/site.css`
by hand. Browser JavaScript lives in `js/`, with `main.js` handling interactions
and `site-config.js` holding runtime configuration. `layouts/` is currently
reserved for future shared wrappers. `frameworks/` contains PDF
design/reference material. Project notes, smoke-test records, and planning
documents are stored as Markdown files in the repository root.

## Build, Test, and Development Commands

- `npm install`: install development tooling from `package-lock.json`.
- `npm run build`: build Tailwind CSS, then build the static site with Eleventy into `_site/`.
- `npm run dev`: run Tailwind in watch mode and the Eleventy development server for local review.
- `npm run css:build`: compile `css/input.css` to `css/site.css`.
- `npm run css:watch`: watch and compile Tailwind CSS during development.
- `npm run format`: format HTML, CSS, JS, Markdown, and JSON with Prettier.
- `npm run format:check`: verify formatting without changing files.
- `npm run lint`: run JavaScript, CSS, and HTML linters.
- `npm run lint:js`: lint `js/**/*.js` with ESLint.
- `npm run lint:css`: lint `css/**/*.css` with Stylelint.
- `npm run lint:html`: build the site, then lint `index.html`,
  `_site/index.html`, and `_site/sluzby/index.html` with HTMLHint.

Deploy `_site/` to static hosting unless the deployment target explicitly uses
the root `index.html` artifact.

## Coding Style & Naming Conventions

Use Prettier settings from `.prettierrc.json`: 2-space indentation, 100-column
line width, single quotes in JavaScript, semicolons, and no trailing commas.
JavaScript targets browser globals and ECMAScript 2022 using script-style files,
not modules. Keep DOM IDs and data attributes descriptive, for example
`contact-form`, `contactSubmitBtn`, and `data-contact-link`.

Prefer Tailwind theme tokens in `css/input.css` before introducing new
hard-coded values. Keep Eleventy template changes in `index.njk`, `sluzby.njk`,
standalone page templates, and `partials/`; keep editable Czech
business/service/pricing/FAQ content in `content/*.json` when a section is
already data-driven.

## Testing Guidelines

Automated checks are build, lint, and format based. Run `npm run build`,
`npm run format:check`, and `npm run lint` before handing off changes. For
user-facing behavior, follow `smoke-test-checklist.md` across desktop and mobile
breakpoints: 390px, 768px, and 1280px. Record notable manual validation results
in a dated smoke-test result file when the change affects navigation, forms,
cookies, accessibility, or responsive layout.

## Commit & Pull Request Guidelines

This checkout has no usable Git metadata available, so no repository-specific
commit pattern can be inferred. Use short, imperative commit subjects such as
`Fix contact form validation` or `Update service pricing copy`. Pull requests
should describe the user-visible change, list validation commands run, mention
manual smoke-test coverage, link related issues, and include screenshots for
visual or responsive changes.

## Security & Configuration Tips

Do not commit real form endpoints, analytics sources, secrets, or customer data.
Keep deploy-specific runtime values in `window.SNAP_CONFIG` overrides rather than
hard-coding them into `main.js`; use `content/business.json` only for public
business content intended to render into static HTML.
