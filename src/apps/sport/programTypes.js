// Ajouter une discipline = ajouter une entrée ici.
const field = (key, label, min, max, step = 1) => ({ key, label, min, max, step })

const treadmill = {
  label: 'Tapis',
  fields: [field('min', 'Minutes', .5, 180, .5), field('speed', 'km/h', 1, 16, .1), field('incline', 'Pente %', 0, 10, .5)],
  newStep: () => ({ min: 5, speed: 5, incline: 0 }),
  toSegments: steps => steps.map(s => ({
    label: `${s.speed} km/h, pente ${s.incline} %`, seconds: s.min * 60, target: s
  }))
}

export const exerciseLabel = (s, set) =>
  `${s.name}, série ${set + 1}/${s.sets}${s.seconds ? '' : ` : ${s.reps} reps`}${s.load ? `, ${s.load} kg` : ''}`

const exercises = label => ({
  label,
  hasName: true,
  fields: [field('sets', 'Séries', 1, 20), field('reps', 'Répétitions', 0, 200), field('seconds', 'Durée (s)', 0, 3600, 5), field('rest', 'Repos (s)', 0, 600, 5), field('load', 'Charge (kg)', 0, 300, .5)],
  newStep: () => ({ name: 'Exercice', sets: 3, reps: 10, seconds: 0, rest: 60, load: 0 }),
  // Une durée à 0 signifie « au nombre de répétitions ».
  toSegments: steps => steps.flatMap(s => Array.from({ length: s.sets }, (_, set) => [
    { label: exerciseLabel(s, set), seconds: s.seconds, step: s, set },
    ...(s.rest ? [{ label: 'Repos', seconds: s.rest }] : [])
  ]).flat())
})

export const goals = ['Endurance', 'Perte de poids', 'Force', 'Souplesse', 'Reprise']

export const programTypes = {
  treadmill,
  calisthenics: exercises('Poids du corps'),
  strength: exercises('Musculation'),
  pilates: exercises('Pilates')
}

const clamp = (value, { min, max }) => Math.min(max, Math.max(min, Number(value) || 0))

// Un programme est une suite de blocs ; un bloc répété plusieurs fois est un circuit.
export const toSegments = ({ type, blocks }) => programTypes[type].toSegments(
  blocks.flatMap(b => Array.from({ length: b.rounds }, () => b.steps).flat()))

// Valide un programme importé ou d’une ancienne version (liste d’étapes sans bloc).
export function toProgram({ name, type = 'treadmill', steps, blocks, difficulty = 3, equipment = false, goal = '' }) {
  const definition = programTypes[type]
  const source = blocks ?? [{ rounds: 1, steps }]
  if (!definition || !name || !source.every(b => b.steps?.length)) throw new Error('Programme invalide')
  const toStep = step => ({
    ...(definition.hasName && { name: String(step.name ?? 'Exercice') }),
    ...Object.fromEntries(definition.fields.map(f => [f.key, clamp(step[f.key], f)]))
  })
  return {
    id: crypto.randomUUID(), name: String(name), type, difficulty: Number(difficulty), equipment: Boolean(equipment),
    goal: goals.includes(goal) ? goal : '',
    blocks: source.map(b => ({ rounds: Math.min(30, Math.max(1, Math.round(b.rounds) || 1)), steps: b.steps.map(toStep) }))
  }
}

export function stats(program) {
  const segments = toSegments(program)
  // Une série au nombre de répétitions est estimée à 40 s.
  const minutes = Math.round(segments.reduce((t, s) => t + (s.seconds || 40), 0) / 60)
  const range = key => {
    const targets = segments.filter(s => s.target)
    const values = targets.map(s => s.target[key])
    const total = targets.reduce((t, s) => t + s.seconds, 0)
    const average = targets.reduce((t, s) => t + s.target[key] * s.seconds, 0) / total
    return `${Math.min(...values)} / ${average.toFixed(1)} / ${Math.max(...values)}`
  }
  const load = Math.max(0, ...program.blocks.flatMap(b => b.steps.map(s => s.load ?? 0)))
  const distance = segments.reduce((t, s) => t + (s.target ? s.target.speed * s.seconds / 3600 : 0), 0)
  return { minutes, load, distance, ...(program.type === 'treadmill' && { speed: range('speed'), incline: range('incline') }) }
}
