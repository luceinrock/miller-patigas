# Architecture (Milestone 1)

**Last updated:** Phase 2 (2026-11-28)

## Phase 0 inspection summary

| Item | Finding |
|------|---------|
| Repository | Greenfield; `specs/MILLER_COLOR_CULLER_MILESTONE_1_SPEC.md` is the contract |
| Application | Vue 3.5 + Vite 8 + TypeScript scaffold at repo root (was empty except `specs/`) |
| `package.json` name | `miller-culler` (npm-safe); product title **Miller-Patigas Color Culler** |
| State | Placeholder shell only; no domain layer yet |
| Backend | None |
| Tests | Vitest (`npm test`); Playwright smoke (`npm run test:e2e`, build + preview on :4173) |
| TypeScript | Vue TS config with `noUnusedLocals` / `noUnusedParameters`; enable `strict` in Phase 1 if not already from extended config |

### Commands (verified in Phase 0)

```bash
npm install
npm run dev      # local dev server
npm run build    # vue-tsc -b && vite build
npm run preview  # production preview
```

## Product architecture (planned)

```mermaid
flowchart LR
  subgraph catalog [Fixture catalog]
    H[Principal hues]
    P[Plane definitions]
    Gs[Grayscale definition]
    Gr[Grill definitions]
  end
  subgraph ui [Vue UI]
    W[Hue wheel]
    M[Matrix workspace]
    C[Composables]
  end
  subgraph pure [Pure TypeScript]
    E[Culling engine]
    T[Shared transforms]
  end
  C --> catalog
  W --> C
  M --> C
  C --> E
  E --> T
  M --> T
```

- **Catalog** (`src/data/`): normalized definitions; swatch colors with
  provenance labels.
- **Workspace** (composable + `localStorage`): instance IDs, transforms,
  grill state, overrides (§3.1).
- **Culling** (`src/domain/culling/`): no Vue/DOM; same transform math as
  SVG.

## Target directory layout (from spec §8)

```
docs/research/          # evidence baseline (Phase 0)
src/composables/        # useWorkspace (Phase 4+)
src/components/         # hue-wheel, matrix, grill, palette, …
src/domain/             # types, validation, culling, transforms
src/data/               # catalog fixtures
src/services/           # storage, export
tests/unit/             # Vitest (Phase 1+)
```

## Implementation phases

| Phase | Status |
|-------|--------|
| 0 Inspect + research docs | **Complete** |
| 1 Domain types + fixtures + unit tests | **Complete** |
| 2 Geometry + culling engine | **Complete** |
| 3 Visual workspace (SVG) | **Complete** |
| 4 Interactions + persistence | **Complete** |
| 5 Export + polish | **Complete** |

## Further reading

- Spec: `specs/MILLER_COLOR_CULLER_MILESTONE_1_SPEC.md`
- Sources: `docs/research/source-register.md`
- Facts vs assumptions: `historical-evidence.md`, `assumptions.md`