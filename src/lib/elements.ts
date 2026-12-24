import { L } from './i18n'

const HINDI: Record<string, string> = {
  H: 'हाइड्रोजन', He: 'हीलियम', Li: 'लिथियम', Be: 'बेरिलियम', B: 'बोरॉन', C: 'कार्बन', N: 'नाइट्रोजन',
  O: 'ऑक्सीजन', F: 'फ्लोरीन', Ne: 'नियॉन', Na: 'सोडियम', Mg: 'मैग्नीशियम', Al: 'एल्युमिनियम', Si: 'सिलिकॉन',
  P: 'फॉस्फोरस', S: 'सल्फर', Cl: 'क्लोरीन', Ar: 'आर्गन', K: 'पोटैशियम', Ca: 'कैल्शियम',
}

export const elementName = (element: { symbol: string; name: string }) => L(element.name, HINDI[element.symbol])
