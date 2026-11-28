<script setup lang="ts">
import { computed } from 'vue'
import { useCulledDisplayPaletteInject } from '../../composables/useCulledDisplayPalette'
import {
  assignSiteTheme,
  contrastingTextOn,
} from '../../domain/culled/palette-visualizer'

const { displayHexes } = useCulledDisplayPaletteInject()

const theme = computed(() => assignSiteTheme(displayHexes.value))

const onBg = computed(() => contrastingTextOn(theme.value.background))
const onPrimary = computed(() => contrastingTextOn(theme.value.primary))
const onSurface = computed(() => contrastingTextOn(theme.value.surface))
</script>

<template>
  <div class="preview-wrap">
    <p v-if="!displayHexes.length" class="empty">
      Cull colors first — mock page uses your filtered palette.
    </p>
    <article
      v-else
      class="mini-site"
      :style="{
        '--ms-bg': theme.background,
        '--ms-surface': theme.surface,
        '--ms-text': onBg,
        '--ms-primary': theme.primary,
        '--ms-primary-text': onPrimary,
        '--ms-accent': theme.accent,
        '--ms-muted': theme.muted,
        '--ms-on-surface': onSurface,
      }"
    >
      <header class="ms-bar">
        <span class="ms-logo">Studio</span>
        <nav class="ms-nav" aria-hidden="true">
          <span>Work</span>
          <span>About</span>
        </nav>
      </header>
      <section class="ms-hero">
        <h3 class="ms-title">Culled palette</h3>
        <p class="ms-lead">Screen preview only — not historical pigments.</p>
        <button type="button" class="ms-cta">Primary action</button>
      </section>
      <div class="ms-cards">
        <div class="ms-card">
          <span class="ms-card-label">Accent</span>
          <p class="ms-card-body">Body on surface card.</p>
        </div>
        <div class="ms-card ms-card--alt">
          <span class="ms-card-label">Muted</span>
          <p class="ms-card-body">Secondary block.</p>
        </div>
      </div>
    </article>
  </div>
</template>

<style scoped>
.preview-wrap {
  margin-top: 0.35rem;
}
.empty {
  margin: 0;
  font-size: 0.72rem;
  color: var(--text);
}
.mini-site {
  border: 1px solid var(--border);
  border-radius: 6px;
  overflow: hidden;
  background: var(--ms-bg);
  color: var(--ms-text);
  font-size: 0.68rem;
  line-height: 1.35;
}
.ms-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.35rem 0.5rem;
  background: var(--ms-surface);
  color: var(--ms-on-surface);
  border-bottom: 1px solid var(--border);
}
.ms-logo {
  font-weight: 600;
}
.ms-nav {
  display: flex;
  gap: 0.5rem;
  opacity: 0.85;
  font-size: 0.62rem;
}
.ms-hero {
  padding: 0.55rem 0.5rem;
  background: linear-gradient(
    160deg,
    var(--ms-bg) 0%,
    color-mix(in srgb, var(--ms-primary) 25%, var(--ms-bg)) 100%
  );
}
.ms-title {
  margin: 0 0 0.2rem;
  font-size: 0.82rem;
  font-weight: 600;
}
.ms-lead {
  margin: 0 0 0.45rem;
  font-size: 0.62rem;
  opacity: 0.9;
}
.ms-cta {
  font: inherit;
  font-size: 0.65rem;
  padding: 0.25rem 0.5rem;
  border: none;
  border-radius: 3px;
  background: var(--ms-primary);
  color: var(--ms-primary-text);
  cursor: default;
}
.ms-cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.35rem;
  padding: 0.4rem 0.5rem 0.5rem;
  background: var(--ms-surface);
  color: var(--ms-on-surface);
}
.ms-card {
  padding: 0.35rem;
  border-radius: 4px;
  border: 2px solid var(--ms-accent);
  background: color-mix(in srgb, var(--ms-surface) 92%, var(--ms-accent));
}
.ms-card--alt {
  border-color: var(--ms-muted);
  background: color-mix(in srgb, var(--ms-surface) 88%, var(--ms-muted));
}
.ms-card-label {
  font-size: 0.58rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  opacity: 0.85;
}
.ms-card-body {
  margin: 0.15rem 0 0;
  font-size: 0.62rem;
}
</style>