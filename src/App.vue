<script setup>
import { shallowRef } from 'vue'
import sport from './apps/sport'
import { notice } from './shared/notify'
import AccountMenu from './shared/AccountMenu.vue'
import AuthGate from './shared/AuthGate.vue'
// Les futures parties (médiathèque, journal, tâches) s’ajoutent à cette liste.
const sections = [sport]
// Un lien partagé ouvre directement l’application concernée.
const current = shallowRef(sections.find(s => s.opensWith?.(location.hash)) ?? null)
</script>

<template>
  <AuthGate>
    <Transition name="page" mode="out-in">
      <component :is="current.component" v-if="current" :key="current.name" @home="current = null" />
      <div v-else>
        <div class="head"><h1>Home Station</h1><AccountMenu /></div>
        <div class="grid">
          <button v-for="s in sections" :key="s.name" class="card big" @click="current = s">{{ s.name }}</button>
        </div>
      </div>
    </Transition>
  </AuthGate>
  <Transition name="page"><div v-if="notice" class="toast top" role="status">{{ notice }}</div></Transition>
</template>
