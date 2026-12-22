import { atom } from 'nanostores'

// A separate origin-local database keeps both photo and transparency out of account preferences.
const database = 'mira-local-wallpaper'
const initialTransparency = 80
export const $wallpaperUrl = atom<string | null>(null)
export const $transparency = atom(initialTransparency)
export const $wallpaperBusy = atom(false)
export const $wallpaperError = atom(false)

function access<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(database, 1)
    open.onupgradeneeded = () => open.result.createObjectStore('background')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      const transaction = db.transaction('background', mode)
      const request = run(transaction.objectStore('background'))
      transaction.oncomplete = () => resolve(request.result)
      transaction.onabort = () => reject(transaction.error)
      db.close()
    }
  })
}

function display(photo?: Blob) {
  const previous = $wallpaperUrl.get()
  $wallpaperUrl.set(photo ? URL.createObjectURL(photo) : null)
  if (previous) URL.revokeObjectURL(previous)
}

async function preparePhoto(file: File): Promise<Blob> {
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type)) {
    throw new Error('Unsupported photo format')
  }
  const image = await createImageBitmap(file)
  try {
    // Bound the decoded surface on high-resolution cameras and discard file metadata.
    const scale = Math.min(1, 3840 / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas unavailable')
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('Image encoding failed'))), 'image/webp', 0.92)
    })
  } finally {
    image.close()
  }
}

let revision = 0

export async function chooseWallpaper(file: File | null) {
  if ($wallpaperBusy.get()) return
  $wallpaperBusy.set(true)
  $wallpaperError.set(false)
  revision++
  try {
    if (file) {
      const photo = await preparePhoto(file)
      await access('readwrite', store => store.put(photo, 'photo'))
      display(photo)
    } else {
      await access('readwrite', store => store.clear())
      display()
      $transparency.set(initialTransparency)
    }
  } catch {
    $wallpaperError.set(true)
  } finally {
    $wallpaperBusy.set(false)
  }
}

export function changeTransparency(value: number) {
  $transparency.set(value)
  $wallpaperError.set(false)
  void access('readwrite', store => store.put(value, 'transparency')).catch(() => $wallpaperError.set(true))
}

export function installLocalWallpaper(root: HTMLElement = document.documentElement) {
  const current = ++revision
  root.dataset.artworkDark = 'none'
  root.dataset.artworkLight = 'none'
  const stopPhoto = $wallpaperUrl.subscribe(url => {
    root.toggleAttribute('data-local-wallpaper', Boolean(url))
    if (url) root.style.setProperty('--local-wallpaper', 'url("' + url + '")')
    else root.style.removeProperty('--local-wallpaper')
  })
  const stopSlider = $transparency.subscribe(value => {
    root.style.setProperty('--wallpaper-transparency', value + '%')
  })
  void Promise.all([
    access<Blob | undefined>('readonly', store => store.get('photo')),
    access<number | undefined>('readonly', store => store.get('transparency'))
  ])
    .then(([photo, transparency]) => {
      if (current !== revision) return
      $transparency.set(transparency ?? initialTransparency)
      display(photo)
    })
    .catch(() => $wallpaperError.set(true))
  return () => {
    revision++
    stopPhoto()
    stopSlider()
  }
}
