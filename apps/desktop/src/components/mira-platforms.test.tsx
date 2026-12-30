import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { $miraPlatformsReady } from '@/lib/mira-platforms'

import { MiraPlatforms } from './mira-platforms'

vi.mock('@/i18n', () => ({ useI18n: () => ({ locale: 'en' }) }))
vi.mock('@/app/settings/model-select', () => ({ ModelSelect: ({ value }: { value: string }) => <span>{value}</span> }))

const item = (name: string, enabled = false) => ({
  label: 'Same',
  provider: 'modelmemo-' + name.repeat(32),
  models: ['same'],
  revision: '1',
  enabled,
  defaultModel: null,
  endpointLabel: name + '.example.test',
  modelConnectionId: name
})
const catalog = { ok: true, revision: '77', accountLabel: 'Account B', rows: [item('a', true), item('b')] }

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  $miraPlatformsReady.set(false)
})

describe('Mira platform settings', () => {
  it('hides the previous profile immediately and ignores its late response', async () => {
    const late = Promise.withResolvers<typeof catalog>()
    const list = vi.fn().mockReturnValueOnce(late.promise).mockResolvedValue(catalog)
    vi.stubGlobal('hermesDesktop', { modelMemo: { list } })
    $miraPlatformsReady.set(true)
    const { rerender } = render(<MiraPlatforms connectionId="local" profile="default" />)
    rerender(<MiraPlatforms connectionId="local" profile="work" />)
    await screen.findByText('Account B · work')
    await act(async () => late.resolve({ ...catalog, accountLabel: 'Account A' }))
    expect(screen.queryByText(/Account A/)).toBeNull()
    rerender(<MiraPlatforms connectionId="remote" profile="work" />)
    expect(screen.queryByText(/Account B/)).toBeNull()
    expect(list).toHaveBeenCalledTimes(2)
  })

  it('keeps adding, saving local, enabling and selecting a default separate for same-name providers', async () => {
    const select = vi.fn().mockResolvedValue({ ok: true })
    const openAdd = vi.fn().mockResolvedValue({ ok: true })
    const saveLocal = vi.fn().mockResolvedValue({ ok: false, code: 'CANCELLED' })
    const onDefault = vi.fn()
    const list = vi.fn().mockResolvedValue(catalog)
    vi.stubGlobal('hermesDesktop', { modelMemo: { select, list, openAdd, saveLocal } })
    $miraPlatformsReady.set(true)
    render(<MiraPlatforms connectionId="local" onDefault={onDefault} profile="work" />)
    const [a, b] = await screen.findAllByRole('group', { name: 'Same' })
    expect(within(a!).getByText('a.example.test · aaaaaa')).toBeTruthy()
    expect(within(b!).getByText('b.example.test · bbbbbb')).toBeTruthy()
    const owner = { capability: 'model-memo.mira.v1', agentConnectionId: 'local', profile: 'work' }
    await act(async () => {
      fireEvent.click(screen.getByText('Add platform'))
    })
    expect(openAdd).toHaveBeenCalledWith(owner)
    await act(async () => {
      fireEvent.click(screen.getByText('Save a local platform to Wenjing'))
    })
    expect(saveLocal).toHaveBeenCalledWith(owner)
    expect(select).not.toHaveBeenCalled()
    await act(async () => {
      fireEvent.click(within(b!).getByText('Enable'))
    })
    expect(select).toHaveBeenLastCalledWith({
      ...owner,
      provider: item('b').provider,
      revision: '77',
      action: 'enable',
      model: null
    })
    expect(onDefault).not.toHaveBeenCalled()
    fireEvent.click(within(a!).getByText('Default for new chats'))
    await waitFor(() => expect(onDefault).toHaveBeenCalledOnce())
    expect(select).toHaveBeenLastCalledWith({
      ...owner,
      provider: item('a').provider,
      revision: '77',
      action: 'default',
      model: 'same'
    })
    expect(screen.queryByRole('status')).toBeNull()
  })
})
