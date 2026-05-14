# Smoke Test: 2026-05-12 Kontakt Page Rebuild

This record covers the rebuilt `/kontakt/` page based on the supplied contact
template reference.

## Automated Checks

- `npm run build`: passed.
- `npm run format:check`: passed.
- `npm run lint`: passed, including generated homepage, services, FAQ, contact,
  and privacy policy pages.
- `curl -I http://localhost:8080/kontakt/`: returned `HTTP/1.1 200 OK` during
  implementation review.

## Manual Browser Checks

Not run in this environment. Before deployment, review `/kontakt/` at 390px,
768px, and 1280px and confirm:

- Header and footer remain consistent with the rest of the site.
- Contact person cards, contact detail cards, reviews, and CTA band do not
  overlap or clip text.
- Phone links are tappable and use the configured number.
- Cookie banner and footer cookie settings remain usable.

## Notes

The automated checks prove that the generated pages build and lint successfully.
They do not replace manual visual review for the contact-page layout across the
target viewports.
