// Match published descriptions exactly so custom server text and new disclosures stay intact.
const descriptions = new Map([
  ['Read, search, draft, and send email', '阅读、搜索、起草和发送邮件'],
  ['Read your schedule and create or change events', '查看日程，创建或修改日历活动'],
  ['Find, read, and organise files', '查找、阅读和整理文件'],
  ['Read, write, and edit documents', '阅读、撰写和编辑文档'],
  ['Read and edit spreadsheets', '查看和编辑电子表格'],
  ['Create, read, and edit presentations', '创建、查看和编辑演示文稿'],
  ['Manage zones, DNS, Workers, and storage', '管理域名区域、DNS、Workers 和存储'],
  ['Manage projects and deployments, and read logs', '管理项目和部署，查看日志'],
  ['Manage projects, databases, and functions', '管理项目、数据库和函数'],
  ['Search, read, and edit pages and databases', '搜索、查看和编辑页面与数据库'],
  ['Manage Postgres projects and branches, and run SQL', '管理 Postgres 项目和分支，执行 SQL 查询'],
  ['Manage projects, services, and deployments', '管理项目、服务和部署'],
  ['Manage SQLite databases and groups', '管理 SQLite 数据库和分组'],
  ['Send and manage transactional email', '发送和管理事务邮件'],
  ['Investigate issues, events, and releases', '排查问题，查看事件和发布记录'],
  ['Investigate monitors, incidents, and logs', '查看监控、故障和日志，排查异常'],
  ['Read and edit bases, tables, and records', '查看和编辑数据库、表格和记录'],
  ['Search, read, and write wiki pages', '搜索、阅读和撰写知识库页面'],
  ['Find, read, and manage files and folders', '查找、查看和管理文件与文件夹'],
  ['Create, send, and track documents', '创建、发送和跟踪文档'],
  ['Post and moderate in a server as a bot', '通过机器人在服务器中发布消息和管理内容'],
  ['Read and post messages, and search channels', '阅读和发送消息，搜索频道'],
  ['Find, create, and edit designs', '查找、创建和编辑设计'],
  ['Read and manage customers, products, and payments', '查看和管理客户、产品及付款'],
  ['Manage products, orders, and customers', '管理商品、订单和客户'],
  ['Send email and manage lists and templates', '发送邮件，管理收件人列表和模板'],
  ['Research keywords, domains, and competitors', '研究关键词、域名和竞争对手'],
  ['Query product analytics and feature flags', '查询产品分析数据和功能开关'],
  ['Run questions and read dashboards', '运行查询并查看数据看板']
])

export function hostedDescriptionZh(description: string | undefined) {
  if (!description) {
    return description
  }
  const integration = /^Use (.+) through Hermes$/.exec(description)
  return integration ? `通过智能体使用 ${integration[1]}` : descriptions.get(description) ?? description
}
