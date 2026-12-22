<script setup>
import { computed, ref } from 'vue'
import { plannedTrack } from './domain/session'
import { programTypes, stats, toSegments } from './programTypes'
import SessionStats from './SessionStats.vue'

const props = defineProps({ program: Object })
const open = ref(false)
const type = computed(() => programTypes[props.program.type])
const summary = computed(() => stats(props.program))
const describe = step => type.value.fields.filter(f => step[f.key]).map(f => `${f.label} ${step[f.key]}`).join(', ')
</script>

<template>
  <p>{{ type.label }}{{ program.goal && `, ${program.goal}` }}, {{ summary.minutes }} min, difficulté {{ program.difficulty }}/5, {{ program.equipment ? 'avec' : 'sans' }} équipement</p>
  <details @toggle="open = $event.target.open">
    <summary>Détails</summary>
    <template v-if="open">
      <div v-for="(b, i) in program.blocks" :key="i">
        <b v-if="b.rounds > 1">Circuit × {{ b.rounds }}</b>
        <ul><li v-for="(s, j) in b.steps" :key="j">{{ s.name }} {{ describe(s) }}</li></ul>
      </div>
      <SessionStats v-if="program.type === 'treadmill'" v-bind="plannedTrack(toSegments(program))" />
    </template>
  </details>
</template>
