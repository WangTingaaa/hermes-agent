import { LOCAL_CONNECTION_ID, type ModelOptionsResult } from '@hermes/shared'
import type { QueryClient } from '@tanstack/react-query'
import { atom } from 'nanostores'

const capability = 'model-memo.mira.v1' as const
const local = { capability, agentConnectionId: LOCAL_CONNECTION_ID }

export interface MiraPlatform {
  defaultModel: null | string
  enabled: boolean
  endpointLabel: string
  label: string
  modelConnectionId: string
  models: string[]
  provider: string
  revision: string
}

export interface MiraCatalog {
  accountLabel: string
  revision: string
  rows: MiraPlatform[]
}

export type MiraAction = 'clearDefault' | 'default' | 'detach' | 'enable'
type Result<T = unknown> = ({ ok: true } & T) | { code: string; ok: false }
type Owner = typeof local & { profile: string }

export interface MiraBridge {
  changed: (callback: (event: { available: boolean }) => void) => () => void
  hello: (input: typeof local) => Promise<Result<{ capability: string }>>
  list: (input: Owner) => Promise<Result<MiraCatalog>>
  openAdd: (input: Owner) => Promise<Result>
  saveLocal: (input: Owner) => Promise<Result>
  select: (
    input: Owner & { action: MiraAction; model: null | string; provider: string; revision: string }
  ) => Promise<Result>
}

export const $miraPlatformsReady = atom(false)
export const $miraCatalogEpoch = atom(0)
export const isMiraPlatform = (provider?: null | string) => !!provider && /^modelmemo-[a-f0-9]{32}$/.test(provider)
export const isLocalOwner = (connectionId?: null | string) => !connectionId || connectionId === LOCAL_CONNECTION_ID

export function platformOwner(connectionId?: null | string, profile?: null | string) {
  if (!$miraPlatformsReady.get() || !isLocalOwner(connectionId)) {
    return null
  }

  return { ...local, profile: profile?.trim() || 'default' }
}

/** Only the approved main renderer opts in. A new preload alone cannot enable shared models. */
export async function connectMiraPlatforms(client: QueryClient) {
  const bridge = window.hermesDesktop?.modelMemo

  if (!bridge) {
    return
  }

  try {
    const response = await bridge.hello(local)
    if (!response.ok || response.capability !== capability) {
      return
    }

    const changed = ({ available }: { available: boolean }) => {
      $miraPlatformsReady.set(available)
      $miraCatalogEpoch.set($miraCatalogEpoch.get() + 1)
      const localQueries = {
        predicate: ({ queryKey }: { queryKey: readonly unknown[] }) =>
          queryKey[0] === 'model-options' && (queryKey.length <= 3 || queryKey[4] === LOCAL_CONNECTION_ID)
      }

      void client.cancelQueries(localQueries)
      client.setQueriesData<ModelOptionsResult>(localQueries, previous =>
        previous?.providers?.some(p => isMiraPlatform(p.slug))
          ? { ...previous, providers: previous.providers.filter(p => !isMiraPlatform(p.slug)) }
          : previous
      )
      void client.invalidateQueries(localQueries)
    }

    const off = bridge.changed(changed)
    changed({ available: true })
    window.addEventListener(
      'pagehide',
      () => {
        off()
        $miraPlatformsReady.set(false)
      },
      { once: true }
    )
  } catch {
    // Optional host capability. Native login and provider selection remain available.
  }
}

export async function miraDefault(connectionId?: null | string, profile?: null | string) {
  const owner = platformOwner(connectionId, profile)
  const bridge = window.hermesDesktop?.modelMemo
  if (!owner || !bridge) {
    return
  }

  const result = await bridge.list(owner)
  if (!result.ok) {
    throw new Error('Model authorization unavailable')
  }
  const row = result.rows.find(p => p.enabled && p.defaultModel)
  if (row?.defaultModel) {
    return { provider: row.provider, model: row.defaultModel }
  }
}
