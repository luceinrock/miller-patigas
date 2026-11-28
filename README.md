# Miller-Patigas Color Culler

Independent browser reconstruction of Edith Jean Blanc Miller's
**first-generation Color Culler** (1951). Not a generic palette tool.

- **Specification:** `specs/MILLER_COLOR_CULLER_MILESTONE_1_SPEC.md`
- **Research:** `docs/research/`
- **Architecture:** `docs/architecture.md`

## Requirements

- Node.js 20+ (recommended)
- npm

## Commands

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
npm run preview
npm test
npm run test:e2e   # Playwright smoke (build + preview on :4173)
```

## Evidence discipline

Historical claims are separated from reconstruction choices. Labels:
`DOCUMENTED`, `RECONSTRUCTION`, `UNVERIFIED`, `MODERN_EXTENSION`. See
`docs/research/historical-evidence.md` and `assumptions.md`.

## Status

| Phase | Description |
|-------|-------------|
| 0 | Research baseline + runnable Vue/Vite shell |
| 1 | Domain types, catalog fixtures, Vitest |
| 2 | Geometry, culling engine, `docs/geometry.md` |
| 3 | SVG workbench, hue wheel, matrix, culled palette |
| 4 | Grill/plane/grayscale controls, overrides, localStorage |
| 5 | Export JSON/CSS/PNG, copy HEX, Research/About |
| UX | Drag planes/grill/gray, keyboard nudging, import JSON (**current**) |

## Attribution

Historical system attributed to **Edith Jean Blanc Miller**. This project
is an independent digital reconstruction and does not imply endorsement
by Miller, Desarco Corporation, or any rights holder.