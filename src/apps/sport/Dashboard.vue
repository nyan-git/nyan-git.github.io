<script setup>
import { computed } from 'vue'
import { data, today, undo } from './store'
import WeightCard from './WeightCard.vue'
import Evolution from './Evolution.vue'
import SessionsCard from './SessionsCard.vue'
const monday = () => { const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.toLocaleDateString('sv') }
const periods = computed(() => [
  { key: 'week', label: 'Cette semaine', from: monday() },
  { key: 'month', label: 'Ce mois', from: today().slice(0, 8) + '01' }
].map(p => ({ ...p, done: data.sessions.filter(s => s.date >= p.from).length })))
const week = computed(() => Array.from({ length: 7 }, (_, i) => {
  const d = new Date(monday() + 'T12:00'); d.setDate(d.getDate() + i)
  const date = d.toLocaleDateString('sv')
  return { date, day: d.toLocaleDateString('fr', { weekday: 'short' }), number: d.getDate(), sessions: data.sessions.filter(x => x.date === date) }
}))
const ring = p => ({ '--done': Math.min(100, p.done / (data.goals[p.key] || 1) * 100) + '%' })
</script>

<template>
  <section class="card">
    <h3>La semaine en un coup d’œil</h3>
    <div class="week">
      <div v-for="d in week" :key="d.date" :class="{ today: d.date === today() }">
        <small>{{ d.day }}</small><b>{{ d.number }}</b>
        <span v-for="(x, i) in d.sessions" :key="i" class="chip" :title="x.name">{{ x.name }}</span>
      </div>
    </div>
  </section>
  <div class="grid">
    <section v-for="p in periods" :key="p.key" class="card goal">
      <h3>{{ p.label }}</h3>
      <div class="ring" :style="ring(p)"><b>{{ p.done }}/{{ data.goals[p.key] }}</b></div>
      <label>Objectif <input v-model.number="data.goals[p.key]" type="number" min="1"></label>
    </section>
  </div>
  <Evolution />
  <div class="columns"><WeightCard /><SessionsCard /></div>
  <div v-if="undo" class="toast" role="status">Élément supprimé <button @click="undo()">Annuler</button></div>
</template>
