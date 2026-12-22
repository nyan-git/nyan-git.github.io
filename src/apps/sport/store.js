// Données du sport, enregistrées automatiquement à chaque changement.
import { load } from '../../shared/storage'
import { useStore } from '../../shared/sync'
import { toProgram } from './programTypes'

// Union sans perte : en cas de conflit, la version de cet appareil l’emporte.
const union = (local, remote, key) => [...new Map([...remote, ...local].map(x => [key(x), x])).values()]
export const data = useStore('sport', {
  defaults: () => ({ programs: [], weights: [], sessions: [], goals: { week: 3, month: 12 } }),
  legacy: () => {
    const programs = load('homestation.programs')
    localStorage.removeItem('homestation.programs')
    return programs && { programs: programs.map(toProgram) }
  },
  merge: (local, remote) => ({
    programs: union(local.programs, remote.programs, p => p.id),
    weights: union(local.weights, remote.weights, w => w.date).sort((a, b) => a.date.localeCompare(b.date)),
    sessions: union(local.sessions, remote.sessions, s => s.id ?? s.date + s.name).sort((a, b) => b.date.localeCompare(a.date)),
    goals: local.goals
  })
})

export const today = () => new Date().toLocaleDateString('sv')
export const addSession = ({ name }) => data.sessions.unshift({ id: crypto.randomUUID(), name, date: today() })
export function addWeight(kg) {
  data.weights = [...data.weights.filter(w => w.date !== today()), { date: today(), kg }]
}
