<script setup>
import { computed, onUnmounted, ref } from 'vue'
import * as treadmill from './treadmill'
import { addSession } from './store'
import SessionSummary from './SessionSummary.vue'
import { data } from './store'
import { addRound, canRemoveRound, removeRound, roundSegments } from './domain/circuit'
import LiveControls from './LiveControls.vue'
import { adjustExercise, adjustTarget } from './domain/adjust'
import { record } from './domain/session'

const props = defineProps({ program: Object })
const emit = defineEmits(['close', 'stay'])
const asking = ref(false)
const finished = ref(null)
const segments = ref(roundSegments(props.program))
const isTreadmill = props.program.type === 'treadmill'

const index = ref(0), remaining = ref(segments.value[0].seconds), running = ref(false), busy = ref(false)
const connected = ref(treadmill.isConnected()), message = ref(''), countdown = ref(0)
const segment = computed(() => segments.value[index.value])
const rounds = computed(() => new Set(segments.value.filter(s => s.block === segment.value.block).map(s => s.round)).size)
const isCircuit = computed(() => props.program.blocks[segment.value.block].rounds > 1)
const track = []
let elapsed = 0, measured = null, saved = false, last, lock, moved = false, stoppedSince = 0, alive = true

const report = error => { message.value = `${error.message}. Utilisez la console du tapis.` }
const drive = action => { if (isTreadmill && connected.value) action().catch(report) }

// Enregistre la séance une seule fois. `completed` : dernière étape validée.
function saveSession(completed = false) {
  if (saved || (!completed && !elapsed)) return
  saved = true
  addSession({ name: props.program.name, minutes: Math.round(elapsed / 60) }, {
    program: JSON.parse(JSON.stringify(props.program)),
    duration: Math.max(1, Math.round(elapsed)),
    ...(isTreadmill && { track })
  })
  finished.value = data.sessions[0].id
}
// Vrai si l’on peut partir sans rien perdre ; sinon demande quoi faire.
function requestLeave() {
  if (saved || !elapsed) return true
  if (running.value) pause()
  asking.value = true
  return false
}
defineExpose({ requestLeave })
function quit() { if (requestLeave()) emit('close') }
function keepSession() {
  asking.value = false
  drive(treadmill.stop)
  saveSession()
}
function discardSession() {
  saved = true
  emit('close')
}
function resume() {
  asking.value = false
  emit('stay')
}
function onSpeed(speed) {
  measured = speed
  if (speed > 0) { moved = true; stoppedSince = 0 }
  else if (running.value && moved) {
    stoppedSince ||= Date.now()
    if (Date.now() - stoppedSince > 2000) running.value = false
  }
}
async function connect() {
  busy.value = true
  try {
    await treadmill.connect({ onSpeed, onDisconnect: () => {
      connected.value = running.value = false
      measured = null
      message.value = 'Connexion perdue. Arrêtez la bande sur la console.'
    } })
    connected.value = true
  } catch (error) { message.value = error.message }
  busy.value = false
}

async function play() {
  busy.value = true
  message.value = ''
  if (isTreadmill && connected.value) {
    for (countdown.value = 5; countdown.value && alive; countdown.value--) await new Promise(r => setTimeout(r, 1000))
    if (!alive) return
    await treadmill.start().catch(report)
    moved = false; stoppedSince = 0
    drive(() => treadmill.setTarget(segment.value.target))
  }
  last = Date.now(); running.value = true; busy.value = false
  lock = await navigator.wakeLock?.request('screen').catch(() => null)
}
function pause() { running.value = false; drive(treadmill.pause) }

function next() {
  if (index.value === segments.value.length - 1) {
    running.value = false
    saveSession(true)
    return drive(treadmill.stop)
  }
  index.value++
  remaining.value = segment.value.seconds
  if (running.value && segment.value.target) drive(() => treadmill.setTarget(segment.value.target))
}
// Plusieurs appuis rapprochés n’envoient qu’une seule commande au tapis.
let sending
function adjust(key, delta) {
  if (!segment.value.target) {
    const before = segment.value.seconds
    segments.value = adjustExercise(props.program.type, segments.value, index.value, key, delta)
    if (key === 'seconds') remaining.value = Math.max(1, remaining.value + segment.value.seconds - before)
    return
  }
  segments.value = adjustTarget(segments.value, index.value, key, delta)
  clearTimeout(sending)
  sending = setTimeout(() => {
    if (running.value) drive(() => treadmill.setTarget(segment.value.target))
  }, 400)
}
const timer = setInterval(() => {
  const now = Date.now()
  if (running.value) {
    const { target } = segment.value
    if (target) record(track, elapsed, measured ?? target.speed, target.incline)
    elapsed += (now - last) / 1000
  }
  if (running.value && segment.value.seconds) {
    remaining.value -= (now - last) / 1000
    if (remaining.value <= 0) next()
  }
  last = now
}, 250)
onUnmounted(() => { saveSession(); alive = false; clearInterval(timer); clearTimeout(sending); lock?.release(); drive(treadmill.stop) })

const duration = s => s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}`
const clock = computed(() => {
  const s = Math.max(0, Math.ceil(remaining.value))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
})
</script>

<template>
  <SessionSummary v-if="finished" :id="finished" :steps="index + 1" :total="segments.length" @close="$emit('close')" />
  <div v-else class="player">
  <button :disabled="busy" @click="quit">← Quitter la séance</button>
  <div v-if="asking" class="overlay" role="dialog" aria-modal="true" aria-label="Quitter la séance">
    <div class="card">
      <h2>Quitter la séance ?</h2>
      <p>La séance est en pause. Voulez-vous l’enregistrer ?</p>
      <div class="actions">
        <button class="primary" @click="keepSession">Enregistrer et quitter</button>
        <button @click="discardSession">Quitter sans enregistrer</button>
        <button @click="resume">Continuer la séance</button>
      </div>
    </div>
  </div>
  <h2>{{ program.name }}</h2>
  <button v-if="isTreadmill && !connected" :disabled="busy || running" @click="connect">Connecter le tapis (facultatif)</button>
  <div class="card">
    <p>Étape {{ index + 1 }}/{{ segments.length }} : {{ segment.label }}</p>
    <div class="clock">{{ countdown || (segment.seconds ? clock : 'À vous') }}</div>
  </div>
  <LiveControls :segment="segment" @adjust="adjust" />
  <div v-if="segments[index + 1]" class="next">
    <small>Étapes restantes : {{ segments.length - index - 1 }}</small>
    <div class="carousel" tabindex="0" role="list" aria-label="Étapes restantes">
      <div v-for="(s, i) in segments.slice(index + 1)" :key="index + i" class="card" role="listitem">
        <small>{{ i ? `Étape ${index + i + 2}` : 'Prochaine étape' }}</small>
        <h3>{{ s.label }}</h3>
        <span class="muted">{{ s.seconds ? duration(s.seconds) : 'Au nombre de répétitions' }}</span>
      </div>
    </div>
  </div>
  <div v-if="isCircuit" class="actions">
    <span class="muted">Tour {{ segment.round + 1 }} sur {{ rounds }}</span>
    <button :disabled="!canRemoveRound(segments, segment.block, index)" @click="segments = removeRound(segments, segment.block)">− Tour</button>
    <button @click="segments = addRound(segments, segment.block)">+ Tour</button>
  </div>
  <p role="status">{{ countdown ? 'La bande va démarrer, placez-vous sur les repose-pieds.' : message }}</p>
  <div class="actions">
    <button v-if="!running" class="primary" :disabled="busy" @click="play">{{ index || remaining !== segment.seconds ? 'Reprendre' : 'Démarrer' }}</button>
    <button v-else @click="pause">Pause</button>
    <button :disabled="busy" @click="next">{{ index === segments.length - 1 ? 'Terminer la séance' : 'Étape suivante' }}</button>
  </div>
  </div>
</template>
