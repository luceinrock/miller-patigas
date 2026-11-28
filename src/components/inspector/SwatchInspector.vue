<script setup lang="ts">
import { computed } from 'vue'
import { useWorkspace } from '../../composables/workspaceContext'
import type { CulledSwatch } from '../../domain/culling/types'
import type { EvidenceStatus, GrayscaleSwatch, PlaneSwatch } from '../../domain/types'
import { hexToHslCss, hexToRgbCss } from '../../domain/color/format'
import { resolveGrayscaleCompositeHex } from '../../domain/grayscale/composite-display'
import { effectivePlaneSwatchHex } from '../../domain/plane/display-hex'
import { copyTextToClipboard } from '../../services/export-service'
import EvidenceBadge from '../evidence/EvidenceBadge.vue'

interface SwatchDetail {
  id: string
  hex: string
  displayHex: string
  underlayHex?: string
  fixtureHex?: string
  provenance: string
  evidenceStatus: EvidenceStatus
  slot?: number
  planeOrLayer: string
  cull?: CulledSwatch
}

defineProps<{
  embedded?: boolean
}>()

const {
  catalog,
  inspectedSwatchId,
  cullingResult,
  workspace,
  excludeSwatch,
  includeSwatchManually,
  clearSwatchOverrides,
  statusMessage,
} = useWorkspace()

function findPlaneSwatch(swatchId: string): PlaneSwatch | undefined {
  for (const plane of catalog.planeDefinitions) {
    const sw = plane.swatches.find((s) => s.id === swatchId)
    if (sw) return sw
  }
  return undefined
}

const detail = computed((): SwatchDetail | null => {
  const id = inspectedSwatchId.value
  if (!id) return null

  const cull = cullingResult.value.culledSwatches.find((s) => s.swatchId === id)

  const planeSw = findPlaneSwatch(id)
  if (planeSw) {
    const plane = catalog.planeDefinitions.find((p) => p.id === planeSw.planeId)
    const hue = plane
      ? catalog.principalHues.find((h) => h.id === plane.hueId)
      : undefined
    const displayHex = plane
      ? effectivePlaneSwatchHex(catalog, workspace, plane.id, planeSw)
      : planeSw.hex
    return {
      id,
      hex: displayHex,
      displayHex,
      provenance: planeSw.provenance,
      evidenceStatus: planeSw.evidenceStatus,
      slot: planeSw.slot,
      planeOrLayer: hue?.label ?? planeSw.planeId,
      cull,
    }
  }

  const gray = catalog.grayscaleDefinition.swatches.find((s) => s.id === id) as
    | GrayscaleSwatch
    | undefined
  if (gray) {
    const composite = resolveGrayscaleCompositeHex(catalog, workspace, id)
    const displayHex = composite?.displayHex ?? gray.hex
    return {
      id,
      hex: displayHex,
      displayHex,
      fixtureHex: gray.hex,
      underlayHex: composite?.underlayHex,
      provenance: gray.provenance,
      evidenceStatus: gray.evidenceStatus,
      slot: gray.slot,
      planeOrLayer: 'Grayscale',
      cull,
    }
  }

  return null
})

const rgb = computed(() =>
  detail.value ? hexToRgbCss(detail.value.displayHex) : null,
)
const hsl = computed(() =>
  detail.value ? hexToHslCss(detail.value.displayHex) : null,
)

const isExcluded = computed(() =>
  detail.value
    ? workspace.overrides.excludedSwatchIds.includes(detail.value.id)
    : false,
)
const isManualInclude = computed(() =>
  detail.value
    ? workspace.overrides.includedSwatchIds.includes(detail.value.id)
    : false,
)

async function copyHex(): Promise<void> {
  if (!detail.value) return
  const ok = await copyTextToClipboard(detail.value.hex)
  statusMessage.value = ok
    ? `Copied ${detail.value.hex}.`
    : 'Clipboard unavailable.'
}
</script>

<template>
  <div class="panel" :class="{ embedded }">
    <h2 v-if="!embedded" class="heading">Inspector</h2>
    <p v-if="!detail" class="empty">Click a matrix chip or palette row.</p>
    <dl v-else class="detail">
      <div><dt>Swatch ID</dt><dd>{{ detail.id }}</dd></div>
      <div><dt>Hue / layer</dt><dd>{{ detail.planeOrLayer }}</dd></div>
      <div v-if="detail.slot != null"><dt>Slot</dt><dd>{{ detail.slot }}</dd></div>
      <div>
        <dt>HEX</dt>
        <dd>
          <code>{{ detail.displayHex }}</code>
          <button type="button" class="inline" @click="copyHex">Copy</button>
        </dd>
      </div>
      <div v-if="detail.fixtureHex && detail.underlayHex">
        <dt>Composite</dt>
        <dd class="composite-note">
          Fixture <code>{{ detail.fixtureHex }}</code> at
          {{ Math.round(workspace.grayscaleOpacity * 100) }}% over
          <code>{{ detail.underlayHex }}</code>
        </dd>
      </div>
      <div v-if="rgb"><dt>RGB</dt><dd>{{ rgb }}</dd></div>
      <div v-if="hsl"><dt>HSL</dt><dd>{{ hsl }}</dd></div>
      <div><dt>Provenance</dt><dd><code>{{ detail.provenance }}</code></dd></div>
      <div>
        <dt>Evidence</dt>
        <dd>
          <EvidenceBadge :status="detail.evidenceStatus" />
        </dd>
      </div>
      <template v-if="detail.cull">
        <div><dt>Cull source</dt><dd>{{ detail.cull.source }}</dd></div>
        <div><dt>Selection</dt><dd>{{ detail.cull.selectionKind }}</dd></div>
      </template>
    </dl>
    <div v-if="detail" class="actions">
      <button
        v-if="detail.cull"
        type="button"
        class="btn"
        @click="excludeSwatch(detail.id)"
      >
        Exclude from palette
      </button>
      <button
        v-else-if="!isManualInclude"
        type="button"
        class="btn primary"
        @click="includeSwatchManually(detail.id)"
      >
        Include manually
      </button>
      <button
        v-if="isExcluded || isManualInclude"
        type="button"
        class="btn"
        @click="clearSwatchOverrides(detail.id)"
      >
        Reset overrides
      </button>
    </div>
  </div>
</template>

<style scoped>
.panel {
  border-top: 1px solid var(--border);
  padding-top: 1rem;
}
.panel.embedded {
  border-top: none;
  padding-top: 0;
}
.heading {
  font-size: 0.95rem;
  margin: 0 0 0.5rem;
  font-weight: 600;
}
.empty {
  margin: 0;
  font-size: 0.8rem;
  color: var(--text);
}
.detail {
  margin: 0;
  font-size: 0.78rem;
}
.detail > div {
  display: grid;
  grid-template-columns: 6.5rem 1fr;
  gap: 0.5rem;
  padding: 0.25rem 0;
  border-top: 1px solid var(--border);
}
.detail > div:first-child {
  border-top: none;
}
dt {
  font-weight: 600;
  color: var(--text);
}
dd {
  margin: 0;
  color: var(--text-h);
}
code {
  font-size: 0.75rem;
}
.inline {
  margin-left: 0.35rem;
  font: inherit;
  font-size: 0.7rem;
  padding: 0.15rem 0.35rem;
  border: 1px solid var(--border);
  border-radius: 3px;
  background: var(--bg);
  cursor: pointer;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 0.65rem;
}
.btn {
  font: inherit;
  font-size: 0.75rem;
  padding: 0.35rem 0.5rem;
  border: 1px solid var(--border);
  border-radius: 3px;
  background: var(--bg);
  cursor: pointer;
}
.btn.primary {
  border-color: var(--cull-accent);
}
</style>