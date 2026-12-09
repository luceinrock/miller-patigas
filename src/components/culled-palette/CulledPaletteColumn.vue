<script setup lang="ts">
import { provideCulledDisplayPalette } from '../../composables/useCulledDisplayPalette'
import CulledPalettePanel from './CulledPalettePanel.vue'
import MiniSiteColorPreview from './MiniSiteColorPreview.vue'
import LandscapePalettePreview from './LandscapePalettePreview.vue'
import SwatchInspector from '../inspector/SwatchInspector.vue'

provideCulledDisplayPalette()
</script>

<template>
  <div class="palette-column">
    <CulledPalettePanel class="palette-main" />
    <details class="workbench-fold inspector-fold">
      <summary>Inspector</summary>
      <SwatchInspector embedded />
    </details>
    <details class="workbench-fold viz-fold previews-fold">
      <summary>Landscape &amp; mini site previews</summary>
      <div class="previews-stack">
        <LandscapePalettePreview />
        <MiniSiteColorPreview />
      </div>
    </details>
  </div>
</template>

<style scoped>
.palette-column {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.palette-main {
  flex: 1;
  min-height: 0;
}
.inspector-fold:not([open]) {
  flex-shrink: 0;
}
.inspector-fold[open] {
  flex: 0 1 auto;
  max-height: 36vh;
  overflow-y: auto;
}
.previews-fold:not([open]) {
  flex-shrink: 0;
}
.previews-fold[open] {
  flex: 0 1 auto;
  max-height: 42vh;
  overflow-y: auto;
}
.previews-stack {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding-top: 0.35rem;
}
.workbench-fold {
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
</style>