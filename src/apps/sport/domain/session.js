// Une trace est une liste de changements [seconde, vitesse km/h, pente %].
export function record(track, time, speed, incline) {
  const last = track.at(-1)
  if (!last || Math.abs(last[1] - speed) >= .3 || last[2] !== incline) track.push([Math.round(time), speed, incline])
}

export function plannedTrack(segments) {
  const track = []
  let time = 0
  for (const { target, seconds } of segments) {
    record(track, time, target.speed, target.incline)
    time += seconds
  }
  return { track, duration: time }
}

// Distance cumulée (km) à l’instant demandé.
export const distanceAt = (track, time) => track.reduce((km, [start, speed], i) =>
  km + Math.max(0, Math.min(time, track[i + 1]?.[0] ?? time) - start) * speed / 3600, 0)

export const speedZones = [['Marche (< 6 km/h)', v => v < 6], ['Footing (6 à 9)', v => v >= 6 && v < 9], ['Course (9 à 12)', v => v >= 9 && v < 12], ['Rapide (12 et +)', v => v >= 12]]
export const inclineZones = [['Plat', v => v === 0], ['Côte (jusqu’à 4 %)', v => v > 0 && v <= 4], ['Forte côte (> 4 %)', v => v > 4]]

export function summarize(track, duration) {
  const spans = track.map(([start, speed, incline], i) => ({ speed, incline, seconds: (track[i + 1]?.[0] ?? duration) - start }))
  const average = key => duration ? spans.reduce((t, s) => t + s[key] * s.seconds, 0) / duration : 0
  const zones = (list, key) => list.map(([label, match]) =>
    ({ label, seconds: spans.filter(s => match(s[key])).reduce((t, s) => t + s.seconds, 0) }))
  return {
    distance: distanceAt(track, duration),
    speed: { average: average('speed'), max: Math.max(0, ...spans.map(s => s.speed)) },
    incline: { average: average('incline'), max: Math.max(0, ...spans.map(s => s.incline)) },
    speedZones: zones(speedZones, 'speed'), inclineZones: zones(inclineZones, 'incline')
  }
}

// Totaux des dernières semaines (lundi au dimanche), la semaine en cours en dernier.
export function weekly(sessions, today, count = 12) {
  const day = 864e5, now = Date.parse(today)
  const monday = now - (new Date(now).getUTCDay() + 6) % 7 * day
  return Array.from({ length: count }, (_, i) => {
    const from = monday - (count - 1 - i) * 7 * day
    const list = sessions.filter(s => Date.parse(s.date) >= from && Date.parse(s.date) < from + 7 * day)
    return {
      week: new Date(from).toISOString().slice(0, 10),
      sessions: list.length,
      minutes: list.reduce((t, s) => t + (s.minutes || 0), 0),
      distance: list.reduce((t, s) => t + (s.track ? distanceAt(s.track, s.duration) : 0), 0)
    }
  })
}
