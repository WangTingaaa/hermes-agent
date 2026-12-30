import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { DEFAULT_LOCALE, TRANSLATIONS } from '@/i18n'
import * as preview from '@/store/preview'

import { MarkdownTextContent, MessageTextContent } from './markdown-text'

// Regression for #82140: a plain filesystem href in assistant markdown
// (`[report](/home/user/report.md)`) rendered as a bare dead anchor —
// file:// is blocked in the renderer, and on a remote gateway the path
// isn't on this disk at all. Such links must route through the preview
// pipeline (PreviewAttachment → normalizeOrLocalPreviewTarget), which
// resolves the path at VIEW time against the session's backend: local
// connections read the file directly, remote connections fetch it over the
// authenticated /api/fs bridge. Media-extension paths keep their inline
// player instead.
describe('MarkdownLink filesystem hrefs', () => {
  afterEach(cleanup)

  it('opens the exact generated path on click without probing it during render', async () => {
    const target = '/Users/tina/老虎保护行动清单.md'
    const previous = window.hermesDesktop
    const open = vi.spyOn(preview, 'openPreview').mockImplementation(() => undefined)
    const normalizePreviewTarget = vi.fn(async (path: string) => ({
      kind: 'file',
      label: path,
      path,
      previewKind: 'text',
      source: path,
      url: 'file://' + path
    }))
    window.hermesDesktop = { normalizePreviewTarget } as never
    try {
      render(<MarkdownTextContent isRunning={false} text={'已生成 `' + target + '`。'} />)
      const path = await screen.findByRole('button', { name: target })
      expect(normalizePreviewTarget).not.toHaveBeenCalled()
      fireEvent.click(path)
      await waitFor(() => expect(open).toHaveBeenCalledWith(expect.objectContaining({ path: target })))
    } finally {
      open.mockRestore()
      window.hermesDesktop = previous
    }
  })

  it('keeps commands, network shares, link labels and fenced examples inert', () => {
    const text = '`cat /tmp/a.md` `//host/share/a.md` [`/tmp/a.md`](#here)\n\n```text\n/tmp/a.md\n```'
    render(<MarkdownTextContent isRunning={false} text={text} />)
    expect(screen.queryByRole('button', { name: /a\.md/ })).toBeNull()
  })

  it('keeps file paths inert in foreign history', async () => {
    render(<MessageTextContent previewOnly text={'已生成 `/tmp/报告.md`。'} />)
    expect((await screen.findByText('/tmp/报告.md')).closest('button, a')).toBeNull()
  })

  it('routes an absolute file path link through the preview attachment', async () => {
    render(<MarkdownTextContent isRunning={false} text="Wrote it: [report](/home/user/report.md)" />)

    // PreviewAttachment paints the filename + an Open preview button —
    // that's the view-time door, not a dead <a>.
    await screen.findByText('report.md')
    expect(screen.getByRole('button', { name: TRANSLATIONS[DEFAULT_LOCALE].preview.openPreview })).toBeTruthy()
    expect(document.querySelector('a[href="/home/user/report.md"]')).toBeNull()
  })

  it('routes file:// and ~/ links the same way', async () => {
    render(
      <MarkdownTextContent isRunning={false} text={'See [notes](file:///srv/data/notes.txt) and [todo](~/todo.md)'} />
    )

    await screen.findByText('notes.txt')
    await screen.findByText('todo.md')
    expect(screen.getAllByRole('button', { name: TRANSLATIONS[DEFAULT_LOCALE].preview.openPreview })).toHaveLength(2)
  })

  it('routes angle-bracket file links whose path contains spaces', async () => {
    // CommonMark requires `<...>` destinations for paths with spaces; the
    // old FILE_LINK_RE charset `[^\)\s]*` couldn't match them, so the link
    // fell through to harden and rendered as "label [blocked]".
    render(<MarkdownTextContent isRunning={false} text={'See [notes](<~/My Notes/todo with spaces.md>)'} />)

    await screen.findByText('todo with spaces.md')
    expect(screen.getByRole('button', { name: TRANSLATIONS[DEFAULT_LOCALE].preview.openPreview })).toBeTruthy()
    expect(screen.queryByText(/blocked/)).toBeNull()
  })

  it('routes percent-encoded file links through the same preview pipeline', async () => {
    // Markdown renderers emit the href percent-encoded; the renderer keeps
    // the encoded form in the card label, and the electron side retries the
    // decoded on-disk path when the file is opened.
    render(<MarkdownTextContent isRunning={false} text={'See [notes](~/My%20Notes/todo%20with%20spaces.md)'} />)

    await screen.findByText('todo%20with%20spaces.md')
    expect(screen.getByRole('button', { name: TRANSLATIONS[DEFAULT_LOCALE].preview.openPreview })).toBeTruthy()
  })

  it('renders a media player for a media-extension path link', async () => {
    const { container } = render(<MarkdownTextContent isRunning={false} text="[clip](/tmp/demo.mp4)" />)

    await waitFor(() => expect(container.querySelector('video')).not.toBeNull())
    expect(container.querySelector('a[href="/tmp/demo.mp4"]')).toBeNull()
  })

  it.each([
    ['[guide](docs/guide.md)', 'guide.md'],
    ['[`main.py:42`](main.py:42)', 'main.py:42'],
    ['[`main.py:42`](~/p/main.py:42)', 'main.py:42'],
    ['[page](src/app/(auth)/page.tsx#L4 "Page")', 'page.tsx#L4'],
    ['[up](<../My Notes/todo.md>)', 'todo.md'],
    ['[clip](out/demo.mp4)', 'demo.mp4'],
    ['[setup](docs/guide.md#install)', 'guide.md']
  ])('opens %s in the preview', async (text, name) => {
    render(<MarkdownTextContent isRunning={false} relativeFileLinks text={text} />)

    await screen.findByText(name)
    expect(screen.getAllByRole('button', { name: 'Open preview' })).toHaveLength(1)
  })

  it('leaves anchors and web links alone', () => {
    render(<MarkdownTextContent isRunning={false} text="[frag](#section-2) and [site](https://example.com)" />)

    expect(screen.getAllByRole('link').map(link => link.getAttribute('href'))).toEqual([
      '#section-2',
      'https://example.com/'
    ])
  })

  it('shows a refused link as its plain label', () => {
    const { container } = render(<MarkdownTextContent isRunning={false} text="[plans](pricing) [v2](release.v2) [web](github.com/o/r/README.md) [x](javascript:alert(1))" />)

    expect(container.textContent).toBe('plans v2 web x')
    expect(container.querySelector('a')).toBeNull()
  })

  it('keeps a relative link inert in text not written in this chat, such as a room or report', () => {
    render(<MessageTextContent text="See [guide](docs/guide.md) and [report](/home/user/report.md)" />)

    expect(screen.getAllByRole('button', { name: 'Open preview' })).toHaveLength(1)
    expect(screen.getByText('guide')).toBeTruthy()
  })
})

it('renders a delivery list with an inline movie and a preview action for each supporting file', async () => {
  const text =
    '**交付文件**（位于 `/Users/tina/assets/monkey-banana/`）：\n\n- `scene-01-whiteboard.mp4` — 1.1 MB\n- `preview.html` — 可交互预览\n- `regions.png`'
  const { container, unmount } = render(<MarkdownTextContent isRunning={false} text={text} />)
  await waitFor(() => expect(container.querySelector('video[controls]')).not.toBeNull())
  expect(screen.getByTitle('/Users/tina/assets/monkey-banana/preview.html')).toBeTruthy()
  expect(screen.getAllByRole('button', { name: TRANSLATIONS[DEFAULT_LOCALE].preview.openPreview })).toHaveLength(2)
  unmount()
})
