<script setup>
import { computed } from 'vue'
import { data, today } from './store'
import { weekly } from './domain/session'

const week = computed(() => {
  const monday = Date.parse(weekly([], today(), 1)[0].week)
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday + i * 864e5), date = d.toISOString().slice(0, 10)
    return { date, day: d.toLocaleDateString('fr', { weekday: 'short' }), number: d.getUTCDate(), sessions: data.sessions.filter(s => s.date === date) }
  })
})
</script>

<template>
  <section class="card">
    <h3>La semaine en un coup d’œil</h3>
    <div class="week">
      <div v-for="d in week" :key="d.date" :class="{ today: d.date === today() }">
        <small>{{ d.day }}</small><b>{{ d.number }}</b>
        <span v-for="(s, i) in d.sessions" :key="i" class="chip" :title="s.name">{{ s.name }}</span>
      </div>
    </div>
  </section>
</template>
