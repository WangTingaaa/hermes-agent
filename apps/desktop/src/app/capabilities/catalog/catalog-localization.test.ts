import { expect, it } from 'vitest'

import { parseCatalog } from './catalog-data'
import { catalogSkillCopy, catalogSkillSearchEntry } from './catalog-localization'

it('localizes first-party skills while preserving third-party and plugin copy with the same name', () => {
  const original = { name: 'docx', description: 'Author-provided description' }

  const [bundled, community] = parseCatalog('skills', [
    { ...original, source: 'built-in' },
    { ...original, source: 'community' }
  ])

  expect(catalogSkillCopy(bundled, 'skills', 'zh').name).toBe('Word 文档')
  expect(catalogSkillCopy(bundled, 'skills', 'en')).toEqual(original)
  expect(catalogSkillCopy(community, 'skills', 'zh')).toEqual(original)
  expect(catalogSkillCopy(bundled, 'plugins', 'zh')).toEqual(original)
  expect(catalogSkillSearchEntry(bundled, 'skills').search).toContain('word 文档')
  expect(catalogSkillSearchEntry(community, 'skills')).toBe(community)
  expect(bundled.name).toBe('docx')
})

it('finds official plugins in Chinese without renaming install targets or community entries', () => {
  const original = { name: 'feishu', description: 'Feishu messaging' }
  const [official, community] = parseCatalog('plugins', [
    { ...original, tier: 'official' },
    { ...original, tier: 'community' }
  ])
  expect(catalogSkillCopy(official, 'plugins', 'zh').name).toContain('飞书')
  expect(catalogSkillSearchEntry(official, 'plugins').search).toContain('飞书')
  expect(catalogSkillCopy(official, 'plugins', 'en')).toEqual(original)
  expect(catalogSkillCopy(community, 'plugins', 'zh')).toEqual(original)
  expect(official.identifier).toBe('feishu')
})

it('translates matching partner and community listings and keeps names searchable in both languages', () => {
  const [verified, community, differentPublisher] = parseCatalog('plugins', [
    { name: 'obsidian', tier: 'verified', description: 'Official Obsidian skills' },
    { name: 'hindsight', tier: 'community', description: 'Long-term memory' },
    { name: 'obsidian', tier: 'community', description: 'Unrelated plugin' }
  ])
  expect(catalogSkillCopy(verified, 'plugins', 'zh').description).toContain('笔记')
  expect(catalogSkillCopy(community, 'plugins', 'zh').name).toContain('长期记忆')
  expect(catalogSkillCopy(differentPublisher, 'plugins', 'zh').description).toBe('Unrelated plugin')
  expect(catalogSkillCopy(community, 'plugins', 'en').description).toBe('Long-term memory')
  const translated = catalogSkillSearchEntry(community, 'plugins')
  expect(translated.search).toContain('知识图谱')
  expect(translated.searchNames).toContain('hindsight')
  expect(translated.searchNames).toContain('hindsight 长期记忆')
  expect(translated.identifier).toBe('hindsight')
})

it('matches registry skills by identifier and optional skills by their original name', () => {
  const [external, local, optional] = parseCatalog('skills', [
    { source: 'ClawHub', name: 'Text-to-Image Free', identifier: 'text-to-image-free', description: 'Free AI text-to-image generation.' },
    { source: 'local', name: 'Text-to-Image Free', identifier: 'text-to-image-free', description: 'My own skill' },
    { source: 'optional', name: 'dcf-model', identifier: 'dcf-model', description: 'Discounted cash flow' }
  ])
  expect(catalogSkillCopy(external, 'skills', 'zh').name).toBe('免费文生图')
  expect(catalogSkillCopy(local, 'skills', 'zh').description).toBe('My own skill')
  expect(catalogSkillCopy(optional, 'skills', 'zh').name).toBe('现金流折现模型')
  expect(catalogSkillCopy(external, 'skills', 'en').name).toBe('Text-to-Image Free')
})
