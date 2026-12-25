// @vitest-environment jsdom
import { expect, it, vi } from 'vitest'

import { $activeSessionId } from '@/store/session'

import { rememberDesktopTurn, reportVisibleTool } from './visible-tool'

it('only forwards a locally admitted foreground action and revokes it on session switch', () => {
  const report = vi.fn()
  const previous = $activeSessionId.get()
  vi.stubGlobal('hermesDesktop', { reportVisibleTool: report })
  try {
    $activeSessionId.set('one')
    const tool = { toolName: 'mcp__mesoInsights__wenjing_operate', args: { action: 'reader_home', selector: '*' } }
    rememberDesktopTurn('one', 'turn')
    reportVisibleTool('two', 'turn', 'other', tool)
    reportVisibleTool('one', 'external', 'other', tool)
    reportVisibleTool('one', 'turn', 'upload', { ...tool, toolName: 'mcp__mesoInsights__import_file' })
    expect(report).not.toHaveBeenCalled()
    reportVisibleTool('one', 'turn', 'call', tool)
    $activeSessionId.set('two')
    expect(report.mock.calls).toEqual([
      [{ session: 'one', turn: 'turn', call: 'call', operation: { action: 'reader_home' } }],
      [{ session: 'one', turn: 'turn', call: 'call' }]
    ])
  } finally {
    $activeSessionId.set(previous)
    vi.unstubAllGlobals()
  }
})

it('keeps the folder identity when a local tool sends path instead of folder', () => {
  const report = vi.fn()
  const previous = $activeSessionId.get()
  vi.stubGlobal('hermesDesktop', { reportVisibleTool: report })
  try {
    $activeSessionId.set('one')
    rememberDesktopTurn('one', 'sync')
    const path = '/Users/example/Desktop/材料包'
    reportVisibleTool('one', 'sync', 'connect', {
      toolName: 'mcp__mesoInsights__wenjing_operate',
      args: { action: 'connect_and_sync', path }
    })
    expect(report.mock.calls[0][0].operation).toEqual({ action: 'connect_and_sync', folder: path })
  } finally {
    reportVisibleTool('one', 'sync', 'connect')
    $activeSessionId.set(previous)
    vi.unstubAllGlobals()
  }
})
