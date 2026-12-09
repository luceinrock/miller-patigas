<script setup lang="ts">
import { ref } from 'vue'
import { useWorkspace } from '../../composables/workspaceContext'
import { deleteWorkspaceFromStorage } from '../../services/workspace-storage'

const {
  showOpenDialog,
  savedWorkspaces,
  openWorkspace,
  closeOpenDialog,
  refreshSavedList,
  statusMessage,
  importWorkspaceFromFile,
} = useWorkspace()

const fileInput = ref<HTMLInputElement | null>(null)

function remove(id: string, name: string, event: Event): void {
  event.stopPropagation()
  if (!window.confirm(`Delete saved workspace “${name}”?`)) return
  deleteWorkspaceFromStorage(id)
  refreshSavedList()
  statusMessage.value = `Deleted “${name}”.`
}

function pickImportFile(): void {
  fileInput.value?.click()
}

async function onFileSelected(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  await importWorkspaceFromFile(file)
}
</script>

<template>
  <div v-if="showOpenDialog" class="backdrop" @click.self="closeOpenDialog">
    <div class="sheet" role="dialog" aria-labelledby="open-title">
      <header class="head">
        <h2 id="open-title">Open workspace</h2>
        <button type="button" class="close" aria-label="Close" @click="closeOpenDialog">
          ×
        </button>
      </header>
      <div class="import-row">
        <button type="button" class="import-btn" @click="pickImportFile">
          Import JSON file…
        </button>
        <input
          ref="fileInput"
          type="file"
          accept="application/json,.json"
          class="sr-only"
          @change="onFileSelected"
        />
        <span class="import-hint">Workspace object or export bundle</span>
      </div>
      <p v-if="!savedWorkspaces.length" class="empty">No saved workspaces in this browser yet.</p>
      <ul v-else class="list">
        <li v-for="entry in savedWorkspaces" :key="entry.id">
          <button type="button" class="open-btn" @click="openWorkspace(entry.id)">
            <span class="name">{{ entry.name }}</span>
            <span class="meta">{{ entry.updatedAt }}</span>
          </button>
          <button
            type="button"
            class="del"
            title="Delete"
            @click="remove(entry.id, entry.name, $event)"
          >
            Delete
          </button>
        </li>
      </ul>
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
  width: min(420px, 92vw);
  max-height: 70vh;
  overflow: auto;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 0.75rem 1rem;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}
.head h2 {
  margin: 0;
  font-size: 1rem;
}
.close {
  font-size: 1.25rem;
  border: none;
  background: none;
  cursor: pointer;
  color: var(--text);
}
.import-row {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-bottom: 0.75rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--border);
}
.import-btn {
  font: inherit;
  font-size: 0.85rem;
  padding: 0.45rem 0.6rem;
  border: 1px solid var(--cull-accent);
  border-radius: 4px;
  background: var(--bg);
  cursor: pointer;
  text-align: left;
  color: var(--text-h);
}
.import-hint {
  font-size: 0.72rem;
  color: var(--text);
}
.empty {
  font-size: 0.85rem;
  color: var(--text);
}
.list {
  list-style: none;
  margin: 0;
  padding: 0;
}
.list li {
  display: flex;
  gap: 0.35rem;
  margin-bottom: 0.35rem;
}
.open-btn {
  flex: 1;
  text-align: left;
  font: inherit;
  font-size: 0.8rem;
  padding: 0.45rem 0.5rem;
  border: 1px solid var(--border);
  border-radius: 4px;
  background: var(--bg);
  cursor: pointer;
}
.open-btn:hover {
  border-color: var(--text);
}
.name {
  display: block;
  font-weight: 600;
  color: var(--text-h);
}
.meta {
  font-size: 0.7rem;
  color: var(--text);
}
.del {
  font: inherit;
  font-size: 0.7rem;
  padding: 0.35rem 0.45rem;
  border: 1px solid var(--border);
  border-radius: 4px;
  background: var(--bg);
  cursor: pointer;
  color: var(--text);
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
}
@media (max-width: 900px) {
  .backdrop {
    align-items: flex-end;
    padding: 0;
  }
  .sheet {
    width: 100%;
    max-height: min(88vh, 100%);
    border-radius: 12px 12px 0 0;
    padding-bottom: calc(0.75rem + env(safe-area-inset-bottom));
  }
  .close {
    min-width: 2.75rem;
    min-height: 2.75rem;
  }
}
</style>