// Native menus and the recovery screen can open before a renderer has loaded its language pack.
const zh = {
  'Check for Updates…': '检查更新…',
  About: '关于',
  File: '文件',
  'New Window': '新建窗口',
  'Open Folder…': '打开文件夹…',
  Close: '关闭',
  Edit: '编辑',
  Undo: '撤销',
  Substitutions: '替换',
  View: '显示',
  Reload: '重新加载',
  'Toggle Developer Tools': '切换开发者工具',
  'Actual Size': '实际大小',
  'Zoom In': '放大',
  'Zoom Out': '缩小',
  Window: '窗口',
  Help: '帮助',
  'Show Mira': '显示 Mira',
  'Quit Mira': '退出 Mira',
  'Save Image': '保存图片',
  Images: '图片',
  'All Files': '所有文件',
  'Save File': '保存文件',
  'Add context': '添加上下文',
  'Choose default project directory': '选择默认项目文件夹'
}

export function isChinese(locale: string): boolean {
  return /^zh(?:[-_]|$)/i.test(locale)
}

export function nativeText(locale: string, label: keyof typeof zh): string {
  return isChinese(locale) ? zh[label] : label
}

export function imageSaveFilters(locale: string) {
  return [
    { name: nativeText(locale, 'Images'), extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg'] },
    { name: nativeText(locale, 'All Files'), extensions: ['*'] }
  ]
}
