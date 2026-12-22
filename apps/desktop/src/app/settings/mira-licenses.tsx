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

const labels: Record<string, [string, string]> = {
  en: ['Open source licenses', 'Mira is an independent adaptation of Hermes Agent by Nous Research.'],
  zh: ['开源许可', 'Mira 由文镜团队基于 Nous Research 的 Hermes Agent 独立开发和维护。'],
  'zh-hant': ['開放原始碼授權', 'Mira 由文鏡團隊基於 Nous Research 的 Hermes Agent 獨立開發和維護。'],
  ja: ['オープンソースライセンス', 'Mira は Nous Research の Hermes Agent を基に独自に開発されています。'],
  de: ['Open-Source-Lizenzen', 'Mira ist eine unabhängige Anpassung von Hermes Agent von Nous Research.'],
  es: ['Licencias de código abierto', 'Mira es una adaptación independiente de Hermes Agent de Nous Research.'],
  fr: ['Licences open source', 'Mira est une adaptation indépendante de Hermes Agent de Nous Research.'],
  ru: ['Лицензии открытого ПО', 'Mira — независимая адаптация Hermes Agent от Nous Research.'],
  ar: ['تراخيص المصادر المفتوحة', 'Mira نسخة مطوّرة بشكل مستقل استنادًا إلى Hermes Agent من Nous Research.']
}

export function MiraLicenses() {
  const { locale } = useI18n()
  const [title, description] = labels[locale] ?? labels.en

  return (
    <section className="mt-6 rounded-xl border border-border/70 bg-muted/20 px-5 py-4 text-sm">
      <h3 className="font-medium">{title}</h3>
      <p className="mt-1 mb-3 text-xs leading-5 text-muted-foreground">{description}</p>
      {licenses.map(([name, text]) => (
        <details className="border-t border-border/50 py-2" key={name}>
          <summary className="cursor-pointer">{name}</summary>
          <pre className="mt-2 text-xs leading-5 whitespace-pre-wrap select-text" dir="ltr">
            {text}
          </pre>
        </details>
      ))}
    </section>
  )
}
