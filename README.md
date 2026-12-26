# MAISON CENDRÉ — *Fumée d'Or*

> *"A great perfume does not announce your arrival. It lingers in the silence after you leave the room."*  
> — Henri Delacroix, Master Perfumer, Grasse

A cinematic luxury perfume showcase landing page featuring a **real-time pure WebGL SDF raymarched 3D crystal flacon** (zero external 3D dependencies or build steps) alongside bespoke studio campaign imagery.

## Features
- **Interactive 3D WebGL Flacon (`scene3d.js`)** — Drag 360° to orbit thick beveled optical flint crystal, Beer-Lambert cognac-amber liquid with sloshing meniscus, dip-tube, 44-flute blackened-bronze magnetic cap, brushed champagne-gold collar, wet volcanic basalt slate, golden caustic light pool, and volumetric incense smoke wisps.
- **Studio Lighting Moods** — Smooth transitions between *Chiaroscuro*, *Twilight Grasse*, and *Amber Hour*.
- **Camera Angle Presets** — Instant glides to *Hero*, *Crown*, *Profile*, and *Backlight*.
- **Animated Atomizer Spray** — Click **Test Atomizer** to lift the magnetic cap, reveal the brass sprayer nozzle, and trigger a 3D-projected mist burst.
- **Live Bespoke Engraving** — Type up to 12 characters to hot-stamp a custom gold-foil dedication directly onto the 3D bottle plaque.
- **Olfactory Architecture Explorer** — Interactive pyramid tabs for *Top*, *Heart*, and *Base* accords with animated intensity bars.
- **Bespoke Campaign Visuals (`assets/`)** — Four matched studio campaign images (`hero_flacon.jpg`, `macro_ingredients.jpg`, `craft_monolith.jpg`, `mood_atelier.jpg`).

## Run Locally
Zero build step required. Clone the repository and start any static server:

```bash
python -m http.server 4173
```

Then open `http://localhost:4173` in your browser.

*(Alternatives: `npx serve .` or VS Code's Live Server extension.)*

## Files
- `index.html` — Semantic showcase page structure
- `styles.css` — Warm obsidian & brushed champagne-gold Vanilla CSS design system
- `scene3d.js` — Real-time WebGL SDF raymarcher, offscreen-canvas gold-foil label generator & mist overlay
- `app.js` — Lighting/camera state, olfactory tabs, live engraving bridge & allocation modal
- `assets/` — Campaign studio photography
