<script setup>
defineProps({ segments: Array })
// Orange : côte. Clair : échauffement, retour au calme et repos.
function color({ target, label }, index, list) {
  if (target?.incline > 0) return 'var(--accent)'
  const light = target ? index === 0 || index === list.length - 1 : label === 'Repos'
  return light ? 'var(--soft)' : 'var(--go)'
}
const height = ({ target, label }, list) => target
  ? target.speed / Math.max(...list.map(s => s.target.speed)) * 100
  : label === 'Repos' ? 35 : 100
</script>

<template>
  <div class="profile" role="img" aria-label="Profil de la séance">
    <i v-for="(s, i) in segments" :key="i" :title="s.label" :style="{ flex: s.seconds || 40, height: height(s, segments) + '%', background: color(s, i, segments) }" />
  </div>
</template>
