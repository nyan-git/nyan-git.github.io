<script setup>
import { computed } from 'vue'
import { programTypes } from './programTypes'
const props = defineProps({ program: Object })
const type = computed(() => programTypes[props.program.type])
const clamp = (step, f) => { step[f.key] = Math.min(f.max, Math.max(f.min, Number(step[f.key]) || 0)) }
</script>

<template>
  <input v-model.lazy="program.name" aria-label="Nom du programme">
  <div v-for="(step, i) in program.steps" :key="i" class="card">
    <input v-if="type.hasName" v-model="step.name" aria-label="Nom de l’exercice">
    <div class="row">
      <label v-for="f in type.fields" :key="f.key">{{ f.label }}
        <input v-model.number="step[f.key]" type="number" :min="f.min" :max="f.max" :step="f.step" @change="clamp(step, f)">
      </label>
    </div>
    <button @click="program.steps.splice(i + 1, 0, { ...step })">Dupliquer</button>
    <button :disabled="program.steps.length === 1" @click="program.steps.splice(i, 1)">Retirer</button>
  </div>
</template>
