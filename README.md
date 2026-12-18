# VERDANT — Web Room Transformation Studio

A browser-first room and nature styling studio built with React, TypeScript, Vite and Three.js. This repository is a standalone front-end MVP; it does not require an account or backend to create and save designs.


https://github.com/user-attachments/assets/c0d3650c-1c72-47ff-91d2-78632b69d81d



## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

Production build and preview:

```bash
npm run build
npm run preview
```

Run domain tests:

```bash
npm test
```

## Included in this MVP

- Responsive landing page, room creation flow and saved-design gallery.
- Room templates for living room, bedroom, balcony and custom dimensions.
- Dimensioned 3D room in metres, editable wall and floor material presets, orbit/pan/zoom.
- Curated 20-piece catalogue spanning floor plants, tabletop plants, planters, stands and decor.
- Procedural Three.js plant and decor geometry. The initial project deliberately uses local procedural models so the editor works without external model hosting.
- Add, select, drag, rotate, duplicate and delete scene objects; numeric position controls; room-bound clamping.
- Undo/redo history, local browser persistence, reopen saved designs and PNG viewport export.
- Runtime WebXR capability detection and a non-AR fallback message.

## Current implementation boundaries

- **Web only:** no native iOS or Android application.
- **Local prototype:** project data is stored in the current browser's `localStorage`; there is no authentication, cloud sync, PostgreSQL API, sharing or object-storage service yet.
- **Procedural assets:** the catalogue models are generated in Three.js. GLB loading and licensed production asset ingestion are not yet connected.
- **AR spike:** the app checks whether the current secure browser context reports `immersive-ar` support. It does not yet start a WebXR session or perform hit-test placement. The 3D editor remains the complete usable path when AR is unavailable.
- **Measurement:** room dimensions are user-entered estimates, not verified scans or measurements.

## Project layout

```text
src/
  components/   Three.js scene canvas and editor UI components
  domain/       Scene types, catalogue and scene validation
  pages/        Landing, create-room, studio and saved-design routes
  renderer/     Procedural Three.js asset builders
  store/        Zustand scene/project state and local persistence
  styles/       Responsive product styling
```

## Main routes

- `/` — landing page
- `/studio/new` — create a room
- `/studio/:projectId` — 3D room studio
- `/designs` — saved projects on this browser/device

## Product decisions

The implementation follows the specification's web-only boundary and keeps the serializable scene document as the source of truth. Renderer objects are transient; saved project data contains room dimensions, material keys, object IDs, asset IDs and transforms in metres. Camera access is not requested on initial load.
