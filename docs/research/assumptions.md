# Assumptions and reconstructions

Deliberate **implementation** and **product** choices. When a choice
later conflicts with a primary source, update fixtures, preserve prior
values in git history, and note the change here with date and source.

## Binding product decisions (spec §3.1)

| ID | Assumption | Evidence status | Rationale |
|----|------------|-----------------|-----------|
| ASM-001 | Grayscale swatches **participate in culling** when the layer is visible | `RECONSTRUCTION` | Product decision; physical device role vs grill overlap not fully specified in transcript |
| ASM-002 | Selecting a hue **auto-adds** one workspace plane instance from the catalog | `MODERN_EXTENSION` | UX; not described verbatim in transcript |
| ASM-003 | At most **one active plane instance per hue** unless a future control says otherwise | `MODERN_EXTENSION` | Avoid duplicate planes on re-select |
| ASM-004 | **Fixture catalog** holds definitions; workspaces store **instance IDs + transforms** only | `MODERN_EXTENSION` | Persistence and normalization |
| ASM-005 | **Vue composables** for client state; **no Pinia** in M1 | `MODERN_EXTENSION` | Repo architecture choice |

## Reconstructions deferred to Phase 1 fixtures

These will be labeled `RECONSTRUCTION` / `GENERATED_PLACEHOLDER` in data:

| ID | Topic | Phase 0 stance |
|----|-------|----------------|
| ASM-010 | 11 hue **labels**, **order**, **angles** on the wheel | Provisional equal-ish spacing is **forbidden** as historical fact; arbitrary configured angles only |
| ASM-011 | **Harmony** rows beyond transcript examples | Only transcript examples may start as `DOCUMENTED`; extras are `RECONSTRUCTION` |
| ASM-012 | **15 swatches** row/column layout per plane | **3×5 grid** (`plane-layout-3x5-v1`), `RECONSTRUCTION` |
| ASM-013 | **Grayscale** chip count and layout | **5-step row** (`grayscale-default-v1`), `RECONSTRUCTION` |
| ASM-014 | **Grill** aperture pattern and initial transform | Explicitly `RECONSTRUCTION` in UI and data |
| ASM-015 | **Intersection rule** for grill vs swatch | Convex polygon overlap (SAT); see `docs/geometry.md` |

## Separations (not assumptions — scope guards)

- **1951 first-generation** behavior only in M1; **1960 New Color Culler**
  geometry and six-plane hex patterns are excluded.
- Screen **HEX/RGB** are presentation aids; never labeled
  `HISTORICAL_MEASURED` without measurement provenance.

## Attribution

Independent digital reconstruction of Edith Jean Blanc Miller's system;
no implication of endorsement by Miller, Desarco Corporation, or rights
holders (see spec §14).