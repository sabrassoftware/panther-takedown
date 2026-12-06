# Panther Takedown 🐾

A small, playable, **mobile-first scholastic wrestling arcade game** for Springboro Wrestling. With appreciation for Lightning Landscaping and creator credit to Sabras Software / Sabras.io.

## Run in VS Code

Requirements: Node.js 20+ (Node 22 recommended).

```bash
npm install
npm run dev
```
Open the local URL shown by Vite. For a phone on the same Wi-Fi, use the network URL displayed by Vite and ensure the computer firewall permits it.

```bash
npm test
npm run build
npm run preview
```

## Gameplay

- **SHOOT** (keyboard **↓**): attempt a takedown in neutral. Successful takedowns score **3**.
- **DEFEND** (keyboard **↑**): sprawl when the rival telegraphs an attack.
- The rival sometimes attacks quickly at the start, and is more likely to attack quickly after escaping. You can still shoot first.
- **ESCAPE** (keyboard **→**): stand up from bottom position to score **1**.
- A successful takedown puts you in top control and triggers an arcade-fast pin opportunity, but the rival may escape for 1 point. If taken down yourself, start an escape within 1.4 seconds; a failed escape results in a pin.
- Highest points after 45 seconds wins; a pin wins immediately.

This is a **simplified arcade interpretation** of American scholastic wrestling, **not** a regulation rules simulation. Timing and the automatic pin transitions are intentionally forgiving for young casual players.

## Project anatomy

- `src/game/MatchScene.ts`: animations, control binding, scoring and opponent behavior.
- `src/game/rules.ts`: pure rules/constants suitable for unit tests.
- `src/game/Shared.ts`: UI widgets and asset helpers.
- `public/assets/art`: standalone consistent PNG arena and wrestler poses used by the game. Blue/red share the same drawing system; SVG source files are also included.
- `public/assets/audio`: WAV effects and MP3 crowd reactions; replace with licensed audio as desired.
- `public/assets/concept-reference.png`: initial AI-generated visual concept (reference only; not used in game).

The in-game graphics are original artwork, not the generated collage. The assets are easy to edit in Inkscape or VS Code. No official team logo or third-party artwork is bundled.

## Art and sound replacement

Keep file names and approximate centers unchanged (`blue-neutral.png`, etc.) when replacing artwork; `MatchScene.ts` sets positions and display dimensions. Replace audio files in kind, keeping their names and formats unchanged.

## Deployment

`npm run build` creates a static `dist/` directory. Upload its contents to a hosting location (for example a `/panther-takedown/` route). If serving under a subpath, set `base: '/panther-takedown/'` in a `vite.config.ts` and keep Phaser asset URLs compatible with the configured base. For this first version, hosting the build at the **site root or separate subdomain** is easiest.

## Validation & known limitations

- Three-button mobile controls and desktop arrow keys are wired.
- No user accounts, networking, or backend.
- No official Springboro or Lightning Landscaping logos are included: request permission and provide the real files when ready.
- Landscape is recommended. Portrait scales down the entire 960x540 canvas; rotation hint is shown.
- No live device testing or real-world playtesting is implied by included tests.
- Audio may remain silent until the browser receives its first user gesture.

## Credits

Inspired by Springboro Wrestling. Supported by Lightning Landscaping. Created by Sabras Software — Sabras.io.

## Immediate standalone preview (no npm required)

The folder additionally includes **`play-now.html` and `play-now.js`**: a dependency-free Canvas implementation of the same basic game using the bundled art and audio. This is an executable starting point while setting up the Phaser version. Serve the project directory over HTTP (ES modules generally do not work correctly from `file://`):

```bash
python -m http.server 8080
```

Open `http://localhost:8080/play-now.html`. The primary Vite/Phaser project is still intended as the long-term development source; this preview is intentionally independent and does **not** share its implementation.

**Validation disclosure:** SVG XML parsing, standalone JavaScript syntax checking, and four basic source-level rule assertions passed in the generation environment. A full Phaser compile (`npm run build`) and automated in-browser interaction testing were **not completed** because npm installation and browser navigation were blocked/timed out in that environment. Please run `npm install`, `npm run build`, and manual browser/mobile tests in VS Code before treating this as production-ready.
