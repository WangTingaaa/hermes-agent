import { composerPanelCard } from '@/components/chat/composer-dock'
import { Button } from '@/components/ui/button'
import { Codicon } from '@/components/ui/codicon'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Tip } from '@/components/ui/tooltip'
import { useI18n } from '@/i18n'
import { FileText, FolderOpen, Link } from '@/lib/icons'
import { formatCombo } from '@/lib/keybinds/combo'
import { cn } from '@/lib/utils'
import { DESKTOP_BUTTON_ACTIONS, recordAction } from '@/store/desktop-metrics'

import { useComposerMenuActions } from '../context-menu'
import { useComposerAttachmentProviders } from '../contrib'
import { GHOST_ICON_BTN } from '../control-classes'
import type { ComposerFileActions } from '../type'
import { usePaneGatedMenu } from '../use-pane-gated-menu'

import { PORTAL_TIP_DELAY } from './tip'

interface PortalAttachMenuProps {
  advanced: boolean
  disabled: boolean
  fileActions?: ComposerFileActions
  onInsertText: (text: string) => void
  onOpenUrlDialog: () => void
  onPickFiles?: () => void
  onPickFilesOrPhotos?: () => void
  onPickFolders?: () => void
  onPickImages?: () => void
}

export function PortalAttachMenu({
  advanced,
  disabled,
  fileActions,
  onInsertText,
  onOpenUrlDialog,
  onPickFiles,
  onPickFilesOrPhotos,
  onPickFolders,
  onPickImages
}: PortalAttachMenuProps) {
  const { t } = useI18n()
  const c = t.composer
  const providers = useComposerAttachmentProviders()
  const menu = usePaneGatedMenu()
  const pickFilesOrPhotos = onPickFilesOrPhotos ?? onPickFiles ?? onPickImages
  const { cloudItems, promptItems, snippetsDialog } = useComposerMenuActions({ ...fileActions, onInsertText })

  return (
    <>
      <DropdownMenu
        onOpenChange={open => {
          menu.setOpen(open)

          if (open && menu.paneVisible) {
            recordAction(DESKTOP_BUTTON_ACTIONS.composerAttach, 'click')
          }
        }}
        open={menu.open}
      >
        <Tip delayDuration={PORTAL_TIP_DELAY} hoverable label={c.addFilesOrLinks} placement="control">
          <DropdownMenuTrigger asChild>
            <Button
              aria-label={c.addFilesOrLinks}
              className={cn(GHOST_ICON_BTN, 'portal-composer-attach')}
              disabled={disabled}
              size="icon"
              type="button"
              variant="ghost"
            >
              <Codicon name="add" size="1rem" />
            </Button>
          </DropdownMenuTrigger>
        </Tip>
        <DropdownMenuContent
          align="start"
          className={cn('max-h-[70vh] w-60 overflow-y-auto', composerPanelCard)}
          onCloseAutoFocus={event => {
            if (!menu.paneVisible) {
              event.preventDefault()
            }
          }}
          side="top"
          sideOffset={6}
        >
          <DropdownMenuLabel className="px-2 pb-0.5 pt-0.5 text-ds-micro font-semibold uppercase tracking-wider text-(--ui-text-tertiary)">
            {c.attachLabel}
          </DropdownMenuLabel>
          <DropdownMenuItem disabled={!pickFilesOrPhotos} onSelect={pickFilesOrPhotos}>
            <FileText />
            <span>{c.filesAndPhotos}</span>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={onOpenUrlDialog}>
            <Link />
            <span>{c.link}</span>
          </DropdownMenuItem>
          {advanced && (
            <DropdownMenuItem disabled={!onPickFolders} onSelect={onPickFolders}>
              <FolderOpen />
              <span>{c.folder}</span>
            </DropdownMenuItem>
          )}
          {cloudItems}
          <DropdownMenuSeparator />
          {promptItems}
          {providers.length > 0 && <DropdownMenuSeparator />}
          {providers.map(provider => (
            <DropdownMenuItem key={provider.key} onSelect={() => void provider.run({ insertText: onInsertText })}>
              <Codicon name={provider.icon ?? 'plug'} size="0.875rem" />
              <span>{provider.label}</span>
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <div className="px-2 py-1 text-ds-caption text-(--ui-text-secondary)" data-slot="portal-composer-attach-tip">
            {advanced ? c.attachTipAdvanced : c.attachTipSimple(formatCombo('mod+v'))}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
      {snippetsDialog}
    </>
  )
}
