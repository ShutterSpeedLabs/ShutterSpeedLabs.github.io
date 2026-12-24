/** On-screen practice: questions from the worksheets, with options to choose from. */
export interface QuizItem {
  /** Which worksheet question this is, counted from 0. Its answer is shown as the explanation. */
  q: number
  /** The right option comes first; the page shuffles them. */
  en: string[]
  /** Only where the options have words to translate. */
  hi?: string[]
  /** Settings that make the simulation show the answer. */
  show?: string
}

export const quiz: Record<string, QuizItem[]> = {
  'function-transformer': [
    {
      q: 0,
      en: ['Moves it up 3', 'Moves it down 3', 'Moves it right 3', 'Makes it 3 times taller'],
      hi: ['3 ऊपर ले जाता है', '3 नीचे ले जाता है', '3 दाईं ओर ले जाता है', '3 गुना ऊँचा करता है'],
    },
    {
      q: 2,
      en: ['(3, −2)', '(−3, −2)', '(−2, 3)', '(3, 2)'],
    },
    {
      q: 3,
      en: ['Every point is reached at half the x', 'Every height is halved', 'The graph moves 2 to the left', 'It gets wider, not narrower'],
      hi: ['हर बिंदु आधे x पर मिल जाता है', 'हर ऊँचाई आधी हो जाती है', 'ग्राफ़ 2 बाईं ओर जाता है', 'वह चौड़ा होता है, सँकरा नहीं'],
    },
    {
      q: 4,
      en: ['Flips it over the x-axis', 'Flips it over the y-axis', 'Moves it down 1', 'Moves it left 1'],
      hi: ['x-अक्ष पर पलटता है', 'y-अक्ष पर पलटता है', '1 नीचे ले जाता है', '1 बाईं ओर ले जाता है'],
    },
    {
      q: 8,
      en: ['(2, 13)', '(6, 5)', '(2, 15)', '(3, 12)'],
    },
  ],
  'unit-circle': [
    {
      q: 0,
      en: ['1', '2', 'π', '360'],
    },
    {
      q: 2,
      en: ['0.5', '0.87', '1', '0.33'],
      show: 'angle=30',
    },
    {
      q: 3,
      en: ['The x-coordinate is negative there', 'The height is negative there', 'The radius is negative there', 'The angle is more than 180°'],
      hi: ['वहाँ x-निर्देशांक ऋणात्मक है', 'वहाँ ऊँचाई ऋणात्मक है', 'वहाँ त्रिज्या ऋणात्मक है', 'कोण 180° से अधिक है'],
    },
    {
      q: 4,
      en: ['3π/2', '2π/3', 'π/2', '3π'],
    },
    {
      q: 6,
      en: ['0.64', '−0.64', '0.77', '0.36'],
      show: 'angle=140',
    },
  ],
  'fractions-lab': [
    {
      q: 0,
      en: ['There are 4 equal parts in the whole', 'We take 4 parts', 'There are 4 wholes', 'The answer is more than 4'],
      hi: ['पूरे में 4 बराबर भाग हैं', 'हम 4 भाग लेते हैं', '4 पूरे हैं', 'उत्तर 4 से अधिक है'],
    },
    {
      q: 2,
      en: ['3/5, because fifths are bigger pieces', '3/8, because 8 is bigger than 5', 'They are equal', 'We cannot tell'],
      hi: ['3/5, क्योंकि पाँचवाँ भाग बड़ा होता है', '3/8, क्योंकि 8, 5 से बड़ा है', 'दोनों बराबर हैं', 'बताया नहीं जा सकता'],
      show: 'denA=5,denB=8,numA=3,numB=3',
    },
    {
      q: 5,
      en: ['2/3', '4/6', '3/4', '1/4'],
    },
    {
      q: 8,
      en: ['7/12', '3/4', '5/12', '1/3'],
    },
    {
      q: 9,
      en: ['3/8', '5/8', '1/2', '4/12'],
    },
  ],
  'area-under-curve': [
    {
      q: 0,
      en: ['0.5', '2', '4', '0.25'],
    },
    {
      q: 2,
      en: ['Too much', 'Too little', 'Exactly right', 'It depends on n'],
      hi: ['अधिक', 'कम', 'बिल्कुल सही', 'यह n पर निर्भर है'],
    },
    {
      q: 5,
      en: ['1.75', '2.75', '3.75', '2.67'],
      show: 'fn=square,rule=left,n=4',
    },
    {
      q: 8,
      en: ['About 4 times smaller', 'About 2 times smaller', 'It stays the same', 'About 8 times smaller'],
      hi: ['लगभग 4 गुना कम', 'लगभग 2 गुना कम', 'वही रहती है', 'लगभग 8 गुना कम'],
    },
    {
      q: 9,
      en: ['8', '12', '6', '24'],
    },
  ],
  'projectile-motion': [
    {
      q: 0,
      en: ['0 m/s', 'The launch speed', '9.8 m/s', 'Its largest value'],
      hi: ['0 m/s', 'प्रारंभिक चाल जितना', '9.8 m/s', 'सबसे अधिक'],
    },
    {
      q: 1,
      en: ['45°', '30°', '60°', '90°'],
    },
    {
      q: 2,
      en: ['40.8 m', '20.4 m', '57.7 m', '10.2 m'],
      show: 'speed=20,angle=45,height=0,gravity=earth',
    },
    {
      q: 3,
      en: ['No sideways force acts on it', 'Gravity pushes it forward', 'It has no weight', 'The ground pulls it along'],
      hi: ['उस पर कोई क्षैतिज बल नहीं लगता', 'गुरुत्व उसे आगे धकेलता है', 'उसका भार नहीं होता', 'ज़मीन उसे आगे खींचती है'],
    },
    {
      q: 8,
      en: ['It becomes 4 times as long', 'It becomes 2 times as long', 'It stays the same', 'It becomes 8 times as long'],
      hi: ['4 गुना हो जाता है', '2 गुना हो जाता है', 'वही रहता है', '8 गुना हो जाता है'],
    },
  ],
  'wave-interference': [
    {
      q: 0,
      en: ['They make a bigger wave', 'They cancel', 'They stop', 'They bounce back'],
      hi: ['बड़ी तरंग बनाते हैं', 'एक-दूसरे को मिटाते हैं', 'रुक जाते हैं', 'वापस लौटते हैं'],
    },
    {
      q: 1,
      en: ['They cancel', 'They make a bigger wave', 'They change colour', 'They speed up'],
      hi: ['एक-दूसरे को मिटाते हैं', 'बड़ी तरंग बनाते हैं', 'रंग बदलते हैं', 'तेज़ हो जाते हैं'],
    },
    {
      q: 4,
      en: ['They spread farther apart', 'They move closer together', 'They disappear', 'Nothing changes'],
      hi: ['वे और दूर फैलती हैं', 'वे पास आ जाती हैं', 'वे मिट जाती हैं', 'कुछ नहीं बदलता'],
    },
    {
      q: 6,
      en: ['Dark', 'Bright', 'Half bright', 'It cannot be known'],
      hi: ['अँधेरा', 'चमकीला', 'आधा चमकीला', 'पता नहीं चल सकता'],
    },
    {
      q: 8,
      en: ['5', '3', '2', '6'],
      show: 'separation=3,wavelength=1.2',
    },
  ],
  'circuit-builder': [
    {
      q: 0,
      en: ['0.5 A', '2 A', '72 A', '6 A'],
    },
    {
      q: 1,
      en: ['20 Ω', '5 Ω', '10 Ω', '100 Ω'],
      show: 'mode=series,r1=10,r2=10',
    },
    {
      q: 2,
      en: ['5 Ω', '20 Ω', '10 Ω', '0.2 Ω'],
      show: 'mode=parallel,r1=10,r2=10',
    },
    {
      q: 4,
      en: ['The current', 'The voltage across each part', 'The resistance of each part', 'The power of each part'],
      hi: ['धारा', 'हर भाग का विभवांतर', 'हर भाग का प्रतिरोध', 'हर भाग की शक्ति'],
    },
    {
      q: 6,
      en: ['4.5 A', '1 A', '3 A', '12 A'],
      show: 'mode=parallel,voltage=12,r1=4,r2=8',
    },
  ],
  'force-ramp': [
    {
      q: 1,
      en: ['49 N', '5 N', '14.8 N', '0.5 N'],
    },
    {
      q: 2,
      en: ['It gets smaller', 'It gets larger', 'It stays the same', 'It becomes the weight'],
      hi: ['वह घटता है', 'वह बढ़ता है', 'वह वही रहता है', 'वह भार के बराबर हो जाता है'],
    },
    {
      q: 5,
      en: ['4.9 m/s²', '9.8 m/s²', '8.5 m/s²', '19.6 m/s²'],
      show: 'angle=30,mass=4,friction=0,applied=0',
    },
    {
      q: 6,
      en: ['No, the mass does not matter', 'Yes, it always does', 'Only on steep ramps', 'No, it is slower'],
      hi: ['नहीं, द्रव्यमान का असर नहीं', 'हाँ, हमेशा', 'केवल खड़े तल पर', 'नहीं, वह धीमा होता है'],
    },
    {
      q: 9,
      en: ['19.6 N', '39.2 N', '33.9 N', '9.8 N'],
    },
  ],
  'balance-equations': [
    {
      q: 0,
      en: ['x = 5', 'x = 13', 'x = 4', 'x = 9'],
      show: 'a=1,b=4,c=9,x=5',
    },
    {
      q: 1,
      en: ['Take 3 from both sides', 'Add 3 to both sides', 'Take 2 from both sides', 'Divide only the left side by 2'],
      hi: ['दोनों पक्षों से 3 घटाएँ', 'दोनों पक्षों में 3 जोड़ें', 'दोनों पक्षों से 2 घटाएँ', 'केवल बाएँ पक्ष को 2 से भाग दें'],
    },
    {
      q: 5,
      en: ['x = 4', 'x = 12', 'x = 5', 'x = 9'],
      show: 'a=3,b=2,c=14,x=4',
    },
    {
      q: 7,
      en: ['x = 2.5', 'x = 5', 'x = 5.5', 'x = 2'],
    },
    {
      q: 8,
      en: ['6', '7', '9', '5'],
      show: 'a=2,b=3,c=15,x=6',
    },
  ],
  'coordinate-plane': [
    {
      q: 0,
      en: ['(0, 2)', '(2, 0)', '(0, 1)', '(1, 2)'],
    },
    {
      q: 2,
      en: ['Down from left to right', 'Up from left to right', 'Straight across', 'Straight up'],
      hi: ['बाएँ से दाएँ नीचे', 'बाएँ से दाएँ ऊपर', 'सीधी आड़ी', 'सीधी खड़ी'],
    },
    {
      q: 5,
      en: ['3', '1/3', '6', '2'],
    },
    {
      q: 6,
      en: ['y = 2x − 3', 'y = −3x + 2', 'y = 2x + 3', 'y = 3x − 2'],
    },
    {
      q: 9,
      en: ['(1, 3)', '(3, 1)', '(2, 4)', '(0, 2)'],
      show: 'm=-1,b=4,px=1',
    },
  ],
  'quadratic-explorer': [
    {
      q: 0,
      en: ['−4', '4', '2', '0'],
    },
    {
      q: 2,
      en: ['(0, 3)', '(3, 0)', '(0, −3)', '(1, 3)'],
      show: 'a=1,b=0,c=3',
    },
    {
      q: 5,
      en: ['2 and 3', '−2 and −3', '1 and 6', '5 and 6'],
      hi: ['2 और 3', '−2 और −3', '1 और 6', '5 और 6'],
      show: 'a=1,b=-5,c=6',
    },
    {
      q: 7,
      en: ['(2, −3)', '(−2, 13)', '(4, 1)', '(2, 1)'],
      show: 'a=1,b=-4,c=1',
    },
    {
      q: 8,
      en: ['4', '−4', '16', '2'],
      show: 'a=1,b=4,c=4',
    },
  ],
  'ratio-percent': [
    {
      q: 1,
      en: ['1/4 and 0.25', '1/25 and 0.25', '2/5 and 2.5', '1/4 and 0.4'],
      hi: ['1/4 और 0.25', '1/25 और 0.25', '2/5 और 2.5', '1/4 और 0.4'],
    },
    {
      q: 2,
      en: ['8', '10', '70', '0.8'],
      show: 'percent=10,total=80',
    },
    {
      q: 5,
      en: ['21', '25', '35', '2.1'],
      show: 'percent=35,total=60',
    },
    {
      q: 6,
      en: ['30%', '12%', '28%', '40%'],
      show: 'percent=30,total=40',
    },
    {
      q: 9,
      en: ['No, it ends 4% lower', 'Yes, it is the same', 'No, it ends 4% higher', 'No, it ends 20% lower'],
      hi: ['नहीं, 4% कम रहता है', 'हाँ, वही रहता है', 'नहीं, 4% अधिक रहता है', 'नहीं, 20% कम रहता है'],
    },
  ],
  'circle-pi': [
    {
      q: 0,
      en: ['8', '4', '16', '2'],
    },
    {
      q: 1,
      en: ['Circumference ÷ diameter', 'Circumference ÷ radius', 'Area ÷ diameter', 'Diameter ÷ circumference'],
      hi: ['परिधि ÷ व्यास', 'परिधि ÷ त्रिज्या', 'क्षेत्रफल ÷ व्यास', 'व्यास ÷ परिधि'],
    },
    {
      q: 2,
      en: ['31.4', '15.7', '78.5', '62.8'],
    },
    {
      q: 8,
      en: ['2 times, and 4 times', '2 times, and 2 times', '4 times, and 2 times', '4 times, and 4 times'],
      hi: ['2 गुना, और 4 गुना', '2 गुना, और 2 गुना', '4 गुना, और 2 गुना', '4 गुना, और 4 गुना'],
    },
    {
      q: 9,
      en: ['220 cm', '110 cm', '440 cm', '3850 cm'],
    },
  ],
  'derivative-visualizer': [
    {
      q: 0,
      en: ['2x', 'x', 'x²/2', '2'],
    },
    {
      q: 1,
      en: ['6', '9', '3', '2'],
      show: 'fn=square,a=3',
    },
    {
      q: 5,
      en: ['3', '1', '4', '2'],
      show: 'fn=square,a=1,h=1',
    },
    {
      q: 7,
      en: ['3', '−3', '−1', '1'],
      show: 'fn=cube,a=-1',
    },
    {
      q: 9,
      en: ['y = 4x − 4', 'y = 4x + 4', 'y = 2x', 'y = 4x − 8'],
    },
  ],
  'geometry-transformations': [
    {
      q: 1,
      en: ['(1, 1)', '(−7, −3)', '(1, −3)', '(7, 3)'],
      show: 'dx=4,dy=2',
    },
    {
      q: 2,
      en: ['Makes it twice as long', 'Makes it half as long', 'Adds 2 to it', 'Makes it 4 times as long'],
      hi: ['दोगुना लंबा करता है', 'आधा करता है', 'उसमें 2 जोड़ता है', '4 गुना लंबा करता है'],
    },
    {
      q: 5,
      en: ['(−1, −2)', '(1, 2)', '(2, −1)', '(1, −2)'],
    },
    {
      q: 6,
      en: ['(1, −3)', '(−1, 3)', '(3, 1)', '(−1, −3)'],
      show: 'angle=90',
    },
    {
      q: 9,
      en: ['24', '12', '8', '36'],
    },
  ],
  'probability-lab': [
    {
      q: 1,
      en: ['9', '8', '7', '16'],
    },
    {
      q: 2,
      en: ['Near bin 4, the middle', 'Near bin 0', 'Near bin 8', 'The same number in every bin'],
      hi: ['बीच के बिन 4 के पास', 'बिन 0 के पास', 'बिन 8 के पास', 'हर बिन में बराबर'],
      show: 'rows=8,p=0.5',
    },
    {
      q: 6,
      en: ['0.375', '0.5', '0.25', '0.2'],
    },
    {
      q: 7,
      en: ['With few balls, chance shows more', 'The pegs move', 'p changes with time', 'The first balls are lighter'],
      hi: ['कम गेंदों में संयोग अधिक दिखता है', 'खूँटियाँ हिलती हैं', 'p समय के साथ बदलता है', 'पहली गेंदें हल्की होती हैं'],
    },
    {
      q: 8,
      en: ['3', '4', '6', '2.5'],
      show: 'rows=12,p=0.25',
    },
  ],
  'data-distributions': [
    {
      q: 0,
      en: ['9.4', '7', '15', '47'],
      show: 'v1=3,v2=7,v3=7,v4=12,v5=18',
    },
    {
      q: 1,
      en: ['7', '9.4', '12', '3'],
    },
    {
      q: 2,
      en: ['15', '18', '21', '9.4'],
      show: 'v1=3',
    },
    {
      q: 6,
      en: ['12', '8', '10', '7'],
      show: 'v1=4,v2=6,v3=8,v4=10,v5=12',
    },
    {
      q: 9,
      en: ['The mean rises by 2; the spread stays', 'Both rise by 2', 'Both stay the same', 'The mean stays; the spread rises by 2'],
      hi: ['माध्य 2 बढ़ता है; फैलाव वही रहता है', 'दोनों 2 बढ़ते हैं', 'दोनों वही रहते हैं', 'माध्य वही; फैलाव 2 बढ़ता है'],
    },
  ],
  'optics-bench': [
    {
      q: 0,
      en: ['Converging', 'Diverging', 'Flat glass', 'A mirror'],
      hi: ['अभिसारी', 'अपसारी', 'समतल काँच', 'दर्पण'],
    },
    {
      q: 1,
      en: ['30 cm away, on the other side', '15 cm away, on the other side', '30 cm away, on the same side', 'No image forms'],
      hi: ['दूसरी ओर, 30 cm पर', 'दूसरी ओर, 15 cm पर', 'उसी ओर, 30 cm पर', 'प्रतिबिंब नहीं बनता'],
      show: 'f=15,d0=30',
    },
    {
      q: 4,
      en: ['Same size and inverted', 'Same size and upright', 'Half the size', 'Twice the size and inverted'],
      hi: ['समान आकार और उल्टा', 'समान आकार और सीधा', 'आधा आकार', 'दोगुना आकार और उल्टा'],
    },
    {
      q: 7,
      en: ['At 2f', 'At f', 'Between f and the lens', 'Very far away'],
      hi: ['2f पर', 'f पर', 'f और लेंस के बीच', 'बहुत दूर'],
    },
    {
      q: 9,
      en: ['Smaller than f', 'Larger than f', 'Exactly 2f', 'Exactly f'],
      hi: ['f से कम', 'f से अधिक', 'ठीक 2f', 'ठीक f'],
    },
  ],
  'energy-skate-park': [
    {
      q: 0,
      en: ['Only potential energy', 'Only kinetic energy', 'Half of each', 'None at all'],
      hi: ['केवल स्थितिज ऊर्जा', 'केवल गतिज ऊर्जा', 'दोनों आधी-आधी', 'कोई ऊर्जा नहीं'],
    },
    {
      q: 2,
      en: ['To the same height as the start', 'Half as high', 'Higher than the start', 'It stops at the bottom'],
      hi: ['शुरुआत जितनी ऊँचाई तक', 'आधी ऊँचाई तक', 'शुरुआत से ऊँचा', 'वह नीचे रुक जाता है'],
    },
    {
      q: 3,
      en: ['At the lowest point', 'At the highest point', 'Halfway down', 'It never changes'],
      hi: ['सबसे निचले बिंदु पर', 'सबसे ऊँचे बिंदु पर', 'आधे रास्ते पर', 'गति कभी नहीं बदलती'],
    },
    {
      q: 5,
      en: ['2450 J', '250 J', '490 J', '1225 J'],
    },
    {
      q: 9,
      en: ['650 J', '1800 J', '4250 J', '2450 J'],
    },
  ],
  'collisions-lab': [
    {
      q: 0,
      en: ['8 kg·m/s', '6 kg·m/s', '2 kg·m/s', '16 kg·m/s'],
    },
    {
      q: 1,
      en: ['It moves to the left', 'It is slowing down', 'It is standing still', 'It has no momentum'],
      hi: ['वह बाईं ओर चल रही है', 'वह धीमी हो रही है', 'वह स्थिर है', 'उसका संवेग नहीं है'],
    },
    {
      q: 4,
      en: ['No, the total stays the same', 'Yes, in every collision', 'Only when e = 0', 'Only when they are heavy'],
      hi: ['नहीं, कुल संवेग वही रहता है', 'हाँ, हर संघट्ट में', 'केवल e = 0 पर', 'केवल भारी होने पर'],
    },
    {
      q: 5,
      en: ['The first stops, the second goes at 4 m/s', 'Both go at 2 m/s', 'Both stop', 'The first bounces back at 4 m/s'],
      hi: ['पहली रुकती है, दूसरी 4 m/s से चलती है', 'दोनों 2 m/s से चलती हैं', 'दोनों रुक जाती हैं', 'पहली 4 m/s से वापस लौटती है'],
      show: 'm1=2,m2=2,v1=4,v2=0,e=1',
    },
    {
      q: 6,
      en: ['2 m/s', '4 m/s', '0 m/s', '8 m/s'],
      show: 'm1=2,m2=2,v1=4,v2=0,e=0',
    },
  ],
  'pendulum-springs': [
    {
      q: 1,
      en: ['No, the mass does not matter', 'Yes, much more slowly', 'No, it swings faster', 'Only on a long string'],
      hi: ['नहीं, द्रव्यमान का असर नहीं', 'हाँ, बहुत धीरे', 'नहीं, वह तेज़ झूलता है', 'केवल लंबी डोरी पर'],
    },
    {
      q: 2,
      en: ['0.5 Hz', '2 Hz', '1 Hz', '4 Hz'],
    },
    {
      q: 5,
      en: ['2.01 s', '1.00 s', '6.28 s', '9.80 s'],
      show: 'length=1',
    },
    {
      q: 6,
      en: ['4 times', '2 times', '8 times', 'The length does not matter'],
      hi: ['4 गुना', '2 गुना', '8 गुना', 'लंबाई का असर नहीं'],
    },
    {
      q: 8,
      en: ['The spring', 'The pendulum', 'Both', 'Neither'],
      hi: ['स्प्रिंग का', 'लोलक का', 'दोनों का', 'किसी का नहीं'],
    },
  ],
  'sound-harmonics': [
    {
      q: 0,
      en: ['The amplitude', 'The frequency', 'The wavelength', 'The wave speed'],
      hi: ['आयाम', 'आवृत्ति', 'तरंगदैर्ध्य', 'तरंग की चाल'],
    },
    {
      q: 1,
      en: ['10 Hz', '20 Hz', '40 Hz', '80 Hz'],
      show: 'n=1,length=2,speed=40',
    },
    {
      q: 4,
      en: ['4', '3', '2', '6'],
    },
    {
      q: 5,
      en: ['20 Hz and 30 Hz', '11 Hz and 12 Hz', '20 Hz and 40 Hz', '5 Hz and 2.5 Hz'],
      hi: ['20 Hz और 30 Hz', '11 Hz और 12 Hz', '20 Hz और 40 Hz', '5 Hz और 2.5 Hz'],
    },
    {
      q: 8,
      en: ['It goes one octave higher', 'It goes one octave lower', 'It gets louder', 'Nothing changes'],
      hi: ['एक सप्तक ऊपर जाता है', 'एक सप्तक नीचे जाता है', 'वह तेज़ (प्रबल) होता है', 'कुछ नहीं बदलता'],
    },
  ],
  'ph-scale': [
    {
      q: 0,
      en: ['7', '0', '14', '1'],
      show: 'ph=7',
    },
    {
      q: 1,
      en: ['Basic', 'Acidic', 'Neutral', 'It has no pH'],
      hi: ['क्षारीय', 'अम्लीय', 'उदासीन', 'उसका pH नहीं होता'],
    },
    {
      q: 2,
      en: ['Red', 'Blue', 'Green', 'It does not change'],
      hi: ['लाल', 'नीला', 'हरा', 'वह नहीं बदलता'],
      show: 'ph=2',
    },
    {
      q: 5,
      en: ['100 times', '2 times', '20 times', '10 times'],
      hi: ['100 गुना', '2 गुना', '20 गुना', '10 गुना'],
    },
    {
      q: 9,
      en: ['7', '1', '14', '3.5'],
    },
  ],
  'balancing-equations': [
    {
      q: 0,
      en: ['2', '1', '4', '3'],
    },
    {
      q: 1,
      en: ['2H₂ + O₂ → 2H₂O', 'H₂ + O₂ → H₂O₂', 'H₂ + 2O₂ → 2H₂O', '4H₂ + O₂ → 2H₂O'],
    },
    {
      q: 3,
      en: ['No, they are only rearranged', 'Yes, new atoms form', 'Yes, but only in fires', 'No, they all disappear'],
      hi: ['नहीं, वे केवल पुनर्व्यवस्थित होते हैं', 'हाँ, नए परमाणु बनते हैं', 'हाँ, पर केवल आग में', 'नहीं, वे सब मिट जाते हैं'],
    },
    {
      q: 4,
      en: ['1, 2, 1, 2', '1, 1, 1, 1', '2, 1, 2, 1', '1, 2, 2, 1'],
    },
    {
      q: 9,
      en: ['80 g', '48 g', '64 g', '16 g'],
    },
  ],
  'atomic-explorer': [
    {
      q: 0,
      en: ['6', '12', '8', '4'],
      show: 'element=6',
    },
    {
      q: 2,
      en: ['23', '11', '12', '1'],
      show: 'element=11,neutrons=12',
    },
    {
      q: 3,
      en: ['2', '8', '1', '18'],
    },
    {
      q: 5,
      en: ['2, 8, 7', '2, 8, 8', '2, 7, 8', '8, 8, 1'],
      show: 'element=17',
    },
    {
      q: 6,
      en: ['The number of neutrons', 'The number of protons', 'The number of electrons', 'The element'],
      hi: ['न्यूट्रॉनों की संख्या', 'प्रोटॉनों की संख्या', 'इलेक्ट्रॉनों की संख्या', 'तत्व'],
      show: 'element=6,neutrons=8',
    },
  ],
  'periodic-trends': [
    {
      q: 0,
      en: ['Lithium', 'Fluorine', 'They are the same', 'It depends on temperature'],
      hi: ['लिथियम', 'फ्लोरीन', 'दोनों समान हैं', 'यह तापमान पर निर्भर है'],
      show: 'z=3',
    },
    {
      q: 1,
      en: ['8', '2', '18', '10'],
    },
    {
      q: 2,
      en: ['Group 1', 'Group 2', 'Group 11', 'Group 17'],
      hi: ['समूह 1', 'समूह 2', 'समूह 11', 'समूह 17'],
      show: 'z=11',
    },
    {
      q: 3,
      en: ['More protons pull the same shell closer', 'Electrons are lost', 'A new shell is added', 'The nucleus gets smaller'],
      hi: ['अधिक प्रोटॉन उसी कोश को पास खींचते हैं', 'इलेक्ट्रॉन निकल जाते हैं', 'नई कोश जुड़ती है', 'नाभिक छोटा हो जाता है'],
    },
    {
      q: 6,
      en: ['Mg, Na, K', 'Na, Mg, K', 'K, Na, Mg', 'Mg, K, Na'],
      show: 'z=19',
    },
  ],
  'gas-laws': [
    {
      q: 0,
      en: ['300 K', '27 K', '246 K', '327 K'],
    },
    {
      q: 1,
      en: ['It grows', 'It shrinks', 'It stays the same', 'It becomes 0'],
      hi: ['वह बढ़ता है', 'वह घटता है', 'वह वही रहता है', 'वह 0 हो जाता है'],
    },
    {
      q: 3,
      en: ['It halves', 'It doubles', 'It stays the same', 'It becomes a quarter'],
      hi: ['आधा हो जाता है', 'दोगुना हो जाता है', 'वही रहता है', 'एक चौथाई हो जाता है'],
    },
    {
      q: 5,
      en: ['4 L', '9 L', '6 L', '2 L'],
    },
    {
      q: 6,
      en: ['12 L', '8.3 L', '10 L', '36 L'],
    },
  ],
  'titration-lab': [
    {
      q: 0,
      en: ['Colourless', 'Pink', 'Blue', 'Yellow'],
      hi: ['रंगहीन', 'गुलाबी', 'नीला', 'पीला'],
      show: 'acidVol=25,baseVol=0',
    },
    {
      q: 2,
      en: ['25 mL', '50 mL', '12.5 mL', '2.5 mL'],
      show: 'acidVol=25,baseVol=25',
    },
    {
      q: 3,
      en: ['7', '1', '14', '0'],
    },
    {
      q: 5,
      en: ['1', '7', '0.1', '13'],
      show: 'acidVol=25,baseVol=0',
    },
    {
      q: 7,
      en: ['0.15 M', '0.1 M', '0.067 M', '3 M'],
    },
  ],
  'solutions-concentration': [
    {
      q: 0,
      en: ['Moles of solute per litre of solution', 'Grams of water per litre', 'Litres of solute per mole', 'The mass of the solution'],
      hi: ['प्रति लीटर विलयन में विलेय के मोल', 'प्रति लीटर जल के ग्राम', 'प्रति मोल विलेय के लीटर', 'विलयन का द्रव्यमान'],
    },
    {
      q: 1,
      en: ['Solute: salt. Solvent: water', 'Solute: water. Solvent: salt', 'Both are solutes', 'Both are solvents'],
      hi: ['विलेय: नमक, विलायक: जल', 'विलेय: जल, विलायक: नमक', 'दोनों विलेय हैं', 'दोनों विलायक हैं'],
    },
    {
      q: 3,
      en: ['2 mol/L', '0.5 mol/L', '500 mol/L', '1 mol/L'],
    },
    {
      q: 5,
      en: ['0.25 mol/L', '45 mol/L', '0.5 mol/L', '1 mol/L'],
      show: 'solute=glucose,mass=90,volume=2',
    },
    {
      q: 7,
      en: ['0.4 mol/L', '10 mol/L', '2 mol/L', '0.2 mol/L'],
    },
  ],
  'electrolysis-water': [
    {
      q: 0,
      en: ['Oxygen', 'Hydrogen', 'Chlorine', 'Steam'],
      hi: ['ऑक्सीजन', 'हाइड्रोजन', 'क्लोरीन', 'भाप'],
    },
    {
      q: 1,
      en: ['10 mL', '20 mL', '40 mL', '5 mL'],
    },
    {
      q: 2,
      en: ['Electrical to chemical', 'Chemical to electrical', 'Light to chemical', 'Heat to electrical'],
      hi: ['विद्युत से रासायनिक', 'रासायनिक से विद्युत', 'प्रकाश से रासायनिक', 'ऊष्मा से विद्युत'],
    },
    {
      q: 4,
      en: ['Each water molecule has 2 H and 1 O', 'Hydrogen is lighter', 'Oxygen dissolves', 'The battery has 2 ends'],
      hi: ['हर जल अणु में 2 H और 1 O होते हैं', 'हाइड्रोजन हल्की है', 'ऑक्सीजन घुल जाती है', 'बैटरी के 2 सिरे होते हैं'],
    },
    {
      q: 9,
      en: ['4 g and 32 g', '12 g and 24 g', '18 g and 18 g', '2 g and 34 g'],
      hi: ['4 g और 32 g', '12 g और 24 g', '18 g और 18 g', '2 g और 34 g'],
    },
  ],
  'carbon-compounds': [
    {
      q: 0,
      en: ['4', '2', '6', '1'],
    },
    {
      q: 1,
      en: ['CH₄', 'C₂H₆', 'CO₂', 'CH₂'],
      show: 'carbons=1',
    },
    {
      q: 2,
      en: ['10', '8', '4', '12'],
      show: 'carbons=4',
    },
    {
      q: 5,
      en: ['Propane', 'Ethane', 'Butane', 'Methane'],
      hi: ['प्रोपेन', 'ईथेन', 'ब्यूटेन', 'मीथेन'],
      show: 'carbons=3',
    },
    {
      q: 6,
      en: ['C₁₀H₂₂', 'C₁₀H₂₀', 'C₁₀H₁₀', 'C₁₀H₄₀'],
    },
  ],
  'mole-concept': [
    {
      q: 0,
      en: ['18 g/mol', '10 g/mol', '16 g/mol', '2 g/mol'],
    },
    {
      q: 1,
      en: ['2 mol', '36 mol', '0.5 mol', '648 mol'],
      show: 'substance=water,mass=36',
    },
    {
      q: 2,
      en: ['44 g/mol', '28 g/mol', '60 g/mol', '32 g/mol'],
      show: 'substance=carbondioxide,mass=44',
    },
    {
      q: 6,
      en: ['45 g', '720 g', '180 g', '4.5 g'],
      show: 'substance=glucose,mass=45',
    },
    {
      q: 7,
      en: ['32 g of O₂', '32 g of CO₂', 'They are equal', 'Neither has any'],
      hi: ['32 g O₂ में', '32 g CO₂ में', 'दोनों में बराबर', 'किसी में नहीं'],
      show: 'substance=carbondioxide,mass=32',
    },
  ],
  'fourier-series': [
    {
      q: 0,
      en: ['A single sine wave', 'A square', 'A straight line', 'A triangle'],
      hi: ['एक साइन तरंग', 'एक वर्ग तरंग', 'एक सीधी रेखा', 'एक त्रिभुज'],
    },
    {
      q: 2,
      en: ['3', '5', '2', '6'],
      show: 'wave=square,n=5',
    },
    {
      q: 3,
      en: ['Only the odd ones', 'Only the even ones', 'All of them', 'Only the first'],
      hi: ['केवल विषम', 'केवल सम', 'सभी', 'केवल पहला'],
    },
    {
      q: 5,
      en: ['0.42', '0.64', '1.27', '3.81'],
    },
    {
      q: 8,
      en: ['50, 150, 250 Hz', '50, 100, 150 Hz', '100, 200, 300 Hz', '50, 25, 12.5 Hz'],
    },
  ],
  'cell-explorer': [
    {
      q: 0,
      en: ['The cell membrane', 'The nucleus', 'The ribosome', 'The vacuole'],
      hi: ['कोशिका झिल्ली', 'केंद्रक', 'राइबोसोम', 'रिक्तिका'],
    },
    {
      q: 1,
      en: ['In the nucleus', 'In the cell wall', 'In the vacuole', 'In the lysosomes'],
      hi: ['केंद्रक में', 'कोशिका भित्ति में', 'रिक्तिका में', 'लाइसोसोम में'],
    },
    {
      q: 2,
      en: ['The ribosomes', 'The mitochondria', 'The cell membrane', 'The chloroplasts'],
      hi: ['राइबोसोम', 'सूत्रकणिका', 'कोशिका झिल्ली', 'हरितलवक'],
    },
    {
      q: 4,
      en: ["It makes ATP, the cell's energy", 'It stores DNA', 'It makes food from light', 'It digests waste'],
      hi: ['वह ATP, कोशिका की ऊर्जा बनाती है', 'वह DNA रखती है', 'वह प्रकाश से भोजन बनाती है', 'वह कचरा पचाती है'],
    },
    {
      q: 7,
      en: ['They get no light', 'They are too young', 'They have no nucleus', 'They are too wet'],
      hi: ['उन्हें प्रकाश नहीं मिलता', 'वे बहुत नई होती हैं', 'उनमें केंद्रक नहीं होता', 'वे बहुत गीली होती हैं'],
    },
  ],
  'solar-system': [
    {
      q: 0,
      en: ['Mercury', 'Venus', 'Earth', 'Mars'],
      hi: ['बुध', 'शुक्र', 'पृथ्वी', 'मंगल'],
    },
    {
      q: 1,
      en: ['1.88 Earth years', '1 Earth year', '0.62 Earth years', '11.86 Earth years'],
      hi: ['1.88 पृथ्वी वर्ष', '1 पृथ्वी वर्ष', '0.62 पृथ्वी वर्ष', '11.86 पृथ्वी वर्ष'],
      show: 'focus=mars',
    },
    {
      q: 5,
      en: ['Slower', 'Faster', 'At the same speed', 'They do not move'],
      hi: ['धीरे', 'तेज़', 'एक ही चाल से', 'वे नहीं चलते'],
    },
    {
      q: 6,
      en: ['8 years', '4 years', '16 years', '64 years'],
      hi: ['8 वर्ष', '4 वर्ष', '16 वर्ष', '64 वर्ष'],
    },
    {
      q: 7,
      en: ['9 AU', '27 AU', '3 AU', '729 AU'],
    },
  ],
  'dna-genetics': [
    {
      q: 1,
      en: ['Tall', 'Short', 'Medium', 'Half tall and half short'],
      hi: ['लंबा', 'बौना', 'मध्यम', 'आधा लंबा, आधा बौना'],
    },
    {
      q: 2,
      en: ['tt', 'Tt', 'TT', 'Both TT and Tt'],
      hi: ['tt', 'Tt', 'TT', 'TT और Tt दोनों'],
    },
    {
      q: 4,
      en: ['3 tall : 1 short', '1 tall : 1 short', 'All tall', '1 tall : 3 short'],
      hi: ['3 लंबे : 1 बौना', '1 लंबा : 1 बौना', 'सभी लंबे', '1 लंबा : 3 बौने'],
    },
    {
      q: 7,
      en: ['About 50', 'About 100', 'About 150', 'None'],
      hi: ['लगभग 50', 'लगभग 100', 'लगभग 150', 'एक भी नहीं'],
    },
    {
      q: 9,
      en: ['Tt and Tt', 'TT and TT', 'TT and Tt', 'TT and tt'],
      hi: ['Tt और Tt', 'TT और TT', 'TT और Tt', 'TT और tt'],
    },
  ],
  'neural-network': [
    {
      q: 0,
      en: ['1', '0', '0.5', '−1.5'],
    },
    {
      q: 1,
      en: ['0', '1', '−0.5', '2'],
    },
    {
      q: 2,
      en: ['3 of the 4 points are correct', '75 points are correct', '1 of the 4 points is correct', 'The weights add up to 75'],
      hi: ['4 में से 3 बिंदु सही हैं', '75 बिंदु सही हैं', '4 में से 1 बिंदु सही है', 'भारों का योग 75 है'],
    },
    {
      q: 3,
      en: ['It needs two lines, one neuron draws one', 'It has too many points', 'The bias is too large', 'It needs a faster computer'],
      hi: ['उसे दो रेखाएँ चाहिए, न्यूरॉन एक खींचता है', 'उसमें बहुत बिंदु हैं', 'बायस बहुत बड़ा है', 'उसे तेज़ कंप्यूटर चाहिए'],
    },
    {
      q: 7,
      en: ['75%', '50%', '100%', '25%'],
      show: 'dataset=xor,w1=1,w2=1,b=-0.5',
    },
  ],
  'sorting-visualizer': [
    {
      q: 1,
      en: ['Two items next to each other', 'The first and the last item', 'Any two items', 'Every item with the middle one'],
      hi: ['अगल-बगल की दो चीज़ें', 'पहली और अंतिम चीज़', 'कोई भी दो चीज़ें', 'हर चीज़ को बीच वाली से'],
    },
    {
      q: 2,
      en: ['10', '5', '25', '20'],
    },
    {
      q: 3,
      en: ['Insertion sort', 'Bubble sort', 'Selection sort', 'They are all the same'],
      hi: ['इंसर्शन सॉर्ट', 'बबल सॉर्ट', 'सिलेक्शन सॉर्ट', 'सब समान हैं'],
    },
    {
      q: 6,
      en: ['45', '10', '100', '90'],
    },
    {
      q: 7,
      en: ['About 4 times', 'About 2 times', 'About 8 times', 'The same number'],
      hi: ['लगभग 4 गुना', 'लगभग 2 गुना', 'लगभग 8 गुना', 'उतनी ही'],
    },
  ],
  'ac-circuits': [
    {
      q: 0,
      en: ['It rises', 'It falls', 'It stays the same', 'It becomes 0'],
      hi: ['वह बढ़ता है', 'वह घटता है', 'वह वही रहता है', 'वह 0 हो जाता है'],
    },
    {
      q: 1,
      en: ['It falls', 'It rises', 'It stays the same', 'It becomes R'],
      hi: ['वह घटता है', 'वह बढ़ता है', 'वह वही रहता है', 'वह R हो जाता है'],
    },
    {
      q: 3,
      en: ['It equals R, its smallest value', 'It becomes 0', 'It is at its largest', 'It equals X_L'],
      hi: ['R के बराबर, सबसे कम', '0 हो जाता है', 'सबसे अधिक होता है', 'X_L के बराबर होता है'],
    },
    {
      q: 5,
      en: ['112.5 Hz', '50 Hz', '225 Hz', '707 Hz'],
      show: 'L=0.2,C=10',
    },
    {
      q: 6,
      en: ['50 Ω', '150 Ω', '70 Ω', '30 Ω'],
    },
  ],
  'rotational-motion': [
    {
      q: 0,
      en: ['The turning effect of a force', 'The speed of turning', 'The weight of a wheel', 'The energy of turning'],
      hi: ['बल का घुमाने वाला प्रभाव', 'घूमने की चाल', 'पहिए का भार', 'घूमने की ऊर्जा'],
    },
    {
      q: 1,
      en: ['1 kg·m²', '2 kg·m²', '4 kg·m²', '0.5 kg·m²'],
      show: 'mass=2,radius=1',
    },
    {
      q: 2,
      en: ['10 rad/s²', '0.1 rad/s²', '5 rad/s²', '20 rad/s²'],
      show: 'mass=2,radius=1,torque=10',
    },
    {
      q: 6,
      en: ['30 rad/s', '3.3 rad/s', '13 rad/s', '90 rad/s'],
    },
    {
      q: 9,
      en: ['The ring', 'The disc', 'They are the same', 'It depends on the colour'],
      hi: ['वलय को', 'चकती को', 'दोनों समान हैं', 'यह रंग पर निर्भर है'],
    },
  ],
  'molecular-viewer': [
    {
      q: 0,
      en: ['Tetrahedral', 'Flat square', 'Linear', 'Bent'],
      hi: ['चतुष्फलकीय', 'समतल वर्ग', 'रेखीय', 'मुड़ा हुआ'],
    },
    {
      q: 1,
      en: ['Linear', 'Bent', 'Tetrahedral', 'Triangular'],
      hi: ['रेखीय', 'मुड़ा हुआ', 'चतुष्फलकीय', 'त्रिकोणीय'],
    },
    {
      q: 2,
      en: ['6', '2', '4', '8'],
      show: 'molecule=ethene',
    },
    {
      q: 3,
      en: ['Two lone pairs push the H atoms closer', 'Oxygen is heavy', 'The H atoms attract each other', 'Gravity pulls them down'],
      hi: ['दो एकाकी युग्म H परमाणुओं को पास धकेलते हैं', 'ऑक्सीजन भारी है', 'H परमाणु एक-दूसरे को खींचते हैं', 'गुरुत्व उन्हें नीचे खींचता है'],
    },
    {
      q: 5,
      en: ['78 g/mol', '18 g/mol', '72 g/mol', '12 g/mol'],
      show: 'molecule=benzene',
    },
  ],
  'ecosystem': [
    {
      q: 0,
      en: ['Fox: predator. Rabbit: prey', 'Rabbit: predator. Fox: prey', 'Both are predators', 'Both are prey'],
      hi: ['लोमड़ी परभक्षी, खरगोश शिकार', 'खरगोश परभक्षी, लोमड़ी शिकार', 'दोनों परभक्षी', 'दोनों शिकार'],
    },
    {
      q: 2,
      en: ['It falls', 'It rises', 'It stays the same', 'It doubles'],
      hi: ['वह घटती है', 'वह बढ़ती है', 'वही रहती है', 'वह दोगुनी होती है'],
    },
    {
      q: 3,
      en: ['Foxes need rabbits, so their peak comes later', 'Foxes are slower runners', 'Rabbits hide from us', 'Foxes sleep in winter'],
      hi: ['लोमड़ियों को खरगोश चाहिए, इसलिए शिखर बाद में आता है', 'लोमड़ियाँ धीमी दौड़ती हैं', 'खरगोश छिप जाते हैं', 'लोमड़ियाँ सर्दी में सोती हैं'],
    },
    {
      q: 5,
      en: ['25', '0.01', '2.5', '250'],
    },
    {
      q: 9,
      en: ['Too many rabbits eat them', 'They get too much light', 'Foxes water them', 'Rabbits stop eating'],
      hi: ['बहुत सारे खरगोश उन्हें खा जाते हैं', 'उन्हें बहुत प्रकाश मिलता है', 'लोमड़ियाँ उन्हें पानी देती हैं', 'खरगोश खाना बंद करते हैं'],
    },
  ],
  'electromagnetic-induction': [
    {
      q: 0,
      en: ['The magnetic flux must change', 'The magnet must stay inside', 'The coil must be cold', 'The magnet must touch the coil'],
      hi: ['चुंबकीय फ्लक्स बदलना चाहिए', 'चुंबक भीतर स्थिर रहे', 'कुंडली ठंडी हो', 'चुंबक कुंडली को छुए'],
    },
    {
      q: 2,
      en: ['0.04 V', '0.01 V', '25 V', '0.4 V'],
    },
    {
      q: 4,
      en: ['The induced current opposes the change', 'The induced current helps the change', 'The induced current is always zero', 'The induced current always flows clockwise'],
      hi: ['प्रेरित धारा परिवर्तन का विरोध करती है', 'प्रेरित धारा परिवर्तन की मदद करती है', 'प्रेरित धारा हमेशा शून्य होती है', 'प्रेरित धारा हमेशा दक्षिणावर्त बहती है'],
    },
    {
      q: 5,
      en: ['2 V', '0.04 V', '50 V', '1 V'],
    },
    {
      q: 7,
      en: ['Peak doubles, pulse is half as long', 'Both double', 'Peak doubles, pulse is the same', 'Nothing changes'],
      hi: ['अधिकतम दोगुना, अवधि आधी', 'दोनों दोगुने', 'अधिकतम दोगुना, अवधि वही', 'कुछ नहीं बदलता'],
    },
  ],
  'half-life': [
    {
      q: 0,
      en: ['The time for half the nuclei to decay', 'The time for all the nuclei to decay', 'Half the age of the sample', 'The time for one nucleus to decay'],
      hi: ['आधे नाभिकों के क्षय का समय', 'सभी नाभिकों के क्षय का समय', 'नमूने की आधी उम्र', 'एक नाभिक के क्षय का समय'],
    },
    {
      q: 1,
      en: ['60', '0', '30', '119'],
      show: 'halfLife=4,time=4',
    },
    {
      q: 3,
      en: ['1/8', '1/3', '1/6', '0'],
    },
    {
      q: 5,
      en: ['50 g', '200 g', '100 g', '0 g'],
    },
    {
      q: 6,
      en: ['4', '2', '6', '16'],
    },
  ],
  'photosynthesis': [
    {
      q: 0,
      en: ['Light, carbon dioxide and water', 'Oxygen and sugar', 'Only water', 'Light and oxygen'],
      hi: ['प्रकाश, कार्बन डाइऑक्साइड और जल', 'ऑक्सीजन और शर्करा', 'केवल जल', 'प्रकाश और ऑक्सीजन'],
    },
    {
      q: 1,
      en: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Hydrogen'],
      hi: ['ऑक्सीजन', 'कार्बन डाइऑक्साइड', 'नाइट्रोजन', 'हाइड्रोजन'],
    },
    {
      q: 2,
      en: ['Negative: only respiration goes on', 'Positive: plants rest in the dark', 'Zero: nothing happens', 'Positive: photosynthesis is faster'],
      hi: ['ऋणात्मक: केवल श्वसन होता है', 'धनात्मक: पौधे अँधेरे में आराम करते हैं', 'शून्य: कुछ नहीं होता', 'धनात्मक: प्रकाश संश्लेषण तेज़ है'],
      show: 'light=0,co2=60',
    },
    {
      q: 5,
      en: ['Yes, all the time', 'No, only at night', 'No, never', 'Only when it rains'],
      hi: ['हाँ, हर समय', 'नहीं, केवल रात में', 'नहीं, कभी नहीं', 'केवल बारिश में'],
    },
    {
      q: 6,
      en: ['CO₂', 'Light', 'Oxygen', 'Nothing'],
      hi: ['CO₂', 'प्रकाश', 'ऑक्सीजन', 'कुछ नहीं'],
    },
  ],
  'photoelectric-effect': [
    {
      q: 0,
      en: ['A packet of light energy', 'A kind of electron', 'A wave in water', 'A piece of metal'],
      hi: ['प्रकाश ऊर्जा का पैकेट', 'एक प्रकार का इलेक्ट्रॉन', 'जल की तरंग', 'धातु का टुकड़ा'],
    },
    {
      q: 1,
      en: ['Sodium', 'Zinc', 'Copper', 'They are all the same'],
      hi: ['सोडियम', 'ज़िंक', 'ताँबा', 'सब समान हैं'],
    },
    {
      q: 3,
      en: ['It changes how many come out, not their energy', 'It has no effect at all', 'It slows the electrons down', 'It changes the metal'],
      hi: ['वह संख्या बदलती है, ऊर्जा नहीं', 'उसका कोई असर नहीं होता', 'वह इलेक्ट्रॉनों को धीमा करती है', 'वह धातु को बदल देती है'],
    },
    {
      q: 5,
      en: ['1.86 eV', '6.42 eV', '2.28 eV', '4.14 eV'],
      show: 'metal=sodium,frequency=10',
    },
    {
      q: 6,
      en: ['No, they have too little energy', 'Yes, all of them', 'Yes, if the light is bright', 'Only in the dark'],
      hi: ['नहीं, उनकी ऊर्जा कम है', 'हाँ, सभी', 'हाँ, यदि प्रकाश तेज़ हो', 'केवल अँधेरे में'],
    },
  ],
  'chemical-equilibrium': [
    {
      q: 0,
      en: ['The reaction goes both ways', 'The reaction is finished', 'Both sides are equal in mass', 'Heat is needed'],
      hi: ['अभिक्रिया दोनों ओर होती है', 'अभिक्रिया पूरी हो गई', 'दोनों पक्षों का द्रव्यमान समान है', 'ऊष्मा चाहिए'],
    },
    {
      q: 1,
      en: ['2', '0.5', '0.18', '0.9'],
      show: 'kf=0.6,kr=0.3',
    },
    {
      q: 4,
      en: ['No, both directions go on at equal rates', 'Yes, completely', 'Only the forward one stops', 'Only the reverse one stops'],
      hi: ['नहीं, दोनों ओर समान दर से चलती है', 'हाँ, पूरी तरह', 'केवल अग्र रुकती है', 'केवल पश्च रुकती है'],
    },
    {
      q: 5,
      en: ['[A] = 2, [B] = 4', '[A] = 4, [B] = 2', '[A] = 3, [B] = 3', '[A] = 0, [B] = 6'],
    },
    {
      q: 6,
      en: ['Forwards, making more B', 'Backwards, making more A', 'It stops', 'It goes in circles'],
      hi: ['अग्र: और B बनती है', 'पश्च: और A बनती है', 'वह रुक जाती है', 'वह गोल घूमती है'],
    },
  ],
  'osmosis': [
    {
      q: 0,
      en: ['Water moving through a membrane', 'Sugar moving through a membrane', 'Air moving into a cell', 'A cell dividing'],
      hi: ['झिल्ली से जल का जाना', 'झिल्ली से शर्करा का जाना', 'कोशिका में हवा का जाना', 'कोशिका का विभाजन'],
    },
    {
      q: 2,
      en: ['It swells', 'It shrinks', 'It stays the same', 'It divides'],
      hi: ['वह फूलती है', 'वह सिकुड़ती है', 'वही रहती है', 'वह विभाजित होती है'],
    },
    {
      q: 3,
      en: ['Out of the cell', 'Into the cell', 'It does not move', 'In circles'],
      hi: ['कोशिका से बाहर', 'कोशिका के भीतर', 'वह नहीं चलता', 'गोल-गोल'],
    },
    {
      q: 4,
      en: ['The cell wall holds it', 'It has no water inside', 'It is smaller', 'It is green'],
      hi: ['कोशिका भित्ति उसे सँभालती है', 'उसमें जल नहीं होता', 'वह छोटी होती है', 'वह हरी होती है'],
    },
    {
      q: 5,
      en: ['It swells and bursts', 'It shrinks', 'Nothing', 'It turns into a plant cell'],
      hi: ['वह फूलकर फट जाती है', 'वह सिकुड़ जाती है', 'कुछ नहीं', 'वह पादप कोशिका बन जाती है'],
    },
  ],
  'logic-gates': [
    {
      q: 0,
      en: ['0', '1', '10', '11'],
      show: 'gate=AND,a=1,b=0',
    },
    {
      q: 1,
      en: ['1', '0', '10', '11'],
      show: 'gate=OR,a=1,b=0',
    },
    {
      q: 3,
      en: ['XOR', 'AND', 'OR', 'NAND'],
    },
    {
      q: 6,
      en: ['3', '11', '2', '1'],
    },
    {
      q: 8,
      en: ['AND', 'OR', 'NOT', 'XOR'],
    },
  ],
  'normal-distribution': [
    {
      q: 0,
      en: ['At x = μ', 'At x = σ', 'At x = 0, always', 'At x = 1.96'],
      hi: ['x = μ पर', 'x = σ पर', 'हमेशा x = 0 पर', 'x = 1.96 पर'],
    },
    {
      q: 2,
      en: ['1.5', '2', '3', '0.67'],
      show: 'mean=1,sd=2,x=4',
    },
    {
      q: 5,
      en: ['68%, 95%, 99.7%', '50%, 75%, 100%', '34%, 68%, 95%', '90%, 95%, 99%'],
    },
    {
      q: 8,
      en: ['2.3%', '5%', '20%', '16%'],
      show: 'mean=0,sd=1,x=2',
    },
    {
      q: 9,
      en: ['No', 'Yes', 'Only for large samples', 'Only if μ = 0'],
      hi: ['नहीं', 'हाँ', 'केवल बड़े नमूनों में', 'केवल μ = 0 होने पर'],
    },
  ],
  'vectors-matrices': [
    {
      q: 0,
      en: ['Leaves it unchanged', 'Flips it over', 'Makes it disappear', 'Doubles its size'],
      hi: ['उसे वैसा ही रखता है', 'उसे पलटता है', 'उसे मिटा देता है', 'उसे दोगुना करता है'],
    },
    {
      q: 1,
      en: ['3', '3.5', '0', '0.5'],
      show: 'a=2,b=0,c=0,d=1.5',
    },
    {
      q: 2,
      en: ['Every area becomes 3 times as large', 'Every length becomes 3 times as long', 'The shape turns by 3°', 'Every area becomes 9 times as large'],
      hi: ['हर क्षेत्रफल 3 गुना होता है', 'हर लंबाई 3 गुना होती है', 'आकृति 3° घूमती है', 'हर क्षेत्रफल 9 गुना होता है'],
    },
    {
      q: 7,
      en: ['The shape has been flipped over', 'The shape has shrunk', 'The shape has vanished', 'The shape has not changed'],
      hi: ['आकृति पलट गई है', 'आकृति सिकुड़ गई है', 'आकृति मिट गई है', 'आकृति नहीं बदली'],
    },
    {
      q: 9,
      en: ['(1, 4)', '(3, 2)', '(1, 2)', '(4, 1)'],
    },
  ],
  'number-line': [
    {
      q: 0,
      en: ['9', '7', '10', '8'],
    },
    {
      q: 1,
      en: ['8', '7', '4', '9'],
      show: 'op=+,start=6,jump=2',
    },
    {
      q: 3,
      en: ['Right', 'Left', 'Up', 'Nowhere'],
      hi: ['दाईं ओर', 'बाईं ओर', 'ऊपर', 'कहीं नहीं'],
    },
    {
      q: 6,
      en: ['8', '16', '9', '7'],
      show: 'op=-,start=12,jump=4',
    },
    {
      q: 7,
      en: ['3', '7', '4', '17'],
      show: 'op=+,start=7,jump=3',
    },
  ],
  'place-value': [
    {
      q: 0,
      en: ['40', '4', '400', '45'],
    },
    {
      q: 1,
      en: ['253', '235', '523', '10'],
      show: 'number=253',
    },
    {
      q: 2,
      en: ['10', '1', '100', '5'],
    },
    {
      q: 6,
      en: ['300', '298', '2910', '200'],
    },
    {
      q: 9,
      en: ['752 and 257', '725 and 275', '572 and 257', '752 and 275'],
      hi: ['752 और 257', '725 और 275', '572 और 257', '752 और 275'],
    },
  ],
  'plate-tectonics': [
    {
      q: 1,
      en: ['Divergent', 'Convergent', 'Transform', 'None of them'],
      hi: ['अपसारी', 'अभिसारी', 'रूपांतर', 'कोई नहीं'],
    },
    {
      q: 2,
      en: ['They slide past each other', 'They move apart', 'One sinks under the other', 'They stand still'],
      hi: ['एक-दूसरे के बगल से सरकती हैं', 'दूर जाती हैं', 'एक दूसरी के नीचे धँसती है', 'स्थिर रहती हैं'],
    },
    {
      q: 3,
      en: ['Where one plate sinks under another', 'In the middle of a plate', 'At mid-ocean ridges', 'Only in deserts'],
      hi: ['जहाँ एक प्लेट दूसरी के नीचे धँसती है', 'प्लेट के बीच में', 'मध्य-महासागरीय कटक पर', 'केवल रेगिस्तान में'],
    },
    {
      q: 5,
      en: ['3 m', '30 m', '3 km', '0.3 m'],
    },
    {
      q: 6,
      en: ['Ocean crust is denser', 'Ocean crust is lighter', 'The water pushes it down', 'Continents move faster'],
      hi: ['महासागरीय पर्पटी सघन होती है', 'महासागरीय पर्पटी हल्की होती है', 'पानी उसे नीचे दबाता है', 'महाद्वीप तेज़ चलते हैं'],
    },
  ],
  'shapes': [
    {
      q: 0,
      en: ['3', '4', '2', '5'],
      show: 'sides=3',
    },
    {
      q: 1,
      en: ['4', '3', '5', '2'],
      show: 'sides=4',
    },
    {
      q: 5,
      en: ['8', '6', '7', '10'],
      show: 'sides=8',
    },
    {
      q: 6,
      en: ['A heptagon', 'A hexagon', 'A pentagon', 'An octagon'],
      hi: ['सप्तभुज', 'षट्भुज', 'पंचभुज', 'अष्टभुज'],
      show: 'sides=7',
    },
    {
      q: 8,
      en: ['6', '3', '5', '8'],
    },
  ],
  'times-tables': [
    {
      q: 0,
      en: ['24', '10', '20', '28'],
      show: 'rows=4,cols=6',
    },
    {
      q: 2,
      en: ['20 and 25', '16 and 17', '25 and 35', '20 and 30'],
      hi: ['20 और 25', '16 और 17', '25 और 35', '20 और 30'],
    },
    {
      q: 3,
      en: ['Yes, both are 21', 'No, 7 × 3 is bigger', 'No, 3 × 7 is bigger', 'Yes, both are 10'],
      hi: ['हाँ, दोनों 21 हैं', 'नहीं, 7 × 3 बड़ा है', 'नहीं, 3 × 7 बड़ा है', 'हाँ, दोनों 10 हैं'],
      show: 'rows=7,cols=3',
    },
    {
      q: 5,
      en: ['3 × 6', '6 + 3', '6 × 6', '6 × 18'],
    },
    {
      q: 9,
      en: ['8', '7', '9', '49'],
      show: 'rows=7,cols=8',
    },
  ],
  'clock-time': [
    {
      q: 0,
      en: ['60', '100', '24', '12'],
    },
    {
      q: 2,
      en: ['4:00', '12:20', '4:12', '12:04'],
      show: 'hour=4,minute=0',
    },
    {
      q: 4,
      en: ['7:30', '6:30', '7:15', '7:50'],
      show: 'hour=7,minute=30',
    },
    {
      q: 5,
      en: ['Quarter to 10', 'Quarter past 9', 'Quarter to 9', 'Half past 9'],
      hi: ['पौने 10', 'सवा 9', 'पौने 9', 'साढ़े 9'],
      show: 'hour=9,minute=45',
    },
    {
      q: 9,
      en: ['12:10', '11:70', '12:20', '11:30'],
    },
  ],
  'area-perimeter': [
    {
      q: 0,
      en: ['The edge all the way around', 'The space inside', 'The longest side', 'The number of corners'],
      hi: ['चारों ओर का किनारा', 'भीतर की जगह', 'सबसे लंबी भुजा', 'कोनों की संख्या'],
    },
    {
      q: 1,
      en: ['24 cm²', '20 cm²', '10 cm²', '48 cm²'],
      show: 'length=6,width=4',
    },
    {
      q: 2,
      en: ['20 cm', '24 cm', '10 cm', '48 cm'],
      show: 'length=6,width=4',
    },
    {
      q: 5,
      en: ['22 m', '24 m', '11 m', '38 m'],
    },
    {
      q: 9,
      en: ['It becomes 4 times as large', 'It doubles', 'It stays the same', 'It becomes 8 times as large'],
      hi: ['वह 4 गुना होता है', 'वह दोगुना होता है', 'वह वही रहता है', 'वह 8 गुना होता है'],
    },
  ],
  'states-of-matter': [
    {
      q: 1,
      en: ['0 °C', '100 °C', '25 °C', '−20 °C'],
      show: 'temp=0',
    },
    {
      q: 2,
      en: ['100 °C', '0 °C', '50 °C', '37 °C'],
      show: 'temp=100',
    },
    {
      q: 3,
      en: ['A liquid', 'A solid', 'A gas', 'All three'],
      hi: ['द्रव', 'ठोस', 'गैस', 'तीनों'],
      show: 'temp=25',
    },
    {
      q: 5,
      en: ['They shake in their places', 'They do not move at all', 'They fly around', 'They slide past each other'],
      hi: ['वे अपनी जगह पर कंपन करते हैं', 'वे बिल्कुल नहीं हिलते', 'वे चारों ओर उड़ते हैं', 'वे एक-दूसरे से सरकते हैं'],
    },
    {
      q: 7,
      en: ['Into the air, as a gas', 'Into the cloth, as ice', 'It disappears', 'Into the Sun'],
      hi: ['गैस बनकर हवा में', 'बर्फ़ बनकर कपड़े में', 'वह मिट जाता है', 'सूर्य में'],
    },
  ],
  'day-night': [
    {
      q: 0,
      en: ['24 hours', '12 hours', '7 days', '365 days'],
      hi: ['24 घंटे', '12 घंटे', '7 दिन', '365 दिन'],
    },
    {
      q: 1,
      en: ['Our side is turned away from the Sun', 'The Sun switches off', 'Clouds cover the Sun', 'The Moon covers the Sun'],
      hi: ['हमारा भाग सूर्य से दूसरी ओर होता है', 'सूर्य बुझ जाता है', 'बादल सूर्य को ढक लेते हैं', 'चंद्रमा सूर्य को ढक लेता है'],
    },
    {
      q: 2,
      en: ['In the east', 'In the west', 'In the north', 'In the south'],
      hi: ['पूर्व में', 'पश्चिम में', 'उत्तर में', 'दक्षिण में'],
    },
    {
      q: 4,
      en: ['Midnight', 'Noon too', 'Sunrise', 'Sunset'],
      hi: ['आधी रात', 'वहाँ भी दोपहर', 'सूर्योदय', 'सूर्यास्त'],
    },
    {
      q: 5,
      en: ['Around noon', 'At sunrise', 'At sunset', 'At midnight'],
      hi: ['दोपहर के आसपास', 'सूर्योदय पर', 'सूर्यास्त पर', 'आधी रात को'],
      show: 'hour=12',
    },
  ],
  'food-chain': [
    {
      q: 1,
      en: ['Is eaten by', 'Eats', 'Runs to', 'Is bigger than'],
      hi: ['इसे खाता है', 'यह खाता है', 'उसकी ओर दौड़ता है', 'उससे बड़ा है'],
    },
    {
      q: 2,
      en: ['Plants make their own food', 'Plants are green', 'Plants cannot run', 'Plants are the biggest'],
      hi: ['पौधे अपना भोजन बनाते हैं', 'पौधे हरे होते हैं', 'पौधे दौड़ नहीं सकते', 'पौधे सबसे बड़े होते हैं'],
    },
    {
      q: 3,
      en: ['A herbivore', 'A predator', 'A producer', 'A carnivore'],
      hi: ['शाकाहारी', 'परभक्षी', 'उत्पादक', 'मांसाहारी'],
    },
    {
      q: 5,
      en: ['They become more', 'They become fewer', 'Nothing changes', 'They all leave too'],
      hi: ['वे बढ़ जाते हैं', 'वे घट जाते हैं', 'कुछ नहीं बदलता', 'वे भी सब चले जाते हैं'],
      show: 'habitat=grassland,removed=2',
    },
    {
      q: 6,
      en: ['They all become fewer', 'They all become more', 'Only the fox is hungry', 'Nothing happens'],
      hi: ['सभी घट जाते हैं', 'सभी बढ़ जाते हैं', 'केवल लोमड़ी भूखी रहती है', 'कुछ नहीं होता'],
    },
  ],
  'money': [
    {
      q: 0,
      en: ['2', '18', '8', '3'],
      show: 'price=8,paid=10',
    },
    {
      q: 2,
      en: ['One note of 50', 'Two notes of 20', 'They are equal', 'It depends on the shop'],
      hi: ['50 का एक नोट', '20 के दो नोट', 'दोनों बराबर हैं', 'यह दुकान पर निर्भर है'],
    },
    {
      q: 3,
      en: ['15', '75', '25', '5'],
      show: 'price=45,paid=30',
    },
    {
      q: 6,
      en: ['36', '46', '44', '164'],
      show: 'price=64,paid=100',
    },
    {
      q: 9,
      en: ['6 weeks', '5 weeks', '15 weeks', '7 weeks'],
      hi: ['6 हफ़्ते', '5 हफ़्ते', '15 हफ़्ते', '7 हफ़्ते'],
    },
  ],
  'water-cycle': [
    {
      q: 0,
      en: ['Evaporation', 'Condensation', 'Rain', 'Freezing'],
      hi: ['वाष्पीकरण', 'संघनन', 'वर्षा', 'जमना'],
    },
    {
      q: 1,
      en: ['The Sun', 'The Moon', 'The wind', 'The rivers'],
      hi: ['सूर्य', 'चंद्रमा', 'हवा', 'नदियाँ'],
    },
    {
      q: 2,
      en: ['Tiny drops of water', 'Smoke', 'Cotton', 'Salt'],
      hi: ['पानी की नन्ही बूँदें', 'धुआँ', 'रुई', 'नमक'],
    },
    {
      q: 6,
      en: ['The salt stays in the sea', 'Clouds eat the salt', 'Rain comes from rivers only', 'The wind blows the salt away'],
      hi: ['नमक समुद्र में रह जाता है', 'बादल नमक खा जाते हैं', 'वर्षा केवल नदियों से आती है', 'हवा नमक उड़ा ले जाती है'],
    },
    {
      q: 8,
      en: ['No, it has gone round for ages', 'Yes, clouds make it from nothing', 'Yes, it is made in the tap', 'No, it was made last year'],
      hi: ['नहीं, वह सदियों से घूम रहा है', 'हाँ, बादल उसे शून्य से बनाते हैं', 'हाँ, वह नल में बनता है', 'नहीं, वह पिछले साल बना था'],
    },
  ],
  'magnets': [
    {
      q: 1,
      en: ['They push each other away', 'They pull each other', 'Nothing happens', 'They stick together'],
      hi: ['वे एक-दूसरे को धकेलते हैं', 'वे एक-दूसरे को खींचते हैं', 'कुछ नहीं होता', 'वे चिपक जाते हैं'],
      show: 'thing=north,distance=5',
    },
    {
      q: 2,
      en: ['They pull each other', 'They push each other away', 'Nothing happens', 'They lose their force'],
      hi: ['वे एक-दूसरे को खींचते हैं', 'वे एक-दूसरे को धकेलते हैं', 'कुछ नहीं होता', 'उनका बल समाप्त हो जाता है'],
      show: 'thing=south,distance=5',
    },
    {
      q: 3,
      en: ['The iron nail', 'The copper wire', 'The wooden pencil', 'All three'],
      hi: ['लोहे की कील को', 'ताँबे के तार को', 'लकड़ी की पेंसिल को', 'तीनों को'],
      show: 'thing=iron,distance=5',
    },
    {
      q: 4,
      en: ['No, not copper or aluminium', 'Yes, every metal', 'No, it attracts only gold', 'Yes, and wood too'],
      hi: ['नहीं, ताँबा या एल्युमिनियम नहीं', 'हाँ, हर धातु को', 'नहीं, केवल सोने को', 'हाँ, और लकड़ी को भी'],
      show: 'thing=copper,distance=1',
    },
    {
      q: 7,
      en: ['Two magnets with two poles each', 'One north and one south pole', 'Two pieces that are not magnets', 'One magnet and one piece of iron'],
      hi: ['दो चुंबक, हर एक में दो ध्रुव', 'एक उत्तरी और एक दक्षिणी ध्रुव', 'दो टुकड़े जो चुंबक नहीं हैं', 'एक चुंबक और एक लोहे का टुकड़ा'],
    },
  ],
  'light-shadow': [
    {
      q: 1,
      en: ['Light cannot pass through the object', 'The object is black', 'Light bends around it', 'The wall is far away'],
      hi: ['प्रकाश वस्तु के पार नहीं जा सकता', 'वस्तु काली है', 'प्रकाश उसके चारों ओर मुड़ता है', 'दीवार दूर है'],
    },
    {
      q: 2,
      en: ['Wood', 'Thin paper', 'Clear glass', 'All the same'],
      hi: ['लकड़ी', 'पतला काग़ज़', 'साफ़ काँच', 'सब बराबर'],
      show: 'material=wood',
    },
    {
      q: 3,
      en: ['It grows', 'It shrinks', 'It stays the same', 'It disappears'],
      hi: ['वह बढ़ती है', 'वह घटती है', 'वह वही रहती है', 'वह मिट जाती है'],
      show: 'distance=25,height=15',
    },
    {
      q: 5,
      en: ['30 cm', '15 cm', '7.5 cm', '50 cm'],
      show: 'distance=50,height=15',
    },
    {
      q: 6,
      en: ['Around noon', 'In the early morning', 'In the evening', 'It is always the same'],
      hi: ['दोपहर के आसपास', 'सुबह-सुबह', 'शाम को', 'वह हमेशा समान रहती है'],
    },
  ],
  'filters': [
    {
      q: 0,
      en: ['Low ones', 'High ones', 'Only one frequency', 'None'],
      hi: ['कम आवृत्तियों को', 'अधिक आवृत्तियों को', 'केवल एक आवृत्ति को', 'किसी को नहीं'],
    },
    {
      q: 1,
      en: ['1592 Hz', '10 000 Hz', '159 Hz', '100 Hz'],
      show: 'circuit=low,R=1000,C=100',
    },
    {
      q: 2,
      en: ['−3 dB', '0 dB', '−20 dB', '−6 dB'],
      show: 'circuit=low,f=1590,R=1000,C=100',
    },
    {
      q: 3,
      en: ['It halves', 'It doubles', 'It stays the same', 'It becomes a quarter'],
      hi: ['वह आधी होती है', 'वह दोगुनी होती है', 'वह वही रहती है', 'वह चौथाई होती है'],
      show: 'circuit=low,R=2000,C=100',
    },
    {
      q: 5,
      en: ['20 dB', '3 dB', '10 dB', '40 dB'],
    },
  ],
  'beam-bending': [
    {
      q: 0,
      en: ['5 kN', '10 kN', '20 kN', '2.5 kN'],
      show: 'support=simple,load=10,span=4,at=2',
    },
    {
      q: 1,
      en: ['10 kN·m', '40 kN·m', '20 kN·m', '5 kN·m'],
      show: 'support=simple,load=10,span=4,at=2',
    },
    {
      q: 2,
      en: ['At the fixed end', 'At the free end', 'In the middle', 'It is the same everywhere'],
      hi: ['जड़े हुए सिरे पर', 'मुक्त सिरे पर', 'बीच में', 'हर जगह समान'],
    },
    {
      q: 5,
      en: ['It falls to 1/8', 'It falls to 1/2', 'It falls to 1/4', 'It doubles'],
      hi: ['वह 1/8 रह जाता है', 'वह 1/2 रह जाता है', 'वह 1/4 रह जाता है', 'वह दोगुना होता है'],
    },
    {
      q: 6,
      en: ['8 times as large', '2 times as large', '4 times as large', '16 times as large'],
      hi: ['8 गुना', '2 गुना', '4 गुना', '16 गुना'],
    },
  ],
  'pid-control': [
    {
      q: 0,
      en: ['Target minus measured value', 'Measured value minus time', 'The highest value', 'The broken part'],
      hi: ['लक्ष्य − मापा गया मान', 'मापा गया मान − समय', 'सबसे अधिक मान', 'ख़राब पुर्ज़ा'],
    },
    {
      q: 1,
      en: ['The I part', 'The P part', 'The D part', 'None of them'],
      hi: ['I भाग', 'P भाग', 'D भाग', 'कोई नहीं'],
    },
    {
      q: 2,
      en: ['The D part', 'The P part', 'The I part', 'All three equally'],
      hi: ['D भाग', 'P भाग', 'I भाग', 'तीनों समान रूप से'],
    },
    {
      q: 5,
      en: ['Going past the target', 'Never reaching the target', 'Starting late', 'Stopping suddenly'],
      hi: ['लक्ष्य से आगे निकलना', 'लक्ष्य तक कभी न पहुँचना', 'देर से शुरू होना', 'अचानक रुकना'],
    },
    {
      q: 6,
      en: ['16%', '116%', '84%', '1.6%'],
    },
  ],
  'gears': [
    {
      q: 0,
      en: ['No, in opposite directions', 'Yes, always', 'Only if they are equal', 'Only when they are fast'],
      hi: ['नहीं, विपरीत दिशाओं में', 'हाँ, हमेशा', 'केवल समान होने पर', 'केवल तेज़ होने पर'],
    },
    {
      q: 1,
      en: ['3', '1/3', '24', '48'],
      show: 'n1=12,n2=36',
    },
    {
      q: 2,
      en: ['20 rpm', '180 rpm', '60 rpm', '30 rpm'],
      show: 'n1=12,n2=36,speed=60',
    },
    {
      q: 4,
      en: ['Only the direction', 'The speed and the torque', 'Only the torque', 'Nothing at all'],
      hi: ['केवल दिशा', 'चाल और बल आघूर्ण', 'केवल बल आघूर्ण', 'कुछ भी नहीं'],
      show: 'n1=12,n2=36,idler=yes,speed=60',
    },
    {
      q: 7,
      en: ['10', '90', '15', '27'],
      show: 'n1=30,n2=10,speed=30',
    },
  ],
  'truss-bridge': [
    {
      q: 0,
      en: ['Tension pulls, compression pushes', 'Tension pushes, compression pulls', 'They are the same', 'Both twist the bar'],
      hi: ['तनाव खींचता है, संपीडन दबाता है', 'तनाव दबाता है, संपीडन खींचता है', 'दोनों एक ही हैं', 'दोनों छड़ को मरोड़ते हैं'],
    },
    {
      q: 1,
      en: ['Pushed', 'Pulled', 'Neither', 'Twisted'],
      hi: ['दबती हैं', 'खिंचती हैं', 'दोनों नहीं', 'मरोड़ी जाती हैं'],
    },
    {
      q: 2,
      en: ['A triangle keeps its shape', 'Triangles look nice', 'Triangles are the lightest shape', 'A square is too strong'],
      hi: ['त्रिभुज का आकार बना रहता है', 'त्रिभुज सुंदर दिखते हैं', 'त्रिभुज सबसे हल्का होता है', 'वर्ग बहुत मज़बूत होता है'],
    },
    {
      q: 4,
      en: ['75 kN and 25 kN', '50 kN and 50 kN', '100 kN and 0 kN', '25 kN and 25 kN'],
      hi: ['75 kN और 25 kN', '50 kN और 50 kN', '100 kN और 0 kN', '25 kN और 25 kN'],
      show: 'load=100,at=1',
    },
    {
      q: 6,
      en: ['It halves', 'It doubles', 'It stays the same', 'It becomes a quarter'],
      hi: ['वह आधा होता है', 'वह दोगुना होता है', 'वह वही रहता है', 'वह चौथाई होता है'],
      show: 'load=100,at=2,panel=4,height=6',
    },
  ],
  'rectifier': [
    {
      q: 0,
      en: ['It lets current through in one direction', 'It stores electric charge', 'It makes the voltage higher', 'It turns DC into AC'],
      hi: ['वह धारा को एक दिशा में जाने देता है', 'वह आवेश सहेजता है', 'वह विभवांतर बढ़ाता है', 'वह DC को AC में बदलता है'],
    },
    {
      q: 2,
      en: ['11.3 V', '12 V', '10.6 V', '12.7 V'],
      show: 'circuit=half,peak=12,capacitor=0',
    },
    {
      q: 3,
      en: ['10.6 V', '11.3 V', '9.2 V', '12 V'],
      show: 'circuit=bridge,peak=12,capacitor=0',
    },
    {
      q: 4,
      en: ['100', '50', '25', '200'],
    },
    {
      q: 7,
      en: ['About 0.4 V', 'About 0.8 V', 'About 1.6 V', '0 V'],
      hi: ['लगभग 0.4 V', 'लगभग 0.8 V', 'लगभग 1.6 V', '0 V'],
      show: 'circuit=half,peak=12,load=500,capacitor=1000',
    },
  ],
  'op-amp': [
    {
      q: 1,
      en: ['−5', '5', '−0.2', '−40'],
      show: 'circuit=inverting,rin=10,rf=50',
    },
    {
      q: 2,
      en: ['10', '9', '−9', '80'],
      show: 'circuit=noninverting,rin=10,rf=90',
    },
    {
      q: 4,
      en: ['It is cut off at 12 V', 'It reaches 15 V', 'It drops to 0 V', 'It becomes 3 V'],
      hi: ['वह 12 V पर कट जाता है', 'वह 15 V तक जाता है', 'वह 0 V हो जाता है', 'वह 3 V हो जाता है'],
      show: 'circuit=inverting,rin=10,rf=50,amplitude=3',
    },
    {
      q: 6,
      en: ['−6 V', '6 V', '−3 V', '−2 V'],
      show: 'circuit=summing,rin=10,rf=20,amplitude=1,second=2',
    },
    {
      q: 8,
      en: ['2.4', '12', '5', '0.42'],
      show: 'circuit=noninverting,amplitude=5,rin=50,rf=70',
    },
  ],
  'transistor-amplifier': [
    {
      q: 0,
      en: ['3 mA', '0.3 mA', '30 mA', '130 µA'],
      show: 'bias=30,signal=10,beta=100,rc=2',
    },
    {
      q: 1,
      en: ['6 V', '3 V', '9 V', '12 V'],
      show: 'bias=30,signal=10,beta=100,rc=2',
    },
    {
      q: 3,
      en: ['12 V', '0 V', '6 V', '0.2 V'],
      show: 'bias=0,signal=0,beta=100,rc=2',
    },
    {
      q: 5,
      en: ['It falls', 'It rises', 'It stays the same', 'It becomes negative'],
      hi: ['वह घटता है', 'वह बढ़ता है', 'वह वही रहता है', 'वह ऋणात्मक हो जाता है'],
    },
    {
      q: 7,
      en: ['4 V', '2 V', '8 V', '0.4 V'],
      show: 'bias=30,signal=10,beta=100,rc=2',
    },
  ],
  'transformer': [
    {
      q: 0,
      en: ['Step-up', 'Step-down', 'Neither', 'Both'],
      hi: ['उच्चायी', 'अपचायी', 'कोई नहीं', 'दोनों'],
    },
    {
      q: 1,
      en: ['12 V', '24 V', '4408 V', '6 V'],
      show: 'v1=230,n1=460,n2=24',
    },
    {
      q: 2,
      en: ['A steady field induces no voltage', 'The battery is too weak', 'Iron does not conduct direct current', 'The coils have too few turns'],
      hi: ['स्थिर क्षेत्र विभवांतर प्रेरित नहीं करता', 'बैटरी बहुत कमज़ोर है', 'लोहे में दिष्ट धारा नहीं बहती', 'कुंडलियों में फेरे कम हैं'],
      show: 'supply=dc',
    },
    {
      q: 4,
      en: ['0.23 A', '2.3 A', '23 A', '0.1 A'],
      show: 'v1=230,n1=1000,n2=100,load=10,efficiency=100',
    },
    {
      q: 6,
      en: ['80%', '48%', '125%', '60%'],
      show: 'v1=120,n1=500,n2=100,load=12,efficiency=80',
    },
  ],
  'three-phase': [
    {
      q: 0,
      en: ['120°', '90°', '180°', '60°'],
    },
    {
      q: 1,
      en: ['Zero', 'Three times one voltage', 'Always positive', 'It changes all the time'],
      hi: ['शून्य', 'एक विभवांतर का तीन गुना', 'हमेशा धनात्मक', 'वह लगातार बदलता है'],
      show: 'connection=star',
    },
    {
      q: 2,
      en: ['231 V', '400 V', '133 V', '693 V'],
      show: 'connection=star,line=400,resistance=40',
    },
    {
      q: 6,
      en: ['17.3 A', '10 A', '30 A', '5.8 A'],
      show: 'connection=delta,line=400,resistance=40',
    },
    {
      q: 8,
      en: ['12 kW', '4 kW', '6.9 kW', '1.3 kW'],
      show: 'connection=delta,line=400,resistance=40',
    },
  ],
  'mohrs-circle': [
    {
      q: 2,
      en: ['20 MPa', '40 MPa', '80 MPa', '−20 MPa'],
    },
    {
      q: 3,
      en: ['40°', '20°', '10°', '90°'],
    },
    {
      q: 4,
      en: ['50 MPa', '70 MPa', '40 MPa', '30 MPa'],
      show: 'sx=60,sy=-20,txy=30,angle=0',
    },
    {
      q: 6,
      en: ['Zero', 'As large as it can be', 'Half of the largest', 'The same as the normal stress'],
      hi: ['शून्य', 'जितना हो सकता है उतना', 'सबसे बड़े का आधा', 'लंबवत प्रतिबल के बराबर'],
    },
    {
      q: 7,
      en: ['40 MPa at 45°', '80 MPa at 45°', '40 MPa at 90°', '80 MPa at 0°'],
      hi: ['45° पर 40 MPa', '45° पर 80 MPa', '90° पर 40 MPa', '0° पर 80 MPa'],
      show: 'sx=80,sy=0,txy=0,angle=45',
    },
  ],
  'heat-engine': [
    {
      q: 0,
      en: ['The work of one cycle', 'The heat that enters', 'The highest temperature', 'The amount of fuel'],
      hi: ['एक चक्र का कार्य', 'भीतर आने वाली ऊष्मा', 'सबसे अधिक तापमान', 'ईंधन की मात्रा'],
    },
    {
      q: 1,
      en: ['25%', '75%', '40%', '20%'],
    },
    {
      q: 3,
      en: ['50%', '100%', '200%', '33%'],
      show: 'cycle=carnot,hot=600,cold=300',
    },
    {
      q: 5,
      en: ['58.5%', '41.5%', '9%', '90%'],
      show: 'cycle=otto,ratio=9',
    },
    {
      q: 9,
      en: ['10 kW', '25 kW', '200 W', '20 kW'],
    },
  ],
  'pipe-flow': [
    {
      q: 0,
      en: ['It rises', 'It falls', 'It stays the same', 'The water stops'],
      hi: ['वह बढ़ती है', 'वह घटती है', 'वह वही रहती है', 'पानी रुक जाता है'],
    },
    {
      q: 1,
      en: ['4 m/s', '0.25 m/s', '1 m/s', '15 m/s'],
    },
    {
      q: 2,
      en: ['It becomes 4 times larger', 'It doubles', 'It halves', 'It stays the same'],
      hi: ['वह 4 गुना हो जाती है', 'वह दोगुनी होती है', 'वह आधी होती है', 'वह वही रहती है'],
      show: 'fluid=water,flow=1,wide=50,narrow=25',
    },
    {
      q: 3,
      en: ['In the narrow part', 'In the wide part', 'It is the same everywhere', 'At the ends'],
      hi: ['सँकरे भाग में', 'चौड़े भाग में', 'हर जगह समान', 'सिरों पर'],
      show: 'fluid=water,flow=1,wide=50,narrow=25',
    },
    {
      q: 6,
      en: ['50000', '50', '2300', '500'],
    },
  ],
  'vibration': [
    {
      q: 1,
      en: ['When it is shaken at its natural frequency', 'When it is shaken as fast as possible', 'When there is no spring', 'When the damping is very large'],
      hi: ['जब उसे स्वाभाविक आवृत्ति पर हिलाया जाए', 'जब उसे जितना हो सके उतना तेज़ हिलाया जाए', 'जब स्प्रिंग न हो', 'जब अवमंदन बहुत अधिक हो'],
    },
    {
      q: 2,
      en: ['2.01 Hz', '12.6 Hz', '160 Hz', '0.5 Hz'],
      show: 'mass=1,stiffness=160,drive=1',
    },
    {
      q: 3,
      en: ['It halves', 'It doubles', 'It becomes a quarter', 'It stays the same'],
      hi: ['वह आधी होती है', 'वह दोगुनी होती है', 'वह चौथाई होती है', 'वह वही रहती है'],
      show: 'mass=4,stiffness=160,drive=1',
    },
    {
      q: 4,
      en: ['It makes the swing smaller', 'It makes the swing larger', 'It changes nothing', 'It stops the shaking of the support'],
      hi: ['वह दोलन को छोटा करता है', 'वह दोलन को बड़ा करता है', 'वह कुछ नहीं बदलता', 'वह आधार का हिलना रोकता है'],
      show: 'mass=1,stiffness=160,damping=6,drive=2',
    },
    {
      q: 8,
      en: ['1.59 Hz', '10 Hz', '100 Hz', '3.18 Hz'],
      show: 'mass=2,stiffness=200,drive=1.6',
    },
  ],
  'sampling': [
    {
      q: 1,
      en: ['256', '8', '16', '64'],
      show: 'signal=3,rate=8,bits=8',
    },
    {
      q: 2,
      en: ['Faster than 40 kHz', '20 kHz', '10 kHz', '2 kHz'],
      hi: ['40 kHz से तेज़', '20 kHz', '10 kHz', '2 kHz'],
      show: 'signal=20,rate=44,bits=8',
    },
    {
      q: 4,
      en: ['2 kHz', '14 kHz', '30 kHz', '16 kHz'],
      show: 'signal=14,rate=16,bits=4',
    },
    {
      q: 5,
      en: ['They remove high frequencies first', 'They play the sound twice', 'They use fewer bits', 'They make the sound louder'],
      hi: ['वे पहले ऊँची आवृत्तियाँ हटाते हैं', 'वे ध्वनि दो बार बजाते हैं', 'वे कम बिट लेते हैं', 'वे ध्वनि को तेज़ करते हैं'],
    },
    {
      q: 6,
      en: ['64000', '8000', '1000', '16000'],
      show: 'signal=3,rate=8,bits=8',
    },
  ],
  'flip-flops': [
    {
      q: 1,
      en: ['At the rising edge of the clock', 'Whenever the input changes', 'Once each second', 'While the clock is low'],
      hi: ['घड़ी के चढ़ते किनारे पर', 'जब भी इनपुट बदले', 'हर सेकंड एक बार', 'जब तक घड़ी नीची है'],
      show: 'circuit=d,first=1,pulses=1',
    },
    {
      q: 2,
      en: ['It toggles', 'It is set to 1', 'It is reset to 0', 'It holds its value'],
      hi: ['वह पलटता है', 'वह 1 हो जाता है', 'वह 0 हो जाता है', 'वह अपना मान रखता है'],
      show: 'circuit=jk,first=1,second=1,pulses=5',
    },
    {
      q: 3,
      en: ['8', '3', '7', '6'],
      show: 'circuit=counter,bits=3,first=1,pulses=8',
    },
    {
      q: 4,
      en: ['101', '110', '011', '100'],
      show: 'circuit=counter,bits=3,first=1,pulses=5',
    },
    {
      q: 6,
      en: ['4', '20', '15', '5'],
      show: 'circuit=counter,bits=4,first=1,pulses=20',
    },
  ],
  'root-locus': [
    {
      q: 0,
      en: ['It dies out', 'It grows', 'It swings for ever', 'It jumps to 1'],
      hi: ['वह शांत हो जाता है', 'वह बढ़ता है', 'वह सदा झूलता है', 'वह 1 पर कूद जाता है'],
    },
    {
      q: 1,
      en: ['The system is unstable', 'The system is stable', 'The system is slow', 'The gain is zero'],
      hi: ['तंत्र अस्थायी है', 'तंत्र स्थायी है', 'तंत्र धीमा है', 'लब्धि शून्य है'],
      show: 'plant=third,a=1,b=4,gain=30',
    },
    {
      q: 2,
      en: ['−1 ± 3j', '1 ± 3j', '−2 ± 10j', '−1 ± 9j'],
      show: 'plant=second,a=2,gain=10',
    },
    {
      q: 4,
      en: ['4', '2', '16', '8'],
      show: 'plant=second,a=4,gain=4',
    },
    {
      q: 7,
      en: ['20', '5', '4', '25'],
      show: 'plant=third,a=1,b=4,gain=20',
    },
  ],
  'graph-paths': [
    {
      q: 1,
      en: ['The fewest roads', 'The shortest distance', 'The longest route', 'The fewest towns on the map'],
      hi: ['सबसे कम सड़कों वाला', 'सबसे कम दूरी वाला', 'सबसे लंबा मार्ग', 'नक़्शे के सबसे कम नगरों वाला'],
    },
    {
      q: 2,
      en: ['C', 'B', 'D', 'A'],
      show: 'method=dijkstra,map=1,step=2',
    },
    {
      q: 4,
      en: ['21 km', '17 km', '4 km', '28 km'],
      show: 'method=dijkstra,map=1,step=10',
    },
    {
      q: 6,
      en: ['A guess of the distance still left', 'A second map', 'Random steps', 'The number of roads'],
      hi: ['बची हुई दूरी का अनुमान', 'दूसरा नक़्शा', 'यादृच्छिक चरण', 'सड़कों की संख्या'],
    },
    {
      q: 8,
      en: ['45', '90', '100', '20'],
    },
  ],
  'motion-graphs': [
    {
      q: 0,
      en: ['It stands still', 'It drives at a steady speed', 'It gets faster', 'It drives backwards'],
      hi: ['वह रुकी हुई है', 'वह समान चाल से चलती है', 'वह तेज़ होती है', 'वह पीछे चलती है'],
    },
    {
      q: 1,
      en: ['The velocity', 'The distance', 'The acceleration', 'The time'],
      hi: ['वेग', 'दूरी', 'त्वरण', 'समय'],
    },
    {
      q: 4,
      en: ['13 m/s', '8 m/s', '10 m/s', '28 m/s'],
      show: 'start=0,speed=5,acceleration=2,time=4',
    },
    {
      q: 5,
      en: ['25 m', '10 m', '50 m', '20 m'],
      show: 'start=0,speed=0,acceleration=2,time=5',
    },
    {
      q: 7,
      en: ['5 s', '20 s', '2 s', '10 s'],
      show: 'start=0,speed=10,acceleration=-2,time=5',
    },
  ],
  'electric-field': [
    {
      q: 1,
      en: ['From positive to negative', 'From negative to positive', 'From large to small charges', 'In closed circles'],
      hi: ['धनात्मक से ऋणात्मक की ओर', 'ऋणात्मक से धनात्मक की ओर', 'बड़े से छोटे आवेश की ओर', 'बंद वृत्तों में'],
    },
    {
      q: 3,
      en: ['54 mN', '6 mN', '27 mN', '540 mN'],
      show: 'q1=2,q2=3,d=1',
    },
    {
      q: 4,
      en: ['It becomes a quarter', 'It halves', 'It doubles', 'It stays the same'],
      hi: ['वह एक चौथाई हो जाता है', 'वह आधा हो जाता है', 'वह दोगुना हो जाता है', 'वह वही रहता है'],
      show: 'q1=2,q2=3,d=2',
    },
    {
      q: 5,
      en: ['Neither: they are equal', 'The larger one', 'The smaller one', 'Only the larger one feels a force'],
      hi: ['किसी पर नहीं: बल बराबर हैं', 'बड़े आवेश पर', 'छोटे आवेश पर', 'बल केवल बड़े पर लगता है'],
    },
    {
      q: 8,
      en: ['2 m from the larger one', '1.5 m from both', '1 m from the larger one', 'Nowhere'],
      hi: ['बड़े से 2 m दूर', 'दोनों से 1.5 m दूर', 'बड़े से 1 m दूर', 'कहीं नहीं'],
      show: 'q1=4,q2=1,d=3,x=0.5,y=0',
    },
  ],
  'magnetic-current': [
    {
      q: 0,
      en: ['Circles around the wire', 'Straight lines along the wire', 'Lines away from the wire', 'Squares'],
      hi: ['तार के चारों ओर वृत्त', 'तार के साथ सीधी रेखाएँ', 'तार से दूर जाती रेखाएँ', 'वर्ग'],
    },
    {
      q: 2,
      en: ['North and south change places', 'Both become north', 'Nothing', 'The magnetism disappears'],
      hi: ['उत्तर और दक्षिण बदल जाते हैं', 'दोनों उत्तर बन जाते हैं', 'कुछ नहीं', 'चुंबकत्व समाप्त हो जाता है'],
    },
    {
      q: 3,
      en: ['10 µT', '40 µT', '5 µT', '20 µT'],
      show: 'view=wire,current=5,distance=10',
    },
    {
      q: 4,
      en: ['0.1 N', '1 N', '10 N', '0.02 N'],
      show: 'view=force,current=5,magnet=200',
    },
    {
      q: 6,
      en: ['It reverses the current every half turn', 'It makes the magnet stronger', 'It cools the coil', 'It measures the speed'],
      hi: ['वह हर आधे चक्कर पर धारा उलटता है', 'वह चुंबक को प्रबल करता है', 'वह कुंडली को ठंडा करता है', 'वह चाल मापता है'],
    },
  ],
  'heating-curve': [
    {
      q: 0,
      en: ['From hot to cold', 'From cold to hot', 'Upwards only', 'It does not move'],
      hi: ['गर्म से ठंडे की ओर', 'ठंडे से गर्म की ओर', 'केवल ऊपर की ओर', 'वह नहीं बहती'],
    },
    {
      q: 2,
      en: ['No, it stays at 100 °C', 'Yes, up to 150 °C', 'Yes, twice as hot', 'No, it gets colder'],
      hi: ['नहीं, वह 100 °C पर रहता है', 'हाँ, 150 °C तक', 'हाँ, दोगुना गर्म', 'नहीं, वह ठंडा होता है'],
      show: 'mode=heat,substance=water,mass=0.5,power=1000,start=20,time=10',
    },
    {
      q: 4,
      en: ['300 kJ', '5 kJ', '200 kJ', '5000 kJ'],
      show: 'mode=heat,substance=water,mass=1,power=1000,start=20,time=5',
    },
    {
      q: 6,
      en: ['50 °C', '100 °C', '60 °C', '40 °C'],
      show: 'mode=mix,substance=water,mass=1,hot=80',
    },
    {
      q: 8,
      en: ['167 kJ', '334 kJ', '668 kJ', '84 kJ'],
    },
  ],
  'reaction-rate': [
    {
      q: 0,
      en: ['Collide with enough energy', 'Stand still', 'Have the same colour', 'Be in the dark'],
      hi: ['पर्याप्त ऊर्जा से टकराना', 'रुके रहना', 'एक ही रंग का होना', 'अंधेरे में होना'],
    },
    {
      q: 3,
      en: ['It has more surface', 'It is lighter', 'It is warmer', 'It is a different substance'],
      hi: ['उसकी सतह अधिक है', 'वह हल्का है', 'वह अधिक गर्म है', 'वह अलग पदार्थ है'],
    },
    {
      q: 5,
      en: ['69 s', '0.69 s', '100 s', '6.9 s'],
      show: 'order=1,temperature=25,amount=1',
    },
    {
      q: 6,
      en: ['1/8', '1/3', '1/4', '1/6'],
    },
    {
      q: 7,
      en: ['It stays the same', 'It doubles', 'It halves', 'It becomes 4 times longer'],
      hi: ['वह वही रहती है', 'वह दोगुनी होती है', 'वह आधी होती है', 'वह 4 गुना होती है'],
      show: 'order=1,temperature=25,amount=2',
    },
  ],
  'reactivity-series': [
    {
      q: 1,
      en: ['A brown coat of copper on the nail', 'Bubbles of oxygen', 'The nail turns blue', 'Nothing at all'],
      hi: ['कील पर ताँबे की भूरी परत', 'ऑक्सीजन के बुलबुले', 'कील नीली हो जाती है', 'कुछ भी नहीं'],
      show: 'mode=salt,metal=fe,other=cu,time=20',
    },
    {
      q: 2,
      en: ['No, silver is less reactive', 'Yes, silver is more reactive', 'Yes, but only slowly', 'Only when it is warm'],
      hi: ['नहीं, चाँदी कम सक्रिय है', 'हाँ, चाँदी अधिक सक्रिय है', 'हाँ, पर धीरे-धीरे', 'केवल गर्म होने पर'],
      show: 'mode=salt,metal=ag,other=cu',
    },
    {
      q: 3,
      en: ['Hydrogen', 'Oxygen', 'Chlorine', 'Carbon dioxide'],
      hi: ['हाइड्रोजन', 'ऑक्सीजन', 'क्लोरीन', 'कार्बन डाइऑक्साइड'],
    },
    {
      q: 6,
      en: ['Zinc', 'Copper', 'Both', 'Neither'],
      hi: ['ज़िंक', 'ताँबा', 'दोनों', 'कोई नहीं'],
    },
    {
      q: 7,
      en: ['1.10 V', '0.42 V', '0.34 V', '0.76 V'],
      show: 'mode=cell,metal=zn,other=cu',
    },
  ],
  'separating-mixtures': [
    {
      q: 0,
      en: ['By filtering', 'With a magnet', 'By chromatography', 'By waiting for it to dissolve'],
      hi: ['छानकर', 'चुंबक से', 'क्रोमैटोग्राफ़ी से', 'घुलने की प्रतीक्षा करके'],
      show: 'mixture=sand,method=filter',
    },
    {
      q: 2,
      en: ['The salt is dissolved', 'The salt is too heavy', 'The paper is too thin', 'The water is too cold'],
      hi: ['नमक घुला हुआ है', 'नमक बहुत भारी है', 'काग़ज़ बहुत पतला है', 'पानी बहुत ठंडा है'],
      show: 'mixture=salt,method=filter',
    },
    {
      q: 5,
      en: ['The alcohol', 'The water', 'Both together', 'Neither'],
      hi: ['ऐल्कोहॉल', 'पानी', 'दोनों एक साथ', 'कोई नहीं'],
      show: 'mixture=alcohol,method=distil,progress=40',
    },
    {
      q: 6,
      en: ['How many dyes it contains', 'How old it is', 'How heavy it is', 'What it costs'],
      hi: ['उसमें कितने रंजक हैं', 'वह कितनी पुरानी है', 'वह कितनी भारी है', 'उसका दाम कितना है'],
    },
    {
      q: 7,
      en: ['0.55', '1.82', '3.6', '0.45'],
      show: 'mixture=ink,method=paper,progress=80',
    },
  ],
  'reaction-energy': [
    {
      q: 0,
      en: ['One that gives out heat', 'One that takes in heat', 'One that needs light', 'One that is very slow'],
      hi: ['जो ऊष्मा देती है', 'जो ऊष्मा लेती है', 'जिसे प्रकाश चाहिए', 'जो बहुत धीमी है'],
    },
    {
      q: 1,
      en: ['Endothermic', 'Exothermic', 'Neither', 'Both'],
      hi: ['ऊष्माशोषी', 'ऊष्माक्षेपी', 'कोई नहीं', 'दोनों'],
      show: 'reaction=ammonium,amount=0.2,water=200',
    },
    {
      q: 5,
      en: ['4.18 kJ', '0.84 kJ', '1 kJ', '41.8 kJ'],
    },
    {
      q: 7,
      en: ['6.8 °C', '5.7 °C', '68 °C', '0.7 °C'],
      show: 'reaction=neutral,amount=0.1,water=200',
    },
    {
      q: 9,
      en: ['−470 kJ', '470 kJ', '3210 kJ', '−1840 kJ'],
    },
  ],
  'cell-division': [
    {
      q: 1,
      en: ['It must be copied', 'It must be cut in half', 'It must leave the cell', 'It must dissolve'],
      hi: ['उसकी प्रतिलिपि बननी चाहिए', 'वह आधा कटना चाहिए', 'वह कोशिका से निकलना चाहिए', 'वह घुल जाना चाहिए'],
    },
    {
      q: 2,
      en: ['2 in mitosis, 4 in meiosis', '4 in mitosis, 2 in meiosis', '2 in both', '4 in both'],
      hi: ['समसूत्री में 2, अर्धसूत्री में 4', 'समसूत्री में 4, अर्धसूत्री में 2', 'दोनों में 2', 'दोनों में 4'],
      show: 'kind=meiosis,stage=8,pairs=2',
    },
    {
      q: 3,
      en: ['46 and 23', '23 and 46', '46 and 46', '92 and 23'],
      hi: ['46 और 23', '23 और 46', '46 और 46', '92 और 23'],
    },
    {
      q: 4,
      en: ['Metaphase', 'Prophase', 'Anaphase', 'Telophase'],
      hi: ['मध्यावस्था', 'पूर्वावस्था', 'पश्चावस्था', 'अंत्यावस्था'],
      show: 'kind=mitosis,stage=3',
    },
    {
      q: 9,
      en: ['16', '8', '4', '32'],
    },
  ],
  'heart': [
    {
      q: 0,
      en: ['4', '2', '3', '1'],
    },
    {
      q: 2,
      en: ['They let blood flow one way only', 'They warm the blood', 'They make new blood', 'They set the heart rate'],
      hi: ['वे रक्त को एक ही दिशा में बहने देते हैं', 'वे रक्त को गर्म करते हैं', 'वे नया रक्त बनाते हैं', 'वे हृदय गति तय करते हैं'],
    },
    {
      q: 4,
      en: ['It pumps blood through the whole body', 'It holds more air', 'It is older', 'It works only at night'],
      hi: ['वह पूरे शरीर में रक्त भेजता है', 'उसमें अधिक हवा होती है', 'वह अधिक पुराना है', 'वह केवल रात में काम करता है'],
    },
    {
      q: 5,
      en: ['4.9 L', '0.49 L', '49 L', '1.4 L'],
      show: 'rate=70,stroke=70',
    },
    {
      q: 6,
      en: ['1.2 s', '0.83 s', '50 s', '0.5 s'],
      show: 'rate=50,stroke=100',
    },
  ],
  'natural-selection': [
    {
      q: 0,
      en: ['The light ones', 'The dark ones', 'Both equally', 'Neither'],
      hi: ['हल्के रंग वाले', 'गहरे रंग वाले', 'दोनों बराबर', 'कोई नहीं'],
    },
    {
      q: 1,
      en: ['No, the population changes', 'Yes, within a day', 'Yes, when it is afraid', 'Yes, but only at night'],
      hi: ['नहीं, आबादी बदलती है', 'हाँ, एक दिन में', 'हाँ, डर लगने पर', 'हाँ, पर केवल रात में'],
    },
    {
      q: 4,
      en: ['From mutations', 'From the wish to change', 'From the food', 'From the weather'],
      hi: ['उत्परिवर्तन से', 'बदलने की इच्छा से', 'भोजन से', 'मौसम से'],
    },
    {
      q: 5,
      en: ['They became rare again', 'They became more common', 'They turned light', 'They all moved away'],
      hi: ['वे फिर दुर्लभ हो गए', 'वे और बढ़ गए', 'वे हल्के रंग के हो गए', 'वे सब चले गए'],
      show: 'where=change,start=5,eaten=20,generation=60',
    },
    {
      q: 6,
      en: ['56%', '50%', '60%', '80%'],
      show: 'where=dark,start=50,eaten=20,generation=1',
    },
  ],
  'reflex': [
    {
      q: 0,
      en: ['A quick answer without thinking', 'A decision of the brain', 'A kind of muscle', 'A disease of the nerves'],
      hi: ['बिना सोचे तेज़ उत्तर', 'मस्तिष्क का निर्णय', 'एक प्रकार की पेशी', 'तंत्रिकाओं का रोग'],
    },
    {
      q: 4,
      en: ['It does not wait for the brain', 'It makes you stronger', 'It needs no nerves', 'It works only when you are awake'],
      hi: ['वह मस्तिष्क की प्रतीक्षा नहीं करता', 'वह आपको बलवान बनाता है', 'उसे तंत्रिकाएँ नहीं चाहिए', 'वह केवल जागते समय काम करता है'],
    },
    {
      q: 5,
      en: ['13 ms', '48 ms', '75 ms', '1.3 ms'],
    },
    {
      q: 7,
      en: ['0.2 s', '2 s', '0.02 s', '0.4 s'],
    },
    {
      q: 8,
      en: ['14 m', '20 m', '28 m', '7 m'],
    },
  ],
  'pythagoras': [
    {
      q: 0,
      en: ['The longest one', 'The shortest one', 'The one at the bottom', 'Any of them'],
      hi: ['सबसे लंबी', 'सबसे छोटी', 'सबसे नीचे वाली', 'कोई भी'],
    },
    {
      q: 2,
      en: ['10 cm', '14 cm', '100 cm', '7 cm'],
      show: 'mode=squares,a=6,b=8',
    },
    {
      q: 3,
      en: ['12 cm', '8 cm', '18 cm', '14 cm'],
      show: 'mode=squares,a=5,b=12',
    },
    {
      q: 6,
      en: ['4 m', '2 m', '8 m', '5.8 m'],
    },
    {
      q: 7,
      en: ['41.5 m', '40 m', '28.3 m', '56.6 m'],
      show: 'mode=tower,far=40,angle=45',
    },
  ],
  'two-lines': [
    {
      q: 1,
      en: ['None', 'One', 'Two', 'Endless ones'],
      hi: ['कोई नहीं', 'एक', 'दो', 'अनगिनत'],
      show: 'm1=2,c1=1,m2=2,c2=4',
    },
    {
      q: 2,
      en: ['(1, 3)', '(3, 1)', '(−1, −1)', '(2, 5)'],
      show: 'm1=2,c1=1,m2=-1,c2=4',
    },
    {
      q: 4,
      en: ['(7, 3)', '(3, 7)', '(6, 4)', '(14, 4)'],
    },
    {
      q: 5,
      en: ['Endless ones', 'None', 'One', 'Two'],
      hi: ['अनगिनत', 'कोई नहीं', 'एक', 'दो'],
      show: 'm1=2,c1=1,m2=2,c2=1',
    },
    {
      q: 9,
      en: ['6 km', '3 km', '10 km', '30 km'],
    },
  ],
  'solids': [
    {
      q: 1,
      en: ['Two circles and a rectangle', 'Three rectangles', 'One circle and a triangle', 'Two squares'],
      hi: ['दो वृत्त और एक आयत', 'तीन आयत', 'एक वृत्त और एक त्रिभुज', 'दो वर्ग'],
    },
    {
      q: 2,
      en: ['120 cm³', '15 cm³', '148 cm³', '60 cm³'],
      show: 'solid=cuboid,a=6,b=4,h=5',
    },
    {
      q: 5,
      en: ['30 mL', '45 mL', '90 mL', '270 mL'],
    },
    {
      q: 6,
      en: ['5 cm', '7 cm', '25 cm', '3.5 cm'],
      show: 'solid=cone,a=3,h=4',
    },
    {
      q: 9,
      en: ['4 and 8 times larger', '2 and 4 times larger', '2 and 8 times larger', '8 and 4 times larger'],
      hi: ['4 और 8 गुना', '2 और 4 गुना', '2 और 8 गुना', '8 और 4 गुना'],
    },
  ],
  'sequences': [
    {
      q: 0,
      en: ['19 and 23', '16 and 17', '18 and 21', '30 and 45'],
      hi: ['19 और 23', '16 और 17', '18 और 21', '30 और 45'],
    },
    {
      q: 2,
      en: ['39', '43', '40', '30'],
      show: 'kind=arithmetic,first=3,difference=4,n=10',
    },
    {
      q: 3,
      en: ['210', '200', '400', '190'],
      show: 'kind=arithmetic,first=1,difference=1,n=20',
    },
    {
      q: 4,
      en: ['256', '16', '128', '512'],
      show: 'kind=geometric,first=2,ratio=2,n=8',
    },
    {
      q: 5,
      en: ['1210', '1200', '1100', '1020'],
      show: 'kind=interest,rate=10,n=2',
    },
  ],
  'angles-symmetry': [
    {
      q: 0,
      en: ['90°', '180°', '45°', '360°'],
      show: 'mode=angle,angle=90',
    },
    {
      q: 1,
      en: ['4', '2', '3', '8'],
    },
    {
      q: 2,
      en: ['Obtuse', 'Acute', 'A right angle', 'Reflex'],
      hi: ['अधिक कोण', 'न्यून कोण', 'समकोण', 'प्रतिवर्ती कोण'],
      show: 'mode=angle,angle=135',
    },
    {
      q: 3,
      en: ['4', '2', '1', '8'],
      show: 'mode=mirror,shape=square,line=45',
    },
    {
      q: 7,
      en: ['115°', '25°', '125°', '295°'],
    },
  ],
  'number-zoom': [
    {
      q: 0,
      en: ['−5 °C', '−2 °C', 'Both are equal', '0 °C'],
      hi: ['−5 °C', '−2 °C', 'दोनों बराबर', '0 °C'],
    },
    {
      q: 1,
      en: ['−3', '3', '−11', '11'],
      show: 'mode=add,a=4,b=-7',
    },
    {
      q: 4,
      en: ['3.4', '3.35', 'They are equal', 'You cannot tell'],
      hi: ['3.4', '3.35', 'दोनों बराबर हैं', 'पता नहीं चल सकता'],
    },
    {
      q: 5,
      en: ['7', '−3', '−7', '3'],
      show: 'mode=subtract,a=2,b=-5',
    },
    {
      q: 9,
      en: ['3.407', '3.47', '3.047', '3.4007'],
      show: 'mode=zoom,x=3.407',
    },
  ],
  'data-charts': [
    {
      q: 0,
      en: ['How many there are', 'How heavy it is', 'How old it is', 'Its colour'],
      hi: ['कितनी संख्या है', 'कितना भारी है', 'कितना पुराना है', 'उसका रंग'],
    },
    {
      q: 2,
      en: ['24', '8', '20', '5'],
      show: 'chart=bar,mango=8,apple=5,banana=6,grapes=3,guava=2',
    },
    {
      q: 4,
      en: ['2 and a half', '5', '10', '3'],
      hi: ['2 पूरे और एक आधा', '5', '10', '3'],
    },
    {
      q: 6,
      en: ['25%', '6%', '40%', '24%'],
      show: 'chart=pie,mango=8,apple=5,banana=6,grapes=3,guava=2',
    },
    {
      q: 8,
      en: ['A line graph', 'A pie chart', 'A picture chart', 'A table of names'],
      hi: ['रेखा आलेख', 'वृत्त आलेख', 'चित्रालेख', 'नामों की सूची'],
    },
  ],
  'digestion-breathing': [
    {
      q: 0,
      en: ['In the mouth', 'In the stomach', 'In the small intestine', 'In the large intestine'],
      hi: ['मुँह में', 'आमाशय में', 'छोटी आँत में', 'बड़ी आँत में'],
      show: 'mode=food,place=1',
    },
    {
      q: 2,
      en: ['In the small intestine', 'In the stomach', 'In the food pipe', 'In the mouth'],
      hi: ['छोटी आँत में', 'आमाशय में', 'ग्रासनली में', 'मुँह में'],
      show: 'mode=food,place=4',
    },
    {
      q: 4,
      en: ['It moves down', 'It moves up', 'It stays still', 'It fills with air'],
      hi: ['वह नीचे जाता है', 'वह ऊपर जाता है', 'वह स्थिर रहता है', 'वह वायु से भरता है'],
    },
    {
      q: 6,
      en: ['7.5 L', '30 L', '15.5 L', '0.75 L'],
      show: 'mode=air,rate=15,depth=0.5',
    },
    {
      q: 9,
      en: ['0.5 L', '2.1 L', '1.6 L', '5 L'],
    },
  ],
  'eye-prism': [
    {
      q: 0,
      en: ['On the retina', 'On the eyelid', 'On the lens', 'On the iris'],
      hi: ['दृष्टिपटल पर', 'पलक पर', 'लेंस पर', 'परितारिका पर'],
    },
    {
      q: 1,
      en: ['Things far away', 'Things nearby', 'Colours', 'Nothing at all'],
      hi: ['दूर की वस्तुएँ', 'पास की वस्तुएँ', 'रंग', 'कुछ भी नहीं'],
      show: 'mode=eye,eye=short,strength=2,glasses=0,distance=6',
    },
    {
      q: 4,
      en: ['Violet is bent more than red', 'Red is bent more than violet', 'Glass is coloured', 'Light gets warmer'],
      hi: ['बैंगनी, लाल से अधिक मुड़ता है', 'लाल, बैंगनी से अधिक मुड़ता है', 'काँच रंगीन है', 'प्रकाश गर्म होता है'],
      show: 'mode=prism,material=crown,apex=60,incidence=50',
    },
    {
      q: 5,
      en: ['−0.5 m', '−2 m', '0.2 m', '−20 m'],
    },
    {
      q: 6,
      en: ['−2 D', '−0.5 D', '2 D', '−5 D'],
      show: 'mode=eye,eye=short,strength=2,glasses=-2,distance=6',
    },
  ],
  'levers-pressure': [
    {
      q: 1,
      en: ['1.5 m', '2 m', '2.7 m', '0.7 m'],
    },
    {
      q: 2,
      en: ['3 m', '2 m', '1.3 m', '6 m'],
      show: 'mode=lever,left=6,leftAt=2,right=4,rightAt=3',
    },
    {
      q: 4,
      en: ['98 kPa', '9.8 kPa', '980 kPa', '10 kPa'],
      show: 'mode=depth,liquid=water,depth=10',
    },
    {
      q: 5,
      en: ['The pressure is larger', 'The force is larger', 'It is heavier', 'It is colder'],
      hi: ['दाब अधिक होता है', 'बल अधिक होता है', 'वह भारी है', 'वह ठंडा है'],
    },
    {
      q: 6,
      en: ['2000 N', '500 N', '100 N', '20 N'],
      show: 'mode=press,push=100,large=100',
    },
  ],
  'atom-light': [
    {
      q: 0,
      en: ['The atom sends out light', 'The atom takes in light', 'The atom breaks apart', 'Nothing'],
      hi: ['परमाणु प्रकाश निकालता है', 'परमाणु प्रकाश लेता है', 'परमाणु टूट जाता है', 'कुछ नहीं'],
      show: 'from=3,to=2',
    },
    {
      q: 3,
      en: ['−3.4 eV', '−6.8 eV', '−13.6 eV', '−1.5 eV'],
      show: 'from=3,to=2',
    },
    {
      q: 4,
      en: ['1.89 eV', '4.91 eV', '3.40 eV', '12.1 eV'],
      show: 'from=3,to=2',
    },
    {
      q: 6,
      en: ['From 4 to 2', 'From 3 to 2', 'From 2 to 1', 'From 2 to 4'],
      hi: ['4 से 2', '3 से 2', '2 से 1', '2 से 4'],
      show: 'from=4,to=2',
    },
    {
      q: 7,
      en: ['13.6 eV', '3.4 eV', '10.2 eV', '1 eV'],
      show: 'from=2,to=1',
    },
  ],
  'organic-molecules': [
    {
      q: 0,
      en: ['4', '2', '3', '6'],
    },
    {
      q: 2,
      en: ['C₄H₁₀', 'C₄H₈', 'C₄H₄', 'C₁₀H₄'],
      show: 'family=alkane,carbons=4',
    },
    {
      q: 3,
      en: ['A double bond', 'An OH group', 'More oxygen', 'A ring'],
      hi: ['द्विआबंध', 'OH समूह', 'अधिक ऑक्सीजन', 'वलय'],
      show: 'family=alkene,carbons=2',
    },
    {
      q: 5,
      en: ['OH and COOH', 'H and O', 'CH₃ and CH₂', 'NH₂ and OH'],
      hi: ['OH और COOH', 'H और O', 'CH₃ और CH₂', 'NH₂ और OH'],
    },
    {
      q: 8,
      en: ['OH sits on carbon 2', 'There are 2 OH groups', 'It has 2 carbon atoms', 'It has 2 names'],
      hi: ['OH कार्बन 2 पर है', 'उसमें 2 OH समूह हैं', 'उसमें 2 कार्बन हैं', 'उसके 2 नाम हैं'],
      show: 'family=alcohol,carbons=3,position=2',
    },
  ],
  'dna-protein': [
    {
      q: 0,
      en: ['A with T, G with C', 'A with G, T with C', 'A with C, G with T', 'A with A, G with G'],
      hi: ['A के साथ T, G के साथ C', 'A के साथ G, T के साथ C', 'A के साथ C, G के साथ T', 'A के साथ A, G के साथ G'],
    },
    {
      q: 3,
      en: ['3', '1', '4', '20'],
    },
    {
      q: 4,
      en: ['300', '100', '33', '400'],
    },
    {
      q: 5,
      en: ['64', '12', '20', '16'],
    },
    {
      q: 8,
      en: ['UAG is a stop sign', 'UAG is a start sign', 'T does not exist in DNA', 'The gene is copied twice'],
      hi: ['UAG रुकने का संकेत है', 'UAG आरंभ का संकेत है', 'DNA में T नहीं होता', 'जीन की दो प्रतियाँ बनती हैं'],
      show: 'base=T,place=19',
    },
  ],
  'enzymes': [
    {
      q: 1,
      en: ['The notch where the substance fits', 'The warmest place', 'The end of the protein', 'The place where it is made'],
      hi: ['वह खाँचा जिसमें पदार्थ बैठता है', 'सबसे गर्म जगह', 'प्रोटीन का सिरा', 'जहाँ वह बनता है'],
    },
    {
      q: 3,
      en: ['37 to 40 °C', '0 to 5 °C', '60 to 70 °C', '100 °C'],
      hi: ['37 से 40 °C', '0 से 5 °C', '60 से 70 °C', '100 °C'],
      show: 'enzyme=amylase,temperature=39,ph=7,amount=2',
    },
    {
      q: 4,
      en: ['It loses its shape', 'It works twice as fast', 'It freezes', 'It is used up'],
      hi: ['उसका आकार बिगड़ जाता है', 'वह दोगुना तेज़ होता है', 'वह जम जाता है', 'वह ख़र्च हो जाता है'],
      show: 'enzyme=amylase,temperature=60,ph=7,amount=20',
    },
    {
      q: 5,
      en: ['In the stomach', 'In the mouth', 'In the lungs', 'In the blood'],
      hi: ['आमाशय में', 'मुँह में', 'फेफड़ों में', 'रक्त में'],
      show: 'enzyme=pepsin,axis=ph,temperature=39,ph=2,amount=20',
    },
    {
      q: 8,
      en: ['75%', '50%', '25%', '60%'],
      show: 'enzyme=amylase,temperature=39,ph=7,amount=6',
    },
  ],
  'epidemic': [
    {
      q: 1,
      en: ['It prepares the immune system', 'It kills all germs in the air', 'It makes the blood warmer', 'It replaces sleep'],
      hi: ['वह प्रतिरक्षा तंत्र को तैयार करता है', 'वह वायु के सभी रोगाणु मारता है', 'वह रक्त को गर्म करता है', 'वह नींद की जगह लेता है'],
    },
    {
      q: 2,
      en: ['27', '9', '6', '12'],
    },
    {
      q: 5,
      en: ['75%', '25%', '40%', '96%'],
      show: 'spread=4,days=8,vaccinated=75',
    },
    {
      q: 7,
      en: ['1.8', '3', '1.2', '0.6'],
      show: 'spread=3,days=8,vaccinated=40',
    },
    {
      q: 9,
      en: ['Flu is caused by a virus', 'Flu is not a disease', 'They are too strong', 'They work only in summer'],
      hi: ['फ़्लू विषाणु से होता है', 'फ़्लू रोग नहीं है', 'वे बहुत तेज़ हैं', 'वे केवल गर्मी में काम करते हैं'],
    },
  ],
  'kidneys': [
    {
      q: 1,
      en: ['Urea', 'Sugar', 'Oxygen', 'Protein'],
      hi: ['यूरिया', 'शर्करा', 'ऑक्सीजन', 'प्रोटीन'],
    },
    {
      q: 3,
      en: ['Back in the blood', 'In the stomach', 'In the lungs', 'It evaporates'],
      hi: ['रक्त में वापस', 'आमाशय में', 'फेफड़ों में', 'वह वाष्पित होता है'],
      show: 'drink=1.5,sweat=0.5,salt=5',
    },
    {
      q: 4,
      en: ['The kidneys save water', 'The kidneys stop working', 'Sweat gets into the urine', 'You ate too little'],
      hi: ['वृक्क पानी बचाते हैं', 'वृक्क काम बंद कर देते हैं', 'पसीना मूत्र में जाता है', 'आपने कम खाया'],
    },
    {
      q: 6,
      en: ['Diabetes', 'A cold', 'A broken bone', 'Short sight'],
      hi: ['मधुमेह', 'ज़ुकाम', 'टूटी हड्डी', 'निकट-दृष्टि दोष'],
    },
    {
      q: 8,
      en: ['−2.14 L', '2.14 L', '−0.64 L', '−4.14 L'],
      show: 'drink=1,sweat=3,salt=5',
    },
  ],
  'circle-theorems': [
    {
      q: 0,
      en: ['90°', '180°', '60°', '45°'],
      show: 'mode=centre,a=180,b=0,p=80',
    },
    {
      q: 1,
      en: ['60°', '120°', '240°', '90°'],
      show: 'mode=centre,a=210,b=330,p=80',
    },
    {
      q: 3,
      en: ['95°', '85°', '185°', '5°'],
      show: 'mode=cyclic,a=210,b=330,p=80,q=270',
    },
    {
      q: 5,
      en: ['24 cm', '16 cm', '36 cm', '28 cm'],
      show: 'mode=tangent,far=26',
    },
    {
      q: 9,
      en: ['12 m', '27 m', '17 m', '9 m'],
    },
  ],
  'correlation': [
    {
      q: 1,
      en: ['Negative', 'Positive', 'None', 'Perfect'],
      hi: ['ऋणात्मक', 'धनात्मक', 'कोई नहीं', 'पूर्ण'],
      show: 'data=phone,outlier=no,spread=8',
    },
    {
      q: 2,
      en: ['From −1 to 1', 'From 0 to 100', 'From 0 to 1', 'Any number'],
      hi: ['−1 से 1 तक', '0 से 100 तक', '0 से 1 तक', 'कोई भी संख्या'],
    },
    {
      q: 3,
      en: ['58', '34', '170', '146'],
    },
    {
      q: 6,
      en: ['No, hot weather causes both', 'Yes, always', 'Yes, but only for children', 'Nobody can know'],
      hi: ['नहीं, गर्म मौसम दोनों का कारण है', 'हाँ, हमेशा', 'हाँ, पर केवल बच्चों में', 'कोई नहीं जान सकता'],
    },
    {
      q: 9,
      en: ['14', '2', '6', '36'],
    },
  ],
  'optimum-slopes': [
    {
      q: 0,
      en: ['Zero', 'One', 'As large as possible', 'Negative'],
      hi: ['शून्य', 'एक', 'जितना हो सके उतना बड़ा', 'ऋणात्मक'],
    },
    {
      q: 1,
      en: ['40 − 4x', '40 − 2x', '40x − 4', '20 − x'],
    },
    {
      q: 2,
      en: ['10 m', '20 m', '13.3 m', '5 m'],
      show: 'mode=fence,fence=40,side=10',
    },
    {
      q: 5,
      en: ['2000 cm³', '4500 cm³', '3125 cm³', '500 cm³'],
      show: 'mode=box,sheet=30,cut=5',
    },
    {
      q: 9,
      en: ['2', '0', '0.6', '−2'],
      show: 'mode=field,law=cooling,first=8',
    },
  ],
  'counting-trees': [
    {
      q: 0,
      en: ['3/5', '3/2', '1/3', '2/5'],
      show: 'mode=tree,red=3,blue=2,back=no',
    },
    {
      q: 1,
      en: ['2/4', '3/5', '2/5', '3/4'],
      show: 'mode=tree,red=3,blue=2,back=no',
    },
    {
      q: 4,
      en: ['15', '30', '12', '36'],
      show: 'mode=choose,n=6,k=2',
    },
    {
      q: 5,
      en: ['30', '15', '12', '720'],
      show: 'mode=choose,n=6,k=2',
    },
    {
      q: 7,
      en: ['1/8', '3/8', '1/6', '1/2'],
      show: 'mode=binomial,n=3,k=3,p=50',
    },
  ],
}
