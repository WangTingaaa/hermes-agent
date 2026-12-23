import { useStore } from '@nanostores/react'
import {
  AppWindow,
  AudioLines,
  BookMarked,
  BookOpen,
  Box,
  Braces,
  Brain,
  BrainCircuit,
  Cable,
  CircuitBoard,
  Clapperboard,
  CodeXml,
  Compass,
  Database,
  Dna,
  FlaskConical,
  FolderTree,
  Globe,
  History,
  Import,
  Kanban,
  Layers,
  ListChecks,
  LockKeyhole,
  type LucideIcon,
  MessagesSquare,
  Mic,
  Monitor,
  MonitorPlay,
  MousePointerClick,
  Music2,
  Network,
  Orbit,
  Palette,
  PawPrint,
  PenTool,
  Plane,
  Plug,
  Puzzle,
  Radio,
  Search,
  Send,
  ShieldCheck,
  Smartphone,
  UserRound,
  Users,
  Video,
  Workflow
} from 'lucide-react'
import { computed } from 'nanostores'
import { useState } from 'react'

import { cn } from '@/lib/utils'
import { $visibleAccent } from '@/store/portal-accent'
import { $portalShell } from '@/store/shell-variant'

import type { CatalogEntry } from './catalog-data'

const $wenjingCovers = computed([$portalShell, $visibleAccent], (portal, accent) => !portal || accent === 'wenjing')

export const useWenjingCovers = () => useStore($wenjingCovers)

// Match the feed's stable names, independent of translated titles and versioned artwork URLs.
const motifs = new Map<string, [LucideIcon, ('sky' | 'mint')?]>([
  ['elevenlabs-sound-effects', [AudioLines]],
  ['elevenlabs-music', [Music2, 'mint']],
  ['fish-audio', [AudioLines]],
  ['feishu', [Send, 'sky']],
  ['hermes-telegram-business', [MessagesSquare]],
  ['google-meet', [Video, 'sky']],
  ['advanced-delegation', [Workflow]],
  ['hermes-security', [ShieldCheck, 'mint']],
  ['hermes-memory-wiki', [BookOpen, 'sky']],
  ['claude-subscription-directsdk', [Braces]],
  ['agent-importers', [Import, 'mint']],
  ['accent-picker', [Palette]],
  ['blender', [Box, 'sky']],
  ['touchdesigner', [Layers, 'mint']],
  ['bubblewrap', [LockKeyhole, 'mint']],
  ['camofox', [Globe, 'sky']],
  ['nvidia-skills', [CircuitBoard]],
  ['nvidia-bionemo', [Dna, 'mint']],
  ['nvidia-tao-toolkit', [BrainCircuit]],
  ['nvidia-nvflare', [Network, 'sky']],
  ['cua-spaces', [MonitorPlay]],
  ['tinyfish', [Compass, 'mint']],
  ['hindsight', [History]],
  ['openviking', [FolderTree, 'sky']],
  ['cognee', [Brain, 'mint']],
  ['agentmemory', [BookMarked]],
  ['honcho', [Users, 'sky']],
  ['phone-harness', [Smartphone]],
  ['treg', [Orbit]],
  ['letsfg', [Plane, 'sky']],
  ['hermes-browser-extension', [Cable]],
  ['you', [Search, 'sky']],
  ['browserpaw', [PawPrint]],
  ['hermes-plugin-chrome-profiles', [UserRound, 'mint']],
  ['browserless', [AppWindow, 'sky']],
  ['computer-use', [MousePointerClick]],
  ['codex', [CodeXml]],
  ['kanban', [Kanban]],
  ['hermes-radio', [Radio]],
  ['hermes-bots', [MessagesSquare]],
  ['automation', [Workflow]],
  ['autonomous-ai-agents', [BrainCircuit]],
  ['creative', [PenTool]],
  ['desktop', [Monitor]],
  ['media', [Clapperboard]],
  ['memory', [Database]],
  ['models', [BrainCircuit]],
  ['platform', [Plug]],
  ['productivity', [ListChecks, 'mint']],
  ['research', [FlaskConical]],
  ['security', [ShieldCheck, 'mint']],
  ['software-development', [CodeXml]],
  ['voice', [Mic]],
  ['web', [Globe, 'sky']]
])

interface CatalogCoverProps {
  entry: CatalogEntry
  className: string
  wenjing: boolean
}

export function CatalogCover({ entry, className, wenjing }: CatalogCoverProps) {
  if (!entry.imageUrl) {
    return null
  }
  if (!wenjing) {
    return <CatalogImage className={className} key={entry.imageUrl} src={entry.imageUrl} />
  }

  const [Icon, tone] = motifs.get(entry.name) ?? motifs.get(entry.category) ?? [Puzzle]

  return (
    <span aria-hidden="true" className={cn('catalog-cover block w-full', className)} data-tone={tone}>
      <svg className="catalog-cover-landscape" preserveAspectRatio="none" viewBox="0 0 320 160">
        <path d="M0 80 Q62 81 150 126 T320 111 V160 H0Z" fill="currentColor" opacity=".055" />
        <path d="M0 134 C105 162 181 110 247 96 Q285 87 320 97 V160 H0Z" fill="currentColor" opacity=".09" />
        <path d="M0 122 C99 164 241 58 320 86" fill="none" opacity=".18" stroke="currentColor" strokeWidth=".8" />
      </svg>
      <Icon className="catalog-cover-icon" strokeWidth={1.5} />
    </span>
  )
}

function CatalogImage({ src, className }: { src: string; className?: string }) {
  const [failed, setFailed] = useState(false)

  return failed ? null : (
    <img
      alt=""
      className={cn('block w-full object-contain', className)}
      decoding="async"
      loading="lazy"
      onError={() => setFailed(true)}
      referrerPolicy="no-referrer"
      src={src}
    />
  )
}
