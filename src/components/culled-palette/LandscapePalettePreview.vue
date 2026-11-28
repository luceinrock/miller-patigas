<script setup lang="ts">
import { computed } from 'vue'
import { useCulledDisplayPaletteInject } from '../../composables/useCulledDisplayPalette'
import { assignLandscapeStudy } from '../../domain/culled/palette-visualizer'

const { displayHexes } = useCulledDisplayPaletteInject()

const land = computed(() => assignLandscapeStudy(displayHexes.value))
</script>

<template>
  <div class="wrap">
    <p v-if="!displayHexes.length" class="empty">
      Cull colors first — study maps lights to sky and darks to landforms.
    </p>
    <svg
      v-else
      class="study"
      viewBox="0 0 320 180"
      role="img"
      aria-label="Landscape color study from culled palette"
    >
      <defs>
        <linearGradient id="skyGrad" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" :stop-color="land.skyTop" />
          <stop offset="100%" :stop-color="land.skyLow" />
        </linearGradient>
        <linearGradient id="waterGrad" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" :stop-color="land.water" stop-opacity="0.85" />
          <stop offset="100%" :stop-color="land.hillMid" stop-opacity="0.9" />
        </linearGradient>
      </defs>
      <rect fill="url(#skyGrad)" height="180" width="320" />
      <circle :fill="land.sun" cx="262" cy="42" opacity="0.9" r="22" />
      <path
        :fill="land.hillFar"
        d="M0 95 L90 72 L175 88 L320 58 L320 180 L0 180 Z"
        opacity="0.92"
      />
      <path
        :fill="land.hillMid"
        d="M0 118 L120 92 L220 108 L320 85 L320 180 L0 180 Z"
        opacity="0.95"
      />
      <path
        :fill="land.hillNear"
        d="M0 138 L85 122 L200 132 L320 115 L320 180 L0 180 Z"
      />
      <rect fill="url(#waterGrad)" height="36" width="320" x="0" y="144" />
      <ellipse :fill="land.ground" cx="55" cy="158" rx="48" ry="14" />
      <path
        :fill="land.tree"
        d="M48 118 L58 95 L68 118 Z"
      />
      <rect :fill="land.tree" height="22" width="6" x="55" y="118" />
      <path
        :fill="land.tree"
        d="M210 125 L222 98 L234 125 Z"
        opacity="0.9"
      />
      <rect :fill="land.tree" height="20" width="5" x="219" y="125" />
    </svg>
    <p v-if="displayHexes.length" class="caption">
      {{ displayHexes.length }} culled color{{ displayHexes.length === 1 ? '' : 's' }}
      · painter study (screen)
    </p>
  </div>
</template>

<style scoped>
.wrap {
  margin-top: 0.35rem;
}
.empty,
.caption {
  margin: 0.35rem 0 0;
  font-size: 0.65rem;
  color: var(--text);
}
.caption {
  margin-top: 0.25rem;
}
.study {
  width: 100%;
  height: auto;
  display: block;
  border: 1px solid var(--border);
  border-radius: 4px;
}
</style>