import type { RefObject } from 'react'

import type { IconComponent } from '@/lib/icons'

import type { ChatBarProps, ChatBarState } from './types'

export interface ContextMenuItemProps {
  children: string
  disabled?: boolean
  icon: IconComponent
  onSelect?: () => void
}

export interface ComposerFileActions {
  sessionKey?: null | string
  onGenerateFile?: () => Promise<void> | void
  onPickCloudFile?: () => Promise<void> | void
  onUploadCloudFile?: () => Promise<void> | void
}

export interface ContextMenuProps extends ComposerFileActions {
  onInsertText: (text: string) => void
  onOpenUrlDialog: () => void
  onPasteClipboardImage?: (opts?: { silent?: boolean }) => Promise<boolean> | void
  onPickFiles?: () => void
  onPickFolders?: () => void
  onPickImages?: () => void
  state: ChatBarState
}

export interface PromptSnippetsDialogProps {
  onInsertText: (text: string) => void
  onOpenChange: (open: boolean) => void
  open: boolean
}

export interface FileGenerationOptions {
  draftRef: RefObject<string>
  editorRef: RefObject<HTMLDivElement | null>
  insertText: (text: string) => void
  scopeRef: RefObject<string | null>
}

export interface CloudFileOptions {
  insertText: (text: string) => void
  onAttachDroppedItems: ChatBarProps['onAttachDroppedItems']
  scopeRef: RefObject<string | null>
}
