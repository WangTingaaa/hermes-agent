import { defineLocale, type TranslationOverrides } from './define-locale'
import { desktopControlCopy } from './desktop-control'
import { introZhHant } from './intro-zh-hant'
import { miraWorkspaceCopy } from './mira-workspace'
import { portalComposerCopy } from './portal-composer-copy'
import { simplifiedAgentsCopy } from './simplified-agents'
import { zhHantArtifacts } from './zh-hant_artifacts'
import { zhHantAssistant } from './zh-hant_assistant'
import { zhHantBoot } from './zh-hant_boot'
import { zhHantCapabilities } from './zh-hant_capabilities'
import { zhHantChat } from './zh-hant_chat'
import { zhHantChrome } from './zh-hant_chrome'
import { zhHantCommandCenter } from './zh-hant_command_center'
import { zhHantCommon } from './zh-hant_common'
import { zhHantConnectors } from './zh-hant_connectors'
import { zhHantDiagnostics } from './zh-hant_diagnostics'
import { zhHantFirstRun } from './zh-hant_first_run'
import { zhHantInbox } from './zh-hant_inbox'
import { zhHantSettings } from './zh-hant_settings'

export const zhHantOverrides = {
  desktopControl: desktopControlCopy['zh-hant'],
  githubPrLink: {
    stateMerged: '已合併',
    stateOpen: '開放',
    stateDraft: '草稿',
    stateClosed: '已關閉',
    branch: '分支',
    privateRepo: '私有儲存庫'
  },
  linearIssueLink: {
    stateTriage: '分流',
    stateBacklog: '待辦池',
    stateUnstarted: '待處理',
    stateStarted: '進行中',
    stateCompleted: '已完成',
    stateCanceled: '已取消',
    priorityUrgent: '緊急',
    priorityHigh: '高',
    priorityMedium: '中',
    priorityLow: '低',
    priority: '優先級',
    assignee: '負責人',
    labels: '標籤'
  },
  simplifiedAgents: simplifiedAgentsCopy['zh-hant'],
  keybinds: {
    actions: {
      'agents.new': '新增設定檔（設定檔頁面）',
      'nav.back': '上一頁',
      'nav.forward': '下一頁',
      'composer.voice': '開始 / 停止語音對話',
      'composer.dictate': '開始 / 停止語音聽寫'
    }
  },
  gatewayGroupOpen: {
    opening: '正在開啟群組聊天…',
    lookupFailed: "無法在閘道上查找此群組，請重試。",
    missing: '此群組聊天已不存在。'
  },

  chatAgentChip: {
    hideAgentName: '隱藏代理名稱',
    showAgentName: '顯示代理名稱'
  },

  catalog: {
    searchCategories: '搜尋分類',
    noCategoryMatches: (query: string) => `沒有符合「${query}」的分類。`,
    clearSearch: '清除搜尋',
    showAllCategories: (count: number) => `顯示全部 ${count}`,
    add: '新增',
    added: '已新增',
    discover: '探索',
    featured: '精選',
    explorePlugins: '探索外掛',
    exploreSkills: '探索技能',
    mostStarred: '星標最多',
    newest: '最新發布',
    recentlyUpdated: '最近更新',
    mostUsed: '最常使用',
    relevance: '關聯性',
    updateAvailable: '可更新',
    updatesAvailable: (count: number) => `更新 · ${count}`,
    alphabetical: '名稱',
    sortBy: '排序方式',
    seeAll: '查看全部',
    related: '類似推薦',
    tags: '標籤',
    screenshots: '螢幕截圖',
    listView: '清單檢視',
    cardView: '卡片檢視',
    installTitle: (name: string) => `安裝「${name}」？`,
    installDescription: '此技能將於新的工作階段中可用。請僅安裝可信來源的內容。',
    installTo: '安裝至',
    thisComputer: '這部電腦',
    installing: '正在安裝…',
    installComplete: (name: string) => `已安裝「${name}」`,
    destinationChanged: '安裝目標已變更。請關閉此對話框並重新開啟安裝連結。',
    install: '安裝',
    installed: '已安裝',
    searchSkills: '搜尋技能',
    searchPlugins: '搜尋外掛',
    allSources: '所有來源',
    allCategories: '所有分類',
    about: '簡介',
    author: '作者',
    source: '來源',
    category: '分類',
    version: '版本',
    platforms: '支援的平台',
    requires: '相依項目',
    tools: '工具',
    hooks: '掛鉤',
    middleware: '中介軟體',
    commands: '指令',
    license: '授權條款',
    addedDate: '新增日期',
    updatedDate: '更新日期',
    repository: '程式碼儲存庫',
    documentation: '文件',
    noResults: '沒有符合的項目',
    tryAnother: '請嘗試其他搜尋或清除篩選條件。',
    clearFilters: '清除篩選條件',
    filters: '篩選條件',
    loadFailed: '無法載入目錄',
    retry: '再試一次',
    more: '顯示更多',
    pinned: '已審核的提交',
    snapshotHint: '內容來自 Mira 目錄。瀏覽時不會連線至來源程式碼儲存庫。',
    installHint: '安裝前請檢查原始碼。變更將於新的工作階段生效。',
    results: (count: number) => `${count.toLocaleString('zh-Hant')} 個結果`,
    back: '返回結果',
    provider: {
      review: (action: string) => `審查${action}`,
      confirm: (action: string) => `確認${action}`,
      actions: { install: '安裝', update: '更新', uninstall: '解除安裝' },
      managed: '從此來源安裝。更新和移除會先經過審查；如何處理本機變更由來源決定。',
      loading: '正在載入來源…',
      empty: '此來源沒有符合的技能。',
      signIn: '請透過提供此來源的外掛程式登入後再瀏覽。',
      unavailable: '此來源無法使用。您的本機技能未受影響。',
      incomplete: '審查不完整，或提供者原則不允許確認。',
      changed: '此審查已過期。請關閉並重新要求審查。',
      unknown: '結果尚未知曉。請先復原原始確認，再開始其他操作。',
      recover: '復原原始操作',
      setup: '僅為設定指引。確認不會執行這些說明。',
      more: (source: string) => `載入更多${source}`,
      scanVerdict: '掃描結論',
      verdicts: { safe: '安全', caution: '注意', dangerous: '危險', unknown: '未知' },
      preview: '技能預覽',
      status: {
        not_installed: '未安裝', installed: '已安裝', removed: '已在此來源之外移除',
        unmanaged_local: '未受管理的本機副本', pending: '操作待處理', unavailable: '來源無法使用',
        unknown: '結果未知', completed: '已完成', failed: '操作遭拒'
      }
    }
  },
  connectors: {
    directory: {
      suggested: '推薦',
      allApps: '全部應用程式',
      receiptConnected: apps => `已連接：${apps}`,
      receiptNone: '未連接新的應用程式',
      receiptTimedOut: '10 分鐘後已關閉',
      finishInBrowser: '請在瀏覽器中完成',
      signInFailed: '連接失敗，點擊重試'
    }
  },
  skillDeepLink: {
    installTitle: (name: string) => `安裝「${name}」？`,
    installDescription: '此技能將於新的工作階段中可用。請僅安裝可信來源的內容。',
    installTo: '安裝至',
    thisComputer: '這部電腦',
    installing: '正在安裝…',
    installComplete: (name: string) => `已安裝「${name}」`,
    destinationChanged: '安裝目標已變更。請關閉此對話框並重新開啟安裝連結。',
    installed: '已安裝',
    source: '來源'
  },
  externalOpenFailed: {
    title: '無法開啟此連結',
    message: '沒有註冊用於開啟此位址的瀏覽器。請複製連結並手動開啟。',
    copyUrl: '複製連結',
    close: '關閉'
  },
  sharedMetrics: {
    consentTitle: '分享使用統計？',
    dialogTitle: '使用統計',
    consentBody:
      'Mira 可以統計你的使用方式：工作階段長度、執行了哪些模型和工具，以及何時發生失敗。它絕不記錄你的訊息、檔案、路徑或錯誤文字。',
    whatIsCollected: '統計哪些內容',
    collectedActivity: '工作階段：長度、結果、錯誤類型、每日活躍時間',
    collectedModels: '使用的模型、token 總量、Welcome 或 Portal 路由、重試與備援切換，以及安裝觸發來源、中斷的任務和指標傳送狀態',
    collectedNames: '功能：使用的內建工具、指令、應用程式區域，以及變更或關閉的設定。每日版面配置：經典或新版介面、已儲存的側邊欄樣式、介面密度與工作階段清單密度（含預設值）。功能測試：選擇分享的新安裝可能會比其他安裝更晚取得新功能，並會統計它屬於哪一組',
    collectedMilestones: '設定：完成了哪些步驟、提供方連線、技能、外掛和排程工作的數量',
    collectedReliability: '應用程式健康狀態：當機、啟動與回覆速度、更新、訊息平台連線、各類型連線的閘道數量、它們的登入與啟動方式以及連線是否成功',
    collectedUsage: '代理品質：未成功的編輯、損壞的工具呼叫、卡住的迴圈、每個任務的成本',
    collectedMachine: '機器：作業系統、記憶體範圍、GPU 類型、Mira 版本、本機模型使用情況',
    sending:
      '如果你選擇分享，Mira 每天傳送一次統計資料給 Nous，並附帶此設定檔的隨機 ID。除了一則 Mira 已安裝的一次性記錄之外，你同意之前的統計資料永遠不會被傳送。你可以隨時在設定中變更。',
    readDocs: '查看完整說明',
    share: '與 Nous 分享',
    off: '不用了',
    saveFailed: '無法儲存你的選擇',
    sendLabel: '與 Nous 分享使用統計',
    sendDesc: '僅限計數，每天傳送一次，並附帶此設定檔的隨機 ID。絕不包含你的訊息、檔案、路徑或錯誤文字。',
    unavailable: '請更新 Mira 後端以變更此設定。',
    stripBody: '僅限計數，絕不包含你的訊息或檔案。',
    stripReaskBody: '再次詢問：舊版本可能在你看到此問題之前就已儲存了「不用了」。',
    stripChoices: { share: '與 Nous 分享', off: '不用了' },
    stripDetails: '詳細資訊'
  },
  firstRun: zhHantFirstRun,
  inbox: zhHantInbox,
  intro: introZhHant,
  sessionImport: zhHantConnectors.sessionImport,
  common: zhHantCommon.common,
  fileMenu: zhHantChrome.fileMenu,
  boot: zhHantBoot.boot,
  notifications: zhHantDiagnostics.notifications,
  remoteDisplayBanner: zhHantBoot.remoteDisplayBanner,
  previewDraft: zhHantBoot.previewDraft,
  butterbar: zhHantBoot.butterbar,
  promptNotices: zhHantBoot.promptNotices,
  keepAwakeOffer: zhHantBoot.keepAwakeOffer,
  billingBlock: zhHantCommon.billingBlock,
  freePlanLimit: zhHantCommon.freePlanLimit,
  sendDiagnostics: zhHantDiagnostics.sendDiagnostics,
  titlebar: zhHantChrome.titlebar,
  language: zhHantSettings.language,
  settings: {
    ...zhHantSettings.settings,
    about: {
      ...zhHantSettings.settings.about,
      heading: 'Mira Agent Desktop',
      version: value => `版本 ${value}`,
      versionUnavailable: '版本不可用',
      updates: '更新',
      checkNow: '立即檢查',
      checking: '檢查中…',
      seeWhatsNew: '查看新增內容',
      updateNow: '立即更新',
      releaseNotes: '發行說明',
      runtimeChanges: '本次更新內容',
      runtimeNoNotes: '此版本暫未提供詳細更新說明。',
      runtimeUpdateReady: (current, target) =>
        `Mira Agent 有可用更新：${current || '目前版本'} → ${target || '最新版本'}`,
      runtimeUpdating: (target, progress) => `正在更新至 Mira Agent ${target || '最新版本'}（${progress || 0}%）`,
      runtimeReleaseNotes: {
        '1.0.6': [
          '在聊天中查看每項工作的狀態，展開即可查看工具呼叫。',
          '聊天卡片支援直接連接服務和安裝擴充功能。',
          '修正壓縮對話或重新連線時目標編輯器關閉、草稿遺失的問題。',
          '修正工作區路徑以 ~ 開頭時無法在聊天中預覽檔案的問題。',
          '可在檔案歷程記錄中預覽、比較不同版本，也能還原至先前的版本。',
          '可在瀏覽器設定中選擇瀏覽器和個人資料，讓代理程式使用對應的登入狀態。',
          '新對話會沿用上次選擇的模型，傳送訊息時使用輸入框中顯示的模型。',
          '修正重新啟動應用程式後無法變更對話工作目錄的問題。'
        ],
        '0.21.5': [
          '可將所有設定檔備份到單一檔案，也可將智慧體移轉到 Hermes Cloud。移轉前可選擇要複製的智慧體，移轉後可復原。',
          '外掛頁面支援一鍵更新和自動更新，並會標出需要個別審核的外掛。',
          '修正上一則回覆的完成通知延遲抵達時，下一則回覆被提早標記為完成的問題。',
          '公開偵錯報告僅分享版本、設定鍵名和錯誤次數等摘要，分享前可查看隱私說明。',
          '所有閘道保持連線，可即時切換並同時檢視各設定檔的聊天與背景工作。',
          '終端機分頁綁定各自的閘道和設定檔，重新啟動應用程式後保留配置；遠端斷線時可按 Enter 重新連線。',
          '技能支援內容鎖定，防止智慧體自動改寫；你仍可手動編輯。',
          '定時工作支援停止正在執行的工作，並可選擇停機期間錯過工作的補跑策略。',
          '多個澄清問題整合為一份表單，全部作答後可按 Enter 一次提交。',
          '錯誤卡片提供更明確的復原操作、繼續產生及診斷複製，並改善本機模型服務離線提示。',
          '修正重新連線後回覆尾端遺失、背景工作狀態殘留及委派結果遺漏，提高長時間工作復原的可靠性。',
          '記憶設定區分內建記憶和外部提供者；外掛安裝會核對已審閱版本，避免安裝到意外更新的程式碼。',
          '連接器將託管應用與本機 MCP 伺服器整合至同一頁面，支援工具權限、篩選和連線復原。',
          '引導設定改善本機模型選擇、瀏覽器登入和免費存取；設定未完成時提供更清楚的復原指引。',
          '改善對話復原、分支、設定檔切換、排隊執行及澄清卡片，減少工作階段狀態遺失。',
          '捲動後輸入框會自動恢復顯示；專案支援加入多個資料夾，並可復原側欄隱藏。',
          '語音設定支援即時對話；本機瀏覽器可使用既有登入設定的託管副本。',
          '插件啟用與探索更一致。Spotify、Home Assistant 及部分記憶提供商遷移至目錄中的獨立插件。',
          '安裝與更新改善內建執行環境支援、中斷更新復原及遠端 SSH 相容性。',
          '修正 Codex 工具呼叫的串流關聯及桌面後端啟動就緒偵測，提高執行穩定性。'
        ],
        '0.21.3': [
          '遠端閘道連線更加可靠，重新導向、驗證請求標頭和媒體串流都能正確處理。',
          '子代理程式狀態與控制更加完整，可查看進度、追蹤輸出，並在執行中引導或中斷工作。',
          'MCP 與技能流程更加穩健，改善了延遲載入狀態、並行安裝保護和安全驗證。',
          '憑證與設定體驗升級，包括憑證保險庫、1Password 支援，以及更嚴格的設定檔隔離。'
        ],
        '0.21.0': [
          '提升長對話壓縮與圖片 Token 計算的準確性',
          '修正嚴格模型服務下工具結果訊息的相容性',
          '增強 API 呼叫日誌，補充快取寫入、回應 ID 與上游資訊',
          '改善外掛記憶鉤子和外部預取的穩定性',
          '修正桌面版工作階段側邊欄與篩選顯示問題'
        ]
      },
      onLatest: '你已是最新版本。',
      installing: '正在安裝更新。',
      cantUpdate: '此版本無法從應用程式內自行更新。',
      cantReach: '無法連線到更新伺服器。',
      tapCheck: '點選「立即檢查」以尋找更新。',
      updateReady: count => `新更新已就緒（包含 ${count} 項變更）。`,
      updateReadyUnknown: '新更新已就緒。',
      lastChecked: age => `上次檢查：${age}`,
      justNowSuffix: ' · 剛剛',
      automaticUpdates: '自動更新',
      automaticUpdatesDesc: 'Mira Agent 會在背景自動檢查更新，並在有可用更新時通知你。',
      branchCommit: (branch, commit) => `分支 ${branch} · 提交 ${commit}`,
      never: '從未',
      justNow: '剛剛',
      minAgo: count => `${count} 分鐘前`,
      hoursAgo: count => `${count} 小時前`,
      daysAgo: count => `${count} 天前`
    }
  },
  skills: zhHantCapabilities.skills,
  starmap: zhHantCapabilities.starmap,
  agents: zhHantCapabilities.agents,
  commandCenter: zhHantCommandCenter.commandCenter,
  messaging: zhHantCommandCenter.messaging,
  profiles: zhHantCommandCenter.profiles,
  modelAssignment: {
    saveFailed: 'Mira 未儲存該模型變更。',
    confirmTitle: '模型選擇警告',
    confirmDetail: '僅在你接受此權衡時確認。',
    confirmAction: '確認',
    declined: '已取消模型變更 — 你拒絕了資料訓練層級警告。'
  },
  cron: zhHantCommandCenter.cron,
  artifacts: zhHantArtifacts.artifacts,
  artifactCard: zhHantArtifacts.artifactCard,
  artifactPreview: zhHantArtifacts.artifactPreview,
  sidebar: zhHantChrome.sidebar,
  composer: {
    imageAttachmentLimit: limit => `一則訊息最多可包含 ${limit} 張圖片。請移除多餘的圖片後重新傳送。`,
    uploadCloudFile: '上傳雲端檔案',
    referenceCloudFile: '引用雲端檔案',
    workspace: miraWorkspaceCopy['zh-hant'],
    introHeadline: '你的工作空間，一句話開啟。',
    introBody: '搜尋專案、編輯檔案、執行測試、建立 PR。告訴我目標，具體操作交給我。',
    ...portalComposerCopy.zhhant,
    ...zhHantChat.composer,
    redirect: '重新導向目前的執行',
    queueLostNote: '重新啟動期間該回合已遺失',
    workerChecking: '正在檢查上一次執行',
    workerPaused: '聊天已暫停。上一次執行可能仍在進行。',
    workerStillPaused: '聊天仍處於暫停狀態。上一次執行可能仍在進行。',
    workerCheckAgain: '再次檢查',
    workerInspect: '查看進度',
    workerLeavePaused: '保持暫停',
    workerCheckFailed: '無法檢查上一次執行。聊天仍處於暫停狀態。',
    workerNoProgress: '尚無儲存的進度。',
    workerReadFailed: '無法讀取已儲存的進度。',
    restoreImageDraft: '還原圖片草稿',
    queueCancelFailed: '無法移除排隊的回合',
    steerAnsweredTitle: '更正已送達代理',
    steerAnsweredBody: '連線中斷了，但 Mira 顯示代理已收到你的更正，並在本輪結束前於其後作出回覆。未重新傳送——請查看回覆確認是否生效。',
    steerUnansweredTitle: '更正已傳送，但未獲回覆',
    steerUnansweredBody: '你的更正已傳送，但本輪在代理回覆前結束。未重新傳送——重複之前請先確認是否生效。',
    steerUnknownTitle: '無法確認更正',
    steerUnknownBody: 'Mira 確認你的更正之前連線已中斷，無法核實是否送達。未重新傳送——重複之前請先查看對話。',
    steerRanSeparatelyTitle: '已作為單獨訊息傳送',
    steerRanSeparatelyBody: 'Mira 將你的更正引導進目前輪次之前連線已中斷，因此佇列改為將它作為單獨的一輪執行。它已送達，不會再次傳送——回覆在對話中。',
    steerRanSeparatelyFailedTitle: '已作為單獨訊息傳送，但執行失敗',
    steerRanSeparatelyFailedBody: 'Mira 將你的更正引導進目前輪次之前連線已中斷，因此佇列改為將它作為單獨的一輪執行，而該輪以錯誤結束。它已送達，不會再次傳送——請在對話中查看錯誤。',
    queueLostDiscard: '捨棄',
    queueLostDiscardTip: '閘道在該回合進行中重新啟動，無法完成。捨棄後其後的排隊回合將繼續執行。'
  },
  statusStack: zhHantChat.statusStack,
  updates: zhHantBoot.updates,
  install: zhHantBoot.install,
  onboarding: zhHantBoot.onboarding,
  modelPicker: zhHantSettings.modelPicker,
  modelVisibility: zhHantSettings.modelVisibility,
  shell: zhHantChrome.shell,
  rightSidebar: zhHantChrome.rightSidebar,
  preview: zhHantArtifacts.preview,
  interfaceMode: {
    title: '介面模式',
    hint: '只改變顯示的內容，不改變 Mira 的能力。',
    sessionNote: '由簡潔模式設定。此處的變更僅在本次工作階段內生效；切換到進階模式即可保留為你的設定。',
    simple: {
      label: '簡潔',
      description: '用於與 Mira 對話。只有側邊欄和聊天；沒有終端機、檔案或差異面板。'
    },
    advanced: {
      label: '進階',
      description: '面向開發者。終端機、檔案、差異、狀態列和版面配置，按你的設定顯示。'
    },
    actions: {
      switchToAdvanced: '切換到進階模式',
      switchToSimple: '切換到簡潔模式',
      currentlySimple: '目前為簡潔模式',
      currentlyAdvanced: '目前為進階模式'
    }
  },
  zones: zhHantChrome.zones,
  contextMenu: zhHantChrome.contextMenu,
  assistant: zhHantAssistant.assistant,
  prompts: zhHantChat.prompts,
  desktop: zhHantChat.desktop,
  errors: zhHantDiagnostics.errors,
  tips: zhHantChat.tips,
  ui: zhHantCommon.ui,
  pageDescriptions: {
    library: '你的智能體產生或儲存的圖片、檔案與連結，全都集中在這裡。',
    agent: '這個智能體可以做什麼、知道什麼，以及何時自主工作。',
    providers: '你的智能體所依賴的 AI 服務。使用帳號登入或新增金鑰。',
    toolsKeys: '讓你的智能體使用外部工具（例如網頁搜尋或語音）的金鑰。',
    mainModel: '新對話開始使用的模型，以及它的思考強度。',
    behavior: '你的智能體如何與你交流，以及在對話中顯示什麼。',
    projectsDiscovery: '你的智能體在這台電腦上的工作位置，以及 Mira 檢查哪些資料夾來尋找專案。'
  },
  freeTier: {
    offer: {
      heading: '繼續使用 Mira',
      body: '你正在使用免費額度。繼續使用 Mira 的話，你會開始遇到限制。登入免費的 Nous 帳戶，即可獲得更多額度。',
      signIn: '登入',
      notNow: '暫不'
    }
  }
} satisfies TranslationOverrides

export const zhHant = defineLocale(zhHantOverrides)
