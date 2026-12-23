import three from 'three-r128/build/three.min.js?raw'
import controls from 'three-r128/examples/js/controls/OrbitControls.js?raw'
import license from 'three-r128/LICENSE?raw'

const sources = new Map([
  ['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', three],
  ['https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js', three],
  ['https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js', controls],
  ['https://unpkg.com/three@0.128.0/build/three.min.js', three],
  ['https://unpkg.com/three@0.128.0/examples/js/controls/OrbitControls.js', controls]
])

// composeRemotePreview wraps interactive documents in an escaped srcdoc.
// Keep that exact sandbox, and substitute only the two pinned classic scripts.
export function inlineThree(html: string): string {
  return html.replace(
    /(<|&lt;)script\s+src=(["']|&quot;)(https:\/\/[^"'&<>\s]+)\2\s*(?:>|&gt;)\s*(?:<|&lt;)\/script(?:>|&gt;)/gi,
    (tag, start, quote, url) => {
      const code = sources.get(url)
      if (!code) {
        return tag
      }
      const script = '<script>/*' + license + '*/\n' + code + '\n</script>'
      if (start === '<' && quote !== '&quot;') {
        return script
      }
      return script.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    }
  )
}
