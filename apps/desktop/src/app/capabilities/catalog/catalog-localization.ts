import type { Locale } from '@/i18n'
import { officialPluginsZh } from '@/lib/market-copy'
import { pluginSummariesZh } from '@/lib/market-plugins-zh'
import { skillSummariesZh } from '@/lib/market-skills-zh'
import { localizeSkillDescription, localizeSkillName } from '@/lib/skill-localization'

import { type CatalogEntry, type CatalogKind, searchText } from './catalog-data'

/** Public rows and installed rows share presentation, but keep their install identities. */
export function catalogSkillCopy(entry: CatalogEntry, kind: CatalogKind, locale: Locale) {
  if (kind === 'plugins') {
    const copy =
      locale === 'zh' &&
      (entry.source === 'official'
        ? officialPluginsZh.get(entry.name)
        : pluginSummariesZh.get(`${entry.source}:${entry.name}`))
    return copy ? { name: copy[0], description: copy[1] } : { name: entry.name, description: entry.description }
  }

  const summary = locale === 'zh' && skillSummariesZh.get(`${entry.source}:${entry.identifier}`)
  if (summary) {
    return { name: summary[0], description: summary[1] }
  }

  const skill = {
    name: entry.name,
    description: entry.description,
    category: entry.category,
    enabled: true,
    official: ['built-in', 'optional', 'official'].includes(entry.source)
  }

  return {
    name: localizeSkillName(skill, locale),
    description: localizeSkillDescription(skill, locale)
  }
}

export function catalogSkillSearchEntry(entry: CatalogEntry, kind: CatalogKind): CatalogEntry {
  const copy = catalogSkillCopy(entry, kind, 'zh')

  if (copy.name === entry.name && copy.description === entry.description) {
    return entry
  }

  return {
    ...entry,
    search: `${entry.search} ${searchText(copy.name)} ${searchText(copy.description)}`,
    searchNames: copy.name === entry.name ? entry.searchNames : [...entry.searchNames, searchText(copy.name)]
  }
}
