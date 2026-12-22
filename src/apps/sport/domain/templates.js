const run = (min, speed, incline = 0) => ({ min, speed, incline })
const move = (name, seconds) => ({ name, sets: 1, reps: 0, seconds, rest: 15, load: 0 })
const block = (rounds, ...steps) => ({ rounds, steps })

export const templates = {
  'Fractionné (tapis)': { type: 'treadmill', blocks: [block(1, run(5, 6)), block(6, run(1, 11), run(1.5, 7)), block(1, run(5, 5))] },
  'Circuit poids du corps': { type: 'calisthenics', blocks: [block(3, move('Squats', 40), move('Pompes', 30), move('Gainage', 30))] }
}
