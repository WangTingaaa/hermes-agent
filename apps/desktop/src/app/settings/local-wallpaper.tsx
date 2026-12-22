import './local-wallpaper.css'

import { useStore } from '@nanostores/react'
import { useRef } from 'react'

import { Button } from '@/components/ui/button'
import { useI18n } from '@/i18n'
import {
  $transparency,
  $wallpaperBusy,
  $wallpaperError,
  $wallpaperUrl,
  changeTransparency,
  chooseWallpaper
} from '@/store/local-wallpaper'

import { appearanceOverviewCopy } from './appearance-overview-copy'

interface LocalWallpaperProps {
  id?: string
}

export function LocalWallpaper({ id }: LocalWallpaperProps) {
  const copy = appearanceOverviewCopy(useI18n().locale)
  const input = useRef<HTMLInputElement>(null)
  const photo = useStore($wallpaperUrl)
  const transparency = useStore($transparency)
  const busy = useStore($wallpaperBusy)
  const error = useStore($wallpaperError)

  return (
    <section aria-label={copy.artwork} className="local-wallpaper" id={id}>
      <div className="local-wallpaper-row">
        {photo && <div aria-hidden className="local-wallpaper-preview" />}
        <div className="local-wallpaper-info">
          <strong>{copy.artwork}</strong>
          <p>{copy.artworkDescription}</p>
        </div>
        <input
          accept="image/jpeg,image/png,image/webp,image/avif"
          hidden
          onChange={event => {
            const file = event.currentTarget.files?.[0]
            event.currentTarget.value = ''
            if (file) void chooseWallpaper(file)
          }}
          ref={input}
          type="file"
        />
        <div className="local-wallpaper-actions">
          <Button disabled={busy} onClick={() => input.current?.click()} type="button" variant="outline">
            {photo ? copy.replacePhoto : copy.choosePhoto}
          </Button>
          {photo && (
            <Button disabled={busy} onClick={() => void chooseWallpaper(null)} type="button" variant="ghost">
              {copy.removePhoto}
            </Button>
          )}
        </div>
      </div>
      {photo && (
        <label className="local-wallpaper-slider">
          {copy.transparency}
          <input
            aria-label={copy.transparency}
            aria-valuetext={transparency + '%'}
            disabled={busy}
            max={100}
            min={0}
            onChange={event => changeTransparency(event.currentTarget.valueAsNumber)}
            type="range"
            value={transparency}
          />
          <span>{transparency}%</span>
        </label>
      )}
      {error && <p role="alert">{copy.wallpaperError}</p>}
    </section>
  )
}
