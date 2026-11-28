export type EvidenceStatus =
  | 'DOCUMENTED'
  | 'RECONSTRUCTION'
  | 'UNVERIFIED'
  | 'MODERN_EXTENSION'

export type ColorProvenance =
  | 'HISTORICAL_MEASURED'
  | 'RECONSTRUCTED_ESTIMATE'
  | 'USER_DEFINED'
  | 'GENERATED_PLACEHOLDER'

export type HarmonyType =
  | 'NEAR_COMPLEMENT'
  | 'SPLIT_COMPLEMENT'
  | 'TRIAD'
  | 'OTHER'

export interface PrincipalHue {
  id: string
  label: string
  angleDegrees: number
  displayColor: string
  evidenceStatus: EvidenceStatus
  notes?: string
}

export interface HarmonyRelationship {
  id: string
  label: string
  type: HarmonyType
  hueIds: string[]
  evidenceStatus: EvidenceStatus
  sourceNote?: string
}

export interface PlaneSwatch {
  id: string
  planeId: string
  slot: number
  row: number
  column: number
  hex: string
  provenance: ColorProvenance
  evidenceStatus: EvidenceStatus
  notes?: string
}

/** Catalog: one definition per principal hue (stable across workspaces). */
export interface HuePlaneDefinition {
  id: string
  hueId: string
  swatches: PlaneSwatch[]
  evidenceStatus: EvidenceStatus
}

/** Workspace: placement of a catalog plane in the matrix. */
export interface WorkspacePlaneInstance {
  instanceId: string
  planeDefinitionId: string
  x: number
  y: number
  orientationDegrees: number
}

export interface GrayscaleSwatch {
  id: string
  slot: number
  row: number
  column: number
  hex: string
  provenance: ColorProvenance
  evidenceStatus: EvidenceStatus
  notes?: string
}

export interface GrayscaleDefinition {
  id: string
  swatches: GrayscaleSwatch[]
  evidenceStatus: EvidenceStatus
  notes?: string
}

export interface GrillAperture {
  id: string
  x: number
  y: number
  width: number
  height: number
}

export interface GrillDefinition {
  id: string
  apertures: GrillAperture[]
  evidenceStatus: EvidenceStatus
  notes?: string
}

export interface GrillTransform {
  translateX: number
  translateY: number
  rotationDegrees: number
  mirroredX: boolean
  mirroredY: boolean
}

export interface WorkspaceOverrides {
  includedSwatchIds: string[]
  excludedSwatchIds: string[]
}

export interface ColorCullerWorkspace {
  schemaVersion: number
  id: string
  name: string
  /** Wheel selection; must stay consistent with plane instances (§3.1). */
  activeHueIds: string[]
  planeInstances: WorkspacePlaneInstance[]
  grillId: string
  grillTransform: GrillTransform
  grayscaleDefinitionId: string
  grayscaleX: number
  grayscaleY: number
  grayscaleOrientationDegrees: number
  /** 0–1 matrix display opacity; culling still uses full chips when visible. */
  grayscaleOpacity: number
  /**
   * Grayscale insert index in paint order (0 = behind all planes).
   * `-1` means in front of all planes.
   */
  grayscaleStackIndex: number
  grayscaleVisible: boolean
  /** Wider placeholder ramps on hue planes (screen only). */
  richerPlaneColors: boolean
  overrides: WorkspaceOverrides
  createdAt: string
  updatedAt: string
}

export interface PlaneLayoutTemplate {
  id: string
  rows: number
  columns: number
  evidenceStatus: EvidenceStatus
  notes?: string
}

export interface FixtureCatalog {
  schemaVersion: number
  principalHues: PrincipalHue[]
  harmonyRelationships: HarmonyRelationship[]
  planeLayout: PlaneLayoutTemplate
  planeDefinitions: HuePlaneDefinition[]
  grayscaleDefinition: GrayscaleDefinition
  grillDefinitions: GrillDefinition[]
}

/** Saved workspace payload may carry extra keys preserved across schema versions. */
export type PersistedWorkspace = ColorCullerWorkspace & Record<string, unknown>