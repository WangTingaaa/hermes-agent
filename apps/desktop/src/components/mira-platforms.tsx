import { useStore } from '@nanostores/react'
import { useEffect, useRef, useState } from 'react'

import { ModelSelect } from '@/app/settings/model-select'
import { SettingsAddRow, SettingsCard } from '@/app/settings/settings-card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useI18n } from '@/i18n'
import { platformCopy } from '@/i18n/mira-platforms'
import {
  $miraCatalogEpoch,
  $miraPlatformsReady,
  type MiraAction,
  type MiraCatalog,
  type MiraPlatform,
  platformOwner
} from '@/lib/mira-platforms'

interface Scope {
  onDefault?: () => void
  connectionId?: null | string
  profile?: null | string
}

export function MiraPlatforms({ connectionId, onDefault, profile }: Scope) {
  const ready = useStore($miraPlatformsReady)
  const owner = ready && platformOwner(connectionId, profile)

  return owner ? <Catalog key={owner.profile} onDefault={onDefault} owner={owner} /> : null
}

type Owner = NonNullable<ReturnType<typeof platformOwner>>

function Catalog({ onDefault, owner }: { onDefault?: () => void; owner: Owner }) {
  const copy = platformCopy(useI18n().locale)
  const epoch = useStore($miraCatalogEpoch)
  const bridge = window.hermesDesktop.modelMemo
  const [attempt, retry] = useState(0)
  const [catalog, setCatalog] = useState<MiraCatalog>()
  const [error, setError] = useState(false)
  const [busy, setBusy] = useState(false)
  const operation = useRef<AbortController | null>(null)
  const { profile } = owner

  useEffect(() => () => operation.current?.abort(), [])

  useEffect(() => {
    let active = true
    const target = platformOwner('local', profile)
    if (!target || !bridge) {
      return
    }
    setError(false)
    void bridge.list(target).then(
      result => {
        if (!active) {
          return
        }
        if (result.ok) {
          setCatalog(result)
        } else {
          setError(true)
        }
      },
      () => {
        if (active) {
          setError(true)
        }
      }
    )
    return () => {
      active = false
    }
  }, [attempt, bridge, epoch, profile])

  if (!bridge) {
    return null
  }

  async function apply(action: MiraAction | 'add' | 'saveLocal', row?: MiraPlatform, model?: string) {
    if (!bridge || !catalog || operation.current) {
      return
    }
    const control = new AbortController()
    operation.current = control
    setBusy(true)
    try {
      const result =
        action === 'add'
          ? await bridge.openAdd(owner)
          : action === 'saveLocal'
            ? await bridge.saveLocal(owner)
            : await bridge.select({
                ...owner,
                action,
                model: model ?? null,
                provider: row?.provider ?? '',
                revision: catalog.revision
              })

      if (!control.signal.aborted && result.ok && action === 'default') {
        onDefault?.()
      }
      if (!result.ok && result.code !== 'CANCELLED') {
        setError(true)
      }
    } catch {
      setError(true)
    } finally {
      operation.current = null
      setBusy(false)
    }
  }

  const seen = new Set<string>()
  const repeated = new Set<string>()
  for (const row of catalog?.rows ?? []) {
    const key = row.label.trim().toLowerCase()
    if (seen.has(key)) {
      repeated.add(key)
    }
    seen.add(key)
  }

  return (
    <section aria-label={copy.title} className="mb-4 grid min-w-0 gap-2 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-medium">{copy.title}</h3>
        <span className="text-xs text-muted-foreground">
          {catalog?.accountLabel} · {profile}
        </span>
      </div>
      <p className="text-xs text-muted-foreground">{copy.details}</p>
      {error ? (
        <div className="flex flex-wrap items-center gap-2" role="status">
          {copy.unavailable}
          <Button onClick={() => retry(value => value + 1)} size="sm" type="button" variant="outline">
            {copy.refresh}
          </Button>
        </div>
      ) : catalog ? (
        <SettingsCard classicClassName="divide-y">
          {catalog.rows.length === 0 && <p className="py-2 text-sm text-muted-foreground">{copy.empty}</p>}
          {catalog.rows.map(row => (
            <PlatformRow
              apply={apply}
              busy={busy}
              distinguish={repeated.has(row.label.trim().toLowerCase())}
              key={row.provider + row.revision}
              row={row}
            />
          ))}
          <SettingsAddRow disabled={busy} onClick={() => void apply('add')}>
            {copy.add}
          </SettingsAddRow>
          <Button
            className="justify-start"
            disabled={busy}
            onClick={() => void apply('saveLocal')}
            size="sm"
            type="button"
            variant="ghost"
          >
            {copy.saveLocal}
          </Button>
        </SettingsCard>
      ) : (
        <Skeleton className="h-12 w-full" />
      )}
    </section>
  )
}

function PlatformRow({
  apply,
  busy,
  distinguish,
  row
}: {
  apply: (action: MiraAction, row: MiraPlatform, model?: string) => Promise<void>
  busy: boolean
  distinguish: boolean
  row: MiraPlatform
}) {
  const copy = platformCopy(useI18n().locale)
  const [picked, setPicked] = useState('')
  const model = row.models.includes(picked) ? picked : row.defaultModel || row.models[0] || ''
  const selected = row.defaultModel === model

  return (
    <div aria-label={row.label} className="flex min-w-0 flex-wrap items-center gap-2 py-2" role="group">
      <div className="min-w-0 grow">
        <div className="truncate">
          {row.label}
          {row.defaultModel && ` · ${copy.current}`}
        </div>
        <div className="truncate text-xs text-muted-foreground">
          {row.endpointLabel}
          {distinguish && ` · ${row.provider.slice(-6)}`}
        </div>
      </div>
      {row.enabled && (
        <>
          <ModelSelect
            aria-label={row.label}
            className="max-w-full"
            models={row.models}
            onValueChange={setPicked}
            providerSlug={row.provider}
            value={model}
          />
          <Button
            disabled={busy}
            onClick={() => void (selected ? apply('clearDefault', row) : apply('default', row, model))}
            size="sm"
            type="button"
            variant="outline"
          >
            {selected ? copy.clear : copy.makeDefault}
          </Button>
        </>
      )}
      <Button
        disabled={busy}
        onClick={() => void apply(row.enabled ? 'detach' : 'enable', row)}
        size="sm"
        type="button"
        variant={row.enabled ? 'ghost' : 'outline'}
      >
        {row.enabled ? copy.detach : copy.enable}
      </Button>
    </div>
  )
}
