import { L } from './i18n'

/** Saves the whole site in the browser after the page has loaded. See scripts/offline-worker.js. */
export function saveForOffline(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const { serviceWorker } = navigator
  serviceWorker.addEventListener('message', (event: MessageEvent<{ complete?: boolean }>) => {
    if (!event.data.complete) return
    document.documentElement.dataset.offline = 'ready'
    for (const el of document.querySelectorAll('.offline-state')) {
      el.textContent = L('✓ Saved: works without internet', '✓ सहेजा गया: बिना इंटरनेट भी चलता है')
    }
  })

  // Someone who asked their browser to save data should not get the whole site at once.
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } }
  const save = (worker: ServiceWorker | null) => {
    if (!connection?.saveData) worker?.postMessage('save')
  }
  // A new version of the site brings a new worker, which takes over while the page is open.
  serviceWorker.addEventListener('controllerchange', () => save(serviceWorker.controller))
  const start = async () => {
    await serviceWorker.register('/sw.js')
    save((await serviceWorker.ready).active)
  }
  // First let the page itself finish loading.
  const later = () => setTimeout(() => void start().catch(() => {}), 1500)
  if (document.readyState === 'complete') later()
  else addEventListener('load', later, { once: true })
}
