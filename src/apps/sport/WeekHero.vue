<script setup>
import { computed, ref } from 'vue'
import { notify } from '../../shared/notify'
import { weekly } from './domain/session'
import { addSession, data, today } from './store'

const editing = ref(false)
const monday = computed(() => weekly([], today(), 1)[0].week)
const count = from => data.sessions.filter(s => s.date >= from).length
const week = computed(() => Array.from({ length: 7 }, (_, i) => {
  const d = new Date(Date.parse(monday.value) + i * 864e5), date = d.toISOString().slice(0, 10)
  return { date, day: d.toLocaleDateString('fr', { weekday: 'short' }), number: d.getUTCDate(), count: data.sessions.filter(s => s.date === date).length }
}))
const done = computed(() => count(monday.value))
const month = computed(() => count(today().slice(0, 8) + '01'))
const title = computed(() => done.value >= data.goals.week ? 'Objectif de la semaine atteint' : `Encore ${data.goals.week - done.value} séance(s) cette semaine`)
function add() {
  addSession(data.sessions[0] ?? { name: 'Séance libre' })
  notify('Séance ajoutée à aujourd’hui')
}
</script>

<template>
  <section class="card hero">
    <div class="head">
      <div>
        <h1>{{ title }}</h1>
        <span class="muted">{{ done }} sur {{ data.goals.week }} cette semaine. Ce mois-ci : {{ month }} sur {{ data.goals.month }}.</span>
        <button class="link" style="color:var(--lime)" @click="editing = !editing">Objectifs</button>
      </div>
      <button class="lime" @click="add">Ajouter une séance</button>
    </div>
    <div v-if="editing" class="row">
      <label>Par semaine <input v-model.number="data.goals.week" type="number" min="1"></label>
      <label>Par mois <input v-model.number="data.goals.month" type="number" min="1"></label>
    </div>
    <div class="week">
      <div v-for="d in week" :key="d.date" :class="{ today: d.date === today() }">
        <small style="color:inherit">{{ d.day }}</small><b>{{ d.number }}</b>
        <small style="color:inherit">{{ d.count ? `${d.count} ✓` : '·' }}</small>
      </div>
    </div>
  </section>
</template>
