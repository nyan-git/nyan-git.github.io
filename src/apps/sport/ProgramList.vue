<script setup>
import { computed, ref } from 'vue'
import { programTypes, stats, toProgram } from './programTypes'
import { data } from './store'
const emit = defineEmits(['play', 'edit'])
const search = ref(''), type = ref(''), sort = ref('name'), newType = ref('treadmill')
const cards = computed(() => data.programs
  .filter(p => (!type.value || p.type === type.value) && p.name.toLowerCase().includes(search.value.toLowerCase()))
  .map(p => ({ ...p, ...stats(p), program: p }))
  .sort((a, b) => sort.value === 'name' ? a.name.localeCompare(b.name) : a[sort.value] - b[sort.value]))
function add(program) { data.programs.push(program); emit('edit', program.id) }
const create = () => add(toProgram({ name: 'Nouveau programme', type: newType.value, steps: [programTypes[newType.value].newStep()] }))
function remove(program) {
  if (confirm(`Supprimer « ${program.name} » ?`)) data.programs.splice(data.programs.indexOf(program), 1)
}
</script>

<template>
  <div class="row">
    <select v-model="newType" aria-label="Discipline"><option v-for="(t, k) in programTypes" :key="k" :value="k">{{ t.label }}</option></select>
    <button class="primary" @click="create">Créer</button>
  </div>
  <div class="row">
    <input v-model="search" placeholder="Rechercher" aria-label="Rechercher">
    <select v-model="type" aria-label="Filtrer"><option value="">Tous</option><option v-for="(t, k) in programTypes" :key="k" :value="k">{{ t.label }}</option></select>
    <select v-model="sort" aria-label="Trier"><option value="name">Nom</option><option value="minutes">Durée</option><option value="difficulty">Difficulté</option></select>
  </div>
  <div class="grid">
    <article v-for="c in cards" :key="c.id" class="card">
      <h3>{{ c.name }}</h3>
      <p>{{ programTypes[c.type].label }}, {{ c.minutes }} min, difficulté {{ c.difficulty }}/5, {{ c.equipment ? 'avec' : 'sans' }} équipement</p>
      <p v-if="c.speed">Vitesse min/moy/max : {{ c.speed }} km/h<br>Pente min/moy/max : {{ c.incline }} %</p>
      <p v-if="c.load">Charge max : {{ c.load }} kg</p>
      <button class="primary" @click="emit('play', c.id)">Lancer</button>
      <button @click="emit('edit', c.id)">Modifier</button>
      <button @click="add(toProgram({ ...c.program, name: c.name + ' (copie)' }))">Dupliquer</button>
      <button @click="remove(c.program)">Supprimer</button>
    </article>
  </div>
</template>
