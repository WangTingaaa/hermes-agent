import { $focusedRuntimeId, $sessionStates } from '@/store/session-states'

import type { ToolCallLike } from './tool-media-renderers'

// Local admission receipts are never reconstructed from replayed history.
const turns = new Map<string, string>()
let active: { call: string; turn: string; end: () => void } | undefined

export function rememberDesktopTurn(session: string, turn: string) {
  if (!globalThis.window?.hermesDesktop?.reportVisibleTool) {
    return
  }
  turns.set(turn, session)
  const oldest = turns.keys().next().value
  if (turns.size > 64 && oldest) {
    turns.delete(oldest)
  }
}

export function finishDesktopTurn(session: string, turn: string) {
  if (turns.get(turn) !== session) {
    return
  }
  turns.delete(turn)
  if (active?.turn === turn) {
    active.end()
  }
}

export function reportVisibleTool(session: string, turn: string, call: string, tool?: ToolCallLike) {
  const report = globalThis.window?.hermesDesktop?.reportVisibleTool
  if (!report || turns.get(turn) !== session || $focusedRuntimeId.get() !== session) {
    return
  }
  if (!tool) {
    if (active?.turn === turn && active.call === call) {
      active.end()
    }
    return
  }
  if (tool.toolName !== 'mcp__mesoInsights__wenjing_operate' || active) {
    return
  }
  const args = tool.args as Record<string, unknown> | undefined
  if (typeof args?.action !== 'string') {
    return
  }
  const operation: Record<string, string> = { action: args.action }
  for (const field of ['folder', 'file', 'prompt', 'format', 'scope']) {
    const value = args[field]
    if (typeof value === 'string') {
      operation[field] = value.trim()
    }
  }
  if (
    !operation.folder &&
    typeof args.path === 'string' &&
    ['connect_local', 'connect_and_sync', 'select_local', 'sync_location'].includes(args.action)
  ) {
    operation.folder = args.path.trim()
  }
  const end = () => {
    if (active?.end !== end) {
      return
    }
    active = undefined
    offSession()
    offState()
    report({ session, turn, call })
  }
  const offSession = $focusedRuntimeId.listen(id => {
    if (id !== session) {
      finishDesktopTurn(session, turn)
    }
  })
  const offState = $sessionStates.listen(states => {
    const state = states[session]
    if (!state || state.interrupted || (state.turnAdmissionId && state.turnAdmissionId !== turn)) {
      finishDesktopTurn(session, turn)
    }
  })
  active = { call, turn, end }
  report({ session, turn, call, operation })
}
