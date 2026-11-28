export type CulledSwatchSource = 'hue-plane' | 'grayscale'

export type SelectionKind = 'automatic' | 'manual-include'

export interface CulledSwatch {
  swatchId: string
  source: CulledSwatchSource
  selectionKind: SelectionKind
  planeDefinitionId?: string
  planeInstanceId?: string
}

export interface CullingResult {
  automaticSwatchIds: string[]
  culledSwatches: CulledSwatch[]
}