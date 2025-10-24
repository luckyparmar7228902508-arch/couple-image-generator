# Couple Pose Generator

A lightweight, client-side web app to generate paired human poses (two people) with seed-based reproducibility, pose categories, a 2D skeleton renderer, and export options (PNG, JSON, prompt).

## Quick start

- Open `index.html` in your browser. No build step or server needed.
- Click "Randomize" or set a seed; adjust sliders; click "New pose".

## Features

- Seeded generation for reproducible poses
- Pose categories: Any, Romantic, Casual, Dynamic, Dance, Seated, Action
- Adjustable height difference, closeness, and pose complexity
- Mirror and swap options
- Canvas renderer for two color-coded skeletons
- Exports: PNG image, JSON pose data, and a text prompt

## How it works

- Procedural generator creates two skeletons with human-like proportions and applies interaction templates (e.g., holding hands, hug, dance hold, back-to-back, high-five, walking, seated, lift, piggyback).
- Rendering uses HTML5 Canvas; everything is client-side.
- Copyable prompt briefly describes the generated pose for downstream image models.

## File structure

- `index.html`: App layout and controls
- `styles.css`: Styling and layout
- `app.js`: Pose generator, renderer, and UI wiring

## Export formats

- PNG: Screenshot of the canvas
- JSON: Includes options, proportions, interaction type, and per-joint coordinates for both skeletons
- Prompt: One-line textual summary

## Notes

- Coordinates are normalized to the canvas size (0..1 in both axes) for portability across resolutions.
- This is a 2D schematic skeleton meant for pose exploration and as a guide for artists or models.

## License

MIT
