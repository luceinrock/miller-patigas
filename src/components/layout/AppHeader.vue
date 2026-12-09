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
    <div class="mobile-quick">
      <button type="button" class="tool-btn primary save-quick" @click="saveWorkspace()">
        Save
      </button>
    </div>
    <details class="tools-fold">
      <summary class="tools-summary">More workspace tools</summary>
      <nav class="tools" aria-label="Workspace tools">
        <button type="button" class="tool-btn" @click="createNewWorkspace()">New</button>
        <button type="button" class="tool-btn" @click="openOpenDialog()">Open</button>
        <button type="button" class="tool-btn primary" @click="saveWorkspace()">Save</button>
        <button type="button" class="tool-btn" @click="openExportDialog()">Export</button>
        <button type="button" class="tool-btn" @click="openAboutDialog()">Research / About</button>
      </nav>
    </details>
    <nav class="tools tools-inline" aria-label="Workspace tools">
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
.mobile-quick {
  display: none;
}
.tools-fold {
  display: none;
}
.tools-inline {
  display: flex;
}
@media (max-width: 900px) {
  .bar {
    padding: 0.45rem 0.85rem;
    padding-top: calc(0.45rem + env(safe-area-inset-top));
    gap: 0.35rem;
  }
  .brand {
    flex-direction: row;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 0.35rem 0.5rem;
    width: 100%;
  }
  .title {
    font-size: 0.82rem;
  }
  .name-btn {
    font-size: 0.75rem;
  }
  .tools-inline {
    display: none;
  }
  .mobile-quick {
    display: flex;
    width: 100%;
    justify-content: flex-end;
  }
  .save-quick {
    flex: 0 0 auto;
    min-width: 5rem;
  }
  .tools-fold {
    display: block;
    width: 100%;
    border: 1px solid var(--border);
    border-radius: 4px;
    padding: 0.2rem 0.35rem;
    background: var(--bg);
  }
  .tools-summary {
    font-size: 0.72rem;
    font-weight: 600;
    cursor: pointer;
    list-style: none;
    color: var(--text-h);
  }
  .tools-summary::-webkit-details-marker {
    display: none;
  }
  .tools-summary::before {
    content: '▸ ';
    font-size: 0.65rem;
    color: var(--text);
  }
  .tools-fold[open] .tools-summary::before {
    content: '▾ ';
  }
  .tools-fold .tools {
    width: 100%;
    justify-content: flex-start;
    padding: 0.35rem 0 0.15rem;
  }
  .tool-btn {
    flex: 1 1 calc(50% - 0.35rem);
    min-width: 5rem;
    padding: 0.4rem 0.45rem;
    font-size: 0.78rem;
  }
}
</style>