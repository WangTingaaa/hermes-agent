import './agent-orb.css'

import { useStore } from '@nanostores/react'
import type { CSSProperties } from 'react'

import avatarSheet from '@/assets/agent-avatars-sheet.avif'
import { cn } from '@/lib/utils'
import { $petPersonalization, miraAtlasUrl } from '@/store/pet-personalization'
import {
  $portalAgentAvatars,
  $portalAgentPhotos,
  parseOrbShape,
  PORTAL_AVATAR_GRID,
  portalAgentAvatarKey,
  resolvePortalAgentAvatar
} from '@/store/portal-agent-avatar'
import { $profileColors } from '@/store/profile'

export interface AgentOrbProps {
  /** Agent/profile name used to resolve stored artwork, invert flag, and mask color. */
  profile?: null | string
  /** Optional explicit color (hex/hsl or mask id) overriding `$profileColors`. */
  color?: null | string
  /** Optional explicit artwork index (0..255) overriding stored/hashed artwork. */
  index?: number
  /** Optional explicit invert toggle (Figma 17032:1384). */
  inverted?: boolean
  /** Optional synced `BotMeta.shape` (`orb:<index>` / `orb:<index>:inv`). */
  shape?: null | string
  /** Optional custom uploaded/generated image URL; when set, renders circular photo. */
  image?: null | string
  /** Optional owning connection: its appearance record wins over the bare (legacy) one. */
  connectionId?: null | string
  /** Edge in px; omit to let CSS class dimensions drive the circle size. */
  size?: number
  className?: string
}

function MiraAvatar() {
  const { outfit } = useStore($petPersonalization)

  return <img alt="" className="portal-agent-mira-face" draggable={false} src={miraAtlasUrl(outfit)} />
}

/** Circular cyanotype artwork orb with Figma's 8 duotone theme color masks (HADESK-232/233). */
export function AgentOrb({
  className,
  color,
  connectionId,
  image,
  index,
  inverted,
  profile,
  shape,
  size
}: AgentOrbProps) {
  const storedAvatars = useStore($portalAgentAvatars)
  useStore($portalAgentPhotos)
  const profileColors = useStore($profileColors)
  const resolved = resolvePortalAgentAvatar(
    profile,
    storedAvatars,
    profileColors,
    {
      ...(color !== undefined ? { color } : {}),
      ...(image !== undefined ? { image } : {}),
      ...(index !== undefined ? { index } : {}),
      ...(inverted !== undefined ? { inverted } : {}),
      ...(shape !== undefined ? { shape } : {})
    },
    connectionId
  )

  // Only replace the stock local portrait. Picker cells and custom artwork keep their own image.
  if (
    portalAgentAvatarKey(profile ?? 'default', connectionId) === 'default' &&
    index === undefined &&
    storedAvatars.default?.index === undefined &&
    !parseOrbShape(shape) &&
    !resolved.inverted &&
    !resolved.image
  ) {
    return (
      <span
        aria-hidden
        className={cn('portal-agent-orb portal-agent-orb-mira', className)}
        data-slot="agent-orb"
        style={{ width: size, height: size }}
      >
        <MiraAvatar />
      </span>
    )
  }

  const row = Math.floor(resolved.index / PORTAL_AVATAR_GRID)
  const col = resolved.index % PORTAL_AVATAR_GRID
  const posX = `${(col / (PORTAL_AVATAR_GRID - 1)) * 100}%`
  const posY = `${(row / (PORTAL_AVATAR_GRID - 1)) * 100}%`
  const style: CSSProperties = {
    ...(size ? { height: size, width: size } : {}),
    ['--agent-orb-mask' as string]: resolved.mask.token
  }

  return (
    <span
      aria-hidden
      className={cn('portal-agent-orb', className)}
      data-avatar-index={resolved.image ? undefined : resolved.index}
      data-inverted={resolved.inverted && !resolved.image ? 'true' : undefined}
      data-mask={resolved.mask.id}
      data-slot="agent-orb"
      style={style}
    >
      {resolved.image ? (
        <img alt="" className="portal-agent-orb-photo" src={resolved.image} />
      ) : (
        <>
          <span
            className="portal-agent-orb-art"
            style={{
              backgroundImage: `url(${avatarSheet})`,
              backgroundPosition: `${posX} ${posY}`
            }}
          />
          <span className="portal-agent-orb-tint" />
        </>
      )}
    </span>
  )
}
