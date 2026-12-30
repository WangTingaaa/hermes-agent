import type { BundledLocale } from './types'

function copy(
  title: string,
  add: string,
  saveLocal: string,
  enable: string,
  detach: string,
  makeDefault: string,
  clear: string,
  empty: string,
  unavailable: string,
  refresh: string,
  current: string,
  details: string
) {
  return { title, add, saveLocal, enable, detach, makeDefault, clear, empty, unavailable, refresh, current, details }
}

export const miraPlatformsCopy: Record<BundledLocale, ReturnType<typeof copy>> = {
  en: copy(
    'Wenjing platforms',
    'Add platform',
    'Save a local platform to Wenjing',
    'Enable',
    'Disable here',
    'Default for new chats',
    'Clear default',
    'No compatible saved platforms.',
    'Access changed. Refresh or reconnect in Wenjing.',
    'Refresh',
    'Default',
    'Enable a platform for this profile, then choose its model in chat. Messages and tool results go through Wenjing to that provider. Charges may apply.'
  ),
  zh: copy(
    '文镜模型平台',
    '添加平台',
    '将本机平台保存到文镜账户',
    '启用',
    '仅此处停用',
    '设为新对话默认',
    '取消默认',
    '暂时没有兼容的已保存平台。',
    '授权有变化，请刷新或回到文镜重新连接。',
    '刷新',
    '默认',
    '启用后可在对话里选模型。消息和工具结果会经文镜发给所选平台，可能产生个人费用。'
  ),
  'zh-hant': copy(
    '文鏡模型平台',
    '新增平台',
    '將本機平台儲存到文鏡帳戶',
    '啟用',
    '僅在此停用',
    '設為新對話預設',
    '取消預設',
    '沒有相容的已儲存平台。',
    '授權已變更，請重新整理或回到文鏡重新連線。',
    '重新整理',
    '預設',
    '啟用後可在對話中選擇模型。訊息和工具結果會經文鏡傳送給所選平台，可能產生費用。'
  ),
  ja: copy(
    '文鏡のプラットフォーム',
    '追加',
    'ローカル設定を文鏡に保存',
    '有効にする',
    'ここで無効にする',
    '新規チャットの既定にする',
    '既定を解除',
    '対応する保存済み設定はありません。',
    '認証が変わりました。更新するか文鏡で再接続してください。',
    '更新',
    '既定',
    '有効にするとチャットで選べます。メッセージとツールの結果は文鏡経由で選択先に送信されます。料金が発生する場合があります。'
  ),
  de: copy(
    'Wenjing-Plattformen',
    'Plattform hinzufügen',
    'Lokale Plattform in Wenjing speichern',
    'Aktivieren',
    'Hier deaktivieren',
    'Standard für neue Chats',
    'Standard entfernen',
    'Keine kompatiblen Plattformen gespeichert.',
    'Zugriff geändert. Aktualisiere die Liste oder verbinde Wenjing erneut.',
    'Aktualisieren',
    'Standard',
    'Aktivierte Modelle sind im Chat wählbar. Nachrichten und Werkzeugergebnisse gehen über Wenjing an den Anbieter. Es können Kosten entstehen.'
  ),
  fr: copy(
    'Plateformes Wenjing',
    'Ajouter',
    'Enregistrer une plateforme locale dans Wenjing',
    'Activer',
    'Désactiver ici',
    'Par défaut pour les nouveaux chats',
    'Retirer le choix par défaut',
    'Aucune plateforme compatible enregistrée.',
    'Accès modifié. Actualisez ou reconnectez Wenjing.',
    'Actualiser',
    'Par défaut',
    'Activez un modèle pour le choisir dans le chat. Wenjing transmet les messages et résultats des outils au fournisseur. Des frais sont possibles.'
  ),
  es: copy(
    'Plataformas de Wenjing',
    'Añadir',
    'Guardar plataforma local en Wenjing',
    'Activar',
    'Desactivar aquí',
    'Predeterminado para chats nuevos',
    'Quitar predeterminado',
    'No hay plataformas compatibles guardadas.',
    'El acceso ha cambiado. Actualiza o vuelve a conectar Wenjing.',
    'Actualizar',
    'Predeterminado',
    'Activa la plataforma para elegir el modelo en el chat. Wenjing envía mensajes y resultados al proveedor. Puede haber cargos.'
  ),
  ru: copy(
    'Платформы Wenjing',
    'Добавить',
    'Сохранить локальную платформу в Wenjing',
    'Включить',
    'Отключить здесь',
    'По умолчанию для новых чатов',
    'Снять выбор',
    'Нет совместимых сохранённых платформ.',
    'Доступ изменился. Обновите список или войдите в Wenjing заново.',
    'Обновить',
    'По умолчанию',
    'Включите платформу и выберите модель в чате. Сообщения и результаты инструментов передаются поставщику через Wenjing. Возможна плата.'
  ),
  ar: copy(
    'منصات Wenjing',
    'إضافة منصة',
    'حفظ منصة محلية في Wenjing',
    'تفعيل',
    'تعطيل هنا',
    'افتراضي للمحادثات الجديدة',
    'إزالة الافتراضي',
    'لا توجد منصات محفوظة متوافقة.',
    'تغيّر الوصول. حدّث القائمة أو أعد الاتصال عبر Wenjing.',
    'تحديث',
    'افتراضي',
    'فعّل المنصة لاختيار النموذج في المحادثة. تُرسل الرسائل ونتائج الأدوات إلى المزوّد عبر Wenjing. قد تُطبّق رسوم.'
  )
}

export const platformCopy = (locale: string) => miraPlatformsCopy[locale as BundledLocale] ?? miraPlatformsCopy.en
