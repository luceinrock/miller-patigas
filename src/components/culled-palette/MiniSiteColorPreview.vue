<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useCulledDisplayPaletteInject } from '../../composables/useCulledDisplayPalette'
import { useWorkspace } from '../../composables/workspaceContext'
import {
  SITE_THEME_COLOR_ROLES,
  SITE_THEME_ROLE_LABELS,
  SITE_THEME_VARIANT_COUNT,
  contrastingTextOn,
  formatMiniSiteThemeForLlm,
  resolveSiteTheme,
  siteThemeOverridesAfterCycle,
  type SiteThemeColorRole,
} from '../../domain/culled/palette-visualizer'
import { copyTextToClipboard } from '../../services/export-service'

const { displayHexes } = useCulledDisplayPaletteInject()
const { statusMessage } = useWorkspace()

const variantIndex = ref(0)
const overrides = ref<Partial<Record<SiteThemeColorRole, string>>>({})
const lockedRoles = ref<Partial<Record<SiteThemeColorRole, boolean>>>({})

watch(displayHexes, () => {
  overrides.value = {}
  lockedRoles.value = {}
})

const theme = computed(() =>
  resolveSiteTheme(displayHexes.value, variantIndex.value, overrides.value),
)

const onBg = computed(() => contrastingTextOn(theme.value.background))
const onPrimary = computed(() => contrastingTextOn(theme.value.primary))
const onSurface = computed(() => contrastingTextOn(theme.value.surface))

const variantLabel = computed(
  () =>
    `Combo ${(variantIndex.value % SITE_THEME_VARIANT_COUNT) + 1}/${SITE_THEME_VARIANT_COUNT}`,
)

const hasOverrides = computed(() =>
  SITE_THEME_COLOR_ROLES.some((role) => Boolean(overrides.value[role])),
)

const hasLocks = computed(() =>
  SITE_THEME_COLOR_ROLES.some((role) => lockedRoles.value[role]),
)

const canResetMapping = computed(
  () => hasOverrides.value || variantIndex.value !== 0 || hasLocks.value,
)

function cycleVariant(): void {
  const current = { ...theme.value }
  variantIndex.value += 1
  overrides.value = siteThemeOverridesAfterCycle(
    current,
    overrides.value,
    lockedRoles.value,
  )
}

function resetMapping(): void {
  variantIndex.value = 0
  overrides.value = {}
  lockedRoles.value = {}
}

function isRoleLocked(role: SiteThemeColorRole): boolean {
  return Boolean(lockedRoles.value[role])
}

function toggleRoleLock(role: SiteThemeColorRole, event: Event): void {
  const checked = (event.target as HTMLInputElement).checked
  const next = { ...lockedRoles.value }
  if (checked) {
    next[role] = true
  } else {
    delete next[role]
  }
  lockedRoles.value = next
}

function roleSelectValue(role: SiteThemeColorRole): string {
  return overrides.value[role] ?? ''
}

function onRoleSelect(role: SiteThemeColorRole, event: Event): void {
  const value = (event.target as HTMLSelectElement).value
  const next = { ...overrides.value }
  if (!value) {
    delete next[role]
  } else {
    next[role] = value
  }
  overrides.value = next
}

async function copyThemeForLlm(): Promise<void> {
  if (!displayHexes.value.length) {
    statusMessage.value = 'Cull colors first.'
    return
  }
  const text = formatMiniSiteThemeForLlm(theme.value, variantIndex.value)
  const ok = await copyTextToClipboard(text)
  statusMessage.value = ok
    ? 'Copied mini site theme (labeled hex + JSON) for LLM.'
    : 'Copy failed.'
}
</script>

<template>
  <div class="preview-wrap">
    <p v-if="!displayHexes.length" class="empty">
      Cull colors first — mock page uses your filtered palette.
    </p>
    <template v-else>
      <div class="controls" aria-label="Mini site color mapping">
        <h3 class="controls-title">Color roles</h3>
        <div class="role-grid">
          <div
            v-for="role in SITE_THEME_COLOR_ROLES"
            :key="role"
            class="role-row"
          >
            <span class="role-name">{{ SITE_THEME_ROLE_LABELS[role] }}</span>
            <span class="role-pick">
              <span
                class="swatch"
                :style="{ backgroundColor: theme[role] }"
                aria-hidden="true"
              />
              <select
                class="role-select"
                :value="roleSelectValue(role)"
                :aria-label="`${SITE_THEME_ROLE_LABELS[role]} color`"
                @change="onRoleSelect(role, $event)"
              >
                <option value="">Auto ({{ variantLabel }})</option>
                <option
                  v-for="hex in displayHexes"
                  :key="`${role}-${hex}`"
                  :value="hex"
                >
                  {{ hex }}
                </option>
              </select>
            </span>
            <label class="role-lock">
              <input
                type="checkbox"
                :checked="isRoleLocked(role)"
                @change="toggleRoleLock(role, $event)"
              />
              Lock
            </label>
          </div>
        </div>
        <div class="actions">
          <button type="button" class="act" @click="cycleVariant">
            Cycle combo
          </button>
          <button
            type="button"
            class="act"
            :disabled="!canResetMapping"
            @click="resetMapping"
          >
            Reset mapping
          </button>
          <button type="button" class="act primary" @click="copyThemeForLlm">
            Copy for LLM
          </button>
        </div>
        <p class="variant-note">
          {{ variantLabel }}
          <span v-if="hasOverrides"> · custom picks override auto</span>
          <span v-if="hasLocks"> · locked roles skip cycle</span>
        </p>
      </div>
      <article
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
    </template>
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
.controls {
  margin-bottom: 0.45rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.controls-title {
  margin: 0;
  font-size: 0.68rem;
  font-weight: 600;
  color: var(--text-h);
}
.role-grid {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}
.role-row {
  display: grid;
  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.25fr) auto;
  gap: 0.35rem;
  align-items: center;
  font-size: 0.62rem;
  color: var(--text);
}
.role-lock {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  white-space: nowrap;
  font-size: 0.58rem;
  color: var(--text);
  cursor: pointer;
  user-select: none;
}
.role-lock input {
  margin: 0;
}
.role-name {
  line-height: 1.25;
}
.role-pick {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  min-width: 0;
}
.swatch {
  flex-shrink: 0;
  width: 1.1rem;
  height: 1.1rem;
  border-radius: 3px;
  border: 1px solid var(--border);
}
.role-select {
  flex: 1;
  min-width: 0;
  font: inherit;
  font-family: var(--mono, monospace);
  font-size: 0.58rem;
  padding: 0.2rem 0.25rem;
  border: 1px solid var(--border);
  border-radius: 3px;
  background: var(--bg);
  color: var(--text-h);
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}
.act {
  font: inherit;
  font-size: 0.65rem;
  padding: 0.3rem 0.45rem;
  border: 1px solid var(--border);
  border-radius: 3px;
  background: var(--bg);
  color: var(--text-h);
  cursor: pointer;
}
.act:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.act.primary {
  border-color: var(--cull-accent);
}
.variant-note {
  margin: 0;
  font-size: 0.6rem;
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
@media (pointer: coarse) {
  .act,
  .role-select {
    min-height: 2.5rem;
  }
}
</style>