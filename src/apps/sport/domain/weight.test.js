import { test } from 'node:test'
import assert from 'node:assert/strict'
import { change, progress, since } from './weight.js'

const weights = [{ date: '2026-01-01', kg: 80 }, { date: '2026-01-25', kg: 78 }, { date: '2026-01-31', kg: 76.4 }]

test('filtre la période, bornes comprises', () => assert.equal(since(weights, 7, '2026-01-31').length, 2))
test('variation arrondie', () => assert.equal(change(weights), -3.6))
test('variation sans assez de données', () => assert.equal(change([]), null))
test('progression bornée', () => {
  assert.equal(progress(weights, 72.8), 50)
  assert.equal(progress(weights, 79), 100)
  assert.equal(progress(weights, undefined), null)
})
