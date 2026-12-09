<script setup lang="ts">
import { computed } from 'vue'
import { useWorkspace } from '../../composables/workspaceContext'
import { useCoarsePointer } from '../../composables/useCoarsePointer'

const WHEEL_R = 88
const MARKER_R = 72

defineProps<{
  hideHeading?: boolean
}>()

const { catalog, workspace, harmonyHighlightHueIds, toggleHue } = useWorkspace()
const { coarse } = useCoarsePointer()

const markerVisualR = 11
const markerHitR = computed(() => (coarse.value ? 22 : 16))

const hues = computed(() => catalog.principalHues)

function huePosition(angleDegrees: number): { x: number; y: number } {
  const rad = (angleDegrees * Math.PI) / 180
  return {
    x: MARKER_R * Math.sin(rad),
    y: -MARKER_R * Math.cos(rad),
  }
}

function isSelected(hueId: string): boolean {
  return workspace.activeHueIds.includes(hueId)
}

function isHarmonyHighlighted(hueId: string): boolean {
  return harmonyHighlightHueIds.value.has(hueId)
}
</script>

<template>
  <div class="panel">
    <h2 v-if="!hideHeading" class="heading">11-hue circle</h2>
    <svg
      class="wheel"
      viewBox="-110 -110 220 220"
      role="img"
      aria-label="Eleven principal hues"
    >
      <circle
        :r="WHEEL_R"
        class="ring"
        cx="0"
        cy="0"
        fill="none"
      />
      <g v-for="hue in hues" :key="hue.id">
        <line
          :x2="huePosition(hue.angleDegrees).x"
          :y2="huePosition(hue.angleDegrees).y"
          class="spoke"
          x1="0"
          y1="0"
        />
        <g
          :class="{
            marker: true,
            selected: isSelected(hue.id),
            harmony: isHarmonyHighlighted(hue.id),
          }"
          role="button"
          tabindex="0"
          :aria-pressed="isSelected(hue.id)"
          :aria-label="`${hue.label}, ${hue.evidenceStatus}`"
          @pointerup.stop="toggleHue(hue.id)"
          @keydown.enter="toggleHue(hue.id)"
        >
          <circle
            :cx="huePosition(hue.angleDegrees).x"
            :cy="huePosition(hue.angleDegrees).y"
            :r="markerHitR"
            class="hit"
            fill="transparent"
          />
          <circle
            :cx="huePosition(hue.angleDegrees).x"
            :cy="huePosition(hue.angleDegrees).y"
            :r="markerVisualR"
            class="swatch"
            :fill="hue.displayColor"
            stroke="currentColor"
            stroke-width="2"
          />
          <title>{{ hue.label }} ({{ hue.angleDegrees }}°)</title>
        </g>
        <text
          :x="huePosition(hue.angleDegrees).x * 1.22"
          :y="huePosition(hue.angleDegrees).y * 1.22"
          class="label"
          text-anchor="middle"
          dominant-baseline="middle"
        >
          {{ hue.label }}
        </text>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  flex: 1;
  min-height: 0;
  justify-content: center;
}
.heading {
  font-size: 1rem;
  margin: 0;
  font-weight: 600;
}
.wheel {
  width: 100%;
  max-width: min(100%, 240px);
  margin: 0.25rem auto 0;
  display: block;
  color: var(--border);
  touch-action: manipulation;
}
.ring {
  stroke: var(--border);
  stroke-width: 2;
}
.spoke {
  stroke: var(--border);
  stroke-width: 0.75;
  opacity: 0.6;
}
.marker {
  cursor: pointer;
  padding: 0;
  border: none;
  background: none;
  color: var(--text-h);
}
.marker .swatch {
  pointer-events: none;
}
.marker.selected {
  color: var(--accent, #4a6741);
  filter: drop-shadow(0 0 3px var(--accent, #4a6741));
}
.marker.harmony .swatch {
  stroke-width: 3;
  stroke: var(--warning, #b8860b);
}
.label {
  font-size: 7px;
  fill: var(--text);
  pointer-events: none;
}
</style>