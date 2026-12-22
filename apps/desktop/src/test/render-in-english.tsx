import { render } from '@testing-library/react'
import type { ReactElement, ReactNode } from 'react'

import { I18nProvider } from '@/i18n/context'

// Keep tests that query English accessible names independent of the user's default language.
function English({ children }: { children: ReactNode }) {
  return (
    <I18nProvider configClient={null} initialLocale="en">
      {children}
    </I18nProvider>
  )
}

export function renderInEnglish(element: ReactElement) {
  return render(element, { wrapper: English })
}
