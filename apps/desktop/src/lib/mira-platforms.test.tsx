import { QueryClient } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { $miraPlatformsReady, connectMiraPlatforms, isMiraPlatform, miraDefault, platformOwner } from './mira-platforms'

const provider = 'modelmemo-' + 'a'.repeat(32)
const capability = 'model-memo.mira.v1'

afterEach(() => {
  window.dispatchEvent(new Event('pagehide'))
  vi.unstubAllGlobals()
  $miraPlatformsReady.set(false)
})

describe('Wenjing desktop capability', () => {
  it('does not expose a route to a legacy host, mismatched backend or remote machine', async () => {
    const client = new QueryClient()
    vi.stubGlobal('hermesDesktop', {})
    await connectMiraPlatforms(client)
    expect(platformOwner('local')).toBeNull()
    const changed = vi.fn()
    vi.stubGlobal('hermesDesktop', { modelMemo: { changed, hello: async () => ({ ok: true, capability: 'v0' }) } })
    await connectMiraPlatforms(client)
    expect(changed).not.toHaveBeenCalled()
    expect(platformOwner('local')).toBeNull()
    expect(isMiraPlatform('modelmemo-invalid')).toBe(false)
    expect(isMiraPlatform(provider)).toBe(true)
  })

  it('filters only local model options, requests an exact profile and drops access on logout', async () => {
    const client = new QueryClient()
    const local = ['model-options', 'work', 'global', 'owner', 'local']
    const remote = ['model-options', 'work', 'global', 'owner', 'elsewhere']
    const data = { providers: [{ slug: provider }, { slug: 'native' }] }
    client.setQueryData(local, data)
    client.setQueryData(remote, data)
    const off = vi.fn()
    const changed = vi.fn((_cb: (event: { available: boolean }) => void) => off)
    const list = vi.fn(async () => ({
      ok: true,
      rows: [
        { provider: 'native', enabled: false, defaultModel: 'same' },
        { provider, enabled: true, defaultModel: 'same' }
      ]
    }))
    vi.stubGlobal('hermesDesktop', { modelMemo: { changed, hello: async () => ({ ok: true, capability }), list } })
    await connectMiraPlatforms(client)
    expect(client.getQueryData(local)).toEqual({ providers: [{ slug: 'native' }] })
    expect(client.getQueryData(remote)).toEqual(data)
    expect(await miraDefault('elsewhere', 'work')).toBeUndefined()
    expect(await miraDefault('local', 'work')).toEqual({ provider, model: 'same' })
    expect(list).toHaveBeenCalledExactlyOnceWith({ capability, profile: 'work', agentConnectionId: 'local' })
    changed.mock.calls[0]![0]({ available: false })
    expect(platformOwner('local', 'work')).toBeNull()
    window.dispatchEvent(new Event('pagehide'))
    expect(off).toHaveBeenCalledOnce()
    client.clear()
  })
})
