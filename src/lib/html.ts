const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

/** Makes text typed by people, or arriving in a link, safe to put into HTML. */
export const esc = (text: string) => text.replace(/[&<>"']/g, (char) => ENTITIES[char])
