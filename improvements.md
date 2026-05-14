Suggested improvements, prioritized:

1. Extract shared page `<head>` markup into an Eleventy layout or partial.
   The page templates repeat SEO, font, stylesheet, script, header/footer includes. Start with [index.njk](/home/jiriva/snap-web-site/index.njk:4) and mirror into `layouts/` or a shared head partial. This will reduce drift across homepage, services, FAQ, contact, and privacy pages.

2. Fix nav accessibility: avoid `aria-current="false"`.
   [partials/header.html](/home/jiriva/snap-web-site/partials/header.html:12) renders `aria-current="false"` on inactive links. Better output `aria-current="page"` only when active, and omit the attribute otherwise.

3. Expand Playwright coverage beyond homepage overflow.
   [e2e/responsive.spec.js](/home/jiriva/snap-web-site/e2e/responsive.spec.js:3) currently checks only homepage visibility, phone link visibility, overflow, and screenshots. Add smoke flows for mobile menu, FAQ accordion, cookie settings, contact CTA, and `/sluzby/`, `/faq/`, `/kontakt/`.

4. Break up `js/main.js` into focused modules or at least sections with smaller init functions.
   [js/main.js](/home/jiriva/snap-web-site/js/main.js:1) handles config merge, animations, form behavior, scroll state, navigation, FAQ, and cookies in one file. Even without bundling, you could split into `contact.js`, `navigation.js`, and `cookies.js`, or keep one file but wrap each feature in explicit `init...()` functions.

5. Remove the broad Stylelint disable over time.
   [css/input.css](/home/jiriva/snap-web-site/css/input.css:1) disables `no-descending-specificity` and `no-duplicate-selectors` globally. This is practical during migration, but it can hide real CSS regressions. A good next pass is to reorganize repeated selectors and narrow any disables to specific blocks.

6. Make metadata data-driven.
   [index.njk](/home/jiriva/snap-web-site/index.njk:23) hard-codes canonical and OG URLs while other pages use `business.url`. A small page metadata object per template would keep titles, descriptions, canonical URLs, and OG images consistent.

7. Consider adding CI if this repo is pushed to GitHub.
   The scripts are ready: [package.json](/home/jiriva/snap-web-site/package.json:10) has build/lint/e2e gates. A GitHub Actions workflow for `npm ci`, `npm run format:check`, `npm run lint`, and optionally `npm run test:e2e` would prevent visual and HTML regressions from landing unnoticed.
