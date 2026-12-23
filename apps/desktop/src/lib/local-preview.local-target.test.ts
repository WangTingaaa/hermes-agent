// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// #101683 pipeline invariant: a typed non-previewable normalization result
// (directory / missing) must NOT fall through to the renderer's blind local
// classification, which fabricates a text-preview tab for a path that cannot
// be previewed. A remote backend's paths are not on this machine, so remote
// mode keeps the fabricated fallback the gateway read resolves later.

const { isDesktopFsRemoteMode } = vi.hoisted(() => ({
  isDesktopFsRemoteMode: vi.fn(() => false)
}))

vi.mock('@/lib/desktop-fs', () => ({
  desktopFsRequestRouteKey: () =>
    isDesktopFsRemoteMode() || window.hermesDesktop?.hostAppearance ? 'remote' : 'local',
  isDesktopFsRemoteMode,
  readDesktopDir: vi.fn(),
  readDesktopFileDataUrl: vi.fn(),
  readDesktopFileText: vi.fn()
}))

import { readDesktopFileDataUrl } from './desktop-fs'
import { decodeRemoteHtml, normalizeOrLocalPreviewTarget, openPreviewTargetInBrowser } from './local-preview'

const previousDesktop = window.hermesDesktop

function stubNormalization(result: unknown) {
  window.hermesDesktop = {
    normalizePreviewTarget: vi.fn(async () => result)
  } as never
}

describe('normalizeOrLocalPreviewTarget non-previewable results', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    isDesktopFsRemoteMode.mockReturnValue(false)
  })

  afterEach(() => {
    window.hermesDesktop = previousDesktop
  })

  it('keeps standalone HTML renderable and opens the original file in the browser', async () => {
    const path = '/work/todo.html'
    const file = { kind: 'file', label: 'todo.html', path, previewKind: 'html', source: path, url: 'file://' + path }
    stubNormalization(file)
    const openPreviewInBrowser = vi.fn()
    Object.assign(window.hermesDesktop, { openPreviewInBrowser })
    vi.mocked(readDesktopFileDataUrl).mockResolvedValue('data:application/octet-stream;base64,SGVsbG8=')

    const target = await normalizeOrLocalPreviewTarget(path)
    expect(target).toEqual(file)
    expect(readDesktopFileDataUrl).not.toHaveBeenCalled()
    await openPreviewTargetInBrowser(target!)
    expect(openPreviewInBrowser).toHaveBeenCalledWith(file.url)
  })

  it('opens local Wenjing HTML as a sandbox document even with the legacy normalizer', async () => {
    const path = '/work/你好.html'
    stubNormalization({ target: path, baseDir: '/work' })
    Object.assign(window.hermesDesktop, { hostAppearance: {} })
    const html = '<h1>你好</h1>'
    const dataUrl = 'data:text/html;base64,' + btoa(String.fromCharCode(...new TextEncoder().encode(html)))
    vi.mocked(readDesktopFileDataUrl).mockResolvedValueOnce(dataUrl)
    const target = await normalizeOrLocalPreviewTarget(path)
    expect(target).toMatchObject({ path, previewKind: 'html', dataUrl })
    expect(decodeRemoteHtml(target!.dataUrl!)).toContain(html)
  })

  it('returns null for a directory in local mode instead of fabricating a text tab', async () => {
    stubNormalization({
      kind: 'file',
      label: 'historical',
      path: '/work/reports/historical',
      previewKind: 'directory',
      source: '/work/reports/historical',
      url: 'file:///work/reports/historical'
    })

    await expect(normalizeOrLocalPreviewTarget('/work/reports/historical')).resolves.toBeNull()
  })

  it('returns null for a missing path in local mode', async () => {
    stubNormalization({
      kind: 'file',
      label: 'gone.md',
      path: '/work/gone.md',
      previewKind: 'missing',
      source: '/work/gone.md',
      url: 'file:///work/gone.md'
    })

    await expect(normalizeOrLocalPreviewTarget('/work/gone.md')).resolves.toBeNull()
  })

  it('treats a null main-process result as authoritative in local mode', async () => {
    stubNormalization(null)

    await expect(normalizeOrLocalPreviewTarget('/work/nope.md')).resolves.toBeNull()
  })

  it('keeps the gateway-backed fallback for remote-backend directories', async () => {
    isDesktopFsRemoteMode.mockReturnValue(true)
    stubNormalization({
      kind: 'file',
      label: 'srv',
      path: '/srv/reports',
      previewKind: 'directory',
      source: '/srv/reports',
      url: 'file:///srv/reports'
    })

    const fabricated = await normalizeOrLocalPreviewTarget('/srv/reports')

    expect(fabricated?.kind).toBe('file')
    expect(fabricated?.path).toBe('/srv/reports')
  })
})
