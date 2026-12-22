import type { TranslationOverrides } from './define-locale'

export const zhUpstreamUpdates = {
  sandbox: { starting: '正在启动沙箱…', stopping: '正在停止沙箱…', restarting: '正在重启沙箱…' },
  gatewayAutostart: {
    sectionTitle: '启动',
    title: '登录系统时在后台运行 Mira',
    tooltip: '无需打开应用即可运行例行任务并保持手机连接。关闭后，每次登录系统都需要先打开 Mira 才能使用这些功能。',
    changeLater: '你可以随时在“设置 → 网关”中更改此选项。',
    infoLabel: '关于在后台运行 Mira',
    status: {
      updating: '正在更新…',
      activeLaunchd: '已启用 · macOS 登录项',
      activeSystemd: '已启用 · systemd 用户服务',
      activeWindows: '已启用 · Windows 登录时启动',
      activeGeneric: '已启用 · 已安装登录服务'
    },
    applyFailed: '无法启用后台运行。你可以稍后在设置中重试。',
    loadFailed: '无法读取后台运行设置',
    saveFailed: '无法更改后台运行设置',
    unavailable: {
      managed: '此选项由系统配置管理，无法在 Mira 中更改。',
      aliasUnavailable: '请在 Windows 的“设置 → 应用 → 高级应用设置 → 应用执行别名”中启用 Mira，然后重试。',
      container: 'Mira 在容器中运行时，此选项不可用。',
      unsupported: '这台电脑不支持在登录系统时让 Mira 在后台运行。'
    }
  },
  connectors: { skipRemaining: '跳过剩余项' },
  notifications: { actions: { undoArchive: '撤销' } },
  settings: {
    backup: {
      routinesPaused: (count, agent) =>
        `转移到 ${agent} 的 ${count} 个例行任务已暂停，目前仍只在此处运行。要改在目标设备上运行，请在“例行任务”页先暂停此处的任务，再到目标设备恢复运行。`
    },
    gateway: {
      cloudBrowserPendingTitle: '请在浏览器中完成登录',
      cloudBrowserPendingDesc: '已在默认浏览器中打开 Hermes Cloud 登录页面。',
      cloudCopySignInLink: '复制登录链接',
      cloudCancelSignIn: '取消登录',
      cloudSignInLinkCopied: '已复制登录链接',
      cloudSignInLinkCopiedMessage: '将链接粘贴到浏览器中即可继续登录。'
    },
    billing: {
      buyCredits: { portalAction: '购买额度' },
      state: { paymentMethod: { manageAction: '管理', managePaymentMethodAction: '管理付款方式' } }
    }
  },
  connectorOffer: {
    heading: '保留已连接的应用',
    body: '登录免费的 Nous 账户，将 Gmail、Slack 等已连接的应用保存到你的账户。'
  },
  catalog: {
    filtersActive: count => `筛选（已选 ${count} 项）`,
    sortedBy: label => `排序：${label}`,
    updatesFilter: count => `可更新 ${count}`,
    updateAllCount: count => `全部更新（${count}）`,
    tier: '级别',
    previousSlide: '上一个精选',
    nextSlide: '下一个精选',
    slideOf: (index, count) => `第 ${index} 项，共 ${count} 项`,
    tierLabels: { official: '官方', verified: '已验证', community: '社区' },
    tiers: {
      official: { title: '官方插件', blurb: '由 Nous Research 开发和维护。' },
      verified: { title: '已验证插件', blurb: '由集成服务的官方团队提供，并经 Nous 验证。' }
    },
    moreToExplore: '更多探索',
    moreToExploreBlurb: '在这里发现目录中的更多内容。',
    skillsFor: category => `${category}相关技能。`,
    discoverKind: kind => `探索${kind}`,
    developer: {
      heading: '开发者模式',
      title: '为 Mira 开发',
      pitch: '开发了工具、连接器、插件或 Mod？',
      pitchFollowUp: '想动手，却不知道从何开始？',
      submit: '提交 Mod',
      docs: '开发者文档'
    },
    toolsets: {
      mostUsed: '最常使用',
      mostUsedBlurb: 'Mira 在此配置文件中最常使用的工具集。',
      essentials: '基础工具',
      essentialsBlurb: 'Mira 完成日常任务所需的常用工具。',
      toolCount: count => `${count} 个工具`,
      callCount: count => `${count} 次调用`,
      themes: {
        work: { label: '浏览、工作与自动化', blurb: '操作浏览器和桌面、编辑文件、运行代码并安排任务。' },
        create: { label: '视觉、音频与创作', blurb: '查看图片和视频、转录语音并生成媒体。' },
        recall: { label: '记忆与知识', blurb: 'Mira 的记忆，以及可以搜索的技能和历史记录。' },
        connect: { label: '连接与沟通', blurb: '连接账户、其他智能体和智能家居，并搜索更多信息来源。' },
        more: { label: '更多工具', blurb: '此配置文件可以启用的其他工具。' }
      }
    }
  },
  boot: {
    crashNotice: {
      rendererTitle: 'Mira 已重新加载窗口',
      rendererMessage: reason =>
        `窗口意外停止（Chromium 报告：${reason}），Mira 已重新加载窗口。之前保存的对话仍然保留。`,
      killedHint: '“killed”表示窗口被外部进程终止，通常是系统在回收内存，也可能是其他程序所致。',
      uncleanTitle: 'Mira 上次未正常退出',
      uncleanMessage:
        '上次退出可能是由于应用崩溃、被强制退出、系统内存不足或电脑关机。已保存的对话仍然保留，正在生成的回复可能不完整。',
      nextSteps:
        '如果再次出现此问题，请打开日志或在终端运行 hermes debug share --local。向支持团队分享报告前，请检查并移除隐私信息。此通知不会发送任何数据。',
      openLogs: '打开日志',
      getHelp: '获取帮助'
    },
    failure: {
      browserSignInIncompleteMessage: '尚未在浏览器中完成登录。',
      webappTitle: '登录 Mira',
      webappDescription: '在这台电脑上运行 hermes webapp，让此浏览器完成登录。'
    }
  },
  skills: {
    plugins: {
      pluginOptions: '插件选项',
      updatesSection: '更新',
      autoUpdateHint: '启动时自动更新',
      localFilesSection: '本地文件',
      reloadLocalPlugins: '重新加载本地插件',
      reloadLocalPluginsHint: '重新读取磁盘上手动修改的文件',
      updateScanTitle: name => `安全扫描发现 ${name} 存在风险`,
      updateScanBody: (name, count) =>
        `${name} 的更新被评为需谨慎（发现 ${count} 项问题）。每次更新都会扫描，请仅在信任来源时应用：`,
      updateScanMore: count => `另有 ${count} 项`,
      updateScanConfirm: '仍然更新',
      updateScanBlocked: name => `安全扫描已阻止 ${name} 的更新（评为危险），无法跳过此限制。`,
      updatedGit: name => `${name} 已更新到最新提交。`,
      settingsForm: { optional: '（可选）' }
    }
  },
  gatewayGroupOpen: {
    opening: '正在打开网关群组…',
    lookupFailed: '无法在网关上查找此群组，请重试。',
    missing: '此网关群组已不存在。'
  },
  shell: {
    statusbar: {
      togglePlanUsage: '方案用量',
      planUsageTitle: (used, resetsIn) => `已使用方案用量的 ${used}${resetsIn ? ` · ${resetsIn}后重置` : ''} · 打开账单`
    }
  },
  rightSidebar: {
    terminalDropUploadFailed: name => `无法上传 ${name}`,
    terminalDropTooLargeTitle: '文件过大，无法上传',
    terminalDropTooLarge: (names, limit) => `每个文件最多 ${limit}。未上传：${names}`,
    terminalDropControlTitle: '未输入到终端',
    terminalDropControl: paths => `以下名称包含会被终端解释为按键的控制字符：${paths}`
  },
  assistant: {
    approval: {
      effect: {
        sendsTo: '发送至',
        draftFor: '草稿收件人',
        draftNotSent: '仅保存为草稿，不会发送。',
        deletesIn: '删除位置',
        actsAs: '操作账号',
        accountUnknown: '当前登录的账号（调用此应用后才能确认具体账号）',
        undoable: '此操作可以撤销。',
        notUndoable: '此操作无法撤销。',
        recipientsUnread: 'Mira 尚未读取收件人信息',
        undoUnknown: 'Mira 无法判断此操作能否撤销。',
        unread: 'Mira 尚未读取'
      }
    },
    thread: {
      responseContinuing: '正在继续生成…',
      work: {
        authorized: name => `已授权 ${name}`,
        checkedConnections: '已检查连接',
        checking: '检查中',
        complete: '已完成',
        connected: name => (name ? `已连接 ${name}` : '已连接'),
        couldNotConnect: name => (name ? `无法连接 ${name}` : '无法连接'),
        disabled: name => `已停用 ${name}`,
        dispatched: '已分派',
        enabled: name => `已启用 ${name}`,
        failed: '失败',
        installed: name => `已安装 ${name}`,
        openTask: goal => `在新窗口中打开“${goal}”`,
        reconnected: name => `已重新连接 ${name}`,
        removed: name => `已移除 ${name}`,
        renamed: name => `已重命名 ${name}`,
        skipped: name => (name ? `已跳过 ${name}` : '已跳过'),
        tasksComplete: count => `已完成 ${count} 个任务`,
        tasksFinished: (done, total) => `已完成 ${done}/${total} 个任务`
      },
      errorCodes: {
        SESSION_OWNER_BUSY: {
          title: 'Mira 正在此对话中工作',
          body: '这里有一轮任务正在运行，你的消息未能加入队列，尚未发送。请在该任务结束后重试。'
        },
        SESSION_OWNER_UNCONFIRMED: {
          title: '你的消息可能已加入队列',
          body: '网关未及时确认你的消息。如果已入队，它会在前一轮任务结束或问题解决后执行。请先检查对话，再决定是否重新发送。'
        }
      }
    },
    catalogInstall: { requiresHermes: range => `Mira ${range}` }
  }
} satisfies TranslationOverrides
