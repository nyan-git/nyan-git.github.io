<script setup>
import { ref } from 'vue'
import { undo } from './store'
import WeekCard from './WeekCard.vue'
import GoalsCard from './GoalsCard.vue'
import Evolution from './Evolution.vue'
import WeightCard from './WeightCard.vue'
import SessionsCard from './SessionsCard.vue'

const widgets = { week: WeekCard, goals: GoalsCard, weight: WeightCard, sessions: SessionsCard, evolution: Evolution }
// La disposition est propre à chaque appareil.
const KEY = 'homestation.widgets'
const saved = (localStorage.getItem(KEY) ?? '').split(',').filter(k => k in widgets)
const order = ref([...new Set([...saved, ...Object.keys(widgets)])])
const editing = ref(false)
function move(index, step) {
  const [key] = order.value.splice(index, 1)
  order.value.splice(index + step, 0, key)
  localStorage.setItem(KEY, order.value.join())
}
</script>

<template>
  <button class="link" @click="editing = !editing">{{ editing ? 'Terminer' : 'Réorganiser' }}</button>
  <TransitionGroup tag="div" class="columns" name="page">
    <div v-for="(key, i) in order" :key="key">
      <div v-if="editing">
        <button :disabled="i === 0" @click="move(i, -1)">↑ Monter</button>
        <button :disabled="i === order.length - 1" @click="move(i, 1)">↓ Descendre</button>
      </div>
      <component :is="widgets[key]" />
    </div>
  </TransitionGroup>
  <div v-if="undo" class="toast" role="status">Élément supprimé <button @click="undo()">Annuler</button></div>
</template>
