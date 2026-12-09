<script setup lang="ts">
import { useWorkspace } from '../../composables/workspaceContext'
import EvidenceBadge from '../evidence/EvidenceBadge.vue'

const { catalog, activeHarmonyId, setActiveHarmony } = useWorkspace()
</script>

<template>
  <ul class="list">
    <li v-for="rel in catalog.harmonyRelationships" :key="rel.id">
      <button
        type="button"
        class="harmony-btn"
        :class="{ active: activeHarmonyId === rel.id }"
        @click="setActiveHarmony(rel.id)"
      >
        <span class="label">{{ rel.label }}</span>
        <span class="meta"
          >{{ rel.type.replace('_', ' ') }} · adds hues to matrix</span
        >
        <EvidenceBadge :status="rel.evidenceStatus" />
      </button>
    </li>
  </ul>
</template>

<style scoped>
.list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.harmony-btn {
  width: 100%;
  text-align: left;
  font: inherit;
  font-size: 0.78rem;
  padding: 0.45rem 0.5rem;
  border: 1px solid var(--border);
  border-radius: 4px;
  background: var(--bg);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}
.harmony-btn:hover {
  border-color: var(--text);
}
.harmony-btn.active {
  border-color: var(--accent, #4a6741);
  box-shadow: inset 0 0 0 1px var(--accent, #4a6741);
}
.label {
  font-weight: 600;
  color: var(--text-h);
}
.meta {
  color: var(--text);
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
</style>