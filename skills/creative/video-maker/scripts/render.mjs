// The CLI is supplied by the caller, never resolved from the composition's PATH.
import { spawnSync } from 'node:child_process'
import { existsSync, linkSync, mkdtempSync, rmSync, statSync } from 'node:fs'
import { delimiter, isAbsolute, join, dirname, resolve } from 'node:path'

const [project, cli, destination] = process.argv.slice(2)
const env = { ...process.env, DO_NOT_TRACK: '1' }
delete env.HYPERFRAMES_PLUGIN_CWD

// HyperFrames can download Chrome during render. Resolve it before spawning the CLI.
function localFile(file) {
  return file && isAbsolute(file) && statSync(file, { throwIfNoEntry: false })?.isFile()
}

const cwd = resolve(project || '.')
const directories = (env.PATH || '').split(delimiter).filter(dir =>
  isAbsolute(dir) && !dir.includes('node_modules') && resolve(dir) !== cwd)
function onPath(name) {
  return directories.map(dir => join(dir, name)).find(localFile)
}

const browser = env.HYPERFRAMES_BROWSER_PATH || env.PRODUCER_HEADLESS_SHELL_PATH || [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ...[env.ProgramFiles, env.LOCALAPPDATA].filter(Boolean).map(dir =>
    join(dir, 'Google', 'Chrome', 'Application', 'chrome.exe')),
  onPath('google-chrome'), onPath('chromium'), onPath('chrome-headless-shell')
].find(localFile)
const ext = process.platform === 'win32' ? '.exe' : ''
const resources = {
  HyperFrames: cli,
  Chrome: browser,
  FFmpeg: env.HYPERFRAMES_FFMPEG_PATH || onPath('ffmpeg' + ext),
  FFprobe: env.HYPERFRAMES_FFPROBE_PATH || onPath('ffprobe' + ext)
}
const missing = Object.keys(resources).filter(key => !localFile(resources[key]))
if (project === '--check' || missing.length) {
  console.log(JSON.stringify({ missing, resources }))
  process.exit(missing.length ? 2 : 0)
}
if (!destination?.toLowerCase().endsWith('.mp4')) {
  throw new Error('Usage: node render.mjs PROJECT TRUSTED_CLI.mjs OUTPUT.mp4')
}
env.HYPERFRAMES_BROWSER_PATH = browser
env.PRODUCER_HEADLESS_SHELL_PATH = browser
const output = resolve(destination)
if (existsSync(output)) throw new Error('Choose a new output filename')

function run(...args) {
  const child = spawnSync(process.execPath, [resolve(cli), ...args], { cwd, env, stdio: 'inherit' })
  if (child.error) throw child.error
  if (child.status !== 0) throw new Error('HyperFrames ' + args[0] + ' failed')
}

run('lint')
const staging = mkdtempSync(join(dirname(output), '.video-'))
try {
  const file = join(staging, 'render.mp4')
  run('render', '--low-memory-mode', '--workers', '1', '--fps', '24', '--quality', 'standard', '--output', file)
  if (!statSync(file).size) throw new Error('Empty video')
  linkSync(file, output)
  console.log(output)
} finally {
  rmSync(staging, { recursive: true, force: true })
}
