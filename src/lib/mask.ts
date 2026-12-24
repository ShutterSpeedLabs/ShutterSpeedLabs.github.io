/**
 * Puts "?" in place of results in a text of the picture. Plain numbers, as on an axis, stay,
 * and so do the settings the class can see on the controls, and factors such as the 2 in 2πr.
 */
export function maskValues(text: string, settings: number[]): string {
  const hide = (part: string) =>
    part.replace(/[-−+]?\d[\d.,]*(?:×10[⁰¹²³⁴⁵⁶⁷⁸⁹]+)?(?![\d\p{L}])/gu, (number) =>
      settings.includes(Number(number.replace('−', '-').replace(/[.,]$/, ''))) ? number : '?',
    )
  const sign = text.search(/[=≈]/)
  if (sign >= 0) return text.slice(0, sign + 1) + hide(text.slice(sign + 1))
  return /\d\.\d|\d\s*%/.test(text) && !/^[-−]?[\d.]+$/.test(text) ? hide(text) : text
}
