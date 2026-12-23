<script setup>
import { computed } from 'vue'
import { goals, programTypes } from './programTypes'
const props = defineProps({ program: Object })
const type = computed(() => programTypes[props.program.type])
const clamp = (step, f) => { step[f.key] = Math.min(f.max, Math.max(f.min, Number(step[f.key]) || 0)) }
let dragged
function drop(steps, index) {
  if (!dragged || (dragged.steps !== steps && dragged.steps.length === 1)) return
  const [step] = dragged.steps.splice(dragged.index, 1)
  steps.splice(index, 0, step)
  dragged = null
}
function remove(block, index) {
  block.steps.splice(index, 1)
  if (!block.steps.length) props.program.blocks.splice(props.program.blocks.indexOf(block), 1)
}
const addBlock = () => props.program.blocks.push({ rounds: 3, steps: [type.value.newStep()] })
</script>

<template>
  <input v-model.lazy="program.name" aria-label="Nom du programme">
  <div class="fields">
    <label>Objectif <select v-model="program.goal"><option value="">Non précisé</option><option v-for="g in goals" :key="g">{{ g }}</option></select></label>
    <label>Difficulté /5 <input v-model.number="program.difficulty" type="number" min="1" max="5"></label>
    <label>Équipement <span class="pill"><input v-model="program.equipment" type="checkbox">&nbsp;Avec</span></label>
  </div>
  <div v-for="(block, b) in program.blocks" :key="b" class="card block">
    <label>Tours du circuit <input v-model.number="block.rounds" type="number" min="1" max="30"></label>
    <div v-for="(step, i) in block.steps" :key="i" class="card" @dragover.prevent @drop="drop(block.steps, i)">
      <span class="handle" draggable="true" @dragstart="e => { dragged = { steps: block.steps, index: i }; e.dataTransfer.setData('text', '') }">⠿ Déplacer</span>
      <input v-if="type.hasName" v-model="step.name" aria-label="Nom de l’exercice">
      <div class="row">
        <label v-for="f in type.fields" :key="f.key">{{ f.label }}
          <input v-model.number="step[f.key]" type="number" :min="f.min" :max="f.max" :step="f.step" @change="clamp(step, f)">
        </label>
      </div>
      <button @click="block.steps.splice(i + 1, 0, { ...step })">Dupliquer</button>
      <button :disabled="program.blocks.length === 1 && block.steps.length === 1" @click="remove(block, i)">Retirer</button>
    </div>
    <button @click="block.steps.push(type.newStep())">Ajouter une étape</button>
  </div>
  <button @click="addBlock">Ajouter un circuit</button>
</template>
