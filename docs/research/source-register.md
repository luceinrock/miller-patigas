# Source register

Catalog of primary and secondary sources for the Miller-Patigas Color Culler
Milestone 1 reconstruction. Status reflects what is **in hand** in this
repository as of Phase 0.

| ID | Citation | Access in project | Status |
|----|----------|-------------------|--------|
| SRC-PAT-265503 | Edith Jean Blanc Miller, "Color Harmony Selection System," US Patent **2,665,503** (filed 1951-07-05; granted 1954-01-12). | Not yet filed under `docs/sources/` | **UNVERIFIED** (cite only; full text not in repo) |
| SRC-PAT-2938281 | Edith Jean Blanc Miller, "Color Harmony Selection Assembly," US Patent **2,938,281** (filed 1954-01-04; granted 1960-05-31). | Not in repo | **Out of M1 scope** (1960 second generation); register for separation only |
| SRC-CO-1950 | Copyright Office deposit — 11-hue color circle design (1950). | Not in repo | **UNVERIFIED** |
| SRC-CC-1951 | *The Color Culler* (1951; rev. 1952). | Not in repo | **UNVERIFIED** |
| SRC-HTU-1953 | *How to Use the Color Culler* (1953). | Not in repo | **UNVERIFIED** |
| SRC-NCC-1960 | *The New Color Culler* (1960). | Not in repo | **Out of M1 scope** |
| SRC-TANSELLE-1967 | G. Thomas Tanselle, "A System of Color Identification for Bibliographical Description," *Studies in Bibliography* 20 (1967). | Not in repo | **UNVERIFIED** (referenced via transcript) |
| SRC-VIDEO-G5ZQ | User-supplied presentation transcript; video https://www.youtube.com/watch?v=g5ZqWKZqNtI | Discussed in `specs/` and `historical-evidence.md`; no timestamped transcript file in repo yet | **PARTIAL** (claims captured in spec §2.1 only) |

## How to use this register

- Tie each `DOCUMENTED` data row in fixtures to a **Source ID** in the
  `sourceNote` / research cross-reference fields (Phase 1+).
- When adding PDFs or scans, store under `docs/sources/` with filename
  `SRC-<ID>.pdf` and update **Status** here.
- Do not treat patents or manuals as ingested until the file is in the
  repo or linked with stable archival URL and access date.

## Evidence labels (shared vocabulary)

See `specs/MILLER_COLOR_CULLER_MILESTONE_1_SPEC.md` §2.3:

`DOCUMENTED` | `RECONSTRUCTION` | `UNVERIFIED` | `MODERN_EXTENSION`

Color provenance (fixtures): `HISTORICAL_MEASURED` |
`RECONSTRUCTED_ESTIMATE` | `USER_DEFINED` | `GENERATED_PLACEHOLDER`