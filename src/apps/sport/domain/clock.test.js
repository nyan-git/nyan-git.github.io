import { test } from 'node:test'
import assert from 'node:assert/strict'
import { advance } from './clock.js'

const steps = [{ seconds: 60 }, { seconds: 30 }, { seconds: 60 }]

test('rattrape plusieurs étapes après une mise en veille', () => {
  const result = advance(steps, 0, 60, 100)
  assert.equal(result.index, 2)
  assert.equal(result.remaining, 50)
})
test('termine sans compter le temps en trop', () => {
  const result = advance(steps, 0, 60, 999)
  assert.ok(result.done)
  assert.equal(result.spans.reduce((t, s) => t + s.seconds, 0), 150)
})
test('attend sur une étape au nombre de répétitions', () => assert.equal(advance([{ seconds: 0 }, ...steps], 0, 0, 500).index, 0))
