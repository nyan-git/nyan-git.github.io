<script setup>
import { plannedTrack } from './domain/session'
import { toSegments } from './programTypes'
import ProgramDetails from './ProgramDetails.vue'
import SessionStats from './SessionStats.vue'
defineProps({ program: Object })
</script>

<template>
  <section class="card fade">
    <h2>Détails du programme</h2>
    <SessionStats v-if="program.type === 'treadmill'" v-bind="plannedTrack(toSegments(program))" :segments="toSegments(program)" />
    <ProgramDetails v-else :program="program" />
  </section>
</template>
