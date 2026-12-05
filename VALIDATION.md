# Independent review / adversarial checklist

Generation checks completed:

- [x] Standalone browser-preview JavaScript parses (`node --check`).
- [x] All 13 SVG images parse as XML.
- [x] Seven WAV files were written.
- [x] Four basic source assertions pass (`node --test`).
- [x] Project folder contains Vite, TypeScript, Phaser, and a no-dependency preview.
- [ ] **Unverified:** `npm install && npm run build` (package install timed out in generation environment).
- [ ] **Unverified:** Chromium interaction screenshot (browser navigation blocked).
- [ ] **Unverified:** actual phone landscape + portrait tests.

## Hostile reviewer / tester priorities

1. Does `npm run build` complete with Phaser 3.90 / TypeScript? Fix any API/type drift.
2. Does `play-now.html` display the title, transition on PLAY, and respond to each of SHOOT, DEFEND, ESCAPE with disabled-state logic?
3. Does the same work in Phaser `npm run dev`?
4. Can an AI win with a single opening SHOOT? Yes: the current fast-pin rule makes the game intentionally easy. Tune so that pins require another input or cumulative control if too trivial.
5. Does sprawl give enough reaction time on mobile? Start at 1.1–1.4 seconds; tune in real playtests.
6. Does holding a button accidentally fire repeated actions? `pointerdown` only, and busy state gates actions.
7. Does resizing or rotation make the controls too small? Landscape is preferred; portrait currently shrinks the canvas.
8. Are official logos bundled? No. Add only with permission.
9. Are audio files the desired quality? Current effects are original synthesized placeholders.
10. Does gameplay represent full NFHS wrestling? No: simplified mini-game, not formal officiating.

## Critical fix before deploying behind a URL prefix

The Phaser scenes currently load art via absolute-root-relative `assets/...` paths and standalone preview via `./public/...` paths. For deployment under `/panther-takedown/`, configure Vite's `base` and also Phaser's asset base URL (e.g. load baseURL from `import.meta.env.BASE_URL`). Deploying under a separate subdomain/root requires no change.
