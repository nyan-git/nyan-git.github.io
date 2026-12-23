// Réglages en cours de séance : on renvoie de nouvelles étapes, le programme reste intact.
import { exerciseLabel, programTypes } from '../programTypes.js'

function changed(type, values, key, delta) {
  const { min, max } = programTypes[type].fields.find(f => f.key === key)
  return { ...values, [key]: Math.min(max, Math.max(min, Math.round((values[key] + delta) * 10) / 10)) }
}

// Tapis : seule l’étape en cours change.
export function adjustTarget(segments, index, key, delta) {
  const target = changed('treadmill', segments[index].target, key, delta)
  const [{ label }] = programTypes.treadmill.toSegments([target])
  return segments.with(index, { ...segments[index], target, label })
}

// Exercice : la série en cours et les suivantes du même exercice changent.
export function adjustExercise(type, segments, index, key, delta) {
  const current = segments[index].step
  const step = changed(type, current, key, delta)
  // Une durée ne doit pas tomber à 0, qui signifie « au nombre de répétitions ».
  if (key === 'seconds') step.seconds = Math.max(5, step.seconds)
  return segments.map((s, i) => i >= index && s.step === current
    ? { ...s, step, seconds: step.seconds, label: exerciseLabel(step, s.set) }
    : s)
}
