<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useWorkspace } from '../../composables/workspaceContext'

const { showAboutDialog, closeAboutDialog } = useWorkspace()

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') closeAboutDialog()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div
    v-if="showAboutDialog"
    class="backdrop"
    role="presentation"
    @click.self="closeAboutDialog"
  >
    <article class="sheet" role="dialog" aria-labelledby="about-title">
      <header class="head">
        <h2 id="about-title">Research &amp; about</h2>
        <button type="button" class="close" aria-label="Close" @click="closeAboutDialog">
          ×
        </button>
      </header>
      <p>
        Independent digital reconstruction of Edith Jean Blanc Miller&apos;s
        <strong>first-generation Color Culler</strong> (1951). Not endorsed by
        Miller, Desarco Corporation, or any rights holder.
      </p>
      <h3>Evidence labels</h3>
      <ul>
        <li><strong>DOCUMENTED</strong> — supported by a named source in research docs</li>
        <li><strong>RECONSTRUCTION</strong> — deliberate provisional implementation choice</li>
        <li><strong>UNVERIFIED</strong> — needs further investigation</li>
        <li><strong>MODERN_EXTENSION</strong> — contemporary UX or engineering convenience</li>
      </ul>
      <h3>Color provenance</h3>
      <p>
        <code>GENERATED_PLACEHOLDER</code> and <code>RECONSTRUCTED_ESTIMATE</code>
        screen values do <strong>not</strong> reproduce historical pigments or
        physical chips.
      </p>
      <h3>Repository docs</h3>
      <ul class="docs">
        <li><code>docs/research/historical-evidence.md</code></li>
        <li><code>docs/research/assumptions.md</code></li>
        <li><code>docs/research/open-questions.md</code></li>
        <li><code>specs/MILLER_COLOR_CULLER_MILESTONE_1_SPEC.md</code></li>
      </ul>
      <h3>Keyboard &amp; drag</h3>
      <ul>
        <li>Teal knobs rotate planes and grayscale; purple knob rotates grill; purple pivot translates grill</li>
        <li>Focus matrix: <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd> nudge grill</li>
        <li><kbd>Shift</kbd> + arrows: nudge selected plane</li>
        <li><kbd>Alt</kbd> + arrows: nudge grayscale</li>
        <li><kbd>Ctrl</kbd>/<kbd>⌘</kbd> + arrows: 1px fine steps</li>
        <li><kbd>?</kbd> help · <kbd>Esc</kbd> close dialogs</li>
      </ul>
      <p class="hint">Press <kbd>Esc</kbd> to close.</p>
    </article>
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
  padding: 1rem;
}
.sheet {
  width: min(520px, 100%);
  max-height: 85vh;
  overflow: auto;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 0.75rem 1rem 1rem;
  font-size: 0.85rem;
  line-height: 1.5;
  color: var(--text-h);
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.head h2 {
  margin: 0;
  font-size: 1.05rem;
}
.close {
  border: none;
  background: none;
  font-size: 1.25rem;
  cursor: pointer;
}
h3 {
  font-size: 0.9rem;
  margin: 1rem 0 0.35rem;
}
ul {
  margin: 0.25rem 0 0;
  padding-left: 1.2rem;
}
.docs {
  list-style: none;
  padding: 0;
}
.docs li {
  margin-bottom: 0.25rem;
}
.hint {
  margin: 1rem 0 0;
  font-size: 0.75rem;
  color: var(--text);
}
kbd {
  font-family: var(--mono, monospace);
  padding: 0.1rem 0.3rem;
  border: 1px solid var(--border);
  border-radius: 3px;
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
    padding-bottom: calc(1rem + env(safe-area-inset-bottom));
  }
  .close {
    min-width: 2.75rem;
    min-height: 2.75rem;
  }
}
</style>