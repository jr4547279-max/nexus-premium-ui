import assert from 'node:assert/strict'
import test from 'node:test'
import { mergeMessages } from './chat-merge.ts'

const at = n => new Date(1000 * n).toISOString()
const row = (id, created, updated = created, message = id) => ({
  id, created_at: at(created), updated_at: at(updated), message,
})

test('chat adds messages received by polling, and orders overlapping history', () => {
  assert.deepEqual(mergeMessages([row('b', 2)], [row('c', 3), row('a', 1), row('b', 2)]).map(m => m.id), ['a', 'b', 'c'])
})

test('chat applies newer updates and ignores older messages from stale history', () => {
  const fresh = row('poll', 1, 3, 'new')
  const stale = row('poll', 1, 2, 'old')
  assert.deepEqual(mergeMessages([stale], [fresh]), [fresh])
  assert.deepEqual(mergeMessages([fresh], [stale]), [fresh])
})
