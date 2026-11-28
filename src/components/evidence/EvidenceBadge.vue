<script setup lang="ts">
import type { EvidenceStatus } from '../../domain/types'

defineProps<{
  status: EvidenceStatus
}>()
</script>

<template>
  <span class="badge" :data-status="status">{{ status }}</span>
</template>

<style scoped>
.badge {
  font-size: 0.62rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  padding: 0.12rem 0.35rem;
  border-radius: 3px;
  border: 1px solid var(--border);
  color: var(--text-h);
  background: var(--code-bg);
}
.badge[data-status='DOCUMENTED'] {
  border-color: var(--cull-accent);
}
.badge[data-status='RECONSTRUCTION'] {
  border-style: dashed;
}
.badge[data-status='UNVERIFIED'] {
  opacity: 0.85;
}
</style>