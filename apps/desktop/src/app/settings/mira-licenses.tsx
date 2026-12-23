import { useI18n } from '@/i18n'

import hermes from '../../../../../LICENSE?raw'
import achievements from '../../../../../plugins/hermes-achievements/LICENSE?raw'
import security from '../../../../../plugins/security-guidance/LICENSE?raw'
import notice from '../../../../../plugins/security-guidance/NOTICE?raw'
import anatomy from '../../../../../skills/creative/anatomy/LICENSE?raw'
import humanizer from '../../../../../skills/creative/humanizer/LICENSE?raw'
import office from '../../../../../skills/productivity/microsoft-office/LICENSE?raw'
import pdf from '../../../../../skills/productivity/pdf/LICENSE?raw'
import cua from '../../../../../tools/computer_use/assets/LICENSE.cua.txt?raw'
import bots from '../../plugins/hermes-bots/LICENSE?raw'

const licenses = [
  ['Hermes Agent', hermes],
  ['Hermes Bots', bots],
  ['Hermes Achievements', achievements],
  ['Security Guidance', notice + '\n' + security],
  ['Anatomy', anatomy],
  ['Humanizer', humanizer],
  ['Microsoft Office skill', office],
  ['PDF skill', pdf],
  ['Cua', cua]
]

const labels: Record<string, string> = {
  en: 'Open source licenses',
  zh: '开源许可',
  'zh-hant': '開放原始碼授權',
  ja: 'オープンソースライセンス',
  de: 'Open-Source-Lizenzen',
  es: 'Licencias de código abierto',
  fr: 'Licences open source',
  ru: 'Лицензии открытого ПО',
  ar: 'تراخيص المصادر المفتوحة'
}

export function MiraLicenses() {
  const { locale } = useI18n()

  return (
    <details className="mt-6 rounded-xl border border-border/70 bg-muted/20 px-5 text-sm">
      <summary className="cursor-pointer py-4 font-medium">{labels[locale] ?? labels.en}</summary>
      {licenses.map(([name, text]) => (
        <details className="border-t border-border/50 py-2" key={name}>
          <summary className="cursor-pointer">{name}</summary>
          <pre className="mt-2 text-xs leading-5 whitespace-pre-wrap select-text" dir="ltr">
            {text}
          </pre>
        </details>
      ))}
    </details>
  )
}
