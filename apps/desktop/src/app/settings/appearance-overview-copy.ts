import type { BundledLocale } from '@/i18n'
import { redesignCopy } from '@/i18n/redesign-copy'

interface AppearanceOverviewCopy {
  intro: string
  reading: string
  size: string
  sizeDescription: string
  defaultBadge: string
  languageDescription: string
  tips: string
  tipsDescription: string
  artwork: string
  artworkDescription: string
  choosePhoto: string
  replacePhoto: string
  removePhoto: string
  transparency: string
  wallpaperError: string
}

const COPY: Record<BundledLocale, AppearanceOverviewCopy> = {
  en: {
    intro: 'Choose how Mira looks. Every appearance setting is on this page.',
    reading: 'Reading & display',
    size: 'Text size',
    sizeDescription: 'Scales chat text and the composer.',
    defaultBadge: 'Default',
    languageDescription: 'Interface language. Chats stay in whatever language you write.',
    tips: 'Tips & guided tours',
    tipsDescription: 'Occasional hints while you learn the app. Turns off after 30 days.',
    artwork: 'Background artwork',
    artworkDescription: 'Choose a photo and adjust transparency. Only saved on this computer.',
    choosePhoto: 'Choose photo',
    replacePhoto: 'Replace photo',
    removePhoto: 'Remove',
    transparency: 'Transparency',
    wallpaperError: 'Could not save changes. Check the image format and local storage.'
  },
  zh: {
    intro: '选择 Mira 的外观。所有外观设置都在此页面上。',
    reading: '阅读与显示', size: '文字大小',
    sizeDescription: '调整对话文字和消息输入框的大小。',
    defaultBadge: '默认',
    languageDescription: '界面语言。对话仍使用你输入的语言。',
    tips: '提示与引导导览', tipsDescription: '在熟悉应用时偶尔显示提示。30 天后自动关闭。',
    artwork: '背景照片',
    artworkDescription: '照片和透明度仅保存在本机，不会同步到账号。',
    choosePhoto: '选择本地照片',
    replacePhoto: '更换照片',
    removePhoto: '移除背景',
    transparency: '背景透明度',
    wallpaperError: '保存失败，请检查照片格式和本机存储空间。'
  },
  'zh-hant': {
    intro: '選擇 Mira 的外觀。所有外觀設定都在此頁面上。',
    reading: '閱讀與顯示', size: '文字大小',
    sizeDescription: '調整對話文字和訊息輸入框的大小。',
    defaultBadge: '預設',
    languageDescription: '介面語言。對話仍使用你輸入的語言。',
    tips: '提示與導覽', tipsDescription: '熟悉應用程式時偶爾顯示提示。30 天後自動關閉。',
    artwork: '背景照片',
    artworkDescription: '照片和透明度僅儲存在本機，不會同步到帳號。',
    choosePhoto: '選擇本機照片',
    replacePhoto: '更換照片',
    removePhoto: '移除背景',
    transparency: '背景透明度',
    wallpaperError: '儲存失敗，請檢查照片格式和本機儲存空間。'
  },
  ja: {
    intro: 'Mira の外観を選びます。外観の設定はすべてこのページにあります。',
    reading: '文字と表示', size: '文字サイズ',
    sizeDescription: 'チャットと入力欄の文字サイズを変更します。',
    defaultBadge: '標準',
    languageDescription: '画面の表示言語です。チャットは入力した言語のままです。',
    tips: 'ヒントとガイドツアー', tipsDescription: 'アプリに慣れるまで、ときどきヒントを表示します。30日後にオフになります。',
    artwork: '背景写真',
    artworkDescription: '写真と透明度はこの端末にのみ保存されます。',
    choosePhoto: '写真を選択',
    replacePhoto: '写真を変更',
    removePhoto: '背景を削除',
    transparency: '透明度',
    wallpaperError: '画像形式と空き容量を確認してください。'
  },
  ar: {
    intro: 'اختر مظهر Mira. كل إعدادات المظهر في هذه الصفحة.',
    reading: 'القراءة والعرض', size: 'حجم النص',
    sizeDescription: 'يضبط حجم نص المحادثة ومحرر الرسائل.',
    defaultBadge: 'افتراضي',
    languageDescription: 'لغة الواجهة. تبقى المحادثات باللغة التي تكتب بها.',
    tips: 'نصائح وجولات إرشادية', tipsDescription: 'تلميحات من حين لآخر أثناء تعلّم التطبيق. تتوقف بعد 30 يومًا.',
    artwork: 'صورة الخلفية',
    artworkDescription: 'تُحفظ الصورة والشفافية على هذا الجهاز فقط.',
    choosePhoto: 'اختر صورة',
    replacePhoto: 'تغيير الصورة',
    removePhoto: 'إزالة الخلفية',
    transparency: 'الشفافية',
    wallpaperError: 'تحقق من تنسيق الصورة ومساحة التخزين.'
  },
  ru: {
    intro: 'Выберите внешний вид Mira. Все параметры оформления — на этой странице.',
    reading: 'Чтение и отображение', size: 'Размер текста',
    sizeDescription: 'Изменяет размер текста чата и поля ввода.',
    defaultBadge: 'Стандартный',
    languageDescription: 'Язык интерфейса. Чаты остаются на языке, на котором вы пишете.',
    tips: 'Подсказки и обучающие туры', tipsDescription: 'Редкие подсказки при знакомстве с приложением. Отключаются через 30 дней.',
    artwork: 'Фоновое фото',
    artworkDescription: 'Фото и прозрачность хранятся только на этом устройстве.',
    choosePhoto: 'Выбрать фото',
    replacePhoto: 'Заменить фото',
    removePhoto: 'Убрать фон',
    transparency: 'Прозрачность',
    wallpaperError: 'Проверьте формат фото и свободное место.'
  },
  fr: {
    intro: 'Choisissez l’apparence de Mira. Tous les réglages d’apparence sont sur cette page.',
    reading: 'Lecture et affichage', size: 'Taille du texte',
    sizeDescription: 'Ajuste le texte des conversations et de la saisie.',
    defaultBadge: 'Par défaut',
    languageDescription: 'Langue de l’interface. Les conversations restent dans la langue que vous utilisez.',
    tips: 'Astuces et visites guidées', tipsDescription: 'Des conseils occasionnels pour découvrir l’application. Désactivés après 30 jours.',
    artwork: 'Photo de fond',
    artworkDescription: 'La photo et la transparence restent sur cet appareil.',
    choosePhoto: 'Choisir une photo',
    replacePhoto: 'Changer de photo',
    removePhoto: 'Retirer le fond',
    transparency: 'Transparence',
    wallpaperError: 'Vérifiez le format et l’espace disponible.'
  },
  de: {
    intro: 'Wähle das Aussehen von Mira. Alle Darstellungsoptionen findest du auf dieser Seite.',
    reading: 'Lesen und Anzeige', size: 'Textgröße',
    sizeDescription: 'Skaliert den Chattext und die Nachrichteneingabe.',
    defaultBadge: 'Standard',
    languageDescription: 'Sprache der Oberfläche. Chats bleiben in der Sprache, in der du schreibst.',
    tips: 'Tipps und geführte Touren', tipsDescription: 'Gelegentliche Hinweise zum Kennenlernen der App. Nach 30 Tagen deaktiviert.',
    artwork: 'Hintergrundfoto',
    artworkDescription: 'Foto und Transparenz werden nur auf diesem Gerät gespeichert.',
    choosePhoto: 'Foto auswählen',
    replacePhoto: 'Foto ändern',
    removePhoto: 'Entfernen',
    transparency: 'Transparenz',
    wallpaperError: 'Bildformat und Speicherplatz prüfen.'
  },
  es: {
    intro: 'Elige el aspecto de Mira. Todos los ajustes de apariencia están en esta página.',
    reading: 'Lectura y visualización', size: 'Tamaño del texto',
    sizeDescription: 'Ajusta el texto del chat y del editor de mensajes.',
    defaultBadge: 'Predeterminado',
    languageDescription: 'Idioma de la interfaz. Los chats siguen en el idioma en el que escribas.',
    tips: 'Consejos y recorridos guiados', tipsDescription: 'Consejos ocasionales mientras conoces la app. Se desactivan tras 30 días.',
    artwork: 'Foto de fondo',
    artworkDescription: 'La foto y la transparencia solo se guardan en este equipo.',
    choosePhoto: 'Elegir foto',
    replacePhoto: 'Cambiar foto',
    removePhoto: 'Quitar fondo',
    transparency: 'Transparencia',
    wallpaperError: 'Comprueba el formato y el espacio disponible.'
  }
}

export const appearanceOverviewCopy = redesignCopy('appearanceOverview', COPY)
