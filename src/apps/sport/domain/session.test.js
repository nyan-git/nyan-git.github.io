import { test } from 'node:test'
import assert from 'node:assert/strict'
import { record, summarize, weekly } from './session.js'

const track = [[0, 6, 0], [600, 12, 2]]

test('distance, moyennes et maximum', () => {
  const s = summarize(track, 1200)
  assert.equal(s.distance, 3)
  assert.equal(s.speed.average, 9)
  assert.equal(s.incline.max, 2)
  assert.equal(s.speedZones[3].seconds, 600)
})
test('une variation minime n’est pas enregistrée', () => {
  const copy = [...track]
  record(copy, 700, 12.1, 2)
  assert.equal(copy.length, 2)
})
test('regroupe par semaine', () => {
  const [previous, current] = weekly([{ date: '2026-12-20', minutes: 30 }, { date: '2026-12-21', minutes: 20 }], '2026-12-22', 2)
  assert.equal(previous.minutes, 30)
  assert.equal(current.minutes, 20)
})
