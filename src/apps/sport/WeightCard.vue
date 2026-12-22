<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { change, progress, since } from './domain/weight'
import { notify } from '../../shared/notify'
import { addWeight, data, removeEntry, today } from './store'

const periods = { '7 j': 7, '30 j': 30, '3 mois': 90, '6 mois': 180, '1 an': 365 }
const days = ref(Number(localStorage.getItem('homestation.period')) || 30)
watch(days, value => localStorage.setItem('homestation.period', value))

const form = reactive({ date: today(), kg: data.weights.at(-1)?.kg, note: '' })
const shown = computed(() => since(data.weights, days.value, today()))
const done = computed(() => progress(data.weights, data.goals.weight))
const signed = n => n === null ? 'pas assez de données' : `${n > 0 ? '+' : ''}${n} kg`
const points = computed(() => {
  const list = shown.value, kg = list.map(w => w.kg), min = Math.min(...kg), span = Math.max(...kg) - min || 1
  const start = Date.parse(list[0]?.date), length = Date.parse(list.at(-1)?.date) - start || 1
  return list.map(w => `${(Date.parse(w.date) - start) / length * 300},${75 - (w.kg - min) / span * 70}`).join(' ')
})
const from = ref(''), to = ref('')
const between = computed(() => {
  const pick = date => data.weights.find(w => w.date === date)
  return from.value && to.value ? change([pick(from.value), pick(to.value)].filter(Boolean)) : null
})
function submit() {
  addWeight({ ...form })
  notify('Pesée enregistrée')
  Object.assign(form, { date: today(), note: '' })
}
</script>

<template>
  <section class="card">
    <h3>Poids <span v-if="data.weights.length">: {{ data.weights.at(-1).kg }} kg</span></h3>
    <form class="row" @submit.prevent="submit">
      <input v-model="form.date" type="date" :max="today()" required aria-label="Date">
      <input v-model.number="form.kg" type="number" step="0.1" min="20" max="400" required placeholder="kg" aria-label="Poids en kg">
      <input v-model="form.note" placeholder="Note" aria-label="Note">
      <button class="primary">Enregistrer</button>
    </form>
    <p v-if="!data.weights.length">Notez votre première pesée pour voir la courbe.</p>
    <template v-else>
      <div class="row"><button v-for="(n, label) in periods" :key="n" :class="{ primary: days === n }" @click="days = n">{{ label }}</button></div>
      <svg v-if="shown.length > 1" viewBox="0 0 300 80"><polyline :points="points" fill="none" stroke="var(--accent)" stroke-width="2" /></svg>
      <p>Sur la période : {{ signed(change(shown)) }}. Depuis le départ : {{ signed(change(data.weights)) }}.</p>
      <label>Objectif (kg) <input v-model.number="data.goals.weight" type="number" step="0.1"></label>
      <p v-if="done !== null">Progression : {{ done }} % <progress :value="done" max="100" /></p>
      <div class="row">
        <select v-model="from" aria-label="Première date"><option value="">Du…</option><option v-for="w in data.weights" :key="w.date">{{ w.date }}</option></select>
        <select v-model="to" aria-label="Seconde date"><option value="">Au…</option><option v-for="w in data.weights" :key="w.date">{{ w.date }}</option></select>
        <b v-if="between !== null">{{ signed(between) }}</b>
      </div>
      <details>
        <summary>Historique</summary>
        <div v-for="w in [...shown].reverse()" :key="w.date" class="row">
          <span>{{ w.date }} : {{ w.kg }} kg {{ w.note }}</span>
          <button @click="Object.assign(form, { note: '', ...w })">Modifier</button>
          <button @click="removeEntry('weights', w)">Supprimer</button>
        </div>
      </details>
    </template>
  </section>
</template>
