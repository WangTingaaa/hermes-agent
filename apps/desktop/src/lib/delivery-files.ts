// Some answers give a single output folder followed by backticked basenames.
// Only join adjacent delivery bullets. Ordinary inline code stays literal.
const DELIVERY_HEADING = /交付文件|输出目录|交付目录|生成文件|deliverables|output (?:files|directory|folder)/i
const DELIVERY_FOLDER = /`((?:\/(?![\\/])|~\/|[a-z]:[\\/])[^\n`<>|?*:\p{Cc}]*)`/iu
const DELIVERY_ITEM =
  /^( {0,3}(?:[-*+]|\d+[.)]) +)`([\p{L}\p{N}_][\p{L}\p{N}_.() -]*\.(?:mp4|webm|mov|html?|pdf|png|jpe?g|webp|gif|json|srt|txt|md|csv|docx|xlsx|pptx))`/iu

function folderPath(line: string) {
  const path = DELIVERY_FOLDER.exec(line)?.[1]
  if (!path || path.split(/[\\/]/).includes('..')) {
    return ''
  }
  return /[\\/]$/.test(path) ? path : path + (path.includes('\\') ? '\\' : '/')
}

// A report may put the directory below a table or after the filename.
// Surface just the final cut, without mounting a player for every scene.
function finalMovie(lines: string[], render: (name: string, target: string) => string) {
  const folders = new Set<string>()
  const names = new Set<string>()
  for (const line of lines) {
    if (/(?:文件位于|(?:已在|位于)\s*`)/.test(line)) {
      const path = folderPath(line)
      if (path) {
        folders.add(path)
      }
    }
    if (!/(?:完整成片|最终成片|最终影片|最终视频)/.test(line)) {
      continue
    }
    const name = /`([\p{L}\p{N}_][\p{L}\p{N}_.() -]*\.(?:mp4|webm|mov))`/iu.exec(line)?.[1]
    if (name) {
      names.add(name)
    }
  }
  if (names.size !== 1 || folders.size !== 1) {
    return ''
  }
  const [name] = names
  const [folder] = folders
  return render(name, folder + name) + '\n\n'
}

export function mapDeliveryFiles(text: string, render: (name: string, target: string) => string): string {
  if (!text.includes('`') || (!DELIVERY_HEADING.test(text) && !/文件|最终成片|完整成片/.test(text))) {
    return text
  }

  let folder = ''
  const lines = text.split('\n')
  const primary =
    /完整成片|最终成片|最终视频|最终影片/.test(text) && !/\]\([^\n]*\.mp4|MEDIA:[^\n]*\.mp4/i.test(text)
      ? finalMovie(lines, render)
      : ''
  return (
    primary +
    lines
      .map(line => {
        if (folder && !line.trim()) {
          return line
        }
        const item = folder && DELIVERY_ITEM.exec(line)
        if (item) {
          const [match, bullet, name] = item
          const target = folder + name
          return bullet + render(name, target) + line.slice(match.length)
        }

        folder = ''
        if (
          /(?:文件|交付文件|输出文件|生成文件|可编辑源文件)(?:\*\*)?\s*[:：在]/.test(line) &&
          !line.includes('位于')
        ) {
          const match = DELIVERY_FOLDER.exec(line)
          const path = match?.[1]
          const name = path?.split(/[\\/]/).pop()
          if (path && match && name && !path.split(/[\\/]/).includes('..') && DELIVERY_ITEM.test('- `' + name + '`')) {
            return line.replace(match[0], () => render(name, path))
          }
        }
        if (DELIVERY_HEADING.test(line)) {
          folder = folderPath(line)
        }
        return line
      })
      .join('\n')
  )
}
