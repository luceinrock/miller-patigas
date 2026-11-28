<script setup lang="ts">
import { computed } from 'vue'
import { useWorkspace } from '../../composables/workspaceContext'
import {
  buildPaletteEntries,
  buildWorkspaceExportDocument,
  copyTextToClipboard,
  downloadPalettePng,
  downloadTextFile,
  paletteHexList,
  paletteToCssVariables,
  workspaceExportToJson,
} from '../../services/export-service'
import type { PersistedWorkspace } from '../../domain/types'

const { catalog, workspace, cullingResult, showExportDialog, closeExportDialog, statusMessage } =
  useWorkspace()

const palette = computed(() =>
  buildPaletteEntries(catalog, cullingResult.value, workspace),
)
const hasPalette = computed(() => palette.value.length > 0)
const safeName = computed(() =>
  workspace.name.replace(/[^a-z0-9-_]+/gi, '-').replace(/^-+|-+$/g, '') || 'workspace',
)

function exportJson(): void {
  const doc = buildWorkspaceExportDocument(
    catalog,
    workspace as unknown as PersistedWorkspace,
    cullingResult.value,
  )
  downloadTextFile(`${safeName.value}.json`, workspaceExportToJson(doc), 'application/json')
  statusMessage.value = 'Exported JSON (workspace + culled palette).'
  closeExportDialog()
}

function exportCss(): void {
  if (!hasPalette.value) {
    statusMessage.value = 'Nothing to export — culled palette is empty.'
    return
  }
  downloadTextFile(`${safeName.value}-palette.css`, paletteToCssVariables(palette.value), 'text/css')
  statusMessage.value = 'Exported CSS custom properties.'
  closeExportDialog()
}

async function copyAllHex(): Promise<void> {
  if (!hasPalette.value) {
    statusMessage.value = 'No HEX values to copy.'
    return
  }
  const ok = await copyTextToClipboard(paletteHexList(palette.value))
  statusMessage.value = ok ? 'Copied all culled HEX values.' : 'Clipboard unavailable.'
}

function exportPng(): void {
  if (!hasPalette.value) {
    statusMessage.value = 'Nothing to export — culled palette is empty.'
    return
  }
  const ok = downloadPalettePng(palette.value, `${safeName.value}-palette.png`)
  statusMessage.value = ok ? 'Downloaded PNG palette strip.' : 'PNG export failed.'
  closeExportDialog()
}
</script>

<template>
  <div
    v-if="showExportDialog"
    class="backdrop"
    role="presentation"
    @click.self="closeExportDialog"
  >
    <div class="sheet" role="dialog" aria-labelledby="export-title">
      <header class="head">
        <h2 id="export-title">Export</h2>
        <button type="button" class="close" aria-label="Close" @click="closeExportDialog">
          ×
        </button>
      </header>
      <p class="note">
        Screen colors are
        <strong>not</strong> historical chip measurements unless provenance says so.
      </p>
      <ul class="actions">
        <li>
          <button type="button" class="act" @click="exportJson">JSON (workspace + palette)</button>
        </li>
        <li>
          <button type="button" class="act" :disabled="!hasPalette" @click="exportCss">
            CSS variables
          </button>
        </li>
        <li>
          <button type="button" class="act" :disabled="!hasPalette" @click="copyAllHex">
            Copy all HEX
          </button>
        </li>
        <li>
          <button type="button" class="act" :disabled="!hasPalette" @click="exportPng">
            PNG palette strip
          </button>
        </li>
      </ul>
      <p class="meta">{{ palette.length }} swatch{{ palette.length === 1 ? '' : 'es' }} in culled palette</p>
    </div>
  </div>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 50;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
}
.sheet {
  width: min(400px, 92vw);
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 0.75rem 1rem;
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.head h2 {
  margin: 0;
  font-size: 1rem;
}
.close {
  border: none;
  background: none;
  font-size: 1.25rem;
  cursor: pointer;
  color: var(--text);
}
.note {
  font-size: 0.8rem;
  color: var(--text);
  margin: 0.5rem 0;
}
.actions {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.act {
  width: 100%;
  text-align: left;
  font: inherit;
  font-size: 0.85rem;
  padding: 0.5rem 0.6rem;
  border: 1px solid var(--border);
  border-radius: 4px;
  background: var(--bg);
  cursor: pointer;
  color: var(--text-h);
}
.act:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.act:not(:disabled):hover {
  border-color: var(--cull-accent);
}
.meta {
  margin: 0.65rem 0 0;
  font-size: 0.75rem;
  color: var(--text);
}
</style>