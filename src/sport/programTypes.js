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

const exercises = label => ({
  label,
  hasName: true,
  fields: [field('sets', 'Séries', 1, 20), field('reps', 'Répétitions', 0, 200), field('seconds', 'Durée (s)', 0, 3600, 5), field('rest', 'Repos (s)', 0, 600, 5)],
  newStep: () => ({ name: 'Exercice', sets: 3, reps: 10, seconds: 0, rest: 60 }),
  // Une durée à 0 signifie « au nombre de répétitions ».
  toSegments: steps => steps.flatMap(s => Array.from({ length: s.sets }, (_, i) => [
    { label: `${s.name}, série ${i + 1}/${s.sets}${s.seconds ? '' : ` : ${s.reps} reps`}`, seconds: s.seconds },
    ...(s.rest ? [{ label: 'Repos', seconds: s.rest }] : [])
  ]).flat())
})

export const programTypes = {
  treadmill,
  calisthenics: exercises('Poids du corps'),
  strength: exercises('Musculation'),
  pilates: exercises('Pilates')
}

const clamp = (value, { min, max }) => Math.min(max, Math.max(min, Number(value) || 0))

// Valide un programme importé, y compris l’ancien format de run500.html (sans type).
export function toProgram({ name, type = 'treadmill', steps }) {
  const definition = programTypes[type]
  if (!definition || !name || !steps?.length) throw new Error('Programme invalide')
  return {
    id: crypto.randomUUID(), name: String(name), type,
    steps: steps.map(step => ({
      ...(definition.hasName && { name: String(step.name ?? 'Exercice') }),
      ...Object.fromEntries(definition.fields.map(f => [f.key, clamp(step[f.key], f)]))
    }))
  }
}
