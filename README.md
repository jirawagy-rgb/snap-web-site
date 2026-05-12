# SNAP servis website

Static website for SNAP servis built with Eleventy and Tailwind CSS.

## Development

```bash
npm install
npm run dev
```

`npm run dev` runs Tailwind in watch mode alongside the Eleventy development
server.

## Build

```bash
npm run build
```

The production site is generated into `_site/`.

## GitHub Pages

This repository includes a GitHub Actions workflow at `.github/workflows/pages.yml`.
After pushing the repository to GitHub, enable Pages with **Build and deployment:
GitHub Actions** in the repository settings.
