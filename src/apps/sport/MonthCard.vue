<script setup>
import { computed, ref } from 'vue'
import Expand from '../../shared/Expand.vue'
import { monthDays } from './domain/calendar'
import { data, today } from './store'

const offset = ref(0), picked = ref(null)
const month = computed(() => {
  const [y, m] = today().split('-').map(Number)
  return new Date(Date.UTC(y, m - 1 + offset.value, 1))
})
const title = computed(() => month.value.toLocaleDateString('fr', { month: 'long', year: 'numeric', timeZone: 'UTC' }))
const days = computed(() => monthDays(month.value.getUTCFullYear(), month.value.getUTCMonth()))
const on = date => data.sessions.filter(s => s.date === date)
const total = computed(() => days.value.reduce((t, d) => t + (d ? on(d).length : 0), 0))
function shift(step) { offset.value += step; picked.value = null }
</script>

<template>
  <section class="card">
    <div class="head">
      <button aria-label="Mois précédent" @click="shift(-1)">‹</button>
      <h2>{{ title }}</h2>
      <button aria-label="Mois suivant" :disabled="offset >= 0" @click="shift(1)">›</button>
    </div>
    <p class="muted">{{ total }} séance(s) ce mois</p>
    <div :key="offset" class="month fade">
      <small v-for="(d, i) in ['L', 'M', 'M', 'J', 'V', 'S', 'D']" :key="'h' + i">{{ d }}</small>
      <template v-for="(date, i) in days" :key="date ?? i">
        <span v-if="!date" />
        <button v-else :class="{ done: on(date).length, today: date === today(), picked: date === picked }" :aria-label="`${date} : ${on(date).length} séance(s)`" @click="picked = picked === date ? null : date">{{ Number(date.slice(8)) }}</button>
      </template>
    </div>
    <Expand><div v-if="picked">
      <p v-if="!on(picked).length" class="muted">Aucune séance ce jour-là.</p>
      <div v-for="(s, i) in on(picked)" :key="s.id ?? i" class="item"><b>{{ s.name }}</b> <span class="muted">{{ s.minutes ? `${s.minutes} min` : '' }}</span></div>
    </div></Expand>
  </section>
</template>
