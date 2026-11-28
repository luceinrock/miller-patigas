# Miller-Patigas Color Culler --- Milestone 1

## Digital Reconstruction Specification: First-Generation System (1951)

**Purpose:** Implementation-ready project brief for Cursor.\
**Stack:** Vue 3 + Vite + TypeScript.\
**Backend:** None in this milestone.\
**Scope boundary:** First-generation Color Culler only. The 1960 New
Color Culler is future work.

------------------------------------------------------------------------

## 1. Product objective

Build a browser-based interactive reconstruction of Edith Jean Blanc
Miller's first-generation Color Culler. This is not a generic
color-palette generator. Its core model is an 11-hue color circle, hue
planes with 15 variations each, a plane matrix, a grayscale reference
element, and a movable/transformed grill or mask that exposes selected
chips ("culls").

The implementation must separate historical evidence from assumptions.
Where exact physical details are not yet established, use configurable
reconstruction data and visibly label it as provisional. Never silently
replace the 11-hue model with a conventional 12-hue wheel.

## 2. Source basis and evidence discipline

Project references supplied or discussed:

-   Edith Jean Blanc Miller, "Color Harmony Selection System," US Patent
    2,665,503 (filed July 5, 1951; granted January 12, 1954).
-   Edith Jean Blanc Miller, "Color Harmony Selection Assembly," US
    Patent 2,938,281 (filed January 4, 1954; granted May 31, 1960).
-   Copyright Office references supplied for the 11-hue color circle
    design (1950), *The Color Culler* (1951, revised 1952), *How to Use
    the Color Culler* (1953), and *The New Color Culler* (1960).
-   G. Thomas Tanselle, "A System of Color Identification for
    Bibliographical Description," *Studies in Bibliography* 20 (1967),
    discussed in the supplied video transcript.
-   User-supplied transcript of
    https://www.youtube.com/watch?v=g5ZqWKZqNtI.

### 2.1 Details supported by the supplied transcript

-   The color circle uses **11 principal hues**.
-   The presenter describes near-complements rather than exact
    complements, and triads that are not evenly spaced at 120 degrees.
-   Examples of groupings mentioned include red/turquoise/yellow-green
    and red/blue/yellow-green.
-   The first-generation system uses hue planes, each with **15
    variations**.
-   Planes can be arranged in a matrix and can face in the same or
    different orientations.
-   A grayscale element is used in relation to the hue planes.
-   A grill/mask isolates a subset of chips.
-   The patent is described as allowing the grill to be translated,
    mirrored, and rotated to explore different selections.
-   Physical chips are removable, small square chips; the device
    includes storage slots.

### 2.2 Unknowns --- do not invent as historical facts

-   Exact names, order, and angular positions of all 11 hues.
-   Exact original chip color values.
-   Exact geometry/layout of the 15 variations in a plane.
-   Exact grayscale divisions and alignment.
-   Exact grill aperture pattern, spacing, dimensions, pivot, and
    rotation increments.
-   Exact mapping of every symbol/marker to every harmony relationship.
-   Meaning of the transcript's "47 combination" phrase.
-   Miller's precise rationale for every asymmetry or spacing decision.

Do not infer these from generic color theory. In particular, do not
assume 12 equal sectors, 30-degree spacing, 180-degree complements, or
120-degree triads.

### 2.3 Required evidence labels

Use these labels in research docs and data fixtures:

  -----------------------------------------------------------------------
  Label                               Meaning
  ----------------------------------- -----------------------------------
  `DOCUMENTED`                        Directly supported by a patent,
                                      archival record, or supplied
                                      source.

  `RECONSTRUCTION`                    A deliberate implementation choice,
                                      not confirmed as exact.

  `UNVERIFIED`                        Needs further source investigation.

  `MODERN_EXTENSION`                  Contemporary convenience, not
                                      claimed as part of the original
                                      device.
  -----------------------------------------------------------------------

For color values, separately track provenance: `HISTORICAL_MEASURED`,
`RECONSTRUCTED_ESTIMATE`, `USER_DEFINED`, or `GENERATED_PLACEHOLDER`.
Never call a guessed HEX/RGB value historically measured.

## 3. Milestone 1 scope

### Included

1.  Data-driven 11-hue circle.
2.  Explicitly configured harmony relationships.
3.  Hue planes with exactly 15 individually identifiable swatches each.
4.  Matrix/workspace for arranging planes.
5.  Plane orientation controls.
6.  Separate grayscale layer whose swatches **participate in culling**
    when the layer is visible (distinct from hue planes; does not alter
    hue swatch values).
7.  Configurable grill/mask.
8.  Grill translation, mirroring, and rotation.
9.  Deterministic culling engine.
10. Culled palette panel and swatch inspector.
11. Manual include/exclude overrides.
12. Local browser save/load.
13. JSON and CSS variables export; PNG palette export if feasible after
    core functionality.
14. Unit tests and research/assumption documentation.

### Excluded

-   Complete second-generation 1960 system, six-plane hexagonal
    arrangement, or 120-degree plane rotation behavior.
-   Backend, authentication, cloud sync, database.
-   AI recommendations or generic color scoring.
-   Claims that screen RGB/HEX values exactly reproduce historical
    pigments or physical chips.

Keep the 1951 and 1960 systems separate. Do not import later-generation
geometry into this milestone.

### 3.1 Resolved design decisions

These choices are binding for Milestone 1 implementation:

1.  **Grayscale and culling:** The grayscale layer is a separate fixture
    catalog entry with its own swatches. When visible, those swatches use
    the same grill intersection rules as hue-plane swatches and appear in
    the culled palette (labeled as grayscale). Hiding the layer removes
    its swatches from automatic culling.
2.  **Hue selection → workspace:** Selecting a principal hue on the
    11-hue circle **automatically adds** one workspace plane instance for
    that hue (catalog-backed). Deselecting removes that instance from the
    workspace only; fixture data is unchanged. Re-selecting the same hue
    adds a new instance only if no instance for that hue is already
    active (one active instance per hue unless explicitly expanded later).
3.  **Persistence model:** Swatch and plane **definitions** live in a
    read-only fixture catalog (`HuePlaneDefinition`,
    `GrayscaleDefinition`, etc.). Saved workspaces store **instance IDs**
    and transforms (position, orientation), not embedded copies of
    swatches or planes.
4.  **Client state:** **Vue composables** own workspace UI state and
    orchestration. Do not use Pinia in this milestone.

## 4. Main user workflow

1.  Select one or more principal hues from the 11-hue circle (each selection
    auto-adds that hue's plane to the workspace).
2.  Arrange planes in the matrix and adjust their orientations.
3.  Show/position the grayscale layer (culled when visible).
4.  Move, mirror, or rotate the grill.
5.  The culling engine calculates which swatches are exposed (hue planes
    and grayscale when visible).
6.  Show the selected chips in the Culled Palette panel.
7.  Inspect colors, optionally apply manual include/exclude overrides,
    and export.

Manual overrides must remain distinguishable from the grill-generated
result.

## 5. UI requirements

Suggested desktop layout:

``` text
+---------------------------------------------------------------------+
| Color Culler | New | Open | Save | Export | Research / About        |
+--------------------+-------------------------------+----------------+
| 11-Hue Circle      | Plane Matrix / Work Area      | Culled Palette |
|                    |                               |                |
| Harmony choices    | Hue planes                    | Selected chips |
| Hue selection      | Grayscale reference           | Inspector      |
|                    | Grill / mask                  | Export         |
+--------------------+-------------------------------+----------------+
| Status / evidence labels / reconstruction notes                     |
+---------------------------------------------------------------------+
```

Regions:

-   **Hue Circle:** display exactly 11 principal hue records; select and
    highlight hues (selection auto-adds catalog planes); show configured
    harmony relationships.
-   **Plane Matrix:** display active hue planes; allow rearrangement and
    orientation changes.
-   **Grayscale:** independent visible/hideable layer; configurable
    divisions and placement; contributes culled swatches when visible.
-   **Grill:** visible mask with controls for translation, mirroring,
    rotation, and reset.
-   **Culled Palette:** selected swatches, provenance, automatic/manual
    status, remove/restore, copy, export.
-   **Inspector:** swatch ID, hue/plane, slot, HEX/RGB/HSL when
    available, evidence and provenance notes.

On narrow screens, stack sections vertically. Do not make basic
functions desktop-only. Do not communicate evidence status through color
alone; include text.

## 6. Functional specifications

### 6.1 Hue circle

-   Exactly 11 stable hue records.
-   Store label, angle, display color, evidence status, and notes as
    explicit data.
-   Do not calculate positions by dividing the circle into 12 equal
    sectors.
-   Hue IDs must remain stable if labels or angles change.
-   Until exact historical values are confirmed, use provisional fixture
    data and display a reconstruction notice.
-   Selecting a hue adds a workspace plane instance from the catalog;
    deselecting removes the instance. Selection state and active instances
    stay consistent.

### 6.2 Harmony relationships

Represent relationships as data, not as generic color-theory
calculations. Initial types may include `NEAR_COMPLEMENT`,
`SPLIT_COMPLEMENT`, `TRIAD`, and `OTHER`.

Each relationship has an ID, label, type, member hue IDs, evidence
status, and source note. Support multiple relationships of the same type
and asymmetric groupings. Do not assume exact 180-degree or 120-degree
spacing. Enter only examples supported by the source or explicitly mark
other entries as reconstructions. Selecting a relationship highlights
its member hues.

### 6.3 Hue planes

Every plane contains exactly 15 swatch records. Each swatch has a stable
ID, plane ID, slot, position, color value, provenance, evidence status,
and optional note.

-   Make the 15-position geometry configurable.
-   Preserve swatch identity when the plane is moved or rotated.
-   Plane orientation changes displayed positions, not the underlying
    swatch definitions.
-   Plane **definitions** (15 swatches each) live in the fixture catalog.
    Workspace **instances** reference a definition by stable ID and carry
    matrix position and orientation only.
-   Adding/removing a plane instance from the workspace must not delete
    catalog hue or swatch data.

### 6.4 Matrix

-   Multiple planes displayed in a configurable work area.
-   Each plane's workspace position and orientation stored
    independently.
-   Different planes may have different orientations.
-   Keep plane identity and swatch identity stable through
    rearrangement.

### 6.5 Grayscale element

Implement as an independent layer backed by a `GrayscaleDefinition` in the
fixture catalog. It must not silently alter hue swatch values. Its
divisions, geometry, and alignment are configurable. It can be shown/hidden
and its position/orientation state is saved. When **visible**, grayscale
swatches are included in the culling pipeline and culled palette (with clear
grayscale labeling). When **hidden**, they are excluded from automatic
culling. Mark provisional geometry `RECONSTRUCTION`.

### 6.6 Grill/mask

-   Aperture pattern is data-driven and configurable.
-   Translate horizontally/vertically.
-   Mirror across a configurable axis.
-   Rotate by configurable angle/increments.
-   Calculate exposed swatches.
-   Reset to configured initial transform.
-   Show current transform values.

The exact historical aperture pattern is currently unverified. The
initial pattern must be explicitly labeled a reconstruction.

### 6.7 Culling engine

Implement as pure TypeScript functions independent of Vue, composables,
DOM, canvas, and browser APIs.

Conceptual pipeline:

``` text
Fixture catalog (hue plane definitions, optional grayscale definition)
  -> active workspace instances + grayscale layer state
  -> swatch workspace coordinates (hue + grayscale when visible)
  -> grill aperture geometry
  -> grill transform
  -> aperture/swatch intersection
  -> unique automatic selection
  -> manual include/exclude overrides
  -> final culled palette
```

Requirements:

-   Same inputs always produce same output.
-   Preserve original swatch and plane IDs.
-   No duplicate swatches, even with overlapping apertures.
-   Empty/out-of-bounds positions handled safely.
-   Store manual overrides separately from automatic selection.
-   Use one shared transform implementation for SVG rendering and
    culling calculations. Do not create separate visual and logical
    transform math.

### 6.8 Color values and palette

Show HEX, RGB, and HSL when available. Display hue/plane, slot,
provenance, evidence status, and whether selection is automatic or
manual. Support copy HEX, remove/exclude, and restore.

Do not claim provisional screen colors reproduce historical pigments,
inks, or physical chips.

### 6.9 Persistence and export

For this milestone use browser local storage only.

-   Create, name, save, load, and reset a workspace.
-   Store a schema version.
-   Validate loaded state.
-   Handle malformed or old data safely.
-   Do not silently discard unknown fields during migration.

Exports: - JSON workspace + selected palette. - CSS custom properties
for selected colors. - Copy one HEX or all selected HEX values. - PNG
palette export is optional after the core engine is reliable.

## 7. Suggested TypeScript domain model

Adapt names to the repository, but preserve the concepts and invariants.

``` ts
export type EvidenceStatus =
  | "DOCUMENTED" | "RECONSTRUCTION" | "UNVERIFIED" | "MODERN_EXTENSION";

export type ColorProvenance =
  | "HISTORICAL_MEASURED" | "RECONSTRUCTED_ESTIMATE"
  | "USER_DEFINED" | "GENERATED_PLACEHOLDER";

export type HarmonyType =
  | "NEAR_COMPLEMENT" | "SPLIT_COMPLEMENT" | "TRIAD" | "OTHER";

export interface PrincipalHue {
  id: string;
  label: string;
  angleDegrees: number;
  displayColor: string;
  evidenceStatus: EvidenceStatus;
  notes?: string;
}

export interface HarmonyRelationship {
  id: string;
  label: string;
  type: HarmonyType;
  hueIds: string[];
  evidenceStatus: EvidenceStatus;
  sourceNote?: string;
}

export interface PlaneSwatch {
  id: string;
  planeId: string;
  slot: number;
  row: number;
  column: number;
  hex: string;
  provenance: ColorProvenance;
  evidenceStatus: EvidenceStatus;
  notes?: string;
}

/** Catalog: one definition per principal hue (stable across workspaces). */
export interface HuePlaneDefinition {
  id: string;
  hueId: string;
  swatches: PlaneSwatch[];
  evidenceStatus: EvidenceStatus;
}

/** Workspace: placement of a catalog plane in the matrix. */
export interface WorkspacePlaneInstance {
  instanceId: string;
  planeDefinitionId: string;
  x: number;
  y: number;
  orientationDegrees: number;
}

export interface GrayscaleSwatch {
  id: string;
  slot: number;
  row: number;
  column: number;
  hex: string;
  provenance: ColorProvenance;
  evidenceStatus: EvidenceStatus;
  notes?: string;
}

export interface GrayscaleDefinition {
  id: string;
  swatches: GrayscaleSwatch[];
  evidenceStatus: EvidenceStatus;
  notes?: string;
}

export interface GrillAperture {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface GrillDefinition {
  id: string;
  apertures: GrillAperture[];
  evidenceStatus: EvidenceStatus;
  notes?: string;
}

export interface GrillTransform {
  translateX: number;
  translateY: number;
  rotationDegrees: number;
  mirroredX: boolean;
  mirroredY: boolean;
}

export interface WorkspaceOverrides {
  includedSwatchIds: string[];
  excludedSwatchIds: string[];
}

export interface ColorCullerWorkspace {
  schemaVersion: number;
  id: string;
  name: string;
  /** Wheel selection; must stay consistent with plane instances (§3.1). */
  activeHueIds: string[];
  planeInstances: WorkspacePlaneInstance[];
  grillId: string;
  grillTransform: GrillTransform;
  grayscaleDefinitionId: string;
  grayscaleX: number;
  grayscaleY: number;
  grayscaleOrientationDegrees: number;
  grayscaleVisible: boolean;
  overrides: WorkspaceOverrides;
  createdAt: string;
  updatedAt: string;
}
```

Keep principal hues, plane definitions, grayscale, and grill definitions in
a **fixture catalog** (normalized, versioned with the app). Workspaces store
only IDs and instance transforms. Resolve catalog IDs when loading; reject
or surface errors for unknown IDs. Add validation at the boundary where
fixtures and saved workspaces enter the domain layer.

## 8. Architecture and project structure

Recommended stack:

-   Vue 3 + Vite.
-   TypeScript strict mode.
-   **Vue composables** for workspace state and UI orchestration (no Pinia
    in Milestone 1).
-   Vitest for unit tests.
-   Playwright for a small set of browser-level tests.
-   SVG for hue wheel, planes, grayscale, and grill.
-   CSS Grid/Flexbox for layout.
-   Local storage for persistence.

Suggested structure:

``` text
docs/
  research/
    source-register.md
    historical-evidence.md
    assumptions.md
    open-questions.md
  architecture.md
  milestone-1-acceptance.md
src/
  components/
    hue-wheel/
    hue-plane/
    plane-matrix/
    grayscale/
    grill/
    culled-palette/
    color-inspector/
  domain/
    hue/
    harmony/
    plane/
    grill/
    culling/
    color/
  composables/
    use-workspace.ts
  data/
    catalog.ts
    principal-hues.ts
    harmony-relationships.ts
    plane-definitions.ts
    grayscale-definitions.ts
    grill-definitions.ts
  services/
    workspace-storage.ts
    export-service.ts
  views/
  types/
tests/
  unit/
  e2e/
```

Adapt this to an existing repository; inspect before editing and never
overwrite project files blindly.

## 9. Implementation phases

### Phase 0 --- Inspect and document

Inspect repo structure, framework, scripts, dependencies, and
conventions. Create/update source register, evidence, assumptions, and
open questions. Record facts separately from interpretations.

**Exit:** Existing app remains runnable; research baseline is
documented.

### Phase 1 --- Domain types and fixtures

Define types and validation. Add exactly 11 hue records, explicit
relationship records, 15 swatches per plane, and configurable
provisional grayscale/grill fixtures. Mark placeholder values
accurately. Add invariant tests.

**Exit:** Tests prove 11 hues, unique IDs, valid references, and 15
swatches per plane.

### Phase 2 --- Geometry and culling engine

Implement pure functions for plane orientation, coordinate conversion,
grill translation, mirroring, rotation, aperture intersection, unique
selection, and manual overrides. Document coordinate conventions.

**Exit:** Deterministic geometry and culling tests pass.

### Phase 3 --- Visual workspace

Build shell, hue circle, harmony highlighting, planes, matrix, grayscale
layer, and grill. SVG should be driven by the same domain state and
transforms as the culling engine.

**Exit:** Visual representation and computed selection remain aligned.

### Phase 4 --- Interactions and persistence

Add/remove planes, arrange and orient them, transform grill, update
selection live, apply manual overrides, save/load/reset workspaces.

**Exit:** User can complete a selection workflow and restore it after
reload.

### Phase 5 --- Export and polish

Add JSON/CSS exports, copy actions, optional PNG export, keyboard
accessibility, responsive layout, help text, and visible
evidence/provenance labels.

**Exit:** User can export a palette and understand which data is
provisional.

## 10. Acceptance criteria

Milestone 1 is complete when:

1.  App runs locally with documented commands.
2.  Exactly 11 principal hues are configured.
3.  No 12-hue/equal-sector assumption is embedded in logic.
4.  Harmony groupings are explicit data and may be asymmetric.
5.  Every hue plane has exactly 15 identifiable swatches.
6.  Plane transforms preserve swatch identity.
7.  Multiple planes can be arranged in the matrix.
8.  Grayscale is a separate configurable layer and culled when visible.
9.  Grill supports translation, mirroring, and rotation.
10. Visual and logical transforms share the same implementation.
11. Culling updates deterministically.
12. Duplicate selected swatches are impossible.
13. Manual overrides remain distinct from automatic selection.
14. Every color value has provenance.
15. Placeholder colors are never presented as historical measurements.
16. Workspaces save/load locally with schema versioning (instances + IDs,
    not embedded plane swatches).
17. JSON and CSS exports work.
18. Unit tests cover core data and geometry.
19. Open historical questions are documented.
20. UI clearly identifies reconstruction where evidence is incomplete.

## 11. Minimum test plan

**Data:** exactly 11 hues; unique hue IDs; relationships reference valid
hues; 15 swatches per plane; unique swatch IDs; valid plane references;
correct provenance labels.

**Geometry:** identity transform; translation; horizontal/vertical
mirror; rotation under documented coordinate convention;
empty/out-of-bounds apertures; overlapping apertures; plane orientation
preserves identity; grayscale swatches included in cull when visible and
excluded when hidden; deterministic output.

**Overrides/storage:** manual exclusion; manual inclusion; reset;
save/load round trip; malformed saved data; schema version and
migration.

**UI smoke tests:** app loads; select hue (plane auto-appears); transform
grill; palette updates (hue + grayscale when visible); save/reload; JSON/CSS
export.

## 12. Research questions to keep open

Create `docs/research/open-questions.md` and track:

1.  Exact 11 hue names and order?
2.  Exact angular positions?
3.  Can a reliable scan of the 1951/1952 Color Culler establish original
    chip colors?
4.  Exact 15-position plane geometry?
5.  Number and alignment of grayscale divisions?
6.  Grill aperture dimensions and spacing?
7.  Permitted rotations and physical pivot?
8.  Meaning of "47 combination" in the transcript?
9.  Exact mapping of wheel symbols to harmony combinations?
10. Can the 1953 *How to Use the Color Culler* pamphlet be located?
11. Which features in the 1960 patent belong only to the
    second-generation device?

**Resolved for M1 (see §3.1):** grayscale swatches are culled when the
layer is visible; hue selection auto-adds catalog-backed plane instances;
workspaces persist instance IDs against the fixture catalog.

For each resolved question, record the source, date/accession or page
where possible, and confidence. Preserve the history of assumptions when
replacing provisional data.

## 13. Visual design guidance

Aim for an archival instrument/workbench feel, not a generic gradient
palette tool. Make the 11-part structure obvious; use crisp chip
boundaries; keep grill visibly distinct; expose transformation values;
make chips easy to compare; avoid decorative gradients that obscure the
colors. Use labels as well as color to communicate evidence status.

## 14. Attribution and rights

Attribute the historical system to **Edith Jean Blanc Miller**. Describe
the app as an independent digital reconstruction; do not imply
endorsement by Miller, Desarco Corporation, or any rights holder. Do not
reproduce archival scans or manual pages without permission or a clear
legal basis. Make clear that screen colors may not match historical
physical chips.

## 15. Cursor starter prompt

Paste this as the first Cursor task:

> Read this specification completely. First inspect the existing
> repository, framework, scripts, dependencies, and conventions. Do not
> overwrite existing work. Report a concise plan before editing.
>
> Implement **Phase 0 and Phase 1 only** using Vue 3, Vite, and strict
> TypeScript unless the repository already has a compatible setup. No
> backend.
>
> Historical constraints: exactly 11 principal hues; do not assume equal
> 30-degree spacing; do not assume triads are 120 degrees apart or
> complements 180 degrees apart; each hue plane has exactly 15 swatches;
> keep the 1951 first-generation system separate from the 1960
> second-generation system. Unknowns must be marked `RECONSTRUCTION` or
> `UNVERIFIED`. Never label placeholder HEX/RGB values as historical
> measurements.
>
> Create/update `docs/research/source-register.md`,
> `historical-evidence.md`, `assumptions.md`, and `open-questions.md`.
> Define domain types and a fixture catalog (11 hues, harmony
> relationships, plane definitions with 15 swatches each, grayscale
> definition, grill). Workspaces use instance IDs only (§3.1). Use Vue
> composables, not Pinia. Add tests for data invariants. Ensure the app
> runs and tests pass.
>
> Do not build the complete UI or invent exact historical geometry in
> this task. At the end, report files changed, assumptions made, tests
> run, and unresolved questions. Stop for review before Phase 2.

## 16. Suggested commands for a new project

Only use these if starting from an empty directory:

``` bash
# From the repository root (e.g. miller_culler):
npm create vite@latest . -- --template vue-ts
npm install
npm install -D vitest @vue/test-utils jsdom
```

Add browser tests later:

``` bash
npm install -D @playwright/test
```

Suggested scripts (merge into an existing package file rather than
replacing it):

``` json
{
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

## 17. Definition of done

A user can open the app, select hues from the 11-hue circle (planes
auto-added from the catalog), arrange their 15-swatch planes and optional
grayscale layer, manipulate the grill, see the cull update,
inspect and manually adjust selected chips, save the workspace locally,
and export the palette.

The application must make historical uncertainty transparent.
Reconstruct faithfully where evidence permits; make every uncertain
detail configurable and visibly provisional.
