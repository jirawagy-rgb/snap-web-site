# SNAP Smoke Test Checklist

Run after layout, navigation, form, cookie, or responsive changes.

## Viewports

- 390px mobile
- 768px tablet
- 1280px desktop

## Checks

- Header navigation opens and closes on mobile.
- Header links scroll to `#sluzby`, `#cenik`, `#o-mne`, `#faq`, and `#kontakt`.
- Active navigation state updates while scrolling.
- Back-to-top button appears after scrolling and returns to the top.
- Phone links use the configured number and remain tappable.
- FAQ items expand and collapse.
- Contact form shows validation errors for incomplete input.
- Unconfigured form endpoint shows the fallback phone message.
- Cookie banner appears without saved consent.
- Cookie accept, reject, and settings save actions hide the banner.
- Footer cookie settings link opens the cookie modal.
- Layout has no overlapping text or controls at each viewport.
