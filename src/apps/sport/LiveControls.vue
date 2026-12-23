<script setup>
import { computed } from 'vue'

const props = defineProps({ segment: Object })
defineEmits(['adjust'])
const controls = computed(() => {
  const { target, step } = props.segment
  if (target) return [
    { key: 'speed', label: 'Vitesse', unit: 'km/h', delta: .5, value: target.speed },
    { key: 'incline', label: 'Pente', unit: '%', delta: .5, value: target.incline }
  ]
  if (!step) return []
  return [
    { key: 'load', label: 'Charge', unit: 'kg', delta: 2.5, value: step.load },
    step.seconds
      ? { key: 'seconds', label: 'Durée', unit: 's', delta: 10, value: step.seconds }
      : { key: 'reps', label: 'Répétitions', unit: '', delta: 1, value: step.reps }
  ]
})
</script>

<template>
  <div v-if="controls.length" class="card live">
    <div v-for="c in controls" :key="c.key">
      <small>{{ c.label }}</small>
      <div class="stepper">
        <button :aria-label="`Diminuer : ${c.label}`" @click="$emit('adjust', c.key, -c.delta)">−</button>
        <b>{{ c.value.toLocaleString('fr') }} {{ c.unit }}</b>
        <button :aria-label="`Augmenter : ${c.label}`" @click="$emit('adjust', c.key, c.delta)">+</button>
      </div>
    </div>
  </div>
</template>
