# SNAP Smoke Test Checklist

Run after layout, navigation, contact, cookie, or responsive changes.

## Viewports

- 390px mobile
- 768px tablet
- 1280px desktop

## Checks

- Header navigation opens and closes on mobile.
- Header links route to the homepage, services, FAQ, contact, and privacy pages.
- In-page anchor links scroll to the intended sections without hiding content under
  the sticky header.
- Active navigation state remains understandable on desktop and mobile.
- Back-to-top button appears after scrolling and returns to the top.
- Phone links use the configured number and remain tappable.
- FAQ items expand and collapse.
- Contact page cards show the configured phone, address, and opening hours.
- Contact page CTA buttons open the configured phone link.
- Review cards on the contact page render without clipped or overlapping text.
- Cookie banner appears without saved consent.
- Cookie accept, reject, and settings save actions hide the banner.
- Footer cookie settings link opens the cookie modal.
- Layout has no overlapping text or controls at each viewport.

## Recording Results

Create a dated file such as `smoke-test-YYYY-MM-DD-topic.md` when the change
affects visible layout or user interaction. Include:

- Automated commands run and whether they passed.
- Viewports checked.
- Any browser, device, or environment notes.
- Known gaps, especially manual checks that were not run.
