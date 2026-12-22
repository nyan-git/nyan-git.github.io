<script setup>
import { shallowRef } from 'vue'
import SportHub from './sport/SportHub.vue'
// Les futures parties (médiathèque, journal, tâches) s’ajoutent à cette liste.
const sections = [{ name: 'Sport', component: SportHub }]
const current = shallowRef(null)
</script>

<template>
  <h1>Home Station</h1>
  <template v-if="current">
    <button @click="current = null">Accueil</button>
    <component :is="current" />
  </template>
  <button v-else v-for="s in sections" :key="s.name" class="card primary" @click="current = s.component">{{ s.name }}</button>
</template>
