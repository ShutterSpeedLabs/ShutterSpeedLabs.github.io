import { getLocale, L, setLocale, t, type Locale } from './i18n'
import { saveForOffline } from './offline'
import { toggleTheme } from './theme'

const icon = (path: string) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`

export const ICONS = {
  menu: icon('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  sun: icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  moon: icon('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>'),
  share: icon('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/>'),
  expand: icon('<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>'),
}

type Section = 'home' | 'browse' | 'engineering' | 'learn' | 'progress' | 'teachers'

/** The header every page shares. Call bindHeader() once it is in the document. */
export function headerHtml(current?: Section): string {
  const link = (section: Section, href: string, label: string) =>
    `<a href="${href}"${section === current ? ' aria-current="page"' : ''}>${label}</a>`
  return `
    <header class="site-header">
      <a class="brand" href="/">
        <img class="brand-owl" src="/owl.svg" alt="" width="30" height="30" />
        <span>Kautuhal</span>
      </a>
      <nav class="top-nav" id="site-nav" aria-label="${L('Main', 'मुख्य')}">
        ${link('home', '/', t('home.simulations'))}
        ${link('browse', '/browse/', t('browse.title'))}
        ${link('engineering', '/subject/engineering/', t('home.engineering'))}
        ${link('learn', '/learn/', L('My class', 'मेरी कक्षा'))}
        ${link('progress', '/progress/', L('My progress', 'मेरी प्रगति'))}
        ${link('teachers', '/teachers/', t('home.teacherMaterials'))}
      </nav>
      <div class="header-tools">
        <select id="lang-select" aria-label="${t('shell.language')}">
          <option value="en">English</option>
          <option value="hi">हिन्दी</option>
        </select>
        <button type="button" class="icon-btn" id="theme-toggle" aria-label="${L('Switch between light and dark', 'हल्का या गहरा रंग चुनें')}">
          <span class="when-dark">${ICONS.sun}</span><span class="when-light">${ICONS.moon}</span>
        </button>
        <button type="button" class="icon-btn menu-btn" id="menu-toggle" aria-expanded="false" aria-controls="site-nav" aria-label="${L('Menu', 'मेनू')}">${ICONS.menu}</button>
      </div>
    </header>`
}

export function bindHeader(): void {
  document.documentElement.lang = getLocale()
  saveForOffline()

  const lang = document.querySelector<HTMLSelectElement>('#lang-select')!
  lang.value = getLocale()
  lang.addEventListener('change', () => {
    setLocale(lang.value as Locale)
    // A shared link can carry its own language, which would undo the choice just made.
    const url = new URL(location.href)
    if (url.searchParams.has('lang')) {
      url.searchParams.delete('lang')
      location.replace(url)
    } else location.reload()
  })

  document.querySelector('#theme-toggle')!.addEventListener('click', toggleTheme)

  const nav = document.querySelector<HTMLElement>('#site-nav')!
  const menu = document.querySelector<HTMLButtonElement>('#menu-toggle')!
  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', String(nav.classList.toggle('open')))
  })
}
