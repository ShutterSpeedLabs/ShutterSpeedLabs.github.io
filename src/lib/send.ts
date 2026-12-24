import { L } from './i18n'

export const shareButtons = () => `
  <div class="send">
    <button type="button" class="primary" data-send="copy">${L('Copy link', 'लिंक कॉपी करें')}</button>
    <button type="button" data-send="whatsapp">WhatsApp</button>
    <button type="button" data-send="share" hidden>${L('Share…', 'साझा करें…')}</button>
    <span role="status"></span>
  </div>`

/** Makes the buttons from shareButtons() send whatever message() gives at that moment. */
export function bindShare(root: HTMLElement, message: () => { text: string; url: string } | null): void {
  const note = root.querySelector<HTMLElement>('.send [role=status]')!
  const share = root.querySelector<HTMLButtonElement>('[data-send=share]')!
  share.hidden = !navigator.share
  root.querySelector('.send')!.addEventListener('click', async (event) => {
    const how = (event.target as HTMLElement).dataset.send
    const send = how && message()
    if (!send) return
    if (how === 'whatsapp') {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${send.text}\n${send.url}`)}`, '_blank', 'noopener')
    } else if (how === 'share') {
      // Closing the share sheet rejects; there is nothing to report.
      await navigator.share(send).catch(() => {})
    } else {
      try {
        await navigator.clipboard.writeText(send.url)
        note.textContent = L('Link copied.', 'लिंक कॉपी हुआ।')
      } catch {
        prompt(L('Copy this link:', 'यह लिंक कॉपी करें:'), send.url)
      }
    }
  })
}
