import { expect, it } from 'vitest'

import { credentialDescription } from './credential-copy'

it('translates published credentials without rewriting a custom or updated description', () => {
  const original = 'Aggregator for hundreds of frontier models'

  expect(credentialDescription(original, 'zh')).toContain('前沿模型')
  expect(credentialDescription(original, 'en')).toBe(original)
  expect(credentialDescription(original + ' (custom)', 'zh')).toBe(original + ' (custom)')
  expect(credentialDescription(undefined, 'zh')).toBe('')
})
