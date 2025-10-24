# Couple Pose Generator

Generate two-person poses with a seedable generator and render them on a canvas. Export as PNG or JSON, or copy a concise text prompt. Everything runs client-side in a single static page.

## Features
- Seedable generation for reproducible results
- Multiple pose categories (hold hands, hug, walk, dance, piggyback, lift, sitting, selfie, back-to-back, random)
- Fine-tuning: variation, closeness, height difference, rotation, scale
- Display controls: bones, joints, labels, silhouette style, mirror partner B
- Export: PNG image, JSON coordinates, copy text prompt
- Keyboard shortcuts: R (randomize), G (generate), S (PNG), J (JSON)

## Quick Start
Open `index.html` in any modern browser.

If you prefer a local server:

```bash
# From the project root
python3 -m http.server 8000
# then open http://localhost:8000 in your browser
```

## Usage
1. Pick a category or choose Random.
2. Enter a seed or click Randomize for a friendly seed.
3. Adjust tuning sliders (variation, closeness, height diff, rotation, scale).
4. Toggle display options (bones/joints/labels/silhouette, mirror B).
5. Click Generate Pose. Use Export to download PNG/JSON or copy the prompt.

## JSON Schema (export)
Exported JSON contains:

```json
{
  "seed": "string",
  "category": "string",
  "ui": { /* current UI values */ },
  "personA": { "head": {"x": 0, "y": 0}, "neck": {"x":0,"y":0}, "...": {} },
  "personB": { "head": {"x": 0, "y": 0}, "neck": {"x":0,"y":0}, "...": {} },
  "meta": { "version": 1, "generator": "couple-pose-generator" }
}
```

Coordinates are in canvas world units with ground at y=0 and up as negative y.

## Development Notes
- All logic is in `app.js`; styles in `styles.css`; markup in `index.html`.
- No build step required; pure HTML/CSS/JS.

## License
MIT
