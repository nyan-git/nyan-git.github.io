import { test } from 'node:test'
import assert from 'node:assert/strict'
import { monthDays } from './calendar.js'

test('aligne le 1er du mois sur le bon jour', () => {
  const days = monthDays(2026, 11) // 1er décembre 2026 : un mardi
  assert.deepEqual(days.slice(0, 2), [null, '2026-12-01'])
  assert.equal(days.at(-1), '2026-12-31')
})
