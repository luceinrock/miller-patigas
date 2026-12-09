<script setup lang="ts">
import { useWorkspace } from '../../composables/workspaceContext'

const { cullingResult, workspace, statusMessage, clearAllOverrides } =
  useWorkspace()
</script>

<template>
  <footer class="status" role="status">
    <p v-if="statusMessage" class="flash">{{ statusMessage }}</p>
    <p>
      <strong>Automatic:</strong> {{ cullingResult.automaticSwatchIds.length }}
      · <strong>Culled total:</strong> {{ cullingResult.culledSwatches.length }}
      · Overrides: {{ workspace.overrides.includedSwatchIds.length }} in /
      {{ workspace.overrides.excludedSwatchIds.length }} out
      <button
        v-if="
          workspace.overrides.includedSwatchIds.length ||
          workspace.overrides.excludedSwatchIds.length
        "
        type="button"
        class="link"
        @click="clearAllOverrides()"
      >
        Clear overrides
      </button>
    </p>
  </footer>
</template>

<style scoped>
.status {
  border-top: 1px solid var(--border);
  padding: 0.6rem 1rem;
  padding-bottom: calc(0.6rem + env(safe-area-inset-bottom));
  font-size: 0.8rem;
  color: var(--text);
}
@media (max-width: 900px) {
  .status {
    padding: 0.4rem 0.85rem;
    padding-bottom: calc(0.4rem + env(safe-area-inset-bottom));
    font-size: 0.68rem;
  }
}
.status p {
  margin: 0.2rem 0;
}
.flash {
  color: var(--cull-accent);
  font-weight: 600;
}
.link {
  font: inherit;
  font-size: inherit;
  margin-left: 0.5rem;
  padding: 0;
  border: none;
  background: none;
  color: var(--accent);
  cursor: pointer;
  text-decoration: underline;
}
</style>