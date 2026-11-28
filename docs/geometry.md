# Workspace geometry conventions (Phase 2)

Shared by the **culling engine** and future **SVG** rendering. Angles are
**positive degrees clockwise on screen** (+X right, +Y down), matching SVG
`rotate(θ)`.

## Workspace axes

| Axis | Direction |
|------|-----------|
| Origin | Top-left of the plane matrix work area |
| +X | Right |
| +Y | Down |

All positions are in **logical pixels** (same numbers in SVG user units).

## Chip layout

| Constant | Value | Status |
|----------|-------|--------|
| `chipSize` | 28 | `RECONSTRUCTION` |
| `chipGap` | 4 | `RECONSTRUCTION` |

For a plane or grayscale row/column grid:

- Local top-left of slot `(row, column)`:
  - `x = column × (chipSize + chipGap)`
  - `y = row × (chipSize + chipGap)`
- Each chip is a square `chipSize × chipSize` axis-aligned in **local**
  space before rotation.

## Plane instance transform

Order applied to a local point `(lx, ly)`:

1. Rotate clockwise by `orientationDegrees` about local `(0, 0)` (top-left
   of the plane grid).
2. Translate by workspace `(instance.x, instance.y)`.

Swatch identity (`swatchId`, slot, plane definition) is unchanged by
orientation; only workspace coordinates move.

## Grayscale layer transform

Same rotation/translation pattern using `grayscaleX`, `grayscaleY`, and
`grayscaleOrientationDegrees`. When `grayscaleVisible` is `false`, grayscale
swatches are **omitted** from culling input.

## Grill transform

Pivot: **center of the axis-aligned bounding box** of all apertures in the
active `GrillDefinition` (in grill-local space).

Order for a grill-local point relative to pivot:

1. Mirror: if `mirroredX`, negate local X; if `mirroredY`, negate local Y.
2. Rotate clockwise by `rotationDegrees` about the pivot.
3. Translate by `(translateX, translateY)` (applied after mirroring and
   rotation, shifting the whole grill in workspace space — pivot point moves
   with the grill).

Each aperture is a rectangle in grill-local coordinates; its four corners
are transformed to workspace polygons.

## Cull intersection rule

**Overlap intersection (M1):** a swatch is automatically selected if **any**
part of its workspace polygon overlaps an aperture workspace polygon (SAT
for convex polygons; equivalent to positive overlap area for rectangles).

Out-of-bounds or fully disjoint geometry yields no selection for that pair;
no errors.

## Overrides

After automatic selection:

1. Remove every `excludedSwatchIds` from the set.
2. Add every `includedSwatchIds` (even if not automatic).
3. Final list has unique `swatchId`s; `manual-include` items are tagged
   separately from automatic picks.

## Module map

| Module | Role |
|--------|------|
| `src/domain/geometry/constants.ts` | `chipSize`, `chipGap` |
| `src/domain/geometry/transform.ts` | Point rotation, plane/grill transforms |
| `src/domain/geometry/polygon.ts` | Convex polygon SAT intersection |
| `src/domain/plane/workspace.ts` | Local chip → world polygons |
| `src/domain/grill/workspace.ts` | Aperture → world polygons |
| `src/domain/culling/engine.ts` | Full pipeline |
| `src/domain/geometry/svg.ts` | SVG `transform` strings from same math |