import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { TRANSLATIONS } from '@/i18n/catalog'
import { DEFAULT_LOCALE } from '@/i18n/languages'
import { $freeTierStatus } from '@/store/free-tier'
import { $freeTierSignIn } from '@/store/free-tier-sign-in'
import { $globalNavCollapsed, $globalNavDragWidth } from '@/store/global-nav'
import { setInterfaceMode } from '@/store/interface-mode'
import { markOnboardingDecided } from '@/store/onboarding-presence'
import type { FreeTierStatus } from '@/types/hermes'

import { $widthClass } from './breakpoints'
import { PortalFreeTierSignIn } from './portal-free-tier-sign-in'

const signInLabel = TRANSLATIONS[DEFAULT_LOCALE].freeTier.signIn
const host = vi.hoisted(() => ({ isWenjingHost: false }))
vi.mock('@/themes/context', () => ({ useTheme: () => host }))

const showSignIn = () => {
  act(() => $freeTierStatus.set({ available: true, has_guest: true } as FreeTierStatus))

  return screen.getByRole('button', { name: signInLabel })
}

beforeEach(() => {
  host.isWenjingHost = false
  markOnboardingDecided()
  $globalNavCollapsed.set(false)
  $globalNavDragWidth.set(null)
  $widthClass.set('wide')
})

afterEach(() => {
  cleanup()
  $freeTierStatus.set(null)
  $freeTierSignIn.set({ status: 'closed' })
  $globalNavCollapsed.set(false)
  $globalNavDragWidth.set(null)
  $widthClass.set('wide')
  setInterfaceMode('advanced')
})

describe('PortalFreeTierSignIn', () => {
  it('hides the rail sign-in entry when Wenjing takes over the host appearance', () => {
    const { rerender } = render(<PortalFreeTierSignIn />)
    showSignIn()
    host.isWenjingHost = true
    rerender(<PortalFreeTierSignIn />)
    expect(screen.queryByRole('button')).toBeNull()
  })

  it.each(['simple', 'advanced'] as const)(
    'keeps the free tier Sign in on the rail in %s mode and opens the one sign-in dialog',
    mode => {
      setInterfaceMode(mode)
      render(<PortalFreeTierSignIn />)
      expect(screen.queryByRole('button', { name: signInLabel })).toBeNull()

      act(() => $freeTierStatus.set({ available: false, has_guest: false } as FreeTierStatus))
      expect(screen.queryByRole('button', { name: signInLabel })).toBeNull()

      const button = showSignIn()
      fireEvent.click(button)
      expect($freeTierSignIn.get().status).toBe('requested')
    }
  )

  it('renders the expanded rail row with a visible label', () => {
    render(<PortalFreeTierSignIn />)
    const button = showSignIn()

    expect(button.classList.contains('portal-nav-row')).toBe(true)
    expect(button.getAttribute('data-slot')).toBe('global-nav-sign-in')
    expect(button.querySelector('.portal-nav-row-icon .codicon-account')).not.toBeNull()

    const label = screen.getByText(signInLabel)
    expect(label.classList.contains('portal-nav-row-label')).toBe(true)
  })

  it.each([
    ['the stored collapse', () => $globalNavCollapsed.set(true)],
    ['the compact width class', () => $widthClass.set('compact')]
  ])('keeps the one row tree, with an accessible name, under %s', (_, collapse) => {
    render(<PortalFreeTierSignIn />)
    act(collapse)
    const button = showSignIn()

    expect(button.classList.contains('portal-nav-row')).toBe(true)
    expect(button.classList.contains('portal-chrome-button')).toBe(false)
    expect(button.getAttribute('aria-label')).toBe(signInLabel)
    expect(button.querySelector('.portal-nav-row-icon .codicon-account')).not.toBeNull()
    expect(screen.getByText(signInLabel).classList.contains('portal-nav-row-label')).toBe(true)
  })

  it('paints one node through the whole drag range (no collapsed/expanded swap)', () => {
    render(<PortalFreeTierSignIn />)
    const button = showSignIn()

    for (const width of [80, 120, 160, 200]) {
      act(() => $globalNavDragWidth.set(width))
      const current = screen.getByRole('button', { name: signInLabel })

      expect(current).toBe(button)
      expect(current.classList.contains('portal-nav-row')).toBe(true)
      expect(current.querySelector('.portal-nav-row-label')?.textContent).toBe(signInLabel)
    }
  })
})
