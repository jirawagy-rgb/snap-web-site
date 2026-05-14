# Homepage Redesign Plan

## Summary

Redesign the homepage using `frameworks/Homepage.png` as a structural reference only. Keep the
SNAP visual identity, current Czech content, Inter body typography, Space Grotesk display
typography, existing routes, and all browser JavaScript hooks.

## Key Changes

- Rebuild the homepage flow around the reference: centered hero, compact trust strip, problem
  section, solution section, service teaser cards, owner/about band, proof stats, reviews, FAQ
  teaser, strong final CTA, and contact form section.
- Keep existing data sources where practical: `business`, `services`, `pricing`, and `faq`.
- Preserve existing anchors and hooks: `#sluzby`, `#cenik`, `#o-mne`, `#faq`, `#kontakt`,
  `data-contact-link`, `data-contact-display`, FAQ accordion classes, contact form IDs, floating
  actions, cookie banner, and current scripts.
- Update authored styles in `css/input.css` only. Do not hand-edit generated `css/site.css`.
- Use current project images: `hero-repair-workbench.png`, `service-devices.png`, and
  `jiri-portrait.png`; avoid placeholder image boxes.

## Test Plan

- Run `npm run build`.
- Run `npm run format:check`.
- Run `npm run lint`.
- Review the homepage at 390px, 768px, and 1280px if browser validation is performed.
- Check mobile navigation, hero CTA, phone links, service links, FAQ accordion, contact form state,
  map, cookie banner, and final CTA.

## Assumptions

- The reference is used for structure and conversion rhythm, not for a full white/blue visual clone.
- The homepage remains a teaser page; detailed services stay on `/sluzby/` and the full FAQ stays on
  `/faq/`.
- SNAP's current brand colors, content tone, and local-service positioning remain authoritative.
