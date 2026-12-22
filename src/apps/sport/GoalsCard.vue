<script setup>
import { computed, ref } from 'vue'
import { data, today } from './store'
import { weekly } from './domain/session'

const help = ref(false)
const periods = computed(() => [
  { key: 'week', label: 'Cette semaine', from: weekly([], today(), 1)[0].week },
  { key: 'month', label: 'Ce mois', from: today().slice(0, 8) + '01' }
].map(p => ({ ...p, done: data.sessions.filter(s => s.date >= p.from).length })))
const ring = p => ({ '--done': Math.min(100, p.done / (data.goals[p.key] || 1) * 100) + '%' })
</script>

<template>
  <section class="card">
    <h3>Objectifs <button aria-label="Aide" :aria-expanded="help" @click="help = !help">?</button></h3>
    <p v-if="help">Chaque séance enregistrée compte. La semaine commence le lundi.</p>
    <div class="row">
      <div v-for="p in periods" :key="p.key" class="goal">
        <p>{{ p.label }}</p>
        <div class="ring" :style="ring(p)"><b>{{ p.done }}/{{ data.goals[p.key] }}</b></div>
        <label>Objectif <input v-model.number="data.goals[p.key]" type="number" min="1"></label>
      </div>
    </div>
  </section>
</template>
