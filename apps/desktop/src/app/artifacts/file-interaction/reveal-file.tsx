import { Button } from '@/components/ui/button'
import { useI18n } from '@/i18n'
import { FolderOpen } from '@/lib/icons'
import { filePathFromMediaPath, isLocalFilesystemImageTarget, isRemoteGateway } from '@/lib/media'
import { notifyError } from '@/store/notifications'

interface RevealFileProps {
  connectionId?: string | null
  path: string
}

export function RevealFile({ connectionId, path }: RevealFileProps) {
  const { t } = useI18n()
  const reveal = window.hermesDesktop?.revealPath
  if (!reveal || connectionId !== 'local' || isRemoteGateway() || !isLocalFilesystemImageTarget(path)) {
    return null
  }

  async function showFile() {
    try {
      if (!(await reveal?.(filePathFromMediaPath(path)))) {
        throw new Error(t.preview.missingTarget)
      }
    } catch (error) {
      notifyError(error, t.artifacts.openFailed)
    }
  }

  return (
    <Button onClick={() => void showFile()} size="sm" type="button" variant="secondary">
      <FolderOpen className="size-3.5" />
      {t.fileMenu.revealFileManager}
    </Button>
  )
}
