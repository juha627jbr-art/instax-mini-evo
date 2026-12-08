# instax mini Evo Experience

A static interactive product experience built with HTML, CSS, and vanilla JavaScript.

## Run locally

Camera access requires a secure browser context. Start the included local preview server with Node.js:

```bash
node preview-server.mjs
```

Then open <http://127.0.0.1:8000/> and allow camera access when prompted. No install or build step is required.

Hand tracking loads MediaPipe from public CDNs, so an internet connection is needed for gesture controls. The camera preview and photo capture run in the browser; the project does not upload captured images.

## Project structure

- `index.html` — page structure and content
- `style.css` — responsive layout, transitions, and visual styling
- `script.js` — camera preview, gesture controls, effects, scrolling, and photo/frame interactions
- `public/images/` — camera cutouts, detail images, city background, rotation frames, and Polaroid frame assets
- `public/videos/` — camera rotation and exploded-view video assets
- `preview-server.mjs` — small static server for local preview

## Handoff package

The handoff ZIP contains the source files and all referenced assets under `public/`. It excludes Git history, backups, and previous export archives. Unzip the folder, open a terminal in the project folder, and run the local preview command above.

## Notes

- Camera permission is required for live preview and capture. Captured images are processed in the browser.
- After choosing a frame and drawing, select **Print Your Moment**. Scroll through the final camera reveal to download the completed Polaroid as a PNG.
- The site references assets with relative paths under `public/`; keep that folder alongside the three root web files.
- Historical backups and exported ZIP handoffs are intentionally excluded from the GitHub source tree.
