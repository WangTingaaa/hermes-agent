import { act, cleanup, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { $portalAccent } from '@/store/portal-accent'
import { $shellChoice } from '@/store/shell-variant'

import { CatalogCard } from './catalog-card'
import { parseCatalog } from './catalog-data'
import { CatalogDetail } from './catalog-detail'

const base = 'https://raw.githubusercontent.com/o/r/abc'
const [entry, related] = parseCatalog('plugins', [
  { name: 'feishu', tier: 'official', image: base + '/poster.jpg', screenshots: [base + '/demo.png'] },
  { name: 'new-plugin', tier: 'community', image: base + '/related.jpg' }
])
const accent = $portalAccent.get()
const shell = $shellChoice.get()

afterEach(() => {
  cleanup()
  $portalAccent.set(accent)
  $shellChoice.set(shell)
})

it('switches catalog covers in place for Wenjing without losing the functional screenshot', () => {
  $shellChoice.set(true)
  $portalAccent.set('wenjing')
  const { container } = render(
    <>
      <CatalogCard
        accentIndex={0}
        action={null}
        entry={entry}
        kind="plugins"
        onCategory={vi.fn()}
        onOpen={vi.fn()}
        onSearch={vi.fn()}
        onTag={vi.fn()}
        variant="hero"
      />
      <CatalogDetail dialog={false} entry={entry} kind="plugins" related={[related]} />
    </>
  )
  const images = () => Array.from(container.querySelectorAll('img'), image => image.src)
  expect(images()).toEqual([base + '/demo.png'])
  expect(container.querySelector('.catalog-card-image svg')).not.toBeNull()

  act(() => $portalAccent.set('blue'))
  expect(images()).toEqual([entry.imageUrl, entry.imageUrl, base + '/demo.png', related.imageUrl])

  act(() => $shellChoice.set(false))
  expect(images()).toEqual([base + '/demo.png'])
  expect(container.querySelector('.catalog-card-image svg')).not.toBeNull()
})
