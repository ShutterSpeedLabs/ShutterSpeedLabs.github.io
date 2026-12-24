/** The first letters of the gene for a part of human haemoglobin, followed by a stop sign. Coding strand of the DNA. */
export const GENE = 'ATGGTGCATCTGACTCCTGAGGAGTAA'
export type Base = 'A' | 'T' | 'G' | 'C'

/** The genetic code, for codons in the order T, C, A, G. A star means stop. */
const CODE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG'
const ORDER = 'TCAG'

/** Amino acids: short name and full name, English and Hindi. */
export const AMINO: Record<string, [string, string, string, string]> = {
  A: ['Ala', 'ऐला', 'Alanine', 'ऐलानिन'], R: ['Arg', 'आर्ज', 'Arginine', 'आर्जिनिन'], N: ['Asn', 'ऐस्न', 'Asparagine', 'ऐस्पैराजिन'], D: ['Asp', 'ऐस्प', 'Aspartic acid', 'ऐस्पार्टिक अम्ल'],
  C: ['Cys', 'सिस', 'Cysteine', 'सिस्टीन'], Q: ['Gln', 'ग्लन', 'Glutamine', 'ग्लूटामिन'], E: ['Glu', 'ग्लू', 'Glutamic acid', 'ग्लूटामिक अम्ल'], G: ['Gly', 'ग्लाइ', 'Glycine', 'ग्लाइसिन'],
  H: ['His', 'हिस', 'Histidine', 'हिस्टिडिन'], I: ['Ile', 'आइल', 'Isoleucine', 'आइसोल्यूसिन'], L: ['Leu', 'ल्यू', 'Leucine', 'ल्यूसिन'], K: ['Lys', 'लाइ', 'Lysine', 'लाइसिन'],
  M: ['Met', 'मेट', 'Methionine', 'मेथियोनिन'], F: ['Phe', 'फ़ेन', 'Phenylalanine', 'फ़ेनिलऐलानिन'], P: ['Pro', 'प्रो', 'Proline', 'प्रोलिन'], S: ['Ser', 'सेर', 'Serine', 'सेरिन'],
  T: ['Thr', 'थ्र', 'Threonine', 'थ्रिओनिन'], W: ['Trp', 'ट्रिप', 'Tryptophan', 'ट्रिप्टोफ़ैन'], Y: ['Tyr', 'टाइर', 'Tyrosine', 'टाइरोसिन'], V: ['Val', 'वैल', 'Valine', 'वैलिन'],
}

export const partner = (base: string): string => ({ A: 'T', T: 'A', G: 'C', C: 'G' })[base]!
/** The copy in RNA has U in place of T. */
export const copy = (dna: string): string => dna.replace(/T/g, 'U')
export const mutate = (dna: string, place: number, base: Base): string => dna.slice(0, place - 1) + base + dna.slice(place)

export function aminoAcid(codon: string): string {
  const [a, b, c] = [...codon.replace(/U/g, 'T')].map((letter) => ORDER.indexOf(letter))
  return CODE[a * 16 + b * 4 + c]
}

/** Amino acids up to the first stop sign. */
export function translate(dna: string): string {
  let out = ''
  for (let i = 0; i + 3 <= dna.length; i += 3) {
    const next = aminoAcid(dna.slice(i, i + 3))
    if (next === '*') break
    out += next
  }
  return out
}

export type Effect = 'none' | 'silent' | 'changed' | 'shorter' | 'longer' | 'lost'
export function effect(dna: string): Effect {
  if (dna === GENE) return 'none'
  const [before, after] = [translate(GENE), translate(dna)]
  if (!dna.startsWith('ATG')) return 'lost'
  if (after === before) return 'silent'
  return after.length < before.length ? 'shorter' : after.length > before.length ? 'longer' : 'changed'
}
