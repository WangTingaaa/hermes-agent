import { cleanup } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

import { group } from '@/components/pane-shell/tree/model'
import { $activeTreeGroup, $layoutTree } from '@/components/pane-shell/tree/store'
import { rememberDesktopTurn } from '@/lib/visible-tool'
import { $activeSessionId } from '@/store/session'
import { $sessionTiles } from '@/store/session-states'

import { handleToolEvent } from '../use-message-stream/gateway-event/tools'
import type { GatewayEventContext } from '../use-message-stream/gateway-event/types'

import { actRender, Harness, type HarnessHandle, RUNTIME_SESSION_ID } from './index-test-utils'

it('matches a live folder connection to its inline submit receipt, excluding replay and other turns', async () => {
  const report = vi.fn()
  const previous = $activeSessionId.get()
  const session = RUNTIME_SESSION_ID
  const requestGateway = vi.fn(async (method: string, params?: Record<string, unknown>) => {
    if (method !== 'prompt.submit') {return {} as never}
    if (params?.submission_id) {
      throw Object.assign(new Error('invalid params for prompt.submit: submission_id: Extra inputs are not permitted'), { code: 4000 })
    }
    return { status: 'streaming', turn_id: 'inline' } as never
  })
  const operation = { action: 'connect_local', folder: '桌面/材料包' }
  const start = (turn: string, replayed = false) => handleToolEvent({
    deps: { sessionInterrupted: () => false, flushQueuedDeltas: vi.fn(), upsertToolCall: vi.fn() },
    event: { type: 'tool.start', session_id: session, replayed },
    sessionId: session,
    isActiveEvent: true,
    payload: {
      turn_id: turn, tool_id: 'connect', name: 'tool_call',
      args: { name: 'mcp__mesoInsights__wenjing_operate', arguments: operation }
    }
  } as unknown as GatewayEventContext)

  try {
    vi.stubGlobal('hermesDesktop', { reportVisibleTool: report })
    $activeSessionId.set(session)
    let handle: HarnessHandle | null = null
    await actRender(<Harness onReady={h => (handle = h)} rawAdmissionReceipts refreshSessions={async () => undefined} requestGateway={requestGateway} />)
    expect(await handle!.submitText('打开文件系统，连接桌面的材料包')).toBe(true)
    start('other')
    start('inline', true)
    expect(report).not.toHaveBeenCalled()
    start('inline')
    expect(report.mock.calls).toEqual([[{ session, turn: 'inline', call: 'connect', operation }]])
  } finally {
    $activeSessionId.set(previous)
    vi.unstubAllGlobals()
    cleanup()
  }
})

it('follows the selected chat tab and revokes it when the primary chat returns', () => {
  const report = vi.fn()
  const previous = $activeSessionId.get()
  const tiles = $sessionTiles.get()
  const tree = $layoutTree.get()
  const focused = $activeTreeGroup.get()
  vi.stubGlobal('hermesDesktop', { reportVisibleTool: report })
  try {
    $activeSessionId.set('primary')
    $sessionTiles.set([{ storedSessionId: 'second', runtimeId: 'tile' }])
    const tabs = ['workspace', 'session-tile:second']
    $layoutTree.set(group(tabs, { id: 'chats', active: 'session-tile:second' }))
    $activeTreeGroup.set('chats')
    const operation = { action: 'connect_local', folder: '桌面/材料包' }
    const start = (sessionId: string, turn: string, call: string) => handleToolEvent({
      deps: { sessionInterrupted: () => false, flushQueuedDeltas: vi.fn(), upsertToolCall: vi.fn() },
      event: { type: 'tool.start', session_id: sessionId },
      sessionId,
      isActiveEvent: sessionId === 'primary',
      payload: {
        turn_id: turn, tool_id: call, name: 'tool_call',
        args: { name: 'mcp__mesoInsights__wenjing_operate', arguments: operation }
      }
    } as unknown as GatewayEventContext)
    rememberDesktopTurn('primary', 'p')
    rememberDesktopTurn('tile', 't')
    start('primary', 'p', 'hidden')
    start('tile', 't', 'connect')
    $layoutTree.set(group(tabs, { id: 'chats', active: 'workspace' }))
    expect(report.mock.calls).toEqual([
      [{ session: 'tile', turn: 't', call: 'connect', operation }],
      [{ session: 'tile', turn: 't', call: 'connect' }]
    ])
  } finally {
    $layoutTree.set(tree)
    $activeTreeGroup.set(focused)
    $sessionTiles.set(tiles)
    $activeSessionId.set(previous)
    vi.unstubAllGlobals()
  }
})
