// Fait avancer la séance de `delta` secondes, même à travers plusieurs étapes.
// `spans` détaille le temps passé dans chacune ; une étape sans durée attend la personne.
export function advance(segments, index, remaining, delta) {
  const spans = []
  while (delta > 0) {
    const timed = segments[index].seconds > 0
    const seconds = timed ? Math.min(delta, remaining) : delta
    spans.push({ index, seconds })
    delta -= seconds
    if (!timed) break
    remaining -= seconds
    if (remaining > 0) break
    if (index === segments.length - 1) return { index, remaining: 0, spans, done: true }
    remaining = segments[++index].seconds
  }
  return { index, remaining, spans, done: false }
}
