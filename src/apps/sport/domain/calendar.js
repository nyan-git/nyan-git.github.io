// Cases d’un mois (lundi en premier) : null avant le 1er, puis les dates AAAA-MM-JJ.
export function monthDays(year, month) {
  const first = new Date(Date.UTC(year, month, 1))
  const length = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const blanks = Array((first.getUTCDay() + 6) % 7).fill(null)
  return [...blanks, ...Array.from({ length }, (_, i) => new Date(Date.UTC(year, month, i + 1)).toISOString().slice(0, 10))]
}
