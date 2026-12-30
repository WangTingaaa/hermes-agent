import { useStore } from '@nanostores/react'
import { useState } from 'react'

import { sessionFileOwnerScope } from '@/api/client'
import { useSessionView } from '@/app/chat/session-view'
import { ShowInFolder } from '@/components/chat/show-in-folder'
import { TranscriptVideo } from '@/components/chat/transcript-video'
import { useTranscriptOrigin } from '@/hooks/use-local-file'
import { useMediaPlaybackSrc } from '@/hooks/use-media-playback-src'
import { useI18n } from '@/i18n'
import { openExternalLink } from '@/lib/external-link'
import { isUserDeviceFile, userDevicePath } from '@/lib/local-file'
import {
  downloadGatewayMediaFile,
  filePathFromMediaPath,
  isInlineMediaSrc,
  isLocalFilesystemImageTarget,
  isRemoteGateway,
  mediaExternalUrl,
  mediaKind,
  mediaName
} from '@/lib/media'
import { isWenjingEmbeddedDesktop } from '@/lib/platform'

/** Open a transcript file the way the OS would: locally through the system
 *  handler, on a remote gateway by downloading it over the authenticated API. */
export function useOpenMediaFile(path: string) {
  const view = useSessionView()
  const storedId = useStore(view.$storedId)
  const runtimeId = useStore(view.$runtimeId)
  const sessionId = storedId || runtimeId || ''
  const [openFailed, setOpenFailed] = useState(false)
  const origin = useTranscriptOrigin()

  const owner = sessionId ? sessionFileOwnerScope(sessionId) : null
  const local =
    !isRemoteGateway() && (!owner?.connectionId || owner.connectionId === 'local') && isLocalFilesystemImageTarget(path)
  const canReveal = local && Boolean(window.hermesDesktop?.revealPath)
  const [opening, setOpening] = useState(false)
  const reveal = async () => {
    if (!canReveal) {
      return
    }
    try {
      setOpenFailed(!(await window.hermesDesktop?.revealPath?.(filePathFromMediaPath(path))))
    } catch {
      setOpenFailed(true)
    }
  }

  const open = () => {
    // Wenjing's external URL handler accepts web/mail links only. A failed player
    // must still offer a real file preview, including on older embedded hosts.
    const bridge = window.hermesDesktop
    if (
      local &&
      isWenjingEmbeddedDesktop() &&
      bridge?.previewGatewayFile &&
      ['video', 'audio', 'image'].includes(mediaKind(path))
    ) {
      if (opening) {
        return
      }
      setOpening(true)
      setOpenFailed(false)
      void bridge
        .previewGatewayFile({
          ...owner,
          path: filePathFromMediaPath(path),
          ...(sessionId ? { sessionId } : {})
        })
        .then(result => setOpenFailed(!result.opened))
        .catch(() => setOpenFailed(true))
        .finally(() => setOpening(false))
      return
    }
    if (isUserDeviceFile(path, origin)) {
      void userDevicePath(path, origin).then(here => (here ? openExternalLink(here) : openFromAgent()))
    } else {
      openFromAgent()
    }
  }

  const openFromAgent = () => {
    if (window.hermesDesktop && isRemoteGateway()) {
      setOpenFailed(false)
      void downloadGatewayMediaFile(path, sessionId ? { sessionId } : undefined).catch(() => setOpenFailed(true))
    } else {
      // Bare UNC paths (`\\server\share\...`) must reach Electron's local-path
      // opener verbatim; prepending `file://` produces an invalid empty-host URL.
      openExternalLink(path.startsWith('\\\\') ? path : mediaExternalUrl(path))
    }
  }

  return { open, openFailed, opening, canReveal, reveal }
}

export function OpenMediaFailedNote({ name }: { name: string }) {
  const { t } = useI18n()

  return <span className="mt-1 block text-xs text-muted-foreground">{t.desktopUi.mediaMissing(name)}</span>
}

function OpenMediaButton({ kind, path }: { kind: 'audio' | 'video'; path: string }) {
  const { t: desktopText } = useI18n()
  const { open, openFailed } = useOpenMediaFile(path)

  return (
    <span className="block">
      <button
        className="mt-2 ref text-xs font-medium text-muted-foreground hover:text-foreground"
        onClick={open}
        type="button"
      >
        {desktopText.desktopUi.open} {kind} file
      </button>
      {openFailed && <OpenMediaFailedNote name={mediaName(path)} />}
    </span>
  )
}

export function OpenMediaAttachmentLink({ path }: { path: string }) {
  const { t: desktopText } = useI18n()
  const { open, openFailed } = useOpenMediaFile(path)
  const name = mediaName(path)

  return (
    <span className="wrap-anywhere">
      <a
        className="ref wrap-anywhere"
        href="#"
        onClick={event => {
          event.preventDefault()
          open()
        }}
      >
        {desktopText.desktopUi.open} {name}
      </a>
      <ShowInFolder className="ms-1 inline-grid align-middle" path={path} />
      {openFailed && <OpenMediaFailedNote name={name} />}
    </span>
  )
}

function MediaName({ name, path }: { name: string; path: string }) {
  return (
    <span className="mb-2 flex min-h-6 items-center gap-2 text-xs font-medium text-muted-foreground">
      <span className="min-w-0 flex-1 truncate">{name}</span>
      <ShowInFolder path={path} />
    </span>
  )
}

/** An audio or video file in the transcript: a player once its source
 *  resolves, an open link while it loads or after it fails. */
export function MediaPlaybackAttachment({ path }: { path: string }) {
  const { failed, kind, onError, onLoadedMetadata, src } = useMediaPlaybackSrc(path)
  const { open, openFailed, opening, canReveal, reveal } = useOpenMediaFile(path)
  const { t } = useI18n()
  const name = mediaName(path)
  const controls = (
    <span className="flex flex-wrap items-center gap-3 text-xs">
      <button className="ref truncate" disabled={opening} onClick={open} type="button">
        {opening ? t.preview.opening : t.desktopUi.open + ' ' + name}
      </button>
      {canReveal && (
        <button className="ref shrink-0" onClick={() => void reveal()} type="button">
          {t.fileMenu.revealFileManager}
        </button>
      )}
      {openFailed && <OpenMediaFailedNote name={name} />}
    </span>
  )

  if (kind === 'audio' && src) {
    return (
      <span className="my-3 block max-w-md rounded-xl border border-(--ui-stroke-tertiary) bg-muted/35 p-3">
        {isWenjingEmbeddedDesktop() ? controls : <MediaName name={name} path={path} />}
        <audio
          className="block w-full"
          controls
          onError={onError}
          onLoadedMetadata={onLoadedMetadata}
          preload="metadata"
          src={src}
        />
        {failed && <OpenMediaButton kind="audio" path={path} />}
      </span>
    )
  }

  if (kind === 'video' && src) {
    return (
      <span className="my-3 block max-w-2xl rounded-xl border border-(--ui-stroke-tertiary) bg-muted/35 p-3">
        {isWenjingEmbeddedDesktop() ? controls : <MediaName name={name} path={path} />}
        <TranscriptVideo
          className="block max-h-112 w-full rounded-lg bg-black"
          controls
          onError={onError}
          onLoadedMetadata={onLoadedMetadata}
          preload={isInlineMediaSrc(path) ? 'none' : undefined}
          src={src}
        />
      </span>
    )
  }

  return controls
}
