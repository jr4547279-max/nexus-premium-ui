import test from 'node:test'
import assert from 'node:assert/strict'
import { isExperimentalFeatureEnabled } from './experimental-features.ts'

test('experimental features stay disabled unless explicitly enabled', () => {
  for (const value of [undefined, '', 'false', '0', 'yes', 'TRUE']) {
    assert.equal(isExperimentalFeatureEnabled(value), false, `${value} should stay off`)
  }
  assert.equal(isExperimentalFeatureEnabled('true'), true)
  assert.equal(isExperimentalFeatureEnabled('1'), true)
})
