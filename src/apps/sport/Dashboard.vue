<script setup>
import { computed, ref } from 'vue'
import { addSession, addWeight, data, today } from './store'
const kg = ref('')
const monday = () => { const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.toLocaleDateString('sv') }
const periods = computed(() => [
  { key: 'week', label: 'Cette semaine', from: monday() },
  { key: 'month', label: 'Ce mois', from: today().slice(0, 8) + '01' }
].map(p => ({ ...p, done: data.sessions.filter(s => s.date >= p.from).length })))
const recent = computed(() => data.weights.slice(-30))
const points = computed(() => {
  const values = recent.value.map(w => w.kg), min = Math.min(...values), span = Math.max(...values) - min || 1
  return values.map((v, i) => `${i / (values.length - 1) * 300},${55 - (v - min) / span * 50}`).join(' ')
})
function submit() { if (kg.value > 0) addWeight(kg.value); kg.value = '' }
</script>

<template>
  <div class="card">
    <div v-for="p in periods" :key="p.key" class="row">
      <span>{{ p.label }} : {{ p.done }} séance(s)<progress :value="p.done" :max="data.goals[p.key]" /></span>
      <label>Objectif <input v-model.number="data.goals[p.key]" type="number" min="1"></label>
    </div>
  </div>
  <div class="card">
    <h3>Poids <span v-if="recent.length">: {{ recent.at(-1).kg }} kg</span></h3>
    <svg v-if="recent.length > 1" viewBox="0 0 300 60"><polyline :points="points" fill="none" stroke="var(--go)" stroke-width="2" /></svg>
    <form class="row" @submit.prevent="submit">
      <input v-model.number="kg" type="number" step="0.1" placeholder="kg aujourd’hui" aria-label="Poids en kg">
      <button>Noter</button>
    </form>
  </div>
  <div class="card">
    <h3>Derniers entraînements</h3>
    <p v-for="(s, i) in data.sessions.slice(0, 5)" :key="i">{{ s.date }} : {{ s.name }}</p>
    <p v-if="!data.sessions.length">Aucune séance terminée.</p>
    <button @click="addSession({ name: 'Séance libre' })">Ajouter une séance faite hors appli</button>
  </div>
</template>
