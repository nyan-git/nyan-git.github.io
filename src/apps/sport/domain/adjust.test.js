import { test } from 'node:test'
import assert from 'node:assert/strict'
import { adjustExercise, adjustTarget } from './adjust.js'
import { programTypes } from '../programTypes.js'

test('le tapis ne modifie ni le programme ni les autres étapes', () => {
  const step = { min: 1, speed: 16, incline: 0 }
  const segments = programTypes.treadmill.toSegments([step, step])
  const result = adjustTarget(segments, 0, 'speed', -.5)
  assert.equal(result[0].target.speed, 15.5)
  assert.equal(result[1].target.speed, 16)
  assert.equal(step.speed, 16)
})
test('la charge s’applique aux séries restantes', () => {
  const squat = { name: 'Squat', sets: 3, reps: 10, seconds: 0, rest: 0, load: 20 }
  const segments = programTypes.strength.toSegments([squat])
  const result = adjustExercise('strength', segments, 1, 'load', 2.5)
  assert.deepEqual(result.map(s => s.step.load), [20, 22.5, 22.5])
})
