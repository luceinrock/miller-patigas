import type { HarmonyRelationship } from '../domain/types'

export const harmonyRelationships: HarmonyRelationship[] = [
  {
    id: 'harmony-triad-red-turquoise-yellow-green',
    label: 'Red · turquoise · yellow-green',
    type: 'TRIAD',
    hueIds: ['hue-red', 'hue-turquoise', 'hue-yellow-green'],
    evidenceStatus: 'DOCUMENTED',
    sourceNote: 'SRC-VIDEO-G5ZQ (transcript summary, spec §2.1)',
  },
  {
    id: 'harmony-triad-red-blue-yellow-green',
    label: 'Red · blue · yellow-green',
    type: 'TRIAD',
    hueIds: ['hue-red', 'hue-blue', 'hue-yellow-green'],
    evidenceStatus: 'DOCUMENTED',
    sourceNote: 'SRC-VIDEO-G5ZQ (transcript summary, spec §2.1)',
  },
  {
    id: 'harmony-near-red-turquoise',
    label: 'Red / turquoise (near-complement, provisional)',
    type: 'NEAR_COMPLEMENT',
    hueIds: ['hue-red', 'hue-turquoise'],
    evidenceStatus: 'RECONSTRUCTION',
    sourceNote:
      'Transcript discusses near-complements generally; this pair is not a direct quoted example.',
  },
]