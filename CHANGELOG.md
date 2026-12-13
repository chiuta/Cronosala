# Changelog

## 3.2.6 — 2026-12-13

- PWA: adăugate `manifest.webmanifest`, legătura din `index.html`, `sw.js` (învelișul aplicației se păstrează în memorie; funcționează offline după prima încărcare) și înregistrarea lui; CSP extins cu `manifest-src 'self'`, `worker-src 'self'` și hash-ul scriptului de înregistrare. Pictograma `icon.svg` este extrasă din pictograma SVG deja existentă în pagină (nu e una nouă); lipsesc pictogramele PNG 192/512, deci instalarea pe unele platforme (în special iOS) poate folosi o captură a paginii.

## 3.2.5 — 2026-12-13

- Reparat: scriptul principal era blocat de propriul CSP (hash SHA-256 rămas în urmă după relicențierea Apache-2.0), iar aplicația nu mai pornea; hash-ul a fost recalculat.
- CI: permisiuni minime (`contents: read`), acțiuni fixate pe SHA.
- SEO: `canonical`, Open Graph, Twitter Card, JSON-LD `WebApplication`, `robots.txt` și `sitemap.xml`, `meta referrer`.

## 3.2.4 — 2026-11-30

fff-kit 1.8.2 + fff-texturi 1.2.0: bara de distribuire strânsă implicit pe orice ecran; «Buy Me a Coffee» apare după câteva minute de utilizare activă, fără să acopere alte elemente; contrast garantat (WCAG) pentru textul de pe texturile fractale.

## 3.2.3 — 2026-11-20

- fff-kit 1.8.1: când `localStorage`/`sessionStorage` aruncă sau lipsesc (cookie-uri și date de site blocate, WebView fără stocare, `<iframe sandbox>`), kitul pune în loc o stocare în memorie, iar pagina pornește în loc să se oprească; datele nu se păstrează după închiderea paginii
- fff-kit 1.8.1: ghidajul care mărește controalele mici la 44 px măsoară acum și lățimea corpului paginii și a părintelui, deci un rând de butoane nu mai poate ieși din ecran (grupul rămâne neatins când mărirea l-ar depăși)

## 3.2.2 — 2026-11-17

- Older-browser compatibility (Chrome/Edge 55+, Firefox 52+, Safari 10.1+/iOS 10.3+): kit 1.8.0 brings the compatibility layer (fallbacks for APIs missing in old engines), and JavaScript syntax newer than ES2017 was replaced with equivalent forms where it existed; newer regular expressions and `import()` go through fallbacks. No functional changes intended. Verified with an ES2017 parser and in a simulated old engine, not on real devices.

## 3.2.1 — 2026-11-15

- New: social-sharing buttons (vertical, on the left edge; no external scripts, plain links opened only on click); the magnifier zoom and “fit screen” bar returns to the right edge, vertically centred; fixed overlapping layout at high zoom (panels sized in vh/vw no longer overflow the screen).

## 3.2.0 — 2026-11-15

- New: accessibility on every screen — the “Aa” button (text size, high contrast, no animations, readable text, underlined links, read aloud), a “Back to top” arrow and “Skip to content”; the window always fits the screen; the magnifier zoom and “fit screen” controls now sit on the left edge (fff-kit 1.6.0).

## 3.1.2 — 2026-11-15

- Changed: shared interface kit refreshed — the button inside notifications gets a larger touch target (40 px). No change to the app's own logic or texts.

## 3.1.1 — 2026-11-15

- New: hyper-detailed fractal textures (fff-texturi 1.1.2) — the background and large surfaces (cards, panels, headers, buttons; tabs and dialogs that are hidden at load, once they open) get a locally generated material (WebGL2, no network, no images) that tiles seamlessly; the app keeps its own colours. Turn it off in the "Transparency" dialog or with `?notex=1`.

## 3.1.0 — 2026-11-14

- Interface in 8 languages (ro, en, fr, de, es, it, hu, pt): selector at the bottom of the home screen, language remembered, falls back to the browser language.
- Voice announcements, notifications and dates follow the chosen language.
- New test `tests/i18n.test.mjs` (no Romanian text left in the 7 translated languages); the older suites are pinned to Romanian.

## 3.0.0 — 2026-11-06

- Adopt the fff-kit, `#app-version`, metas, `app.json`.
- Replace `unsafe-inline` in `script-src` with SHA-256 hashes.
- Add kit test suite and axe-core verification (0 violations). Interface remains Romanian only.
