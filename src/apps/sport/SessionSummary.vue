<script setup>
import { computed } from 'vue'
import { data } from './store'
import SessionStats from './SessionStats.vue'

const props = defineProps({ id: String, steps: Number, total: Number })
defineEmits(['close'])
const session = computed(() => data.sessions.find(s => s.id === props.id))
const previous = computed(() => data.sessions.find(s => s.id !== props.id && s.name === session.value?.name))
const feelings = ['Très facile', 'Facile', 'Correct', 'Difficile', 'Épuisant']
</script>

<template>
  <section v-if="session" class="card">
    <h3>Séance enregistrée</h3>
    <h2>{{ session.name }}</h2>
    <p>{{ session.minutes || '< 1' }} min · étape {{ steps }} sur {{ total }} atteinte</p>
    <p v-if="previous?.minutes">Dernière fois ({{ previous.date }}) : {{ previous.minutes }} min.</p>
    <SessionStats v-if="session.track?.length" :track="session.track" :duration="session.duration" />
    <h3>Votre ressenti</h3>
    <div class="chips"><button v-for="f in feelings" :key="f" :class="{ primary: session.feeling === f }" @click="session.feeling = f">{{ f }}</button></div>
    <input v-model="session.note" placeholder="Commentaire" aria-label="Commentaire">
    <div class="actions"><button class="primary" @click="$emit('close')">Terminer</button></div>
  </section>
</template>
