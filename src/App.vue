<script setup>
import { shallowRef } from 'vue'
import sport from './apps/sport'
import { notice } from './shared/notify'
import AuthGate from './shared/AuthGate.vue'
// Les futures parties (médiathèque, journal, tâches) s’ajoutent à cette liste.
const sections = [sport]
const current = shallowRef(null)
</script>

<template>
  <AuthGate>
    <Transition name="page" mode="out-in">
      <div v-if="current" :key="current.name">
        <button class="link" @click="current = null">← Home Station</button>
        <component :is="current.component" />
      </div>
      <div v-else>
        <div class="cover" />
        <h1>Home Station</h1>
        <div class="grid">
          <button v-for="s in sections" :key="s.name" class="card tile" @click="current = s">{{ s.name }}</button>
        </div>
      </div>
    </Transition>
  </AuthGate>
  <Transition name="page"><div v-if="notice" class="toast top" role="status">{{ notice }}</div></Transition>
</template>
