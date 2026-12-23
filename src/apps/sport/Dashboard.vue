<script setup>
import { undo } from './store'
import WeekHero from './WeekHero.vue'
import WeightCard from './WeightCard.vue'
import SessionsCard from './SessionsCard.vue'
import MonthCard from './MonthCard.vue'
import ReminderCard from './ReminderCard.vue'
import Evolution from './Evolution.vue'
defineEmits(['play'])
</script>

<template>
  <WeekHero />
  <div class="columns">
    <Evolution class="wide" />
    <WeightCard class="wide"/>
    <MonthCard/>
    <SessionsCard @play="$emit('play', $event)" />
    <ReminderCard />
  </div>
  <div v-if="undo" class="toast" role="status">Élément supprimé <button @click="undo()">Annuler</button></div>
</template>
