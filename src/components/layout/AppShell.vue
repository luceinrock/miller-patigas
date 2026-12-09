<script setup lang="ts">
import { provideWorkspace } from '../../composables/workspaceContext'
import { useWorkbenchSectionOrder } from '../../composables/useWorkbenchSectionOrder'
import { WORKBENCH_SECTION_LABELS } from '../../domain/workbench/section-order'
import AppHeader from './AppHeader.vue'
import StatusBar from './StatusBar.vue'
import WorkspaceOpenDialog from './WorkspaceOpenDialog.vue'
import ExportDialog from './ExportDialog.vue'
import ResearchAboutDialog from './ResearchAboutDialog.vue'
import HueWheel from '../hue-wheel/HueWheel.vue'
import HarmonyList from '../harmony/HarmonyList.vue'
import PlaneMatrixView from '../plane-matrix/PlaneMatrixView.vue'
import CulledPaletteColumn from '../culled-palette/CulledPaletteColumn.vue'
import GrillControls from '../controls/GrillControls.vue'
import PlaneInstanceControls from '../controls/PlaneInstanceControls.vue'
import GrayscaleControls from '../controls/GrayscaleControls.vue'
import MatrixStackControls from '../controls/MatrixStackControls.vue'

provideWorkspace()

const {
  mobileStack,
  draggingSection,
  sectionStyle,
  isLastInMobileStack,
  onSectionPointerMove,
  startSectionDrag,
  endSectionDrag,
  sectionOrderIsDefault,
  resetSectionOrder,
} = useWorkbenchSectionOrder()
</script>

<template>
  <div class="app-shell">
    <a href="#workbench-main" class="skip">Skip to workspace</a>
    <AppHeader />
    <h1 class="sr-only">Miller-Patigas Color Culler</h1>
    <div class="workbench" :class="{ 'mobile-stack': mobileStack, dragging: draggingSection }">
      <div v-if="mobileStack" class="mobile-stack-toolbar">
        <p class="mobile-reorder-hint">Drag a section grip to reorder.</p>
        <button
          type="button"
          class="reset-section-order"
          :disabled="sectionOrderIsDefault"
          @click="resetSectionOrder"
        >
          Reset order
        </button>
      </div>
      <aside
        class="col col-left"
        :class="{
          'is-dragging': draggingSection === 'hue',
          'col-stack-last': isLastInMobileStack('hue'),
        }"
        :style="sectionStyle('hue')"
        aria-label="Hue circle and harmonies"
        @pointermove="onSectionPointerMove('hue', $event)"
      >
        <button
          v-if="mobileStack"
          type="button"
          class="section-drag-handle"
          :aria-label="`Drag to reorder: ${WORKBENCH_SECTION_LABELS.hue}`"
          @pointerdown.stop="startSectionDrag('hue', $event)"
          @pointerup="endSectionDrag"
          @pointercancel="endSectionDrag"
        >
          <span class="section-drag-label">{{ WORKBENCH_SECTION_LABELS.hue }}</span>
          <span class="section-drag-grip" aria-hidden="true">⋮⋮</span>
        </button>
        <details class="workbench-fold hue-fold">
          <summary>11-hue circle</summary>
          <HueWheel hide-heading class="hue-wheel-slot" />
        </details>
        <details class="workbench-fold harmony-fold">
          <summary>Harmony relationships</summary>
          <HarmonyList />
        </details>
      </aside>
      <section
        id="workbench-main"
        class="col col-center"
        :class="{
          'is-dragging': draggingSection === 'matrix',
          'col-stack-last': isLastInMobileStack('matrix'),
        }"
        :style="sectionStyle('matrix')"
        aria-label="Plane matrix and grill"
        @pointermove="onSectionPointerMove('matrix', $event)"
      >
        <button
          v-if="mobileStack"
          type="button"
          class="section-drag-handle"
          :aria-label="`Drag to reorder: ${WORKBENCH_SECTION_LABELS.matrix}`"
          @pointerdown.stop="startSectionDrag('matrix', $event)"
          @pointerup="endSectionDrag"
          @pointercancel="endSectionDrag"
        >
          <span class="section-drag-label">{{ WORKBENCH_SECTION_LABELS.matrix }}</span>
          <span class="section-drag-grip" aria-hidden="true">⋮⋮</span>
        </button>
        <div class="center-body">
          <PlaneMatrixView class="matrix-slot matrix-slot-first" />
          <div class="center-controls">
            <details class="workbench-fold grill-fold">
              <summary>Grill</summary>
              <GrillControls />
            </details>
            <details class="workbench-fold planes-fold">
              <summary>Planes, grayscale, draw order</summary>
              <div class="center-controls-fold">
                <PlaneInstanceControls />
                <GrayscaleControls />
                <MatrixStackControls />
              </div>
            </details>
          </div>
        </div>
      </section>
      <aside
        class="col col-right"
        :class="{
          'is-dragging': draggingSection === 'palette',
          'col-stack-last': isLastInMobileStack('palette'),
        }"
        :style="sectionStyle('palette')"
        aria-label="Culled palette and inspector"
        @pointermove="onSectionPointerMove('palette', $event)"
      >
        <button
          v-if="mobileStack"
          type="button"
          class="section-drag-handle"
          :aria-label="`Drag to reorder: ${WORKBENCH_SECTION_LABELS.palette}`"
          @pointerdown.stop="startSectionDrag('palette', $event)"
          @pointerup="endSectionDrag"
          @pointercancel="endSectionDrag"
        >
          <span class="section-drag-label">{{ WORKBENCH_SECTION_LABELS.palette }}</span>
          <span class="section-drag-grip" aria-hidden="true">⋮⋮</span>
        </button>
        <CulledPaletteColumn class="right-primary" />
      </aside>
    </div>
    <StatusBar />
    <WorkspaceOpenDialog />
    <ExportDialog />
    <ResearchAboutDialog />
  </div>
</template>

<style scoped>
.app-shell {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: var(--workbench-bg, var(--bg));
  color: var(--text-h);
}
.workbench {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(132px, 168px) minmax(0, 1fr) minmax(360px, 34vw);
  gap: 0;
  border-top: 1px solid var(--border);
  align-items: stretch;
  overflow: hidden;
}
.col {
  padding: 1rem;
  border-right: 1px solid var(--border);
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.col-left {
  overflow: hidden;
  gap: 0.35rem;
  padding-left: 0.75rem;
  padding-right: 0.75rem;
}
.col-right {
  border-right: none;
  overflow: hidden;
  gap: 0.35rem;
  padding-left: 0.85rem;
  padding-right: 0.85rem;
}
.right-primary {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.hue-fold:not([open]) {
  flex-shrink: 0;
}
.hue-fold[open] {
  flex: 0 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  max-height: min(58vh, 22rem);
  overflow: hidden;
}
.hue-fold[open] .hue-wheel-slot {
  flex: 1;
  min-height: 0;
  overflow: auto;
}
.hue-wheel-slot :deep(.wheel) {
  max-width: min(100%, 200px);
}
.harmony-fold[open] {
  flex: 0 1 auto;
  max-height: 32vh;
  overflow-y: auto;
}
.center-controls {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.center-controls-fold {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding-top: 0.35rem;
}
.workbench-fold {
  flex-shrink: 0;
  border: 1px solid var(--border);
  border-radius: 4px;
  padding: 0.35rem 0.45rem;
  background: var(--bg);
}
.workbench-fold > summary {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-h);
  cursor: pointer;
  list-style: none;
}
.workbench-fold > summary::-webkit-details-marker {
  display: none;
}
.workbench-fold > summary::before {
  content: '▸ ';
  font-size: 0.65rem;
  color: var(--text);
}
.workbench-fold[open] > summary::before {
  content: '▾ ';
}
.col-center {
  background: var(--matrix-bg, rgba(0, 0, 0, 0.02));
  padding-top: 0.75rem;
  padding-bottom: 0.75rem;
}
.center-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.center-controls :deep(fieldset.controls) {
  margin: 0;
}
.matrix-slot {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.mobile-stack-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin: 0;
  padding: 0.3rem 1rem;
  border-bottom: 1px solid var(--border);
  flex: 0 0 auto;
  order: -1;
}
.mobile-reorder-hint {
  margin: 0;
  font-size: 0.62rem;
  color: var(--text);
  min-width: 0;
}
.reset-section-order {
  flex-shrink: 0;
  font: inherit;
  font-size: 0.62rem;
  padding: 0.2rem 0.45rem;
  border: 1px solid var(--border);
  border-radius: 3px;
  background: var(--bg);
  color: var(--text-h);
  cursor: pointer;
}
.reset-section-order:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.section-drag-handle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.35rem;
  width: 100%;
  box-sizing: border-box;
  flex-shrink: 0;
  margin: -0.15rem 0 0.35rem;
  padding: 0.2rem 0.35rem;
  min-height: 1.75rem;
  border: 1px dashed var(--border);
  border-radius: 3px;
  background: color-mix(in srgb, var(--ms-surface) 92%, var(--ms-accent));
  color: var(--text);
  font: inherit;
  line-height: 1.2;
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.section-drag-label {
  font-size: 0.6rem;
  font-weight: 600;
  color: var(--text-h);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}
.section-drag-grip {
  flex-shrink: 0;
  font-size: 0.7rem;
  line-height: 1;
  letter-spacing: 0.08em;
  opacity: 0.8;
}
.section-drag-handle:active {
  cursor: grabbing;
}
.col.is-dragging {
  opacity: 0.92;
  box-shadow: 0 4px 14px color-mix(in srgb, var(--text-h) 12%, transparent);
}
.workbench.dragging .col:not(.is-dragging) {
  transition: order 0.15s ease;
}
@media (max-width: 900px) {
  .workbench.mobile-stack {
    display: flex;
    flex-direction: column;
    overflow: visible;
  }
  .col {
    overflow: visible;
    min-height: auto;
    border-right: none;
    border-bottom: 1px solid var(--border);
    padding: 0.85rem 1rem;
  }
  .col-left,
  .col-right {
    overflow: visible;
  }
  .col.col-stack-last {
    border-bottom: none;
  }
  .col-left .hue-fold[open] .hue-wheel-slot {
    flex: 0 0 auto;
    max-height: min(48vw, 14rem);
  }
  .col-center {
    min-height: 0;
  }
  .center-body {
    flex: 0 0 auto;
  }
  .center-controls {
    max-height: none;
    overflow: visible;
    order: 2;
  }
  .matrix-slot {
    order: 1;
    flex: 0 0 auto;
    min-height: min(42vh, 22rem);
  }
  .col-right .right-primary {
    flex: 0 0 auto;
    min-height: min(38vh, 20rem);
    max-height: none;
  }
  .col-right .right-primary :deep(.palette-main) {
    min-height: min(32vh, 18rem);
    max-height: none;
  }
  .col-right .right-primary :deep(.chip-area) {
    flex: 1 1 auto;
    min-height: 9rem;
    max-height: none;
  }
  .grill-fold:not([open]),
  .planes-fold:not([open]) {
    flex-shrink: 0;
  }
  .workbench-fold > summary {
    padding: 0.35rem 0.15rem;
    min-height: 2.5rem;
    display: flex;
    align-items: center;
  }
  .reset-section-order,
  .section-drag-handle {
    min-height: 2.25rem;
  }
}
.skip {
  position: absolute;
  left: -999px;
  top: 0.5rem;
  padding: 0.35rem 0.6rem;
  background: var(--bg);
  border: 1px solid var(--border);
  z-index: 100;
  color: var(--text-h);
  text-decoration: none;
  font-size: 0.85rem;
}
.skip:focus {
  left: 0.5rem;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}
</style>