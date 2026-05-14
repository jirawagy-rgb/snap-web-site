# SNAP servis Website

Static multi-page website for SNAP servis built with Eleventy and Tailwind CSS.
The site is assembled from Nunjucks templates, shared partials, and editable
content JSON files, then emitted as static HTML in `_site/`.

## Pages

- `/`: homepage
- `/sluzby/`: services overview
- `/faq/`: frequently asked questions
- `/kontakt/`: contact page with contact cards, client reviews, and a call-to-action band
- `/zasady-osobnich-udaju/`: privacy policy

## Project Structure

- `*.njk`: Eleventy page templates.
- `partials/`: shared header, footer, cookie UI, and floating action markup.
- `content/*.json`: editable public Czech business, pricing, FAQ, and service content.
- `css/input.css`: Tailwind source and custom site styles.
- `css/site.css`: generated Tailwind bundle passed through to the built site.
- `js/`: browser scripts and runtime configuration defaults.
- `images/` and `og-image.png`: public image assets copied into `_site/`.
- `frameworks/`: design references used during page rebuilds.
- `_site/`: generated static output; do not edit it directly.

## Development

```bash
npm install
npm run dev
```

`npm run dev` runs Tailwind in watch mode alongside the Eleventy development
server. The local server is usually available at `http://localhost:8080/`.

## Build

```bash
npm run build
```

The production site is generated into `_site/`. Tailwind compiles
`css/input.css` into `css/site.css` before Eleventy builds the pages.

## Common Update Workflow

1. Change page structure in the relevant `.njk` template or shared partial.
2. Change editable copy and business details in `content/*.json` when the section
   is data-driven.
3. Change styling in `css/input.css`, then regenerate `css/site.css` with
   `npm run build`.
4. Keep generated `_site/` output out of manual edits.
5. For responsive or visual work, record notable manual checks in a dated
   `smoke-test-YYYY-MM-DD-topic.md` file.

## Validation

```bash
npm run build
npm run format:check
npm run lint
```

`npm run lint` runs JavaScript, CSS, and HTML checks. The HTML lint step builds
the site and checks the generated homepage, services, FAQ, contact, and privacy
policy pages.

For visual changes, use `smoke-test-checklist.md` at 390px, 768px, and 1280px.

## Deployment Output

Deploy `_site/` unless the hosting target explicitly expects another static
artifact. The root `index.html` is kept as a public/static artifact and is
linted, but Eleventy-generated output is the normal deployment target.

### GitHub Pages

This repository includes a GitHub Actions workflow at `.github/workflows/pages.yml`.
After pushing the repository to GitHub, enable Pages with **Build and deployment:
GitHub Actions** in the repository settings.
