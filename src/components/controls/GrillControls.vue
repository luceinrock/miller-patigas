<script setup lang="ts">
import { useWorkspace } from '../../composables/workspaceContext'

const { workspace, setGrillTransform, resetGrillTransform, setKeyboardTarget } =
  useWorkspace()
const g = workspace.grillTransform
</script>

<template>
  <fieldset class="controls" tabindex="0" @focus="setKeyboardTarget('grill')">
    <legend>Grill</legend>
    <div class="row">
      <label>
        X
        <input
          type="number"
          step="1"
          :value="g.translateX"
          @input="
            setGrillTransform({
              translateX: Number(($event.target as HTMLInputElement).value),
            })
          "
        />
      </label>
      <label>
        Y
        <input
          type="number"
          step="1"
          :value="g.translateY"
          @input="
            setGrillTransform({
              translateY: Number(($event.target as HTMLInputElement).value),
            })
          "
        />
      </label>
      <label>
        Rotation (°)
        <input
          type="number"
          step="5"
          :value="g.rotationDegrees"
          @input="
            setGrillTransform({
              rotationDegrees: Number(($event.target as HTMLInputElement).value),
            })
          "
        />
      </label>
    </div>
    <div class="row toggles">
      <label class="check">
        <input
          type="checkbox"
          :checked="g.mirroredX"
          @change="
            setGrillTransform({
              mirroredX: ($event.target as HTMLInputElement).checked,
            })
          "
        />
        Mirror X
      </label>
      <label class="check">
        <input
          type="checkbox"
          :checked="g.mirroredY"
          @change="
            setGrillTransform({
              mirroredY: ($event.target as HTMLInputElement).checked,
            })
          "
        />
        Mirror Y
      </label>
      <button type="button" class="btn" @click="resetGrillTransform()">Reset</button>
    </div>
  </fieldset>
</template>

<style scoped>
.controls {
  border: 1px solid var(--border);
  border-radius: 4px;
  padding: 0.5rem 0.6rem 0.65rem;
  margin: 0;
  font-size: 0.78rem;
}
legend {
  padding: 0 0.25rem;
  font-weight: 600;
}
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: flex-end;
  margin-top: 0.35rem;
}
label {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  color: var(--text);
}
input[type='number'] {
  width: 4.5rem;
  font: inherit;
  padding: 0.2rem 0.35rem;
  border: 1px solid var(--border);
  border-radius: 3px;
  background: var(--bg);
  color: var(--text-h);
}
.toggles {
  align-items: center;
}
.check {
  flex-direction: row;
  align-items: center;
  gap: 0.35rem;
  cursor: pointer;
}
.btn {
  font: inherit;
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
  border: 1px solid var(--border);
  border-radius: 3px;
  background: var(--bg);
  cursor: pointer;
}
.btn:hover {
  border-color: var(--text);
}
</style>