// Calculs purs sur les pesées (triées par date), sans interface ni stockage.
export function since(weights, days, today) {
  const from = new Date(Date.parse(today) - (days - 1) * 864e5).toISOString().slice(0, 10)
  return weights.filter(w => w.date >= from && w.date <= today)
}
const round = n => Math.round(n * 10) / 10
export const change = list => list.length > 1 ? round(list.at(-1).kg - list[0].kg) : null

// Part du chemin parcouru entre le premier poids et l’objectif, de 0 à 100.
export function progress(weights, goal) {
  if (!weights.length || !goal) return null
  const start = weights[0].kg, current = weights.at(-1).kg
  if (start === goal) return current === goal ? 100 : 0
  return Math.round(Math.min(1, Math.max(0, (start - current) / (start - goal))) * 100)
}
