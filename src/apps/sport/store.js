// Données du sport, enregistrées automatiquement à chaque changement.
import { reactive, watch } from 'vue'
import { load, save } from '../../shared/storage'
import { useSync } from '../../shared/sync'
import { toProgram } from './programTypes'

const KEY = 'homestation.sport'
const saved = load(KEY) ?? { programs: (load('homestation.programs') ?? []).map(toProgram) }
export const data = reactive({ programs: [], weights: [], sessions: [], goals: { week: 3, month: 12 }, ...saved })
watch(data, value => save(KEY, value), { deep: true })

// Union sans perte : en cas de conflit, la version de cet appareil l’emporte.
const union = (local, remote, key) => [...new Map([...remote, ...local].map(x => [key(x), x])).values()]
useSync('sport', data, (local, remote) => ({
  programs: union(local.programs, remote.programs, p => p.id),
  weights: union(local.weights, remote.weights, w => w.date).sort((a, b) => a.date.localeCompare(b.date)),
  sessions: union(local.sessions, remote.sessions, s => s.id ?? s.date + s.name).sort((a, b) => b.date.localeCompare(a.date)),
  goals: local.goals
}))

export const today = () => new Date().toLocaleDateString('sv')
export const addSession = ({ name }) => data.sessions.unshift({ id: crypto.randomUUID(), name, date: today() })
export function addWeight(kg) {
  data.weights = [...data.weights.filter(w => w.date !== today()), { date: today(), kg }]
}
