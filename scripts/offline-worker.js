/* global self, caches, fetch, Response, URL, setTimeout */
/**
 * Keeps the whole site in the browser, so that it works without internet.
 * scripts/build-offline.mjs fills in the two values below and writes the result to dist/sw.js.
 */
const VERSION = '__VERSION__'
/** Every file of this version, with a short code that changes when its content does. */
const FILES = {} /* __FILES__ */

const PREFIX = 'kautuhal-'
const CACHE = PREFIX + VERSION
/** Not a real page: inside each cache it remembers which versions of the files are there. */
const LIST = '/__files'
/** How long to wait for a fresh page before showing the saved one. */
const PATIENCE = 2500

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('message', (event) => {
  if (event.data !== 'save') return
  event.waitUntil(save().then((complete) => event.source?.postMessage({ complete })))
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  const path = tidy(url.pathname)
  // Pages come fresh when they can, everything they load comes from the saved copy.
  if (request.mode === 'navigate' || path === '/theme.js') event.respondWith(fresh(request, path))
  else if (path in FILES || path.startsWith('/assets/')) event.respondWith(find(path).then((copy) => copy ?? fetch(request)))
})

/** "/sims/shapes" and "/sims/shapes/index.html" are the page "/sims/shapes/". */
function tidy(pathname) {
  const path = pathname.replace(/\/index\.html$/, '/')
  return path.endsWith('/') || /\.\w+$/.test(path) ? path : `${path}/`
}

const options = { ignoreVary: true }

/** This version's copy, or an older one while this version is still being saved. */
async function find(path) {
  const cache = await caches.open(CACHE)
  return (await cache.match(path, options)) ?? caches.match(path, options)
}

async function fresh(request, path) {
  const copy = await find(path)
  if (!copy) return fetch(request).catch(offline)
  // On a weak connection the saved page beats a long wait.
  const network = fetch(request).then((response) => (response.status >= 500 ? copy : response))
  return Promise.race([network.catch(() => copy), new Promise((done) => setTimeout(done, PATIENCE, copy))])
}

const offline = () =>
  new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Kautuhal</title>
<body style="font:18px system-ui,sans-serif;display:grid;place-items:center;min-height:90vh;text-align:center;padding:24px">
<div><h1>No internet</h1><p>This page is not saved on this device yet. Open it once while you are online.</p>
<h2 lang="hi">इंटरनेट नहीं है</h2><p lang="hi">यह पेज अभी इस डिवाइस पर सहेजा नहीं गया है। इसे एक बार इंटरनेट के साथ खोलें।</p>
<p><a href="/">Kautuhal</a></p></div>`,
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  )

let saving = null
/** Downloads what is still missing. If the connection drops, the next visit goes on from there. */
const save = () => (saving ??= fill().finally(() => (saving = null)))

async function fill() {
  const cache = await caches.open(CACHE)
  await cache.put(LIST, new Response(JSON.stringify(FILES)))
  const have = new Set((await cache.keys()).map((request) => new URL(request.url).pathname))
  const missing = Object.keys(FILES).filter((path) => !have.has(path))
  const older = await olderCaches()

  const isPage = (path) => path.endsWith('/')
  // Pages come last, and only if all else is there: a saved page must find its scripts.
  for (const group of [missing.filter((path) => !isPage(path)), missing.filter(isPage)]) {
    let failed = false
    const next = async () => {
      for (let path; !failed && (path = group.shift()); ) {
        try {
          const response = (await unchanged(path, older)) ?? (await fetch(path, { cache: 'no-cache' }))
          if (!response.ok || response.redirected) throw new Error(path)
          await cache.put(path, response)
        } catch {
          failed = true
        }
      }
    }
    await Promise.all([next(), next(), next(), next()])
    if (failed) return false
  }
  await Promise.all(older.map(({ name }) => caches.delete(name)))
  return true
}

async function olderCaches() {
  const names = (await caches.keys()).filter((name) => name.startsWith(PREFIX) && name !== CACHE)
  return Promise.all(
    names.map(async (name) => {
      const cache = await caches.open(name)
      return { name, cache, files: await (await cache.match(LIST))?.json() }
    }),
  )
}

/** The copy an older version already has, if the file is the same. Updates then download very little. */
async function unchanged(path, older) {
  for (const { cache, files } of older) {
    if (files?.[path] !== FILES[path]) continue
    const copy = await cache.match(path, options)
    if (copy) return copy
  }
  return undefined
}
