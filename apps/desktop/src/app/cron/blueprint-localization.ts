import type { AutomationBlueprint, AutomationBlueprintField } from '@/hermes'
import type { Locale } from '@/i18n'

interface BlueprintCopy {
  prompt: string
  description: string
  title: string
}

const ZH_BLUEPRINTS: Record<string, BlueprintCopy> = {
  'morning-brief': {
    title: '晨间简报',
    description: '每日简报：今日行程、天气，以及需要你及时处理的事项。',
    prompt:
      '请生成一份简明的晨间简报，列出今日日程、当地天气和紧急事项。从已连接的日历、邮箱应用或已配置的相关技能中读取日程和邮件，严格按当地时间今天的起止时间筛选。标出冲突或紧挨着的会议，根据近期相关邮件提示会前准备，列出需要今天回复或截止日期为今天的邮件。仅提出建议，不要发送邮件、修改日程或创建任务。内容要简短易读。若日历和邮箱均未连接，请简短问早，附上日期和天气，并询问是否需要连接日历或邮箱。'
  },
  'important-mail': {
    title: '重要邮件监控',
    description: '定期检查收件箱，仅在邮件确实需要关注时提醒你。',
    prompt:
      '检查自上次运行以来收到的新邮件。仅关注今天需要回复、来自上级或家人、或提及截止日期的邮件。用紧急程度分类器评分，仅推送达到阈值的邮件。若没有符合条件的邮件，仅回复 [SILENT]。若尚未连接邮箱，请说明连接方法并停止。'
  },
  'weekly-review': {
    title: '每周回顾',
    description: '每周总结已完成、仍待处理以及即将开始的事项。',
    prompt:
      '按 weekly-review-planning 技能的流程，从已连接的日历、任务、笔记和邮箱中回顾刚过去的一周，查看未来一到两周的安排。列出已承诺的事项、停滞的项目和等待跟进的事项，根据可用时间制定下周计划。仅提供建议和草稿，未经批准不得执行任何修改。保留该技能的七段式输出结构。'
  },
  'workday-start': {
    title: '工作日开始提醒',
    description: '在工作日开始时发送日程和首要任务提醒。',
    prompt:
      '请在工作日开始时发送一条简短的鼓励消息，列出今日日程，并根据近期对话和可用的任务工具，提醒我优先处理最重要的 1 至 3 件事。'
  },
  'custom-reminder': {
    title: '自定义提醒',
    description: '按你的时间安排，重复发送自定义内容。',
    prompt: '提醒我休息一下，伸展身体。'
  },
  'evening-winddown': {
    title: '晚间收尾',
    description: '在一天结束时回顾明日日程，并帮助你轻松收尾。',
    prompt:
      '请用一条简短、平和的晚间消息概览明天的日程，指出需要提前准备的早间安排，并温和提醒我处理今天的收尾事项。若尚未连接日历，只需道声晚安并附上明天的天气。'
  },
  'news-digest': {
    title: '主题新闻摘要',
    description: '定期汇总你关注主题的新闻，并自动去重。',
    prompt:
      '在网上搜索人工智能与科技领域值得关注的新动态。与以往推送的内容去重，仅保留新进展。最多列出 5 条，每条一行并附上链接。若自上次运行以来没有新消息，仅回复 [SILENT]。'
  },
  'bill-renewal-watch': {
    title: '账单与续费提醒',
    description: '在周期性付款、订阅续费或账单到期前提醒你。',
    prompt: '用一条简短的消息提醒我，影音会员即将续费。请给出可操作的建议，例如在续费前检查订阅或取消续费。'
  },
  'price-watch': {
    title: '价格与库存监控',
    description: '监控指定商品、航班、酒店或房源的价格与可用情况。',
    prompt:
      '加载 product-price-monitor 技能，按流程检查指定商品链接或明确描述的航班、酒店或房源。首次运行时先完成初始化：确认具体对象，验证一次实时查询并写入监控配置状态文件。对比本次与已保存的标准化含税费总价及可用情况。总价低于目标价时提醒我，避免重复通知。查询失败时绝不能覆盖上一次有效状态。若未满足提醒条件，仅回复 [SILENT]。'
  },
  'competitor-watch': {
    title: '竞品动态监控',
    description: '追踪指定公司的重要动态，例如新品发布、融资和重大公告。',
    prompt: '追踪指定公司的重要动态，例如新品发布、融资和重大公告。'
  },
  'habit-checkin': {
    title: '习惯打卡',
    description: '定期提醒你坚持习惯，并简短回顾进展。',
    prompt: '请用一条简短、温和的消息问我今天是否完成了 20 分钟的阅读，不作评判，并送上一句鼓励。'
  },
  'hydration-move': {
    title: '饮水与活动提醒',
    description: '在白天定期提醒你喝水、起身和活动。',
    prompt: '请用一句简短、友好的话提醒我喝水、起身并伸展身体。每次换一种说法。'
  },
  'meal-plan': {
    title: '每周膳食计划',
    description: '每周生成膳食计划和汇总后的购物清单。',
    prompt:
      '请为我安排下周每天的晚餐。没有饮食限制，尽量选用简单快手的做法。将食材汇总为一份按超市货区分类的购物清单。计划要简明易读。'
  },
  'learn-daily': {
    title: '每日学习',
    description: '每天推送一个关于指定主题的精简知识点。',
    prompt:
      '每天教我一个西班牙语词汇知识点。衔接之前的课程，循序渐进，避免重复。用两小段文字讲解，给出一个具体例子，最后提一个问题检查我是否理解。'
  },
  'gratitude-journal': {
    title: '感恩与反思',
    description: '在晚间温和地引导你回顾一天并记录值得感恩的事。',
    prompt:
      '请在一天结束时发一条简短、温暖的消息，邀请我记下一件顺利的事、一件值得感恩的事和一个小成就。若我回复，请给予友善的回应。'
  },
  'on-this-day': {
    title: '历史上的今天',
    description: '每天分享一个值得了解的历史事件、人物或发现。',
    prompt: '请用一两句话分享一件历史上今天发生的趣事。选择让人意想不到、引人入胜的内容，省去多余的铺垫。'
  }
}

const ZH_FIELDS: Record<string, Pick<AutomationBlueprintField, 'help' | 'label'>> = {
  time: { label: '什么时间？', help: '本地时间（24 小时制），例如 08:00' },
  deliver: { label: '投递到哪里？', help: '' },
  interval_min: { label: '多久检查一次？', help: '两次检查之间的分钟数' },
  criteria: { label: '仅在邮件符合以下条件时通知我…', help: '' },
  day: { label: '星期几？', help: '' },
  what: { label: '提醒内容', help: '' },
  recurrence: { label: '重复日期', help: '' },
  topic: { label: '主题', help: '' },
  count: { label: '摘要条数', help: '' },
  habit: { label: '习惯', help: '' },
  item: { label: '具体监控对象', help: '填写链接或详细说明规格、日期和卖家' },
  condition: { label: '在以下情况提醒我…', help: '目标价（注明币种）、库存或条款变化' },
  interval_h: { label: '多久检查一次？', help: '检查间隔（小时），请注意访问频率限制' },
  interval_hours: { label: '多久提醒一次？', help: '提醒间隔（小时）' },
  companies: { label: '公司或竞品', help: '填写正式名称和域名，可附上别名以便去重' },
  categories: { label: '关注哪些动态？', help: '' },
  start_hour: { label: '开始时间', help: '' },
  end_hour: { label: '结束时间', help: '' },
  diet: { label: '饮食偏好', help: '' },
  meals: { label: '每天几餐？', help: '' },
  effort: { label: '烹饪难度', help: '' },
  flavor: { label: '内容类型', help: '' }
}

const ZH_DEFAULTS = new Map([
  [
    'needs a reply today, is from my manager or family, or mentions a deadline',
    '今天需要回复、来自上级或家人、或提及截止日期'
  ],
  ['take a break and stretch', '休息一下，伸展身体'],
  ['AI and technology', '人工智能与科技'],
  ['my streaming subscription renews soon', '我的影音会员即将续费'],
  ['a product URL or exact flight/hotel/listing description', '商品链接或航班、酒店、房源的具体描述'],
  ['the all-in price drops below my target', '含税费总价低于我的目标价'],
  ['two or three competitors, by canonical name', '两到三家竞争对手的正式名称'],
  [
    'product launches, pricing changes, funding, partnerships, executive moves, incidents',
    '产品发布、价格调整、融资、合作、高管变动、突发事件'
  ],
  ['20 minutes of reading', '阅读 20 分钟'],
  ['Spanish vocabulary', '西班牙语词汇']
])

const ZH_OPTIONS = new Map([
  ['everyday', '每天'],
  ['weekdays', '工作日'],
  ['weekends', '周末'],
  ['monday', '星期一'],
  ['tuesday', '星期二'],
  ['wednesday', '星期三'],
  ['thursday', '星期四'],
  ['friday', '星期五'],
  ['saturday', '星期六'],
  ['sunday', '星期日'],
  ['no restrictions', '不限'],
  ['vegetarian', '素食'],
  ['vegan', '纯素食'],
  ['high-protein', '高蛋白'],
  ['low-carb', '低碳水'],
  ['dinner only', '仅晚餐'],
  ['lunch and dinner', '午餐和晚餐'],
  ['all three', '一日三餐'],
  ['quick', '简单快手'],
  ['medium', '难度适中'],
  ['ambitious', '精心烹制'],
  ['on this day in history', '历史上的今天'],
  ['word of the day', '每日一词'],
  ['science fact', '科学小知识'],
  ['quote of the day', '每日名言']
])

export interface BlueprintDisplayField extends AutomationBlueprintField {
  optionLabels?: ReadonlyMap<string, string>
}

function localizeField(field: AutomationBlueprintField): BlueprintDisplayField {
  const localized = { ...field, ...ZH_FIELDS[field.name] }
  if (field.type === 'text' && field.default) {
    localized.default = ZH_DEFAULTS.get(field.default) ?? field.default
  }

  return field.options.length ? { ...localized, optionLabels: ZH_OPTIONS } : localized
}

/** Translate built-in starter content before it enters an editable draft. Never change
 * the cached catalog, enum values, schedules, delivery targets or skill identifiers. */
export function localizeAutomationBlueprint(blueprint: AutomationBlueprint, locale: Locale): AutomationBlueprint {
  if (locale !== 'zh' || blueprint.source === 'plugin' || !Object.hasOwn(ZH_BLUEPRINTS, blueprint.key)) {
    return blueprint
  }

  const { title, description, prompt } = ZH_BLUEPRINTS[blueprint.key]
  const { prefill } = blueprint

  return {
    ...blueprint,
    title,
    description,
    fields: blueprint.fields.map(localizeField),
    ...(prefill && { prefill: { ...prefill, name: title, prompt } })
  }
}
