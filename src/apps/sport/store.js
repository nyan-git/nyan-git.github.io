// Données du sport, enregistrées automatiquement à chaque changement.
import { ref } from 'vue'
import { load } from '../../shared/storage'
import { useStore } from '../../shared/sync'
import { stats, toProgram, toSegments } from './programTypes'
import { plannedTrack } from './domain/session'

// Union sans perte : en cas de conflit, la version de cet appareil l’emporte.
const union = (local, remote, key) => [...new Map([...remote, ...local].map(x => [key(x), x])).values()]
export const data = useStore('sport', {
  defaults: () => ({ programs: [], drafts: [], weights: [], sessions: [], goals: { week: 3, month: 12 } }),
  legacy: () => {
    const programs = load('homestation.programs')
    localStorage.removeItem('homestation.programs')
    return programs && { programs: programs.map(toProgram) }
  },
  merge: (local, remote) => ({
    programs: union(local.programs, remote.programs, p => p.id),
    drafts: union(local.drafts, remote.drafts ?? [], p => p.id),
    weights: union(local.weights, remote.weights, w => w.date).sort((a, b) => a.date.localeCompare(b.date)),
    sessions: union(local.sessions, remote.sessions, s => s.id ?? s.date + s.name).sort((a, b) => b.date.localeCompare(a.date)),
    goals: local.goals
  })
})

export const today = () => new Date().toLocaleDateString('sv')
const byDate = (a, b) => a.date.localeCompare(b.date)

export function addSession({ name, minutes = 30, note = '' }, recording = {}) {
  data.sessions.unshift({ id: crypto.randomUUID(), name, minutes, note, date: today(), ...recording })
}
// Une seule pesée par jour : la nouvelle remplace l’ancienne.
export function addWeight({ date, kg, note }) {
  data.weights = [...data.weights.filter(w => w.date !== date), { date, kg, note }].sort(byDate)
}

export const undo = ref(null)
let timer
export function removeEntry(list, entry) {
  const [removed] = data[list].splice(data[list].indexOf(entry), 1)
  clearTimeout(timer)
  timer = setTimeout(() => { undo.value = null }, 8000)
  undo.value = () => {
    data[list].push(removed)
    data[list].sort(byDate)
    if (list === 'sessions') data[list].reverse()
    undo.value = null
  }
}

// Note un programme comme fait aujourd’hui : durée et distance sont calculées.
export function logProgram(program) {
  const copy = JSON.parse(JSON.stringify(program))
  addSession({ name: program.name, minutes: stats(program).minutes },
    { program: copy, ...(program.type === 'treadmill' && plannedTrack(toSegments(program))) })
}
