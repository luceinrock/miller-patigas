<script setup lang="ts">
import { provideWorkspace } from '../../composables/workspaceContext'
import AppHeader from './AppHeader.vue'
import StatusBar from './StatusBar.vue'
import WorkspaceOpenDialog from './WorkspaceOpenDialog.vue'
import ExportDialog from './ExportDialog.vue'
import ResearchAboutDialog from './ResearchAboutDialog.vue'
import HueWheel from '../hue-wheel/HueWheel.vue'
import HarmonyList from '../harmony/HarmonyList.vue'
import PlaneMatrixView from '../plane-matrix/PlaneMatrixView.vue'
import CulledPaletteColumn from '../culled-palette/CulledPaletteColumn.vue'
import SwatchInspector from '../inspector/SwatchInspector.vue'
import GrillControls from '../controls/GrillControls.vue'
import PlaneInstanceControls from '../controls/PlaneInstanceControls.vue'
import GrayscaleControls from '../controls/GrayscaleControls.vue'
import MatrixStackControls from '../controls/MatrixStackControls.vue'

provideWorkspace()
</script>

<template>
  <div class="app-shell">
    <a href="#workbench-main" class="skip">Skip to workspace</a>
    <AppHeader />
    <h1 class="sr-only">Miller-Patigas Color Culler</h1>
    <div class="workbench">
      <aside class="col col-left" aria-label="Hue circle and harmonies">
        <HueWheel class="left-primary" />
        <details class="workbench-fold">
          <summary>Harmony relationships</summary>
          <HarmonyList />
        </details>
      </aside>
      <section id="workbench-main" class="col col-center" aria-label="Plane matrix and grill">
        <div class="center-body">
          <div class="center-controls">
            <GrillControls />
            <details class="workbench-fold">
              <summary>Planes, grayscale, draw order</summary>
              <div class="center-controls-fold">
                <PlaneInstanceControls />
                <GrayscaleControls />
                <MatrixStackControls />
              </div>
            </details>
          </div>
          <PlaneMatrixView class="matrix-slot" />
        </div>
      </section>
      <aside class="col col-right" aria-label="Culled palette and inspector">
        <CulledPaletteColumn class="right-primary" />
        <details class="workbench-fold inspector-fold">
          <summary>Inspector</summary>
          <SwatchInspector embedded />
        </details>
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
  grid-template-columns: minmax(188px, 220px) minmax(0, 1fr) minmax(300px, 400px);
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
}
.col-right {
  border-right: none;
  overflow: hidden;
  gap: 0.35rem;
}
.left-primary,
.right-primary {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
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
.inspector-fold:not([open]) {
  flex-shrink: 0;
}
.inspector-fold[open] {
  flex: 0 1 auto;
  max-height: 38vh;
  overflow-y: auto;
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
@media (max-width: 900px) {
  html,
  body {
    height: auto;
    overflow: auto;
  }
  #app {
    height: auto;
    max-height: none;
    overflow: visible;
  }
  .workbench {
    overflow: visible;
  }
  .col {
    overflow: visible;
    min-height: auto;
  }
  .col-left,
  .col-right {
    overflow: visible;
  }
  .workbench {
    grid-template-columns: 1fr;
  }
  .col {
    border-right: none;
    border-bottom: 1px solid var(--border);
  }
  .center-controls {
    max-height: none;
    overflow: visible;
  }
  .matrix-slot {
    min-height: 14rem;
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