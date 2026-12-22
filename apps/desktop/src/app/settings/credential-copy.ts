import type { Locale } from '@/i18n'

// Match the published description so custom fields and revised provider instructions pass through.
const descriptions = new Map([
  ['Hosted Mira & Nous-trained models', '托管版 Mira 和 Nous 训练的模型'],
  ['OpenAI-compatible direct model API', '兼容 OpenAI 的模型直连接口'],
  ['Aggregator for hundreds of frontier models', '通过统一接口访问数百种前沿模型'],
  ['Claude API access (Sonnet, Opus, Haiku)', '通过 API 访问 Claude 系列模型（Sonnet、Opus、Haiku）'],
  ['Grok models (use OAuth for SuperGrok / Premium+)', 'Grok 系列模型，SuperGrok 和 Premium+ 请使用 OAuth 授权'],
  ['Google AI Studio (Gemini 1.5 / 2.0 / 2.5)', '通过 Google AI 工作室访问 Gemini 1.5、2.0 和 2.5'],
  ['Direct DeepSeek API (V3.x, R1)', '直连 DeepSeek 接口（V3.x、R1）'],
  ['Alibaba Cloud DashScope — Qwen and multi-vendor models', '通过阿里云百炼使用通义千问及其他厂商的模型'],
  ['Zhipu GLM-4.6 and Z.AI hosted endpoints', '智谱 GLM-4.6 和 Z.AI 托管端点'],
  ['Moonshot Kimi K2 / coding endpoints', '月之暗面 Kimi K2 和编程模型端点'],
  ['Moonshot China endpoint', '月之暗面中国大陆端点'],
  ['MiniMax-M2 and Hailuo international endpoints', 'MiniMax-M2 和海螺国际端点'],
  ['MiniMax mainland China endpoint', 'MiniMax 中国大陆端点'],
  [
    'Inference Providers — 20+ open models via router.huggingface.co',
    '通过 router.huggingface.co 使用 20 多种开放模型'
  ],
  ['Pay-as-you-go access to curated coding models', '按用量付费的精选编程模型'],
  ['$10/month subscription for open coding models', '开放编程模型订阅，每月 10 美元'],
  ['build.nvidia.com or your own local NIM endpoint', '使用 build.nvidia.com 或本地 NIM 端点'],
  ['Cloud-hosted open models from ollama.com', '由 ollama.com 托管的开放模型'],
  ['Local LM Studio server (OpenAI-compatible)', '本地 LM Studio 服务，兼容 OpenAI 接口'],
  ['StepFun Step Plan coding models', '阶跃星辰编程套餐模型'],
  ['MiMo-V2.5 and Xiaomi proprietary models', 'MiMo-V2.5 和小米自研模型'],
  ['Arcee-hosted small + medium models', '由 Arcee 托管的中小型模型'],
  ['GMI Cloud GPU + model serving', 'GMI 云端 GPU 和模型推理服务'],
  [
    'Azure AI Foundry custom endpoints (OpenAI / Anthropic-compatible)',
    'Azure 自定义模型端点，兼容 OpenAI 和 Anthropic 接口'
  ],
  ['Authenticate via AWS profile + region', '使用 AWS 配置文件和区域进行身份验证'],
  [
    'Shared secret for the Nous free-tier sign-up endpoints while they are in their gated integration phase (not needed once the gate is removed)',
    'Nous 免费版注册接口在受限集成阶段使用的共享密钥，限制解除后无需填写'
  ],
  [
    'OpenRouter API key (for vision, web scraping helpers, and MoA)',
    'OpenRouter 密钥，用于视觉、网页抓取辅助功能和混合智能体'
  ],
  ['Google AI Studio API key (also recognized as GEMINI_API_KEY)', 'Google AI 工作室密钥，也可使用 GEMINI_API_KEY'],
  ['Google AI Studio API key (alias for GOOGLE_API_KEY)', 'Google AI 工作室密钥，别名为 GOOGLE_API_KEY'],
  [
    'Path to a Google Cloud service account JSON for Vertex AI (Gemini). Vertex uses OAuth2, not a static API key — this points at the credentials Hermes mints short-lived tokens from. Falls back to GOOGLE_APPLICATION_CREDENTIALS, then to ADC (gcloud auth application-default login). Set project/region under vertex: in config.yaml.',
    'Vertex AI（Gemini）使用的谷歌云服务账号 JSON 文件路径。系统通过 OAuth 2.0 签发短期令牌。留空时依次尝试 GOOGLE_APPLICATION_CREDENTIALS 和应用默认凭据。请在 config.yaml 的 vertex 中设置项目和区域。'
  ],
  ['xAI API key', 'xAI 接口密钥'],
  ['NVIDIA NIM API key (build.nvidia.com or local NIM endpoint)', 'NVIDIA NIM 密钥，支持 build.nvidia.com 和本地端点'],
  [
    'NVIDIA NIM base URL override (e.g. http://localhost:8000/v1 for local NIM)',
    '自定义 NVIDIA NIM 服务地址，例如 http://localhost:8000/v1'
  ],
  ['LM Studio bearer token for auth-enabled local servers', '启用了身份验证的本地 LM Studio 服务访问令牌'],
  [
    'Z.AI / GLM API key (also recognized as ZAI_API_KEY / Z_AI_API_KEY)',
    '智谱 GLM 接口密钥，也可使用 ZAI_API_KEY 或 Z_AI_API_KEY'
  ],
  ['Z.AI API key (alias for GLM_API_KEY)', '智谱接口密钥，别名为 GLM_API_KEY'],
  ['Kimi / Moonshot API key', '月之暗面 Kimi 接口密钥'],
  ['Kimi / Moonshot China API key', '月之暗面 Kimi 中国大陆接口密钥'],
  ['StepFun Step Plan API key', '阶跃星辰编程套餐接口密钥'],
  ['StepFun Step Plan', '阶跃星辰编程套餐'],
  ['Arcee AI API key', 'Arcee AI 接口密钥'],
  ['GMI Cloud API key', 'GMI 云服务接口密钥'],
  ['Actual Computer inference key (ac_...)', 'Actual Computer 推理密钥（以 ac_ 开头）'],
  ['Fireworks AI API key', 'Fireworks AI 接口密钥'],
  ['MiniMax API key (international)', 'MiniMax 国际接口密钥'],
  ['MiniMax API key (China endpoint)', 'MiniMax 中国大陆接口密钥'],
  ['MiniMax (China)', 'MiniMax 中国大陆'],
  ['DeepSeek API key for direct DeepSeek access', '直连 DeepSeek 的接口密钥'],
  ['Custom DeepSeek API base URL (advanced)', '自定义 DeepSeek 接口地址（高级）'],
  ['Alibaba Cloud DashScope API key (Qwen + multi-provider models)', '阿里云百炼密钥，支持通义千问及多家厂商的模型'],
  [
    'Custom DashScope base URL (default: coding-intl OpenAI-compat endpoint)',
    '自定义百炼服务地址，默认使用 coding-intl 的 OpenAI 兼容端点'
  ],
  [
    'Qwen Portal base URL override (default: https://portal.qwen.ai/v1)',
    '自定义通义千问服务地址，默认 https://portal.qwen.ai/v1'
  ],
  ['OpenCode Zen API key (pay-as-you-go access to curated models)', 'OpenCode Zen 密钥，按用量使用精选模型'],
  [
    'CommandCode API key (GOAT/Pro/Max/Provider plans — 30+ models via one key)',
    'CommandCode 密钥，支持 GOAT、Pro、Max 和 Provider 套餐，可访问 30 多种模型'
  ],
  ['OpenCode Go API key ($10/month subscription for open models)', 'OpenCode Go 密钥，每月 10 美元订阅开放模型'],
  [
    'Hugging Face token for Inference Providers (20+ open models via router.huggingface.co)',
    'Hugging Face 推理服务令牌，可使用 20 多种开放模型'
  ],
  ['Hugging Face Inference Providers', 'Hugging Face 推理服务'],
  [
    'Ollama Cloud API key (ollama.com — cloud-hosted open models)',
    'Ollama 云服务密钥，用于访问 ollama.com 托管的开放模型'
  ],
  ['Ollama Cloud base URL override (default: https://ollama.com/v1)', '自定义 Ollama 云服务地址'],
  [
    'Xiaomi MiMo API key for MiMo models (mimo-v2.5-pro, mimo-v2.5, mimo-v2-pro, mimo-v2-omni, mimo-v2-flash)',
    '小米 MiMo 系列模型接口密钥'
  ],
  ['Xiaomi MiMo base URL override (default: https://api.xiaomimimo.com/v1)', '自定义小米 MiMo 服务地址'],
  ['Upstage API key for Solar LLM models', 'Upstage 密钥，用于访问 Solar 大语言模型'],
  ['Upstage base URL override (default: https://api.upstage.ai/v1)', '自定义 Upstage 服务地址'],
  ['AWS region for Bedrock API calls (e.g. us-east-1, eu-central-1)', '调用 Bedrock 接口的 AWS 区域，例如 us-east-1'],
  [
    'AWS named profile for Bedrock authentication (from ~/.aws/credentials)',
    '用于 Bedrock 身份验证的 AWS 配置文件名称'
  ],
  ['Azure Foundry API key for custom Azure endpoints', 'Azure Foundry 自定义端点接口密钥'],
  [
    "Azure Foundry base URL (set via 'hermes model' for endpoint-specific config)",
    'Azure Foundry 服务地址，可通过 hermes model 配置特定端点'
  ],
  ['Exa API key for AI-native web search and contents', 'Exa 网页搜索与内容提取密钥'],
  ['Parallel API key for AI-native web search and extract', 'Parallel 网页搜索与内容提取密钥'],
  ['Firecrawl API key for web search and scraping', 'Firecrawl 网页搜索与抓取密钥'],
  ['Firecrawl API URL for self-hosted instances (optional)', '自托管 Firecrawl 的接口地址（可选）'],
  [
    'Exact Firecrawl tool-gateway origin override for Nous Subscribers only (optional)',
    '自定义 Firecrawl 工具网关源地址，仅限 Nous 订阅用户（可选）'
  ],
  [
    'Exact shared tool-gateway origin for on-origin vendors and media uploads (optional)',
    '同源服务商与媒体上传共用的工具网关源地址（可选）'
  ],
  ['Exact connector-gateway origin for the connectors API (optional)', '连接器接口的网关源地址（可选）'],
  [
    'Shared tool-gateway domain suffix for Nous Subscribers only, used to derive vendor hosts, e.g. nousresearch.com -> firecrawl-gateway.nousresearch.com',
    '共享工具网关的域名后缀，用于生成服务商的主机名，仅限 Nous 订阅用户'
  ],
  [
    'Shared tool-gateway URL scheme for Nous Subscribers only, used to derive vendor hosts (`https` by default, set `http` for local gateway testing)',
    '共享工具网关协议，仅限 Nous 订阅用户。默认 https，本地测试可用 http'
  ],
  [
    'Explicit Nous Subscriber access token for tool-gateway requests (optional; otherwise read from the Hermes auth store)',
    '工具网关使用的 Nous 订阅访问令牌，留空则读取已保存的凭据'
  ],
  [
    'Tavily API key for AI-native web search and extract (optional — keyless works when Tavily is selected)',
    'Tavily 网页搜索与提取密钥（可选）'
  ],
  [
    'Perplexity API key for the Search API web backend (ranked results + query-relevant page snippets)',
    'Perplexity 搜索接口密钥'
  ],
  [
    'Keenable API key for fast independent-index web search and page fetch (optional — keyless free tier works without it)',
    'Keenable 独立索引搜索与网页提取密钥'
  ],
  ['URL of your SearXNG instance for free self-hosted web search', '自托管 SearXNG 实例地址，用于免费网页搜索'],
  [
    'Brave Search API subscription token (free tier: 2,000 queries/mo)',
    'Brave 搜索订阅令牌，免费额度为每月 2,000 次查询'
  ],
  [
    'Browserbase API key for cloud browser (optional — local browser works without this)',
    'Browserbase 云浏览器密钥，使用本地浏览器时可留空'
  ],
  ['Browserbase project ID (optional — only needed for cloud browser)', 'Browserbase 项目标识，仅使用云浏览器时需要'],
  [
    'Browser Use API key for cloud browser (optional — local browser works without this)',
    'Browser Use 云浏览器密钥，使用本地浏览器时可留空'
  ],
  [
    'Firecrawl browser session TTL in seconds (optional, default 300)',
    'Firecrawl 浏览器会话有效期，单位为秒，默认 300'
  ],
  ['FAL API key for image and video generation', '用于生成图片和视频的 FAL 密钥'],
  ['Krea API key for Krea 3 and Krea 2 image generation', '用于 Krea 3 和 Krea 2 图像生成的密钥'],
  ['OpenAI API key for voice transcription (Whisper) and OpenAI TTS', '用于 Whisper 语音转写和 OpenAI 语音合成的密钥'],
  [
    'ElevenLabs API key for premium text-to-speech voices and Scribe transcription',
    '用于 ElevenLabs 高级语音合成与转写的密钥'
  ],
  ['Mistral API key for Voxtral TTS and transcription (STT)', '用于 Voxtral 语音合成与转写的 Mistral 密钥'],
  [
    "Picovoice access key for the Porcupine 'Hey Hermes' wake word engine (optional; openWakeWord is the free default)",
    'Picovoice 访问密钥，用于 Porcupine 唤醒词检测'
  ],
  [
    'GitHub token for Skills Hub (higher API rate limits, skill publish)',
    'GitHub 令牌，用于技能中心，可提高接口调用额度并发布技能'
  ],
  [
    "Notion integration token (used by the Teams meeting pipeline's Notion sink)",
    'Notion 集成令牌，用于 Teams 会议流程'
  ],
  ['Linear personal API key (used by the `linear` skill)', 'Linear 个人密钥，供 linear 技能使用'],
  ['Tenor API key for GIF search (used by the `gif-search` skill)', '用于搜索动图的 Tenor 密钥'],
  ['Honcho API key for AI-native persistent memory', 'Honcho 长期记忆服务密钥'],
  ['Base URL for self-hosted Honcho instances (no API key needed)', '自托管 Honcho 服务地址，无需密钥'],
  ['Hindsight API key for graph-aware persistent memory', 'Hindsight 图谱记忆服务密钥'],
  ['Base URL for the Hindsight API (default: https://api.hindsight.vectorize.io)', 'Hindsight 接口地址'],
  ['Supermemory API key for conversation-scoped persistent memory', 'Supermemory 会话长期记忆服务密钥'],
  ['Mem0 Platform API key for semantic persistent memory', 'Mem0 语义长期记忆服务密钥'],
  ['OpenViking API key (leave blank for local dev mode)', 'OpenViking 接口密钥，本地开发时可留空'],
  ['OpenViking server URL (default: http://127.0.0.1:1933)', 'OpenViking 服务地址'],
  [
    'Complete Telegram bot token created by @BotFather (numeric bot ID followed by a colon and secret)',
    '由 @BotFather 生成的完整 Telegram 机器人令牌，包含数字编号、冒号和密钥'
  ],
  [
    'Optional comma-separated numeric Telegram user IDs allowed immediately; leave blank to approve new users through DM pairing',
    '允许访问的 Telegram 用户数字编号，多个编号用英文逗号分隔（可选）'
  ],
  [
    'Proxy URL for Telegram connections (overrides HTTPS_PROXY). Supports http://, https://, socks5://',
    'Telegram 代理地址，优先于 HTTPS_PROXY，支持 http、https 和 socks5'
  ],
  ['Discord bot token from Developer Portal', '在 Discord 开发者门户生成的机器人令牌'],
  [
    'Comma-separated Discord user IDs allowed to use the bot',
    '允许使用机器人的 Discord 用户编号，多个编号用英文逗号分隔'
  ],
  [
    "Discord reply threading mode: 'off' (no reply references), 'first' (reply on first message only, default), 'all' (reply on every chunk)",
    'Discord 回复引用模式。off 表示不引用，first 仅引用首条（默认），all 每段均引用'
  ],
  [
    'Slack bot token (xoxb-). Get from OAuth & Permissions after installing your app. Required scopes: chat:write, app_mentions:read, channels:history, groups:history, im:history, im:read, im:write, mpim:history, mpim:read, users:read, files:read, files:write',
    'Slack 机器人令牌，以 xoxb- 开头，可在 OAuth 权限设置中获取'
  ],
  [
    'Slack app-level token (xapp-) for Socket Mode. Get from Basic Information → App-Level Tokens. Also ensure Event Subscriptions include: message.im, message.channels, message.groups, message.mpim, app_mention',
    'Slack 应用级令牌，用于套接字模式，以 xapp- 开头'
  ],
  [
    'Comma-separated Slack member IDs allowed to use Hermes, e.g. U01ABC2DEF3. Without this, Slack may connect but deny messages by default.',
    '允许访问的 Slack 成员编号，多个编号用英文逗号分隔'
  ],
  ['Mattermost server URL (e.g. https://mm.example.com)', 'Mattermost 服务地址，例如 https://mm.example.com'],
  ['Mattermost bot token or personal access token', 'Mattermost 机器人令牌或个人访问令牌'],
  [
    'Comma-separated Mattermost user IDs allowed to use the bot',
    '允许访问的 Mattermost 用户编号，多个编号用英文逗号分隔'
  ],
  [
    'Require @mention in Mattermost channels (default: true). Set to false to respond to all messages.',
    '在 Mattermost 频道中仅响应提及机器人的消息，默认开启。关闭后响应所有消息'
  ],
  [
    'Comma-separated Mattermost channel IDs where bot responds without @mention',
    '无需提及机器人即可获得回复的 Mattermost 频道编号，用英文逗号分隔'
  ],
  ['Matrix homeserver URL (e.g. https://matrix.example.org)', 'Matrix 主服务器地址，例如 https://matrix.example.org'],
  ['Matrix access token (preferred over password login)', 'Matrix 访问令牌，优先于密码登录'],
  ['Matrix user ID (e.g. @hermes:example.org)', 'Matrix 用户标识，例如 @hermes:example.org'],
  [
    'Comma-separated Matrix user IDs allowed to use the bot (@user:server format)',
    '允许访问的 Matrix 用户标识，多个标识用英文逗号分隔'
  ],
  [
    'Require @mention in Matrix rooms (default: true). Set to false to respond to all messages.',
    '在 Matrix 房间中仅响应提及机器人的消息，默认开启。关闭后响应所有消息'
  ],
  [
    'Comma-separated Matrix room IDs where bot responds without @mention',
    '无需提及机器人即可获得回复的 Matrix 房间标识，用英文逗号分隔'
  ],
  ['Auto-create threads for messages in Matrix rooms (default: true)', '自动为 Matrix 房间消息创建讨论串，默认开启'],
  ['Auto-create threads for DM messages in Matrix (default: false)', '自动为 Matrix 私信创建讨论串，默认关闭'],
  [
    'Stable Matrix device ID for E2EE persistence across restarts (e.g. HERMES_BOT)',
    '用于重启后保持端到端加密的固定 Matrix 设备标识'
  ],
  [
    'Matrix recovery key for cross-signing verification after device key rotation (from Element: Settings → Security → Recovery Key)',
    'Matrix 恢复密钥，用于设备密钥轮换后的交叉签名验证，可在 Element 的安全设置中查看'
  ],
  [
    'BlueBubbles server URL for iMessage integration (e.g. http://192.168.1.10:1234)',
    '用于接入 iMessage 的 BlueBubbles 服务地址'
  ],
  [
    'BlueBubbles server password (from BlueBubbles Server → Settings → API)',
    'BlueBubbles 服务密码，可在服务端设置中获取'
  ],
  [
    'Comma-separated iMessage addresses (email or phone) allowed to use the bot',
    '允许使用的 iMessage 邮箱或电话号码，多个地址用英文逗号分隔'
  ],
  ['Allow all BlueBubbles users without allowlist', '允许所有 BlueBubbles 用户访问，无需白名单'],
  ['IRC server hostname (e.g. irc.libera.chat)', 'IRC 服务器主机名，例如 irc.libera.chat'],
  ['IRC channel to join (e.g. #hermes)', '要加入的 IRC 频道，例如 #hermes'],
  ['Bot nickname on IRC (default: hermes-bot)', 'IRC 机器人昵称，默认为 hermes-bot'],
  ['IRC server password (if required)', 'IRC 服务器密码（如需要）'],
  ['NickServ password for nick identification', '用于验证昵称的 NickServ 密码'],
  [
    'Allow all users to interact with messaging bots (true/false). Default: false.',
    '允许所有用户与消息机器人交互，默认关闭'
  ],
  [
    'Enable the OpenAI-compatible API server (true/false). Allows frontends like Open WebUI, LobeChat, etc. to connect.',
    '启用兼容 OpenAI 的 API 服务，允许其他客户端访问'
  ],
  [
    'Bearer token for API server authentication. Required whenever the API server is enabled; server refuses to start without it.',
    'API 服务身份验证令牌，启用服务时必须填写，否则服务无法启动'
  ],
  ['Port for the API server (default: 8642).', 'API 服务端口，默认为 8642'],
  [
    'Host/bind address for the API server (default: 127.0.0.1). API_SERVER_KEY is still required even on loopback binds.',
    'API 服务监听地址，默认为 127.0.0.1。即使只监听本机，也必须设置 API_SERVER_KEY'
  ],
  [
    "Model name advertised on /v1/models. Defaults to the profile name (or 'hermes-agent' for the default profile). Useful for multi-user setups with OpenWebUI.",
    '/v1/models 公布的模型名，默认使用配置文件名，默认配置使用 hermes-agent'
  ],
  [
    'URL of a remote Hermes API server to forward messages to (proxy mode). When set, the gateway handles platform I/O only — all agent work is delegated to the remote server. Use for Docker E2EE containers that relay to a host agent. Also configurable via gateway.proxy_url in config.yaml.',
    '代理模式下接收转发消息的远程 Hermes API 服务地址。设置后，本地网关只收发平台消息，所有智能体任务交由远程服务执行。也可在 config.yaml 中设置 gateway.proxy_url'
  ],
  [
    'Bearer token for authenticating with the remote Hermes API server (proxy mode). Must match the API_SERVER_KEY on the remote host.',
    '用于访问远程 Hermes API 服务的身份验证令牌'
  ],
  [
    'Enable the webhook platform adapter for receiving events from GitHub, GitLab, etc.',
    '启用网络钩子，接收 GitHub、GitLab 等平台的事件'
  ],
  ['Port for the webhook HTTP server (default: 8644).', '网络钩子服务端口，默认为 8644'],
  [
    'Global HMAC secret for webhook signature validation (overridable per route in config.yaml).',
    '验证网络钩子签名的全局 HMAC 密钥，可在 config.yaml 中按路由覆盖'
  ],
  [
    'Sudo password for terminal commands requiring root access; set to an explicit empty string to try empty without prompting',
    '终端执行管理员命令时使用的 sudo 密码，显式设置为空字符串时将尝试空密码且不提示'
  ],
  [
    "Pins the token `hermes proxy` clients must send as their API key (unset: the proxy_token file's, else a minted one)",
    '指定 hermes proxy 客户端必须提交的密钥。未设置时优先使用 proxy_token 文件中的令牌，否则自动生成'
  ],
  ['Path to JSON file with ephemeral prefill messages for few-shot priming', '临时预填示例消息的 JSON 文件路径'],
  [
    'Ephemeral system prompt injected at API-call time (never persisted to sessions)',
    '调用接口时临时注入的系统提示词，不保存到会话'
  ]
])

export function credentialDescription(text: string | undefined, locale: Locale): string {
  const original = text?.trim() ?? ''

  return locale === 'zh' ? (descriptions.get(original) ?? original) : original
}
