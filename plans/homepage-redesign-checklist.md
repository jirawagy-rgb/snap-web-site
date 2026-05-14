# Homepage Redesign Checklist

- [x] Create `plans/homepage-redesign-plan.md` with the implementation plan.
- [x] Create `plans/homepage-redesign-checklist.md` with this checklist.
- [x] Map every reference section from `frameworks/Homepage.png` to a SNAP homepage section or
      explicitly omit it because an existing subpage covers it.
- [x] Update `index.njk` without removing required Eleventy front matter, metadata, schema,
      includes, scripts, cookie banner, or floating actions.
- [x] Preserve all contact, FAQ, navigation, and form hooks used by `js/main.js`.
- [x] Update only `css/input.css` for authored styles; do not hand-edit generated `css/site.css`.
- [x] Rebuild generated CSS/site output with `npm run build`.
- [x] Verify formatting with `npm run format:check`.
- [x] Verify linting with `npm run lint`.
- [ ] Review responsive layout at 390px, 768px, and 1280px.
- [ ] Confirm hero CTA, phone links, service links, FAQ teaser link, contact form state, map, cookie
      banner, and mobile nav still work.
- [ ] Record manual results in `smoke-test-2026-05-14-homepage-redesign.md` if browser/responsive
      validation is performed.
