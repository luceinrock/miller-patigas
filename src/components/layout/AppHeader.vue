<script setup lang="ts">
import { computed } from 'vue'
import { useWorkspace } from '../../composables/workspaceContext'

const {
  workspace,
  createNewWorkspace,
  saveWorkspace,
  openOpenDialog,
  openExportDialog,
  openAboutDialog,
  statusMessage,
} = useWorkspace()

const workspaceName = computed(() => workspace.name)

function renameWorkspace(): void {
  const name = window.prompt('Workspace name', workspace.name)
  if (name == null) return
  const trimmed = name.trim()
  if (!trimmed) return
  workspace.name = trimmed
  workspace.updatedAt = new Date().toISOString()
  statusMessage.value = `Renamed to “${trimmed}”.`
}
</script>

<template>
  <header class="bar">
    <div class="brand">
      <span class="title">Miller-Patigas Color Culler</span>
      <button type="button" class="name-btn" :title="workspaceName" @click="renameWorkspace">
        {{ workspaceName }}
      </button>
    </div>
    <nav class="tools" aria-label="Workspace tools">
      <button type="button" class="tool-btn" @click="createNewWorkspace()">New</button>
      <button type="button" class="tool-btn" @click="openOpenDialog()">Open</button>
      <button type="button" class="tool-btn primary" @click="saveWorkspace()">Save</button>
      <button type="button" class="tool-btn" @click="openExportDialog()">Export</button>
      <button type="button" class="tool-btn" @click="openAboutDialog()">Research / About</button>
    </nav>
  </header>
</template>

<style scoped>
.bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
}
.brand {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  align-items: flex-start;
}
.title {
  font-weight: 600;
  font-size: 1.05rem;
}
.name-btn {
  font: inherit;
  font-size: 0.85rem;
  padding: 0;
  border: none;
  background: none;
  color: var(--cull-accent);
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 2px;
}
.tools {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}
.tool-btn {
  font: inherit;
  font-size: 0.8rem;
  padding: 0.35rem 0.55rem;
  border: 1px solid var(--border);
  border-radius: 4px;
  background: var(--bg);
  color: var(--text-h);
  cursor: pointer;
}
.tool-btn:not(:disabled):hover {
  border-color: var(--text);
}
.tool-btn.primary {
  border-color: var(--cull-accent);
}
</style>