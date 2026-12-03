# Contributing

Thanks for helping! PainCast is intentionally build-free: plain HTML, CSS and classic `<script>` files, no bundler.

- Run locally: `npx serve .` (or `npm start`) and open the printed URL. A static server is needed for the service worker; opening `index.html` directly also works, minus offline support.
- Tests: `node --test` (Node 18+). Scoring and escaping logic must stay covered.
- Shipping a change to a cached file? Bump `CACHE` in `sw.js`.
- Render user-provided text with `esc()` or `textContent`, never raw into `innerHTML`.
- Changes to scoring: include a source and update `docs/SCORING.md` and the tests.
- No tracking, no third-party requests added without discussion; see `PRIVACY.md`.
