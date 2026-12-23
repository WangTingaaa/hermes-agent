import { describe, expect, it } from 'vitest'

import { preprocessMarkdown } from '@/lib/markdown-preprocess'

describe('chat delivery lists', () => {
  it('opens the movie in the player and offers file previews under the named folder', () => {
    const result = preprocessMarkdown(
      [
        '**交付文件**（位于 `/Users/tina/assets/monkey-banana/`）：',
        '',
        '- `scene-01-whiteboard.mp4` — 1.1 MB',
        '- `scene-01.png` — 原图',
        '- `scene-01.annotation.json` — 标注',
        '- `preview.html` — 可交互预览',
        '',
        '分镜编排',
        '- `other.html`'
      ].join('\n')
    )
    expect(result).toContain(
      '[scene-01-whiteboard.mp4](#media:%2FUsers%2Ftina%2Fassets%2Fmonkey-banana%2Fscene-01-whiteboard.mp4) — 1.1 MB'
    )
    for (const file of ['scene-01.png', 'scene-01.annotation.json', 'preview.html']) {
      expect(result).toContain('[' + file + '](#preview/%2FUsers%2Ftina%2Fassets%2Fmonkey-banana%2F' + file + ')')
    }
    expect(result).toContain('- `other.html`')
  })

  it('handles Windows folders with spaces and Unicode names', () => {
    expect(preprocessMarkdown('输出目录：`C:\\My Files\\`\n1. `海报.pdf`')).toContain(
      '#preview/' + encodeURIComponent('C:\\My Files\\海报.pdf')
    )
  })

  it.each([
    '普通代码 `/tmp/`\n- `clip.mp4`',
    '交付文件 `//host/share/`\n- `clip.mp4`',
    '交付文件 `/tmp/`\n- `../clip.mp4`',
    '交付文件 `/tmp/`\n- `run script.sh`',
    '```text\n交付文件 `/tmp/`\n- `clip.mp4`\n```'
  ])('keeps unrelated code intact in %s', text => {
    expect(preprocessMarkdown(text)).not.toMatch(/#(?:media:|preview\/)/)
  })
})

it('links a single named deliverable without interpreting prose examples as files', () => {
  expect(preprocessMarkdown('文件：`/Users/tina/cpu-data-flow-3d.html`')).toContain(
    '#preview/%2FUsers%2Ftina%2Fcpu-data-flow-3d.html'
  )
})

it('puts a single playable final cut before a report when the folder follows the table', () => {
  const text = [
    '交付文件清单：',
    '| 文件 | 说明 |',
    '| --- | --- |',
    '| `scene-01.mp4` | 第1幕 |',
    '| `compound-interest-final.mp4` | **完整成片** |',
    '| `*-preview.html` | 预览 |',
    '所有文件位于 `/Users/tina/assets/whiteboard/compound-interest/`。'
  ].join('\n')
  const linked = preprocessMarkdown(text)
  expect(linked).toMatch(
    /^\[compound-interest-final\.mp4\]\(#media:%2FUsers%2Ftina%2Fassets%2Fwhiteboard%2Fcompound-interest%2Fcompound-interest-final\.mp4\)/
  )
  expect(linked.match(/#media:/g)).toHaveLength(1)
  expect(preprocessMarkdown(text + '\n所有文件位于 `/another/`')).not.toContain('#media:')
})

it('links a completed background task with a trailing project path and the editable HTML', () => {
  expect(preprocessMarkdown('最终成片 `final.mp4`（30秒）已在 `/out/` 中。')).toContain('#media:%2Fout%2Ffinal.mp4')
  expect(preprocessMarkdown('可编辑源文件在 `/out/index.html`')).toContain('#preview/%2Fout%2Findex.html')
})
