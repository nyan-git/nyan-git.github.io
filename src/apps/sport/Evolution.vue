<script setup>
import { computed, ref } from 'vue'
import { weekly } from './domain/session'
import { data, today } from './store'

const metrics = { sessions: 'Séances', minutes: 'Minutes', distance: 'Km au tapis' }
const metric = ref('minutes')
const weeks = computed(() => weekly(data.sessions, today()))
const max = computed(() => Math.max(1, ...weeks.value.map(w => w[metric.value])))
const format = n => Math.round(n * 10) / 10
</script>

<template>
  <section class="card">
    <h3>Évolution sur 12 semaines</h3>
    <div class="row"><button v-for="(label, key) in metrics" :key="key" :class="{ primary: metric === key }" @click="metric = key">{{ label }}</button></div>
    <div class="bars">
      <div v-for="w in weeks" :key="w.week" :title="`Semaine du ${w.week} : ${format(w[metric])}`">
        <small>{{ format(w[metric]) }}</small>
        <i :style="{ height: w[metric] / max * 80 + 'px' }" />
      </div>
    </div>
  </section>
</template>
