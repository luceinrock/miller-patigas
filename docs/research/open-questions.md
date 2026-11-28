# Open questions

Living list. When resolved, move the answer to `historical-evidence.md`
or `assumptions.md` with source, date, and confidence; leave a one-line
strikethrough or history note here.

## Historical / primary sources

1. Exact **11 hue names** and **clock order** on the 1950 circle?
2. Exact **angular positions** on the wheel (any intentional asymmetry)?
3. Can a reliable scan of the **1951/1952 Color Culler** establish
   original chip colors (`HISTORICAL_MEASURED`)?
4. Exact **15-position geometry** on each hue plane card?
5. **Grayscale** division count, values, and alignment vs planes?
6. **Grill** aperture dimensions, spacing, pivot, and permitted rotation
   increments on the physical device?
7. Meaning of **"47 combination"** in SRC-VIDEO-G5ZQ transcript?
8. Exact mapping of **wheel symbols/markers** to harmony combinations?
9. Can the **1953 *How to Use the Color Culler*** pamphlet be located
   (SRC-HTU-1953)?
10. Which **1960 patent** features belong only to the second-generation
    device (keep out of M1)?

## Implementation (technical)

11. **Cull intersection**: any pixel overlap vs center-in-aperture vs
    majority coverage? (Phase 2 — affects tests.)
12. **Grill mirror axis**: workspace X/Y vs grill-local? (Phase 2.)
13. **Workspace migration** when `schemaVersion` increments — strict
    reject vs migrate function? (Phase 4.)
14. **Open vs Save**: localStorage slot list only, or import JSON file
    from disk? (Phase 4.)

## Resolved for M1 (see spec §3.1 and `assumptions.md`)

- ~~Does grayscale participate in culling?~~ **Yes**, when visible.
- ~~Hue select then manual add plane?~~ **Auto-add** from catalog.
- ~~Embedded planes in save blob?~~ **Catalog + instance IDs.**