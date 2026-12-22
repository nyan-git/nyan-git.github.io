<script setup>
import { undo } from './store'
import WeekHero from './WeekHero.vue'
import WeightCard from './WeightCard.vue'
import SessionsCard from './SessionsCard.vue'
import Evolution from './Evolution.vue'
defineEmits(['play'])
</script>

<template>
  <WeekHero />
  <div class="columns">
    <Evolution class="wide" />
    <SessionsCard @play="$emit('play', $event)" />
    <WeightCard />
  </div>
  <div v-if="undo" class="toast" role="status">Élément supprimé <button @click="undo()">Annuler</button></div>
</template>
