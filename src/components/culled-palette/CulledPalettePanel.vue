<script setup lang="ts">
import { contrastTargetCount } from '../../domain/color/contrast-filter'
import { useWorkspace } from '../../composables/workspaceContext'
import { useCulledDisplayPaletteInject } from '../../composables/useCulledDisplayPalette'
import { useMobileWorkbench } from '../../composables/useMobileWorkbench'

const { mobile } = useMobileWorkbench()

const {
  compactView,
  hslFilter,
  contrastPercent,
  paletteRows,
  culledTotal,
  hslFilteredTotal,
  displayAdjustActive,
  contrastActive,
  displayHexForRow,
  grayscaleCompositeMeta,
  resetDisplayAdjustments,
  clampSaturation,
  clampLightness,
  copyAllHex,
  copyPaletteImage,
  copyOneHex,
  rowAriaLabel,
} = useCulledDisplayPaletteInject()

const { inspectSwatch, inspectedSwatchId, excludeSwatch } = useWorkspace()
</script>

<template>
  <div class="panel">
    <div class="head-row">
      <h2 class="heading">Culled palette</h2>
      <div class="tools">
        <button
          type="button"
          class="toggle-view"
          :aria-pressed="compactView"
          :title="compactView ? 'Show details' : 'Show colors only'"
          @click="compactView = !compactView"
        >
          {{ compactView ? 'Details' : 'Compact' }}
        </button>
        <button
          type="button"
          class="copy-all"
          :disabled="!paletteRows.length"
          @click="copyAllHex"
        >
          Copy HEX
        </button>
        <button
          type="button"
          class="copy-all"
          :disabled="!paletteRows.length"
          @click="copyPaletteImage"
        >
          Copy image
        </button>
      </div>
    </div>
    <p v-if="!culledTotal" class="empty">
      Select hues and adjust the grill. Manual includes appear with
      <span class="tag">manual-include</span>.
    </p>
    <details v-else class="filter-fold" :open="!mobile">
      <summary class="filter-summary">
        Filters &amp; contrast
        <span v-if="displayAdjustActive" class="filter-active-tag">active</span>
      </summary>
      <fieldset class="hsl-filter">
      <legend class="filter-legend visually-hidden">Culled display</legend>
      <div class="filter-head">
        <span class="filter-count">
          {{ paletteRows.length }} / {{ hslFilteredTotal }}
          <span v-if="culledTotal !== hslFilteredTotal" class="filter-orig">
            ({{ culledTotal }} culled)
          </span>
        </span>
        <button
          v-if="displayAdjustActive"
          type="button"
          class="reset-filter"
          @click="resetDisplayAdjustments"
        >
          Reset filters
        </button>
      </div>
      <label class="contrast-row">
        <span class="range-label">
          Contrast filter {{ contrastPercent }}%
          <span v-if="contrastActive" class="contrast-hint">
            → keep {{ contrastTargetCount(hslFilteredTotal, contrastPercent) }}
          </span>
        </span>
        <input
          v-model.number="contrastPercent"
          class="range-input contrast-slider"
          type="range"
          min="0"
          max="100"
          step="1"
          aria-label="Culled palette contrast"
        />
      </label>
      <div class="range-row">
        <span class="range-label">Hue</span>
        <div class="range-sliders">
          <input
            v-model.number="hslFilter.hMin"
            class="range-input"
            type="range"
            min="0"
            max="360"
            aria-label="Minimum hue"
          />
          <input
            v-model.number="hslFilter.hMax"
            class="range-input"
            type="range"
            min="0"
            max="360"
            aria-label="Maximum hue"
          />
        </div>
        <span class="range-val">{{ hslFilter.hMin }}° – {{ hslFilter.hMax }}°</span>
      </div>
      <div class="range-row">
        <span class="range-label">Sat</span>
        <div class="range-sliders">
          <input
            v-model.number="hslFilter.sMin"
            class="range-input"
            type="range"
            min="0"
            max="100"
            aria-label="Minimum saturation"
            @input="clampSaturation"
          />
          <input
            v-model.number="hslFilter.sMax"
            class="range-input"
            type="range"
            min="0"
            max="100"
            aria-label="Maximum saturation"
            @input="clampSaturation"
          />
        </div>
        <span class="range-val">{{ hslFilter.sMin }}% – {{ hslFilter.sMax }}%</span>
      </div>
      <div class="range-row">
        <span class="range-label">Light</span>
        <div class="range-sliders">
          <input
            v-model.number="hslFilter.lMin"
            class="range-input"
            type="range"
            min="0"
            max="100"
            aria-label="Minimum lightness"
            @input="clampLightness"
          />
          <input
            v-model.number="hslFilter.lMax"
            class="range-input"
            type="range"
            min="0"
            max="100"
            aria-label="Maximum lightness"
            @input="clampLightness"
          />
        </div>
        <span class="range-val">{{ hslFilter.lMin }}% – {{ hslFilter.lMax }}%</span>
      </div>
    </fieldset>
    </details>
    <p v-if="culledTotal && !paletteRows.length" class="empty filter-empty">
      No colors match the HSL or contrast filters. Widen the sliders or reset.
    </p>
    <div v-else-if="paletteRows.length" class="chip-area">
      <div
        v-if="compactView"
        class="compact-grid"
        role="list"
        aria-label="Culled colors, compact view"
      >
        <button
          v-for="row in paletteRows"
          :key="row.color.swatchId"
          type="button"
          role="listitem"
          class="compact-chip"
          :class="{
            active: inspectedSwatchId === row.color.swatchId,
            manual: row.cull.selectionKind === 'manual-include',
          }"
          :style="{ backgroundColor: displayHexForRow(row) }"
          :aria-label="rowAriaLabel(row)"
          :title="displayHexForRow(row)"
          @click="inspectSwatch(row.color.swatchId)"
        />
      </div>
      <ul v-else class="swatch-list">
        <li v-for="row in paletteRows" :key="row.color.swatchId" class="row">
          <button
            type="button"
            class="swatch-btn"
            :class="{
              active: inspectedSwatchId === row.color.swatchId,
              manual: row.cull.selectionKind === 'manual-include',
            }"
            :aria-label="rowAriaLabel(row)"
            @click="inspectSwatch(row.color.swatchId)"
          >
            <span
              class="color-chip"
              :style="{ backgroundColor: displayHexForRow(row) }"
              aria-hidden="true"
            />
            <span class="text-block">
              <span class="hex-line">
                <code class="hex-val">{{ displayHexForRow(row) }}</code>
                <span
                  v-if="grayscaleCompositeMeta(row)?.composed"
                  class="secondary"
                >fixture {{ row.color.hex }}</span>
              </span>
              <span class="id">{{ row.color.swatchId }}</span>
              <span class="tags">
                <span class="tag">{{ row.cull.source }}</span>
                <span class="tag">{{ row.cull.selectionKind }}</span>
                <span class="tag prov">{{ row.color.provenance }}</span>
                <span
                  v-if="grayscaleCompositeMeta(row)?.composed"
                  class="tag opacity-tag"
                >over {{ grayscaleCompositeMeta(row)!.underlayHex }}</span>
              </span>
            </span>
          </button>
          <button
            type="button"
            class="icon-btn"
            title="Copy HEX"
            @click.stop="copyOneHex(displayHexForRow(row))"
          >
            #
          </button>
          <button
            type="button"
            class="icon-btn"
            title="Exclude from palette"
            @click="excludeSwatch(row.color.swatchId)"
          >
            −
          </button>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.panel {
  margin: 0;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.chip-area {
  flex: 1;
  min-height: 0;
  overflow: auto;
  -webkit-overflow-scrolling: touch;
}
.head-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}
.tools {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  justify-content: flex-end;
}
.toggle-view {
  font: inherit;
  font-size: 0.68rem;
  padding: 0.25rem 0.4rem;
  border: 1px solid var(--border);
  border-radius: 3px;
  background: var(--bg);
  cursor: pointer;
  color: var(--text-h);
}
.toggle-view[aria-pressed='true'] {
  border-color: var(--cull-accent);
  background: rgba(45, 106, 79, 0.08);
}
.compact-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  padding: 0.15rem;
}
.compact-chip {
  width: 2.25rem;
  height: 2.25rem;
  padding: 0;
  border: 1px solid var(--border);
  border-radius: 4px;
  cursor: pointer;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.06);
}
.compact-chip:hover {
  outline: 2px solid var(--text);
  outline-offset: 1px;
}
.compact-chip.active {
  outline: 2px solid var(--cull-accent);
  outline-offset: 1px;
}
.compact-chip.manual {
  border-style: dashed;
  border-width: 2px;
}
.heading {
  font-size: 0.95rem;
  margin: 0;
  font-weight: 600;
}
.copy-all {
  font: inherit;
  font-size: 0.68rem;
  padding: 0.25rem 0.4rem;
  border: 1px solid var(--border);
  border-radius: 3px;
  background: var(--bg);
  cursor: pointer;
}
.copy-all:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.filter-fold {
  margin: 0 0 0.45rem;
  border: 1px solid var(--border);
  border-radius: 4px;
  padding: 0.25rem 0.4rem;
  background: var(--bg);
  flex-shrink: 0;
}
.filter-summary {
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  list-style: none;
  color: var(--text-h);
  display: flex;
  align-items: center;
  gap: 0.35rem;
}
.filter-summary::-webkit-details-marker {
  display: none;
}
.filter-summary::before {
  content: '▸ ';
  font-size: 0.65rem;
  color: var(--text);
}
.filter-fold[open] .filter-summary::before {
  content: '▾ ';
}
.filter-active-tag {
  font-size: 0.58rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--cull-accent);
  font-weight: 600;
}
.hsl-filter {
  margin: 0.35rem 0 0;
  padding: 0.45rem 0.5rem;
  border: 1px solid var(--border);
  border-radius: 4px;
  min-width: 0;
  border: none;
  padding-left: 0;
  padding-right: 0;
}
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}
.filter-legend {
  font-size: 0.72rem;
  font-weight: 600;
  padding: 0 0.2rem;
}
.filter-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.4rem;
}
.filter-count {
  font-family: var(--mono, monospace);
  font-size: 0.68rem;
  color: var(--text-h);
}
.filter-orig {
  font-size: 0.62rem;
  color: var(--text);
}
.contrast-hint {
  font-size: 0.65rem;
  color: var(--text);
  font-weight: 400;
}
.reset-filter {
  font: inherit;
  font-size: 0.65rem;
  padding: 0.15rem 0.35rem;
  border: 1px solid var(--border);
  border-radius: 3px;
  background: var(--bg);
  cursor: pointer;
}
.range-row {
  display: grid;
  grid-template-columns: 2.5rem 1fr;
  grid-template-rows: auto auto;
  align-items: center;
  gap: 0.25rem 0.55rem;
  margin-bottom: 0.45rem;
}
.range-row:last-child {
  margin-bottom: 0;
}
.range-label {
  font-size: 0.68rem;
  color: var(--text);
  grid-row: 1 / 3;
  align-self: center;
}
.range-sliders {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  min-width: 0;
}
.range-input {
  width: 100%;
  min-height: 1.25rem;
  accent-color: var(--cull-accent);
}
.range-val {
  grid-column: 2;
  font-family: var(--mono, monospace);
  font-size: 0.62rem;
  text-align: right;
  color: var(--text);
}
.contrast-row {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-bottom: 0.5rem;
}
.contrast-slider {
  width: 100%;
}
.filter-empty {
  margin-top: 0.35rem;
}
.empty {
  font-size: 0.8rem;
  color: var(--text);
  margin: 0;
}
.swatch-list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.row {
  display: flex;
  gap: 0.25rem;
  margin-bottom: 0.35rem;
}
.swatch-btn {
  flex: 1;
  display: flex;
  align-items: flex-start;
  gap: 0.55rem;
  text-align: left;
  font: inherit;
  font-size: 0.72rem;
  padding: 0.4rem 0.45rem;
  border: 1px solid var(--border);
  border-radius: 3px;
  background: var(--bg);
  cursor: pointer;
  min-width: 0;
}
.swatch-btn.manual {
  border-style: dashed;
}
.swatch-btn.active {
  border-color: var(--cull-accent, #2d6a4f);
}
.swatch-btn:hover {
  border-color: var(--text);
}
.color-chip {
  flex-shrink: 0;
  width: 2rem;
  height: 2rem;
  border-radius: 3px;
  border: 1px solid var(--border);
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.06);
}
.text-block {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}
.hex-line {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.35rem;
}
.hex-val {
  font-family: var(--mono, monospace);
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-h);
  padding: 0;
  background: none;
}
.secondary {
  font-size: 0.65rem;
  color: var(--text);
}
.icon-btn {
  width: 1.75rem;
  font: inherit;
  border: 1px solid var(--border);
  border-radius: 3px;
  background: var(--bg);
  cursor: pointer;
  color: var(--text);
}
.id {
  font-family: var(--mono, monospace);
  font-size: 0.65rem;
  color: var(--text);
  word-break: break-all;
  line-height: 1.25;
}
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}
.tag {
  font-size: 0.62rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text);
}
.tag.prov {
  font-size: 0.58rem;
  opacity: 0.9;
}
@media (max-width: 900px) {
  .head-row {
    margin-bottom: 0.35rem;
  }
  .filter-fold:not([open]) {
    margin-bottom: 0.25rem;
  }
  .chip-area {
    min-height: 10rem;
  }
  .compact-chip {
    width: 2.75rem;
    height: 2.75rem;
  }
  .color-chip {
    width: 2.5rem;
    height: 2.5rem;
  }
}
@media (pointer: coarse) {
  .compact-chip {
    width: 2.85rem;
    height: 2.85rem;
  }
}
</style>