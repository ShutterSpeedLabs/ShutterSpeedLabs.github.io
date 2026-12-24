/** What a lesson plan needs beyond the worksheet and the guide. Texts are English, then Hindi. */
export interface Plan {
  /** A question from daily life to open the lesson. */
  open: [string, string]
  /** What students often get wrong, and how to put it right. */
  mistakes: { wrong: [string, string]; right: [string, string] }[]
}

export const plans: Record<string, Plan> = {
  'function-transformer': {
    open: ['A photo can be moved, stretched or flipped on a phone. Can we do the same to a graph?', 'फ़ोन पर फ़ोटो को खिसका, खींच या पलट सकते हैं। क्या ग्राफ़ के साथ भी ऐसा हो सकता है?'],
    mistakes: [
      { wrong: ['f(x − 2) moves the graph to the left.', 'f(x − 2) ग्राफ़ को बाईं ओर ले जाता है।'], right: ['It moves right. The input must be 2 larger to give the same height.', 'वह दाईं ओर जाता है। वही ऊँचाई पाने के लिए इनपुट 2 बड़ा होना चाहिए।'] },
      { wrong: ['A bigger b makes the graph wider.', 'बड़ा b ग्राफ़ को चौड़ा करता है।'], right: ['A bigger b squeezes it, because x is used up faster.', 'बड़ा b उसे सिकोड़ता है, क्योंकि x जल्दी पूरा हो जाता है।'] },
    ],
  },
  'unit-circle': {
    open: ['You sit on a giant wheel. How does your height change during one full turn?', 'आप बड़े झूले (जायंट व्हील) पर बैठे हैं। एक चक्कर में आपकी ऊँचाई कैसे बदलती है?'],
    mistakes: [
      { wrong: ['sin θ grows evenly with the angle.', 'sin θ कोण के साथ एक समान बढ़ता है।'], right: ['It grows fast at first, then slowly, and stops growing at 90°.', 'वह पहले तेज़, फिर धीरे बढ़ता है, और 90° पर रुक जाता है।'] },
      { wrong: ['sin and cos can be larger than 1.', 'sin और cos 1 से बड़े हो सकते हैं।'], right: ['They are sides inside a circle of radius 1, so they stay between −1 and 1.', 'वे 1 त्रिज्या वाले वृत्त के भीतर की भुजाएँ हैं, इसलिए −1 और 1 के बीच रहते हैं।'] },
    ],
  },
  'fractions-lab': {
    open: ['One pizza is shared by 4 people and another by 6 people. Who gets the bigger piece?', 'एक रोटी 4 लोगों में और दूसरी 6 लोगों में बँटती है। बड़ा टुकड़ा किसे मिलेगा?'],
    mistakes: [
      { wrong: ['1/6 is bigger than 1/4, because 6 is bigger than 4.', '1/6, 1/4 से बड़ा है, क्योंकि 6, 4 से बड़ा है।'], right: ['More parts means smaller parts. Compare the two bars.', 'अधिक भाग यानी छोटे भाग। दोनों पट्टियों की तुलना करें।'] },
      { wrong: ['To add fractions, add the tops and add the bottoms.', 'भिन्न जोड़ने के लिए अंश से अंश और हर से हर जोड़ें।'], right: ['The parts must be the same size first, so use a common denominator.', 'पहले भाग समान आकार के होने चाहिए, इसलिए समान हर बनाएँ।'] },
    ],
  },
  'area-under-curve': {
    open: ['How could you find the area of a pond with a curved edge, using only rectangular tiles?', 'केवल आयताकार टाइलों से टेढ़े किनारे वाले तालाब का क्षेत्रफल कैसे निकालेंगे?'],
    mistakes: [
      { wrong: ['More rectangles always give the exact area.', 'अधिक आयत हमेशा सही क्षेत्रफल देते हैं।'], right: ['They get closer and closer. The exact area is the limit.', 'वे और पास पहुँचते हैं। सही क्षेत्रफल सीमा (limit) है।'] },
      { wrong: ['The left rule is always too small.', 'बायाँ नियम हमेशा कम देता है।'], right: ['Only on a rising curve. On a falling curve it is too large.', 'केवल बढ़ते वक्र पर। घटते वक्र पर वह अधिक देता है।'] },
    ],
  },
  'projectile-motion': {
    open: ['Which hits the ground first: a ball thrown sideways or one dropped at the same moment?', 'कौन पहले ज़मीन पर गिरेगी: आड़ी फेंकी गेंद या उसी क्षण छोड़ी गई गेंद?'],
    mistakes: [
      { wrong: ['A force pushes the ball forward while it flies.', 'उड़ते समय कोई बल गेंद को आगे धकेलता है।'], right: ['Without air, only gravity acts. The sideways speed just stays.', 'वायु न हो तो केवल गुरुत्व लगता है। क्षैतिज चाल वैसी ही रहती है।'] },
      { wrong: ['At the top the ball has no speed.', 'सबसे ऊपर गेंद की चाल शून्य होती है।'], right: ['Only the upward speed is 0. It still moves sideways.', 'केवल ऊपर की चाल 0 होती है। वह आड़ी चलती रहती है।'] },
    ],
  },
  'wave-interference': {
    open: ['Drop two stones into still water. What happens where the ripples meet?', 'शांत पानी में दो पत्थर डालें। जहाँ लहरें मिलती हैं, वहाँ क्या होता है?'],
    mistakes: [
      { wrong: ['Waves bounce off each other.', 'तरंगें एक-दूसरे से टकराकर लौटती हैं।'], right: ['They pass through each other and add up for a moment.', 'वे एक-दूसरे के आर-पार जाती हैं और पल भर के लिए जुड़ती हैं।'] },
      { wrong: ['Dark bands have no waves at all.', 'अँधेरी पट्टियों में कोई तरंग नहीं होती।'], right: ['Two waves arrive there and cancel each other.', 'वहाँ दो तरंगें पहुँचकर एक-दूसरे को मिटा देती हैं।'] },
    ],
  },
  'circuit-builder': {
    open: ['One bulb in a string of lights breaks and all go dark. Why does this not happen at home?', 'झालर का एक बल्ब ख़राब हो तो कभी-कभी सब बुझ जाते हैं। घर में ऐसा क्यों नहीं होता?'],
    mistakes: [
      { wrong: ['Current is used up by the first resistor.', 'पहला प्रतिरोधक धारा को खर्च कर देता है।'], right: ['The same current flows all the way round a series circuit.', 'श्रेणी परिपथ में हर जगह वही धारा बहती है।'] },
      { wrong: ['Adding a resistor always lowers the current.', 'प्रतिरोधक जोड़ने से धारा हमेशा घटती है।'], right: ['Not in parallel: a new path lets more current flow.', 'समांतर में नहीं: नया मार्ग अधिक धारा बहने देता है।'] },
    ],
  },
  'force-ramp': {
    open: ['Why is it easier to push a heavy box up a long ramp than to lift it?', 'भारी डिब्बा उठाने से लंबे ढलान पर धकेलना आसान क्यों है?'],
    mistakes: [
      { wrong: ['Heavy blocks slide faster.', 'भारी ब्लॉक तेज़ फिसलते हैं।'], right: ['Without friction the mass cancels, so all slide alike.', 'घर्षण न हो तो द्रव्यमान कट जाता है, सब एक जैसे फिसलते हैं।'] },
      { wrong: ['A resting block has no forces on it.', 'स्थिर ब्लॉक पर कोई बल नहीं होता।'], right: ['The forces are there, but they balance.', 'बल होते हैं, पर वे संतुलित होते हैं।'] },
    ],
  },
  'balance-equations': {
    open: ['Two bags of rice and 3 kg balance 9 kg on a scale. How heavy is one bag?', 'तराजू पर चावल की दो थैलियाँ और 3 kg मिलकर 9 kg के बराबर हैं। एक थैली कितनी भारी है?'],
    mistakes: [
      { wrong: ['You can take 3 away from one side only.', 'केवल एक पक्ष से 3 घटा सकते हैं।'], right: ['Then the scale tips. Do the same to both sides.', 'तब तराजू झुक जाएगा। दोनों पक्षों पर एक ही काम करें।'] },
      { wrong: ['"=" means "write the answer here".', '"=" का अर्थ है "यहाँ उत्तर लिखें"।'], right: ['"=" means that both sides are worth the same.', '"=" का अर्थ है कि दोनों पक्षों का मान बराबर है।'] },
    ],
  },
  'coordinate-plane': {
    open: ['How would you tell a friend how steep a ramp is, using only numbers?', 'केवल संख्याओं से मित्र को कैसे बताएँगे कि ढलान कितनी खड़ी है?'],
    mistakes: [
      { wrong: ['A bigger b makes the line steeper.', 'बड़ा b रेखा को अधिक खड़ी करता है।'], right: ['b only slides the line up or down. m sets the steepness.', 'b रेखा को केवल ऊपर-नीचे सरकाता है। खड़ापन m तय करता है।'] },
      { wrong: ['Slope is run divided by rise.', 'ढाल, क्षैतिज दूरी ÷ चढ़ाव है।'], right: ['It is rise divided by run: up first, then across.', 'वह चढ़ाव ÷ क्षैतिज दूरी है: पहले ऊपर, फिर आड़ा।'] },
    ],
  },
  'quadratic-explorer': {
    open: ['Throw a ball to a friend. What shape does its path make?', 'मित्र की ओर गेंद फेंकें। उसका रास्ता कौन सा आकार बनाता है?'],
    mistakes: [
      { wrong: ['Every parabola crosses the x-axis twice.', 'हर परवलय x-अक्ष को दो बार काटता है।'], right: ['It can also touch it once or miss it. Check D.', 'वह एक बार छू भी सकता है या बिल्कुल नहीं। D देखें।'] },
      { wrong: ['The vertex is always at x = 0.', 'शीर्ष हमेशा x = 0 पर होता है।'], right: ['Only when b = 0. In general it is at x = −b/(2a).', 'केवल b = 0 होने पर। सामान्यतः वह x = −b/(2a) पर होता है।'] },
    ],
  },
  'ratio-percent': {
    open: ['One shop says "20% off" and another says "50 off". Which is better?', 'एक दुकान "20% छूट" और दूसरी "50 की छूट" देती है। कौन सी बेहतर है?'],
    mistakes: [
      { wrong: ['20% is always the same amount.', '20% हमेशा एक ही राशि है।'], right: ['It depends on the whole: 20% of 50 is 10, but 20% of 500 is 100.', 'यह पूर्ण पर निर्भर है: 50 का 20%, 10 है, पर 500 का 20%, 100 है।'] },
      { wrong: ['Up 10% and then down 10% brings you back.', '10% बढ़ाकर 10% घटाने से पहले जितना हो जाता है।'], right: ['The second 10% is of a larger number, so you end lower.', 'दूसरा 10% बड़ी संख्या का है, इसलिए अंत में कम मिलता है।'] },
    ],
  },
  'circle-pi': {
    open: ['Wrap a string around a cup, then lay it across the top. How many times does it fit across?', 'कप के चारों ओर धागा लपेटें, फिर उसे कप के मुँह पर आर-पार रखें। वह कितनी बार आता है?'],
    mistakes: [
      { wrong: ['π is larger for bigger circles.', 'बड़े वृत्तों में π बड़ा होता है।'], right: ['It is the same for every circle: around ÷ across.', 'वह हर वृत्त के लिए समान है: परिधि ÷ व्यास।'] },
      { wrong: ['Double the radius gives double the area.', 'त्रिज्या दोगुनी तो क्षेत्रफल दोगुना।'], right: ['The area becomes 4 times as large, because r is squared.', 'क्षेत्रफल 4 गुना होता है, क्योंकि r का वर्ग होता है।'] },
    ],
  },
  'derivative-visualizer': {
    open: ['A car travels 60 km in one hour. Was it always going at 60 km/h?', 'एक कार एक घंटे में 60 km चलती है। क्या वह हर समय 60 km/h पर थी?'],
    mistakes: [
      { wrong: ['The derivative is the height of the curve.', 'अवकलज वक्र की ऊँचाई है।'], right: ['It is the steepness of the curve at that point.', 'वह उस बिंदु पर वक्र की ढाल है।'] },
      { wrong: ['h can be set to 0 straight away.', 'h को सीधे 0 रख सकते हैं।'], right: ['Then we divide by 0. We let h get closer and closer to 0 instead.', 'तब 0 से भाग देना पड़ता है। इसलिए h को 0 के और पास ले जाते हैं।'] },
    ],
  },
  'geometry-transformations': {
    open: ['Look at a rangoli or a floor pattern. Which shapes are moved, turned or mirrored?', 'रंगोली या फ़र्श का नमूना देखें। कौन सी आकृतियाँ खिसकी, घूमी या प्रतिबिंबित हैं?'],
    mistakes: [
      { wrong: ['Reflecting in the x-axis changes the x value.', 'x-अक्ष में प्रतिबिंब x का मान बदलता है।'], right: ['It changes the sign of y. The point goes to the other side of the x-axis.', 'वह y का चिह्न बदलता है। बिंदु x-अक्ष की दूसरी ओर जाता है।'] },
      { wrong: ['A scale of 2 doubles the area.', 'मापक 2 क्षेत्रफल दोगुना करता है।'], right: ['It doubles the sides, so the area becomes 4 times as large.', 'वह भुजाएँ दोगुनी करता है, इसलिए क्षेत्रफल 4 गुना होता है।'] },
    ],
  },
  'probability-lab': {
    open: ['You toss a coin and get heads 5 times in a row. What comes next?', 'सिक्के पर लगातार 5 बार चित आता है। अगली बार क्या आएगा?'],
    mistakes: [
      { wrong: ['After many lefts, a right is "due".', 'कई बार बाएँ के बाद अब दाएँ की "बारी" है।'], right: ['Each peg is a new, separate chance. It has no memory.', 'हर खूँटी एक नया, अलग संयोग है। उसे पिछला याद नहीं रहता।'] },
      { wrong: ['With p = 0.5, half the balls must land in the middle bin.', 'p = 0.5 पर आधी गेंदें बीच के बिन में ही गिरेंगी।'], right: ['Most land near the middle, but only about 27% land in bin 4 of 8 rows.', 'अधिकतर बीच के पास गिरती हैं, पर 8 पंक्तियों में बिन 4 में केवल लगभग 27%।'] },
    ],
  },
  'data-distributions': {
    open: ['Five friends have 10 each. Then a very rich person joins them. Is the average still fair?', 'पाँच मित्रों के पास 10-10 हैं। फिर एक बहुत अमीर व्यक्ति आता है। क्या औसत अब भी सही तस्वीर देता है?'],
    mistakes: [
      { wrong: ['The mean must be one of the values.', 'माध्य आँकड़ों में से ही कोई मान होता है।'], right: ['It is a balance point and can lie between values.', 'वह संतुलन बिंदु है और मानों के बीच हो सकता है।'] },
      { wrong: ['The median is the average of the largest and the smallest.', 'माध्यिका सबसे बड़े और सबसे छोटे का औसत है।'], right: ['It is the middle value after sorting.', 'वह क्रम में लगाने के बाद बीच का मान है।'] },
    ],
  },
  'optics-bench': {
    open: ['Look at a page through a magnifying glass, then hold it far away. What changes?', 'आवर्धक काँच से पन्ना देखें, फिर काँच को दूर ले जाएँ। क्या बदलता है?'],
    mistakes: [
      { wrong: ['Half a lens gives half an image.', 'आधा लेंस आधा प्रतिबिंब बनाता है।'], right: ['The whole image is still there, only dimmer.', 'पूरा प्रतिबिंब बनता है, केवल धुंधला।'] },
      { wrong: ['A virtual image can be caught on a screen.', 'आभासी प्रतिबिंब पर्दे पर लिया जा सकता है।'], right: ['The rays only seem to come from it, so nothing appears on a screen.', 'किरणें केवल वहाँ से आती लगती हैं, इसलिए पर्दे पर कुछ नहीं दिखता।'] },
    ],
  },
  'energy-skate-park': {
    open: ['A swing never goes higher than where you let it go. Why?', 'झूला छोड़ी गई ऊँचाई से अधिक ऊपर कभी नहीं जाता। क्यों?'],
    mistakes: [
      { wrong: ['Energy is lost for ever because of friction.', 'घर्षण से ऊर्जा हमेशा के लिए खो जाती है।'], right: ['It turns into heat. The total stays the same.', 'वह ऊष्मा में बदलती है। कुल ऊर्जा वही रहती है।'] },
      { wrong: ['A heavier skater is faster at the bottom.', 'भारी स्केटर नीचे अधिक तेज़ होता है।'], right: ['The mass cancels, so the speed is the same.', 'द्रव्यमान कट जाता है, इसलिए चाल वही रहती है।'] },
    ],
  },
  'collisions-lab': {
    open: ['In carrom or pool, one piece hits another and nearly stops. Where did its motion go?', 'कैरम में स्ट्राइकर गोटी से टकराकर लगभग रुक जाता है। उसकी गति कहाँ गई?'],
    mistakes: [
      { wrong: ['Momentum is lost when things stick together.', 'चिपकने पर संवेग कम हो जाता है।'], right: ['The total momentum stays. Only kinetic energy is lost.', 'कुल संवेग वही रहता है। केवल गतिज ऊर्जा घटती है।'] },
      { wrong: ['The bigger cart always pushes harder.', 'बड़ी गाड़ी हमेशा अधिक ज़ोर से धकेलती है।'], right: ['Both carts feel the same force. The lighter one changes speed more.', 'दोनों पर बराबर बल लगता है। हल्की गाड़ी की चाल अधिक बदलती है।'] },
    ],
  },
  'pendulum-springs': {
    open: ['Does a child on a swing move faster than an adult on the same swing?', 'क्या एक ही झूले पर बच्चा बड़े व्यक्ति से जल्दी झूलता है?'],
    mistakes: [
      { wrong: ['Heavier things swing more slowly.', 'भारी चीज़ें धीरे झूलती हैं।'], right: ["The mass does not change the pendulum's period, only the length does.", 'द्रव्यमान लोलक का आवर्तकाल नहीं बदलता, केवल लंबाई बदलती है।'] },
      { wrong: ['A bigger push gives a longer period.', 'ज़ोर से धकेलने पर आवर्तकाल बढ़ता है।'], right: ['For small swings the period stays the same.', 'छोटे दोलनों में आवर्तकाल वही रहता है।'] },
    ],
  },
  'sound-harmonics': {
    open: ['Why does a guitar string sound higher when you press it near the middle?', 'गिटार के तार को बीच के पास दबाने पर स्वर ऊँचा क्यों होता है?'],
    mistakes: [
      { wrong: ['Plucking harder gives a higher note.', 'ज़ोर से छेड़ने पर स्वर ऊँचा होता है।'], right: ['It gives a louder note. The pitch stays the same.', 'स्वर तेज़ (प्रबल) होता है। ऊँचाई वही रहती है।'] },
      { wrong: ['The nodes move along the string.', 'निस्पंद तार पर चलते हैं।'], right: ['They stay in place. Only the parts between them swing.', 'वे अपनी जगह रहते हैं। केवल बीच के भाग हिलते हैं।'] },
    ],
  },
  'ph-scale': {
    open: ['Turmeric stains turn red when you wash them with soap. Why?', 'हल्दी का दाग साबुन से धोने पर लाल हो जाता है। क्यों?'],
    mistakes: [
      { wrong: ['pH 4 is twice as acidic as pH 8.', 'pH 4, pH 8 से दोगुना अम्लीय है।'], right: ['Each step is 10 times. pH 4 has 10,000 times more H⁺ than pH 8.', 'हर कदम 10 गुना है। pH 4 में pH 8 से 10,000 गुना अधिक H⁺ हैं।'] },
      { wrong: ['A base is not dangerous.', 'क्षार ख़तरनाक नहीं होता।'], right: ['Strong bases such as caustic soda burn the skin too.', 'कास्टिक सोडा जैसे प्रबल क्षार भी त्वचा जला देते हैं।'] },
    ],
  },
  'balancing-equations': {
    open: ['You have 10 slices of bread and 3 pieces of cheese. How many sandwiches can you make?', 'आपके पास ब्रेड की 10 स्लाइस और पनीर के 3 टुकड़े हैं। कितने सैंडविच बनेंगे?'],
    mistakes: [
      { wrong: ['You may change the small numbers.', 'नीचे की छोटी संख्याएँ बदल सकते हैं।'], right: ['That makes a different substance. Change only the big numbers in front.', 'उससे दूसरा पदार्थ बन जाता है। केवल आगे की संख्याएँ बदलें।'] },
      { wrong: ['The number of molecules must be equal on both sides.', 'दोनों ओर अणुओं की संख्या बराबर होनी चाहिए।'], right: ['The number of atoms of each kind must be equal.', 'हर प्रकार के परमाणुओं की संख्या बराबर होनी चाहिए।'] },
    ],
  },
  'atomic-explorer': {
    open: ['If you cut a gold wire again and again, when do you stop having gold?', 'सोने के तार को बार-बार काटें, तो वह कब सोना नहीं रहेगा?'],
    mistakes: [
      { wrong: ['Electrons go round like planets on fixed tracks.', 'इलेक्ट्रॉन ग्रहों की तरह तय मार्ग पर घूमते हैं।'], right: ['The rings only show energy levels. Electrons have no exact path.', 'वलय केवल ऊर्जा स्तर दिखाते हैं। इलेक्ट्रॉन का निश्चित मार्ग नहीं होता।'] },
      { wrong: ['More neutrons make a new element.', 'अधिक न्यूट्रॉन नया तत्व बनाते हैं।'], right: ['Only protons decide the element. Neutrons make isotopes.', 'तत्व केवल प्रोटॉन तय करते हैं। न्यूट्रॉन समस्थानिक बनाते हैं।'] },
    ],
  },
  'periodic-trends': {
    open: ['Which is bigger, an atom with 3 electrons or one with 9?', 'कौन बड़ा है, 3 इलेक्ट्रॉन वाला परमाणु या 9 वाला?'],
    mistakes: [
      { wrong: ['More electrons always make a bigger atom.', 'अधिक इलेक्ट्रॉन यानी हमेशा बड़ा परमाणु।'], right: ['In one period the stronger nucleus pulls the shell in.', 'एक ही आवर्त में अधिक प्रबल नाभिक कोश को भीतर खींचता है।'] },
      { wrong: ['A heavier atom is always bigger.', 'भारी परमाणु हमेशा बड़ा होता है।'], right: ['Sodium is lighter than argon, but much larger.', 'सोडियम आर्गन से हल्का है, पर बहुत बड़ा है।'] },
    ],
  },
  'gas-laws': {
    open: ['Why does a bag of chips puff up on a mountain?', 'पहाड़ पर चिप्स का पैकेट क्यों फूल जाता है?'],
    mistakes: [
      { wrong: ['Double the °C gives double the volume.', '°C दोगुना तो आयतन दोगुना।'], right: ['Use kelvin: 20 °C to 40 °C is only 293 K to 313 K.', 'केल्विन लें: 20 °C से 40 °C केवल 293 K से 313 K है।'] },
      { wrong: ['Gas particles get bigger when heated.', 'गर्म करने पर गैस के कण बड़े हो जाते हैं।'], right: ['They stay the same size but move faster and spread out.', 'उनका आकार वही रहता है, पर वे तेज़ चलते और फैलते हैं।'] },
    ],
  },
  'titration-lab': {
    open: ['How could you find out how sour a lemon really is?', 'नींबू वास्तव में कितना खट्टा है, यह कैसे पता करेंगे?'],
    mistakes: [
      { wrong: ['The pH rises evenly as base is added.', 'क्षार मिलाने पर pH एक समान बढ़ता है।'], right: ['It is slow, then it jumps, then it is slow again.', 'वह धीरे, फिर अचानक, फिर धीरे बदलता है।'] },
      { wrong: ['The end point is always at pH 7.', 'अंतिम बिंदु हमेशा pH 7 पर होता है।'], right: ['Only for a strong acid with a strong base.', 'केवल प्रबल अम्ल और प्रबल क्षार के लिए।'] },
    ],
  },
  'solutions-concentration': {
    open: ['Two glasses of lemonade have the same sugar, but one is larger. Which tastes sweeter?', 'शरबत के दो गिलासों में चीनी बराबर है, पर एक बड़ा है। कौन अधिक मीठा है?'],
    mistakes: [
      { wrong: ['Adding water removes some of the solute.', 'जल मिलाने से विलेय कम हो जाता है।'], right: ['The moles stay the same. Only the volume grows.', 'मोल वही रहते हैं। केवल आयतन बढ़ता है।'] },
      { wrong: ['The same mass means the same number of moles.', 'समान द्रव्यमान यानी समान मोल।'], right: ['It depends on the molar mass.', 'यह मोलर द्रव्यमान पर निर्भर है।'] },
    ],
  },
  'electrolysis-water': {
    open: ['Can we make fuel for a rocket from water?', 'क्या हम जल से रॉकेट का ईंधन बना सकते हैं?'],
    mistakes: [
      { wrong: ['Boiling and electrolysis both split water.', 'उबालना और विद्युत अपघटन दोनों जल को तोड़ते हैं।'], right: ['Boiling only makes steam, which is still H₂O.', 'उबालने से केवल भाप बनती है, जो H₂O ही है।'] },
      { wrong: ['Any battery can split water.', 'कोई भी बैटरी जल को तोड़ सकती है।'], right: ['It needs more than about 1.23 V.', 'उसे लगभग 1.23 V से अधिक चाहिए।'] },
    ],
  },
  'carbon-compounds': {
    open: ['What do cooking gas, petrol and candles have in common?', 'रसोई गैस, पेट्रोल और मोमबत्ती में क्या समान है?'],
    mistakes: [
      { wrong: ['Carbon can have any number of bonds.', 'कार्बन के कितने भी आबंध हो सकते हैं।'], right: ['It always has 4 in these compounds. Count them.', 'इन यौगिकों में हमेशा 4 होते हैं। गिनकर देखें।'] },
      { wrong: ['One formula means one substance.', 'एक सूत्र यानी एक ही पदार्थ।'], right: ['Butane has two structures with the same formula.', 'ब्यूटेन की एक ही सूत्र वाली दो संरचनाएँ हैं।'] },
    ],
  },
  'mole-concept': {
    open: ['Shopkeepers count eggs in dozens. How would you count grains of rice?', 'दुकानदार अंडे दर्जन में गिनते हैं। चावल के दाने कैसे गिनेंगे?'],
    mistakes: [
      { wrong: ['One mole of anything has the same mass.', 'किसी भी चीज़ के एक मोल का द्रव्यमान समान होता है।'], right: ['It has the same number of particles, not the same mass.', 'कणों की संख्या समान होती है, द्रव्यमान नहीं।'] },
      { wrong: ['A mole is a very small amount.', 'मोल बहुत छोटी मात्रा है।'], right: ['It is a huge number, 6 × 10²³, of very small things.', 'यह बहुत छोटी चीज़ों की बहुत बड़ी संख्या है, 6 × 10²³।'] },
    ],
  },
  'fourier-series': {
    open: ['How can one speaker play drums, a flute and a voice at the same time?', 'एक ही स्पीकर ढोल, बाँसुरी और आवाज़ एक साथ कैसे बजाता है?'],
    mistakes: [
      { wrong: ['Adding enough terms removes the overshoot.', 'पर्याप्त पद जोड़ने से उछाल मिट जाता है।'], right: ['It gets thinner, but it stays about 9% high.', 'वह पतला होता जाता है, पर लगभग 9% ऊँचा रहता है।'] },
      { wrong: ['A square wave needs all harmonics.', 'वर्ग तरंग को सभी हार्मोनिक चाहिए।'], right: ['It uses only the odd ones: 1, 3, 5 and so on.', 'वह केवल विषम लेती है: 1, 3, 5 और आगे।'] },
    ],
  },
  'cell-explorer': {
    open: ['If a cell were a factory, who would be the manager, the power station and the packing room?', 'यदि कोशिका एक कारखाना हो, तो प्रबंधक, बिजलीघर और पैकिंग कक्ष कौन होंगे?'],
    mistakes: [
      { wrong: ['Plant cells have chloroplasts instead of mitochondria.', 'पादप कोशिकाओं में सूत्रकणिका की जगह हरितलवक होते हैं।'], right: ['They have both, because they need energy at night too.', 'उनमें दोनों होते हैं, क्योंकि रात में भी ऊर्जा चाहिए।'] },
      { wrong: ['The cell wall and the membrane are the same.', 'कोशिका भित्ति और झिल्ली एक ही हैं।'], right: ['The wall is stiff and outside. The membrane decides what passes.', 'भित्ति कड़ी और बाहर होती है। झिल्ली तय करती है कि क्या गुज़रे।'] },
    ],
  },
  'solar-system': {
    open: ['If you lived on Mars, how often would you have a birthday?', 'यदि आप मंगल पर रहते, तो जन्मदिन कितने समय बाद आता?'],
    mistakes: [
      { wrong: ['All planets move at the same speed.', 'सभी ग्रह एक ही चाल से चलते हैं।'], right: ['The closer ones move faster.', 'सूर्य के पास वाले अधिक तेज़ चलते हैं।'] },
      { wrong: ['A year is 365 days on every planet.', 'हर ग्रह पर वर्ष 365 दिन का होता है।'], right: ['A year is one trip around the Sun, so each planet has its own.', 'वर्ष सूर्य का एक चक्कर है, इसलिए हर ग्रह का अपना वर्ष है।'] },
    ],
  },
  'dna-genetics': {
    open: ['Can two tall parents have a short child?', 'क्या दो लंबे माता-पिता की संतान छोटी हो सकती है?'],
    mistakes: [
      { wrong: ['Dominant means more common.', 'प्रभावी का अर्थ है अधिक आम।'], right: ['It only means that one copy is enough to show.', 'इसका अर्थ केवल यह है कि दिखने के लिए एक प्रति काफ़ी है।'] },
      { wrong: ['A 3 : 1 ratio means exactly 1 of every 4 is short.', '3 : 1 का अर्थ है हर 4 में ठीक 1 बौना।'], right: ['It is a chance for each one, like tossing coins.', 'यह हर एक के लिए संभावना है, सिक्का उछालने जैसी।'] },
    ],
  },
  'neural-network': {
    open: ['How could a machine learn to tell spam from real messages?', 'मशीन स्पैम और असली संदेश में अंतर करना कैसे सीख सकती है?'],
    mistakes: [
      { wrong: ['One neuron can learn anything with enough training.', 'पर्याप्त प्रशिक्षण से एक न्यूरॉन सब सीख सकता है।'], right: ['It can only draw one straight line. XOR needs more.', 'वह केवल एक सीधी रेखा खींच सकता है। XOR को अधिक चाहिए।'] },
      { wrong: ['The bias is an error.', 'बायस एक गलती है।'], right: ['It is a setting that slides the line.', 'वह रेखा को सरकाने वाली सेटिंग है।'] },
    ],
  },
  'sorting-visualizer': {
    open: ['How do you put a hand of playing cards in order?', 'आप हाथ के ताश के पत्तों को क्रम में कैसे लगाते हैं?'],
    mistakes: [
      { wrong: ['The method does not matter, the work is the same.', 'तरीका मायने नहीं रखता, काम उतना ही है।'], right: ['Watch the counters: they differ a lot.', 'गिनती देखें: उनमें बहुत अंतर है।'] },
      { wrong: ['Twice as many items take twice the time.', 'दोगुनी चीज़ों में दोगुना समय लगता है।'], right: ['For these methods it is about 4 times as long.', 'इन तरीकों में लगभग 4 गुना समय लगता है।'] },
    ],
  },
  'ac-circuits': {
    open: ['How does a radio pick one station out of hundreds in the air?', 'रेडियो हवा में मौजूद सैकड़ों में से एक स्टेशन कैसे चुनता है?'],
    mistakes: [
      { wrong: ['X_L and X_C simply add up.', 'X_L और X_C सीधे जुड़ जाते हैं।'], right: ['They work against each other: Z² = R² + (X_L − X_C)².', 'वे एक-दूसरे के विरुद्ध काम करते हैं: Z² = R² + (X_L − X_C)²।'] },
      { wrong: ['At resonance there is no resistance.', 'अनुनाद पर कोई प्रतिरोध नहीं रहता।'], right: ['R is still there. Only X_L and X_C cancel.', 'R बना रहता है। केवल X_L और X_C कटते हैं।'] },
    ],
  },
  'rotational-motion': {
    open: ['Why is a door handle far from the hinge?', 'दरवाज़े का हत्था कब्ज़े से दूर क्यों होता है?'],
    mistakes: [
      { wrong: ['Only the mass matters for turning.', 'घुमाने में केवल द्रव्यमान मायने रखता है।'], right: ['It also matters where the mass is. Far from the axis counts more.', 'यह भी मायने रखता है कि द्रव्यमान कहाँ है। अक्ष से दूर का असर अधिक है।'] },
      { wrong: ['Torque is the same as force.', 'बल आघूर्ण और बल एक ही हैं।'], right: ['It is force times distance from the axis.', 'वह बल × अक्ष से दूरी है।'] },
    ],
  },
  'molecular-viewer': {
    open: ['Tie 4 balloons together at their ends. Which way do they point?', '4 गुब्बारों के सिरे एक साथ बाँधें। वे किन दिशाओं में जाते हैं?'],
    mistakes: [
      { wrong: ['Molecules are flat, as drawn on paper.', 'अणु काग़ज़ की तरह समतल होते हैं।'], right: ['Methane points in four directions in space. Turn it and see.', 'मीथेन अंतरिक्ष में चार दिशाओं में फैलता है। घुमाकर देखें।'] },
      { wrong: ['Polar bonds always make a polar molecule.', 'ध्रुवीय आबंध हमेशा ध्रुवीय अणु बनाते हैं।'], right: ['In CO₂ the two pulls are opposite and cancel.', 'CO₂ में दोनों खिंचाव विपरीत हैं और कट जाते हैं।'] },
    ],
  },
  'ecosystem': {
    open: ['What would happen to a village if all the snakes disappeared?', 'यदि गाँव से सभी साँप गायब हो जाएँ तो क्या होगा?'],
    mistakes: [
      { wrong: ['Predators are bad for nature.', 'परभक्षी प्रकृति के लिए बुरे हैं।'], right: ['They keep the prey from eating all the plants.', 'वे शिकार को सारे पौधे खाने से रोकते हैं।'] },
      { wrong: ['Both numbers go up and down together.', 'दोनों संख्याएँ एक साथ बढ़ती-घटती हैं।'], right: ['The predators follow later, after their food has increased.', 'परभक्षी बाद में बढ़ते हैं, जब उनका भोजन बढ़ चुका होता है।'] },
    ],
  },
  'electromagnetic-induction': {
    open: ['A bicycle lamp can shine without a battery. How?', 'साइकिल की बत्ती बिना बैटरी के जल सकती है। कैसे?'],
    mistakes: [
      { wrong: ['A strong magnet resting in the coil makes current.', 'कुंडली में रखा शक्तिशाली चुंबक धारा बनाता है।'], right: ['The flux must change. A magnet at rest gives nothing.', 'फ्लक्स बदलना चाहिए। स्थिर चुंबक से कुछ नहीं मिलता।'] },
      { wrong: ['More turns make the magnet stronger.', 'अधिक फेरे चुंबक को शक्तिशाली बनाते हैं।'], right: ['The magnet is the same. Each turn adds its own EMF.', 'चुंबक वही है। हर फेरा अपना EMF जोड़ता है।'] },
    ],
  },
  'half-life': {
    open: ['Everyone tosses a coin, and heads sit down. How many are still standing after 3 rounds?', 'सब सिक्का उछालते हैं और चित वाले बैठ जाते हैं। 3 दौर बाद कितने खड़े रहेंगे?'],
    mistakes: [
      { wrong: ['After two half-lives everything is gone.', 'दो अर्ध-आयु के बाद सब समाप्त हो जाता है।'], right: ['Half of the half is left: a quarter.', 'आधे का आधा बचता है: एक चौथाई।'] },
      { wrong: ['Each nucleus gets old before it decays.', 'क्षय से पहले हर नाभिक बूढ़ा होता है।'], right: ['A nucleus does not age. The chance is the same at every moment.', 'नाभिक बूढ़ा नहीं होता। हर क्षण संभावना समान रहती है।'] },
    ],
  },
  'photosynthesis': {
    open: ['Where does a tree get the material to grow so big?', 'पेड़ को इतना बड़ा होने के लिए सामग्री कहाँ से मिलती है?'],
    mistakes: [
      { wrong: ['Plants get their food from the soil.', 'पौधे भोजन मिट्टी से लेते हैं।'], right: ['They make sugar from CO₂ and water. Soil gives water and minerals.', 'वे CO₂ और जल से शर्करा बनाते हैं। मिट्टी जल और खनिज देती है।'] },
      { wrong: ['Plants respire only at night.', 'पौधे केवल रात में श्वसन करते हैं।'], right: ['They respire all the time. By day photosynthesis hides it.', 'वे हर समय श्वसन करते हैं। दिन में प्रकाश संश्लेषण उसे छिपा देता है।'] },
    ],
  },
  'photoelectric-effect': {
    open: ['How does an automatic door or a solar panel notice light?', 'अपने आप खुलने वाला दरवाज़ा या सौर पैनल प्रकाश को कैसे पहचानता है?'],
    mistakes: [
      { wrong: ['Brighter light gives faster electrons.', 'तेज़ प्रकाश से तेज़ इलेक्ट्रॉन निकलते हैं।'], right: ['It gives more electrons. Only a higher frequency makes them faster.', 'उससे अधिक इलेक्ट्रॉन निकलते हैं। वे केवल अधिक आवृत्ति से तेज़ होते हैं।'] },
      { wrong: ['Any light works if you wait long enough.', 'देर तक प्रतीक्षा करने पर कोई भी प्रकाश काम करता है।'], right: ['Below the threshold frequency no electron ever comes out.', 'देहली आवृत्ति से नीचे कभी कोई इलेक्ट्रॉन नहीं निकलता।'] },
    ],
  },
  'chemical-equilibrium': {
    open: ['People enter and leave a shop at the same rate. Does the number inside change?', 'दुकान में लोग जितनी तेज़ी से आते हैं, उतनी तेज़ी से जाते हैं। क्या भीतर की संख्या बदलती है?'],
    mistakes: [
      { wrong: ['At equilibrium the reaction has stopped.', 'साम्य पर अभिक्रिया रुक जाती है।'], right: ['Both directions go on at equal speed.', 'दोनों दिशाएँ समान चाल से चलती रहती हैं।'] },
      { wrong: ['At equilibrium there are equal amounts of A and B.', 'साम्य पर A और B की मात्रा बराबर होती है।'], right: ['The rates are equal. The amounts depend on K.', 'दरें बराबर होती हैं। मात्राएँ K पर निर्भर हैं।'] },
    ],
  },
  'osmosis': {
    open: ['Raisins swell in water, but cucumbers with salt go soft. Why?', 'किशमिश पानी में फूलती है, पर नमक लगा खीरा नरम हो जाता है। क्यों?'],
    mistakes: [
      { wrong: ['The salt moves into the cell.', 'नमक कोशिका के भीतर जाता है।'], right: ['Mostly water moves. The membrane lets hardly any salt through.', 'अधिकतर जल चलता है। झिल्ली नमक को लगभग नहीं जाने देती।'] },
      { wrong: ['In an isotonic solution water stops moving.', 'समपरासरी विलयन में जल चलना बंद कर देता है।'], right: ['It moves both ways equally, so nothing changes overall.', 'वह दोनों ओर बराबर चलता है, इसलिए कुल बदलाव नहीं होता।'] },
    ],
  },
  'logic-gates': {
    open: ['A lift moves only if the door is closed AND a button is pressed. What if just one is true?', 'लिफ़्ट तभी चलती है जब दरवाज़ा बंद हो और बटन दबे। यदि केवल एक बात सही हो तो?'],
    mistakes: [
      { wrong: ['OR means one or the other, but not both.', 'OR का अर्थ है एक या दूसरा, पर दोनों नहीं।'], right: ['That is XOR. OR also gives 1 when both are 1.', 'वह XOR है। OR दोनों 1 होने पर भी 1 देता है।'] },
      { wrong: ['Binary 10 is ten.', 'द्विआधारी 10 का मान दस है।'], right: ['It is 2: one 2 and no 1.', 'वह 2 है: एक 2 और शून्य 1।'] },
    ],
  },
  'normal-distribution': {
    open: ['Measure the height of everyone in class. Which heights will be common and which rare?', 'कक्षा में सबकी लंबाई नापें। कौन सी लंबाइयाँ आम होंगी और कौन सी दुर्लभ?'],
    mistakes: [
      { wrong: ['A p-value of 0.05 means H₀ is 5% likely.', 'p-मान 0.05 का अर्थ है कि H₀ की संभावना 5% है।'], right: ['It is the chance of such a result if H₀ is true.', 'यह H₀ सत्य होने पर ऐसा परिणाम मिलने की संभावना है।'] },
      { wrong: ['A larger σ makes the curve taller.', 'बड़ा σ वक्र को ऊँचा करता है।'], right: ['It makes the curve wider and lower. The area stays 1.', 'वह वक्र को चौड़ा और नीचा करता है। क्षेत्रफल 1 ही रहता है।'] },
    ],
  },
  'vectors-matrices': {
    open: ['How does a computer game turn and stretch a picture?', 'कंप्यूटर गेम चित्र को कैसे घुमाता और खींचता है?'],
    mistakes: [
      { wrong: ['The rows show where the unit vectors go.', 'पंक्तियाँ बताती हैं कि इकाई सदिश कहाँ जाते हैं।'], right: ['The columns do. (1, 0) goes to the first column.', 'यह स्तंभ बताते हैं। (1, 0) पहले स्तंभ पर जाता है।'] },
      { wrong: ['A determinant of 0 means that nothing happens.', 'सारणिक 0 का अर्थ है कि कुछ नहीं होता।'], right: ['It means that the shape is squashed flat.', 'इसका अर्थ है कि आकृति चपटी हो जाती है।'] },
    ],
  },
  'number-line': {
    open: ['You are on step 8 of the stairs and climb 3 more. On which step are you?', 'आप सीढ़ी के 8वें पायदान पर हैं और 3 और चढ़ते हैं। अब किस पर हैं?'],
    mistakes: [
      { wrong: ['Counting starts on the number you stand on.', 'जहाँ खड़े हैं, वहीं से 1 गिनना शुरू करते हैं।'], right: ['Start counting with the first jump, not with the place you are.', 'पहली छलाँग से गिनें, अपनी जगह से नहीं।'] },
      { wrong: ['Taking away can also go right.', 'घटाने में भी दाईं ओर जा सकते हैं।'], right: ['Adding goes right and taking away goes left.', 'जोड़ना दाईं ओर और घटाना बाईं ओर ले जाता है।'] },
    ],
  },
  'place-value': {
    open: ['You have 3 notes of 100, 4 notes of 10 and 5 coins of 1. How much is that?', 'आपके पास 100 के 3 नोट, 10 के 4 नोट और 1 के 5 सिक्के हैं। कुल कितना हुआ?'],
    mistakes: [
      { wrong: ['305 and 35 are the same.', '305 और 35 एक ही हैं।'], right: ['The 0 holds the tens place. 305 has 3 hundreds.', '0 दहाई की जगह रखता है। 305 में 3 सैकड़े हैं।'] },
      { wrong: ['The number with the bigger last digit is larger.', 'जिसका अंतिम अंक बड़ा, वह संख्या बड़ी।'], right: ['Compare hundreds first, then tens, then ones.', 'पहले सैकड़े, फिर दहाई, फिर इकाई की तुलना करें।'] },
    ],
  },
  'plate-tectonics': {
    open: ['On a map, South America and Africa fit together like a puzzle. Why?', 'नक्शे पर दक्षिण अमेरिका और अफ़्रीका पहेली के टुकड़ों जैसे जुड़ते हैं। क्यों?'],
    mistakes: [
      { wrong: ['The continents float on water.', 'महाद्वीप पानी पर तैरते हैं।'], right: ['The plates are solid rock and move over hot, slowly flowing mantle.', 'प्लेटें ठोस चट्टान हैं और गर्म, धीरे बहते मैंटल पर चलती हैं।'] },
      { wrong: ['Earthquakes can happen equally anywhere.', 'भूकंप हर जगह बराबर आते हैं।'], right: ['Most happen along the edges of the plates.', 'अधिकतर प्लेटों के किनारों पर आते हैं।'] },
    ],
  },
  'shapes': {
    open: ['Look around the room. Which shapes can you find?', 'कमरे में चारों ओर देखें। कौन सी आकृतियाँ दिखती हैं?'],
    mistakes: [
      { wrong: ['A turned square is not a square any more.', 'घुमाया हुआ वर्ग अब वर्ग नहीं रहता।'], right: ['Turning does not change the sides or corners.', 'घुमाने से भुजाएँ और कोने नहीं बदलते।'] },
      { wrong: ['A bigger shape has more corners.', 'बड़ी आकृति में अधिक कोने होते हैं।'], right: ['Only the size changes. Count again to check.', 'केवल आकार बदलता है। फिर से गिनकर देखें।'] },
    ],
  },
  'times-tables': {
    open: ['Eggs come in trays with equal rows. How can you count them without counting every egg?', 'अंडे बराबर पंक्तियों वाली ट्रे में आते हैं। हर अंडा गिने बिना उन्हें कैसे गिनेंगे?'],
    mistakes: [
      { wrong: ['3 × 4 means 3 + 4.', '3 × 4 का अर्थ 3 + 4 है।'], right: ['It means 3 rows of 4: 4 + 4 + 4.', 'इसका अर्थ है 4 की 3 पंक्तियाँ: 4 + 4 + 4।'] },
      { wrong: ['You must learn 7 × 3 and 3 × 7 separately.', '7 × 3 और 3 × 7 अलग-अलग याद करने होते हैं।'], right: ['They are the same rectangle, turned. Learn one and you know both.', 'वे एक ही आयत हैं, घुमाया हुआ। एक याद है तो दोनों याद हैं।'] },
    ],
  },
  'clock-time': {
    open: ['How would you know that it is time for lunch if there were no phones?', 'यदि फ़ोन न हों, तो कैसे पता चलेगा कि खाने का समय हो गया?'],
    mistakes: [
      { wrong: ['When the long hand is on 3 it is 3 minutes past.', 'लंबी सुई 3 पर हो तो 3 मिनट हुए हैं।'], right: ['Each number stands for 5 minutes, so it is 15 minutes past.', 'हर अंक 5 मिनट का है, इसलिए 15 मिनट हुए हैं।'] },
      { wrong: ['At 5:45 the short hand points at 5.', '5:45 पर छोटी सुई 5 पर होती है।'], right: ['It is almost at 6, because it moves all the time.', 'वह लगभग 6 पर होती है, क्योंकि वह लगातार चलती है।'] },
    ],
  },
  'area-perimeter': {
    open: ['You want to put a carpet in a room and a border along its walls. What do you measure for each?', 'आप कमरे में कालीन और दीवारों के साथ किनारी लगाना चाहते हैं। दोनों के लिए क्या नापेंगे?'],
    mistakes: [
      { wrong: ['A larger perimeter always means a larger area.', 'बड़ा परिमाप यानी हमेशा बड़ा क्षेत्रफल।'], right: ['Compare 7 × 1 and 4 × 3: the perimeters are 16 and 14, but the areas are 7 and 12.', '7 × 1 और 4 × 3 की तुलना करें: परिमाप 16 और 14, पर क्षेत्रफल 7 और 12 हैं।'] },
      { wrong: ['Area is found by adding the sides.', 'क्षेत्रफल भुजाओं को जोड़ने से मिलता है।'], right: ['Adding the sides gives the perimeter. For area, multiply.', 'भुजाएँ जोड़ने से परिमाप मिलता है। क्षेत्रफल के लिए गुणा करें।'] },
    ],
  },
  'states-of-matter': {
    open: ['Where does a puddle go after the rain?', 'बारिश के बाद पानी का गड्ढा कहाँ चला जाता है?'],
    mistakes: [
      { wrong: ['Particles stop moving in a solid.', 'ठोस में कण हिलना बंद कर देते हैं।'], right: ['They still shake in their places.', 'वे अपनी जगह पर कंपन करते रहते हैं।'] },
      { wrong: ['The bubbles in boiling water are air.', 'उबलते पानी के बुलबुले हवा होते हैं।'], right: ['They are water that has become a gas.', 'वे गैस बन चुका पानी हैं।'] },
    ],
  },
  'day-night': {
    open: ['Where is the Sun when it is night here?', 'जब यहाँ रात होती है, तब सूर्य कहाँ होता है?'],
    mistakes: [
      { wrong: ['The Sun goes around the Earth every day.', 'सूर्य हर दिन पृथ्वी के चारों ओर घूमता है।'], right: ['The Earth turns. The Sun only seems to move.', 'पृथ्वी घूमती है। सूर्य केवल चलता हुआ लगता है।'] },
      { wrong: ['Night comes when the Moon covers the Sun.', 'चंद्रमा सूर्य को ढक ले तो रात होती है।'], right: ['Night is our side of the Earth turned away from the Sun.', 'रात तब होती है जब पृथ्वी का हमारा भाग सूर्य से दूसरी ओर होता है।'] },
    ],
  },
  'food-chain': {
    open: ['What did you eat today? Where did its energy come from in the end?', 'आज आपने क्या खाया? उसकी ऊर्जा अंत में कहाँ से आई?'],
    mistakes: [
      { wrong: ['The arrow shows who eats whom, from left to right.', 'तीर बाएँ से दाएँ दिखाता है कि कौन किसे खाता है।'], right: ['It points from the food to the eater, the way the energy goes.', 'वह भोजन से खाने वाले की ओर जाता है, जिस ओर ऊर्जा जाती है।'] },
      { wrong: ['If one animal disappears, only its hunter notices.', 'एक जंतु न रहे तो केवल उसके शिकारी पर असर होता है।'], right: ['Every link changes. Take one away and watch the others.', 'हर कड़ी बदलती है। एक को हटाएँ और बाकी को देखें।'] },
    ],
  },
  'money': {
    open: ['You buy a snack and give a big note. How do you know that the change is right?', 'आप नाश्ता खरीदकर बड़ा नोट देते हैं। वापसी सही है, यह कैसे जानेंगे?'],
    mistakes: [
      { wrong: ['The change is the money you gave.', 'वापसी वही है जो पैसे दिए थे।'], right: ['The change is what is left: money given minus price.', 'वापसी वह है जो बचता है: दिए गए पैसे − दाम।'] },
      { wrong: ['More coins mean more money.', 'अधिक सिक्के यानी अधिक पैसे।'], right: ['Look at the values: one note of 50 is more than ten coins of 2.', 'मान देखें: 50 का एक नोट 2 के दस सिक्कों से अधिक है।'] },
    ],
  },
  'water-cycle': {
    open: ['Where was the water in your bottle a year ago?', 'आपकी बोतल का पानी एक साल पहले कहाँ था?'],
    mistakes: [
      { wrong: ['Rain falls when clouds bump into each other.', 'बादल टकराते हैं तब वर्षा होती है।'], right: ['It falls when the drops in a cloud become too heavy.', 'जब बादल की बूँदें बहुत भारी हो जाती हैं, तब वर्षा होती है।'] },
      { wrong: ['Water that dries up is gone.', 'सूखा हुआ पानी समाप्त हो जाता है।'], right: ['It is in the air as vapour and comes back as rain.', 'वह भाप बनकर हवा में रहता है और वर्षा बनकर लौटता है।'] },
    ],
  },
  'magnets': {
    open: ['Why does a fridge door close by itself at the end?', 'फ़्रिज का दरवाज़ा अंत में अपने आप क्यों बंद हो जाता है?'],
    mistakes: [
      { wrong: ['Magnets attract all metals.', 'चुंबक सभी धातुओं को खींचता है।'], right: ['Test copper and aluminium: nothing happens.', 'ताँबा और एल्युमिनियम जाँचें: कुछ नहीं होता।'] },
      { wrong: ['A bigger magnet is always stronger.', 'बड़ा चुंबक हमेशा अधिक शक्तिशाली होता है।'], right: ['Strength depends on the material too, not only on the size.', 'प्रबलता पदार्थ पर भी निर्भर है, केवल आकार पर नहीं।'] },
    ],
  },
  'light-shadow': {
    open: ['How can you make a giant monster with your hand and a lamp?', 'हाथ और लैंप से विशाल राक्षस कैसे बनाएँगे?'],
    mistakes: [
      { wrong: ['A shadow is a thing made by the object.', 'छाया वस्तु से बनी कोई चीज़ है।'], right: ['It is only a place where light is missing.', 'वह केवल वह जगह है जहाँ प्रकाश नहीं है।'] },
      { wrong: ['The shadow is always as big as the object.', 'छाया हमेशा वस्तु जितनी बड़ी होती है।'], right: ['It depends on the distances. Move the object and see.', 'वह दूरियों पर निर्भर है। वस्तु को खिसकाकर देखें।'] },
    ],
  },
  'filters': {
    open: ['A music app has a bass and a treble control. What happens to the signal inside?', 'म्यूज़िक ऐप में बास और ट्रेबल के नियंत्रण होते हैं। भीतर संकेत का क्या होता है?'],
    mistakes: [
      { wrong: ['A filter cuts everything above the cutoff to zero.', 'फ़िल्टर कटऑफ़ से ऊपर सब कुछ शून्य कर देता है।'], right: ['It weakens it little by little: −3 dB at the cutoff, then 20 dB per decade.', 'वह धीरे-धीरे कमज़ोर करता है: कटऑफ़ पर −3 dB, फिर हर 10 गुना पर 20 dB।'] },
      { wrong: ['−20 dB means half.', '−20 dB का अर्थ आधा है।'], right: ['It means a tenth of the voltage. Half is about −6 dB.', 'इसका अर्थ विभवांतर का दसवाँ भाग है। आधा लगभग −6 dB है।'] },
    ],
  },
  'beam-bending': {
    open: ['Why is a ruler hard to bend on its edge, but easy when it lies flat?', 'पैमाना किनारे पर खड़ा हो तो मोड़ना कठिन, पर सपाट हो तो आसान क्यों है?'],
    mistakes: [
      { wrong: ['A beam twice as high bends half as much.', 'दोगुनी ऊँची धरन आधा झुकती है।'], right: ['It bends only 1/8 as much, because the height counts to the power 3.', 'वह केवल 1/8 झुकती है, क्योंकि ऊँचाई की घात 3 होती है।'] },
      { wrong: ['Stronger steel bends less.', 'अधिक मज़बूत स्टील कम झुकता है।'], right: ['All steels have almost the same E. Shape and span decide the bending.', 'सभी स्टील का E लगभग समान है। झुकाव आकार और लंबाई तय करते हैं।'] },
    ],
  },
  'pid-control': {
    open: ['You steer a bicycle along a white line. What do your eyes and hands do all the time?', 'आप सफ़ेद रेखा पर साइकिल चलाते हैं। आपकी आँखें और हाथ लगातार क्या करते हैं?'],
    mistakes: [
      { wrong: ['A higher P always gives a better result.', 'अधिक P हमेशा बेहतर परिणाम देता है।'], right: ['It is faster, but it overshoots and may become unstable.', 'वह तेज़ है, पर लक्ष्य से आगे निकलता है और अस्थिर हो सकता है।'] },
      { wrong: ['The I part makes the system faster.', 'I भाग प्रणाली को तेज़ बनाता है।'], right: ['Its job is to remove the error that is left. Too much of it causes swings.', 'उसका काम बची त्रुटि मिटाना है। अधिक I से चाल डोलती है।'] },
    ],
  },
  'gears': {
    open: ['Why does a bicycle have so many gears if you have only two legs?', 'आपके पैर तो दो ही हैं, फिर साइकिल में इतने गियर क्यों होते हैं?'],
    mistakes: [
      { wrong: ['A large gear gives more power.', 'बड़ा गियर अधिक शक्ति देता है।'], right: ['It gives more torque but less speed. The power stays the same.', 'वह अधिक बल आघूर्ण पर कम चाल देता है। शक्ति वही रहती है।'] },
      { wrong: ['The third gear in between changes the ratio.', 'बीच का तीसरा गियर अनुपात बदलता है।'], right: ['Only the first and the last gear count for the ratio.', 'अनुपात केवल पहले और अंतिम गियर से बनता है।'] },
    ],
  },
  'truss-bridge': {
    open: ['Look at a railway bridge or a crane. Why is it full of triangles and not squares?', 'रेल का पुल या क्रेन देखें। उसमें वर्ग नहीं, त्रिभुज क्यों भरे होते हैं?'],
    mistakes: [
      { wrong: ['Every bar in a bridge is pushed down by the load.', 'पुल की हर छड़ भार से नीचे दबती है।'], right: ['Some bars are pushed and others are pulled. The colours show which.', 'कुछ छड़ें दबती हैं और कुछ खिंचती हैं। रंग बताते हैं कि कौन सी।'] },
      { wrong: ['The thickest bar always carries the most.', 'सबसे मोटी छड़ हमेशा सबसे अधिक भार उठाती है।'], right: ['The force depends on where the bar and the load are, not on how thick the bar is.', 'बल इस पर निर्भर है कि छड़ और भार कहाँ हैं, मोटाई पर नहीं।'] },
    ],
  },
  'rectifier': {
    open: ['The socket gives AC, but a phone needs DC. What is inside the charger?', 'सॉकेट AC देता है, पर फ़ोन को DC चाहिए। चार्जर के भीतर क्या है?'],
    mistakes: [
      { wrong: ['A diode turns the whole wave into DC.', 'डायोड पूरी तरंग को DC में बदल देता है।'], right: ['One diode only lets half of the wave through. The other half is lost.', 'एक डायोड केवल आधी तरंग को जाने देता है। दूसरा आधा भाग नष्ट होता है।'] },
      { wrong: ['A capacitor makes the voltage perfectly steady.', 'संधारित्र विभवांतर को बिल्कुल स्थिर कर देता है।'], right: ['A ripple always stays. It grows with the current of the load.', 'कुछ ऊर्मिका हमेशा रहती है। वह भार की धारा के साथ बढ़ती है।'] },
    ],
  },
  'op-amp': {
    open: ['A microphone gives a few thousandths of a volt. How can that move a loudspeaker?', 'माइक्रोफ़ोन वोल्ट का कुछ हज़ारवाँ भाग देता है। उससे लाउडस्पीकर कैसे चल सकता है?'],
    mistakes: [
      { wrong: ['The op-amp itself decides the gain.', 'लब्धि ऑप-ऐम्प स्वयं तय करता है।'], right: ['With feedback only the resistors decide it. That is why it is so exact.', 'फ़ीडबैक के साथ उसे केवल प्रतिरोधक तय करते हैं। इसी से वह इतनी सटीक होती है।'] },
      { wrong: ['A larger gain always gives a larger output.', 'अधिक लब्धि से आउटपुट हमेशा बड़ा होता है।'], right: ['Only up to the supply voltage. Beyond that the wave is cut off.', 'केवल आपूर्ति विभवांतर तक। उसके आगे तरंग कट जाती है।'] },
    ],
  },
  'transistor-amplifier': {
    open: ['Turn an old radio up too far and it sounds harsh. What happened to the wave?', 'पुराने रेडियो की आवाज़ बहुत बढ़ाएँ तो वह कर्कश हो जाती है। तरंग का क्या हुआ?'],
    mistakes: [
      { wrong: ['The transistor creates the extra energy.', 'अतिरिक्त ऊर्जा ट्रांज़िस्टर बनाता है।'], right: ['The energy comes from the supply. The small current only controls it.', 'ऊर्जा आपूर्ति से आती है। छोटी धारा उसे केवल नियंत्रित करती है।'] },
      { wrong: ['More base current always gives more output.', 'अधिक बेस धारा से आउटपुट हमेशा बढ़ता है।'], right: ['Once the transistor is fully on, nothing more can happen.', 'ट्रांज़िस्टर पूरी तरह चालू हो जाए तो और कुछ नहीं हो सकता।'] },
    ],
  },
  'transformer': {
    open: ['Power lines carry up to 400 kV, but your lamp needs far less. Who changes the voltage, and why so high at all?', 'बिजली की लाइनें 400 kV तक ले जाती हैं, पर आपके लैंप को बहुत कम चाहिए। विभवांतर कौन बदलता है, और इतना अधिक क्यों?'],
    mistakes: [
      { wrong: ['A step-up transformer gives more power.', 'उच्चायी ट्रांसफ़ॉर्मर अधिक शक्ति देता है।'], right: ['It gives more voltage but less current. The power stays the same at best.', 'वह अधिक विभवांतर पर कम धारा देता है। शक्ति अधिक से अधिक उतनी ही रहती है।'] },
      { wrong: ['Current flows through the iron from one coil to the other.', 'धारा लोहे से होकर एक कुंडली से दूसरी में जाती है।'], right: ['Only the magnetic field links the two coils.', 'दोनों कुंडलियों को केवल चुंबकीय क्षेत्र जोड़ता है।'] },
    ],
  },
  'three-phase': {
    open: ['Look at a big power line. Why do the thick wires always come in threes?', 'किसी बड़ी बिजली लाइन को देखें। मोटे तार हमेशा तीन-तीन में क्यों होते हैं?'],
    mistakes: [
      { wrong: ['Three phases need six wires.', 'तीन कलाओं को छह तार चाहिए।'], right: ['The three currents add up to zero, so three wires are enough.', 'तीनों धाराओं का योग शून्य है, इसलिए तीन तार काफ़ी हैं।'] },
      { wrong: ['Star and delta give the same power.', 'स्टार और डेल्टा समान शक्ति देते हैं।'], right: ['On the same supply, delta takes three times as much.', 'उसी आपूर्ति पर डेल्टा तीन गुना लेता है।'] },
    ],
  },
  'mohrs-circle': {
    open: ['Twist a piece of chalk until it breaks. Why is the break a slanted spiral?', 'चॉक को टूटने तक मरोड़ें। टूटन तिरछे सर्पिल जैसी क्यों है?'],
    mistakes: [
      { wrong: ['Stress has one value at each point.', 'हर बिंदु पर प्रतिबल का एक ही मान होता है।'], right: ['It depends on the direction of the cut. Turn the square and it changes.', 'वह काट की दिशा पर निर्भर है। वर्ग घुमाएँ तो वह बदलता है।'] },
      { wrong: ['The circle turns by the same angle as the square.', 'वृत्त उतना ही घूमता है जितना वर्ग।'], right: ['It turns by twice that angle.', 'वह उससे दोगुने कोण से घूमता है।'] },
    ],
  },
  'heat-engine': {
    open: ['A car engine gets so hot that it needs a radiator. Is that a fault, or must it be so?', 'कार का इंजन इतना गर्म होता है कि उसे रेडिएटर चाहिए। यह कमी है या ऐसा होना ही है?'],
    mistakes: [
      { wrong: ['A perfect engine would turn all heat into work.', 'आदर्श इंजन सारी ऊष्मा को कार्य में बदल देगा।'], right: ['Even the Carnot engine must give some heat to the cold side.', 'कार्नो इंजन को भी कुछ ऊष्मा ठंडी ओर देनी पड़ती है।'] },
      { wrong: ['Diesel engines are better because of their cycle.', 'डीज़ल इंजन अपने चक्र के कारण बेहतर हैं।'], right: ['At the same compression ratio, petrol wins. Diesel engines gain by compressing much more.', 'समान संपीडन अनुपात पर पेट्रोल आगे है। डीज़ल इंजन बहुत अधिक संपीडन से लाभ पाते हैं।'] },
    ],
  },
  'pipe-flow': {
    open: ['Hold your thumb over the end of a garden hose. Why does the water shoot out so far?', 'बग़ीचे के पाइप के सिरे पर अंगूठा रखें। पानी इतनी दूर क्यों जाता है?'],
    mistakes: [
      { wrong: ['The pressure is higher in the narrow part.', 'सँकरे भाग में दाब अधिक होता है।'], right: ['It is lower there. Pressure has turned into speed.', 'वहाँ दाब कम होता है। दाब चाल में बदल गया है।'] },
      { wrong: ['Less water passes through the narrow part each second.', 'सँकरे भाग से हर सेकंड कम पानी गुज़रता है।'], right: ['The same amount passes everywhere. It only moves faster.', 'हर जगह उतना ही पानी गुज़रता है। वह केवल तेज़ चलता है।'] },
    ],
  },
  'vibration': {
    open: ['How do you push a friend on a swing so that they go very high with little effort?', 'झूले पर बैठे मित्र को कैसे धक्का दें कि कम मेहनत में झूला बहुत ऊँचा जाए?'],
    mistakes: [
      { wrong: ['The harder you shake, the closer you are to resonance.', 'जितना ज़ोर से हिलाएँ, अनुनाद उतना पास है।'], right: ['Resonance depends on the frequency, not on the force.', 'अनुनाद बल पर नहीं, आवृत्ति पर निर्भर है।'] },
      { wrong: ['Faster shaking always gives a larger swing.', 'तेज़ हिलाने से दोलन हमेशा बड़ा होता है।'], right: ['Far above the natural frequency the mass hardly moves.', 'स्वाभाविक आवृत्ति से बहुत ऊपर द्रव्यमान बहुत कम हिलता है।'] },
    ],
  },
  'sampling': {
    open: ['In films, wheels sometimes seem to turn backwards. What does the camera get wrong?', 'फ़िल्मों में पहिए कभी-कभी उलटे घूमते दिखते हैं। कैमरा कहाँ चूकता है?'],
    mistakes: [
      { wrong: ['Too few samples only make the sound less clear.', 'कम नमूनों से ध्वनि केवल कम साफ़ होती है।'], right: ['They create a false, lower frequency that cannot be removed later.', 'वे एक झूठी, नीची आवृत्ति बनाते हैं जिसे बाद में हटाया नहीं जा सकता।'] },
      { wrong: ['More bits prevent aliasing.', 'अधिक बिट एलियासिंग रोकते हैं।'], right: ['Bits make each sample more exact. Only faster sampling, or a filter, prevents aliasing.', 'बिट हर नमूने को अधिक सटीक बनाते हैं। एलियासिंग केवल तेज़ नमूने या फ़िल्टर से रुकती है।'] },
    ],
  },
  'flip-flops': {
    open: ['How does a computer remember a single 1 when nobody presses the key any more?', 'जब कोई कुंजी नहीं दबा रहा, तब कंप्यूटर एक अकेला 1 कैसे याद रखता है?'],
    mistakes: [
      { wrong: ['The output follows the input at once.', 'आउटपुट तुरंत इनपुट के पीछे चलता है।'], right: ['It changes only at the rising edge of the clock.', 'वह केवल घड़ी के चढ़ते किनारे पर बदलता है।'] },
      { wrong: ['A 3-bit counter counts up to 8.', '3-बिट गणक 8 तक गिनता है।'], right: ['It has 8 states, but they are 0 to 7.', 'उसकी 8 अवस्थाएँ हैं, पर वे 0 से 7 तक हैं।'] },
    ],
  },
  'root-locus': {
    open: ['A microphone too close to its loudspeaker howls. Why does more volume make it worse?', 'लाउडस्पीकर के बहुत पास रखा माइक्रोफ़ोन चीख़ता है। आवाज़ बढ़ाने से यह और बुरा क्यों होता है?'],
    mistakes: [
      { wrong: ['More gain always makes a control system better.', 'अधिक लब्धि से नियंत्रण तंत्र हमेशा बेहतर होता है।'], right: ['It gets faster, but it swings more and can become unstable.', 'वह तेज़ होता है, पर अधिक झूलता है और अस्थायी हो सकता है।'] },
      { wrong: ['The poles are places in the real machine.', 'ध्रुव असली मशीन के स्थान हैं।'], right: ['They are numbers that describe how its motion fades or grows.', 'वे संख्याएँ हैं जो बताती हैं कि उसकी गति घटती है या बढ़ती है।'] },
    ],
  },
  'graph-paths': {
    open: ['A map app finds a route through thousands of streets in a moment. Does it try every possible way?', 'नक़्शे वाला ऐप हज़ारों सड़कों में से पल भर में मार्ग खोज लेता है। क्या वह हर संभव रास्ता जाँचता है?'],
    mistakes: [
      { wrong: ['The route with the fewest roads is the shortest.', 'सबसे कम सड़कों वाला मार्ग सबसे छोटा होता है।'], right: ['A few long roads can be longer than many short ones.', 'कुछ लंबी सड़कें कई छोटी सड़कों से लंबी हो सकती हैं।'] },
      { wrong: ['A* only guesses, so its route may be wrong.', 'A* केवल अनुमान लगाता है, इसलिए उसका मार्ग ग़लत हो सकता है।'], right: ['Its guess is never too large, so the route is still the shortest.', 'उसका अनुमान कभी बहुत बड़ा नहीं होता, इसलिए मार्ग सबसे छोटा ही रहता है।'] },
    ],
  },
  'motion-graphs': {
    open: ['You walk to the door, wait, and walk back. How would you draw that as a graph?', 'आप दरवाज़े तक चलते हैं, रुकते हैं और लौटते हैं। इसे ग्राफ़ में कैसे बनाएँगे?'],
    mistakes: [
      { wrong: ['The graph is a picture of the road.', 'ग्राफ़ सड़क का चित्र है।'], right: ['It shows the position at every moment. A car on a flat road can give a steep graph.', 'वह हर पल की स्थिति दिखाता है। समतल सड़क पर चलती कार का ग्राफ़ भी ढलान वाला हो सकता है।'] },
      { wrong: ['A falling position graph means that the car gets slower.', 'स्थिति का गिरता ग्राफ़ बताता है कि कार धीमी हो रही है।'], right: ['It means that the car drives backwards. The slope tells the velocity.', 'वह बताता है कि कार पीछे चल रही है। ढाल वेग बताती है।'] },
    ],
  },
  'electric-field': {
    open: ['Rub a balloon on your hair and hold it near small bits of paper. How can it pull without touching?', 'ग़ुब्बारे को बालों पर रगड़ें और काग़ज़ के छोटे टुकड़ों के पास लाएँ। वह बिना छुए कैसे खींचता है?'],
    mistakes: [
      { wrong: ['The larger charge pulls harder.', 'बड़ा आवेश अधिक ज़ोर से खींचता है।'], right: ['Both feel exactly the same force, in opposite directions.', 'दोनों पर ठीक समान बल लगता है, विपरीत दिशाओं में।'] },
      { wrong: ['Field lines are threads that really exist.', 'क्षेत्र रेखाएँ सचमुच के धागे हैं।'], right: ['We draw them to show the direction of the force. The field is there between the lines too.', 'हम उन्हें बल की दिशा दिखाने के लिए बनाते हैं। क्षेत्र रेखाओं के बीच भी होता है।'] },
    ],
  },
  'magnetic-current': {
    open: ['Hold a compass next to a wire and switch on the current. What does the needle do?', 'कंपास को तार के पास रखें और धारा चालू करें। सुई क्या करती है?'],
    mistakes: [
      { wrong: ['The needle points to the wire.', 'सुई तार की ओर इशारा करती है।'], right: ['It turns across it, along a circle around the wire.', 'वह तार के चारों ओर के वृत्त के साथ मुड़ती है।'] },
      { wrong: ['The magnet of a motor alone makes it turn.', 'मोटर को केवल चुंबक घुमाता है।'], right: ['It needs the current too, and the commutator that reverses it.', 'उसे धारा भी चाहिए, और उसे उलटने वाला कम्यूटेटर भी।'] },
    ],
  },
  'heating-curve': {
    open: ['A pot of water boils. You turn the flame up. Do the potatoes cook faster?', 'पानी का बर्तन उबल रहा है। आप आँच बढ़ाते हैं। क्या आलू जल्दी पकते हैं?'],
    mistakes: [
      { wrong: ['Heat and temperature are the same.', 'ऊष्मा और तापमान एक ही हैं।'], right: ['Heat is energy. The same heat warms a spoon a lot and a bath hardly at all.', 'ऊष्मा ऊर्जा है। समान ऊष्मा चम्मच को बहुत गर्म करती है पर नहाने के टब को लगभग नहीं।'] },
      { wrong: ['While ice melts, it gets warmer.', 'पिघलते समय बर्फ़ गर्म होती जाती है।'], right: ['It stays at 0 °C until the last piece is gone.', 'अंतिम टुकड़ा पिघलने तक वह 0 °C पर रहती है।'] },
    ],
  },
  'reaction-rate': {
    open: ['Why does food stay fresh in a fridge, and why does a cut apple turn brown so fast?', 'भोजन फ़्रिज में ताज़ा क्यों रहता है, और कटा सेब इतनी जल्दी भूरा क्यों होता है?'],
    mistakes: [
      { wrong: ['Every collision leads to a reaction.', 'हर टक्कर से अभिक्रिया होती है।'], right: ['Only collisions with enough energy do. That is why a little warmth helps so much.', 'केवल पर्याप्त ऊर्जा वाली टक्करों से। इसीलिए थोड़ा ताप इतनी मदद करता है।'] },
      { wrong: ['A catalyst gives the particles more energy.', 'उत्प्रेरक कणों को अधिक ऊर्जा देता है।'], right: ['It opens an easier way that needs less energy.', 'वह ऐसा आसान रास्ता खोलता है जिसमें कम ऊर्जा चाहिए।'] },
    ],
  },
  'reactivity-series': {
    open: ['Gold coins shine after 2000 years, but a nail rusts in one wet week. Why?', 'सोने के सिक्के 2000 वर्ष बाद भी चमकते हैं, पर कील एक गीले सप्ताह में ज़ंग खा जाती है। क्यों?'],
    mistakes: [
      { wrong: ['The heavier metal pushes out the lighter one.', 'भारी धातु हल्की धातु को बाहर करती है।'], right: ['The more reactive metal wins. Weight does not matter.', 'अधिक सक्रिय धातु जीतती है। भार से फ़र्क़ नहीं पड़ता।'] },
      { wrong: ['The blue colour just sinks to the bottom.', 'नीला रंग केवल नीचे बैठ जाता है।'], right: ['The copper ions turn into copper metal, so the solution loses its colour.', 'ताँबे के आयन ताँबा धातु बन जाते हैं, इसलिए विलयन का रंग चला जाता है।'] },
    ],
  },
  'separating-mixtures': {
    open: ['Salt has fallen into the sand box. How can you get both back clean?', 'नमक रेत में गिर गया है। दोनों को साफ़-साफ़ वापस कैसे पाएँगे?'],
    mistakes: [
      { wrong: ['What is dissolved has disappeared.', 'घुला हुआ पदार्थ ग़ायब हो गया।'], right: ['It is still there. Evaporate the water and it comes back.', 'वह अब भी वहीं है। पानी वाष्पित करें तो वह लौट आता है।'] },
      { wrong: ['A finer filter can hold back dissolved salt.', 'महीन छन्नी घुले नमक को रोक सकती है।'], right: ['Its particles are far smaller than the holes of any paper filter.', 'उसके कण किसी भी काग़ज़ की छन्नी के छिद्रों से बहुत छोटे होते हैं।'] },
    ],
  },
  'reaction-energy': {
    open: ['A cold pack from the first-aid box needs no fridge. Where does the cold come from?', 'प्राथमिक चिकित्सा का ठंडा पैक बिना फ़्रिज के ठंडा होता है। ठंडक कहाँ से आती है?'],
    mistakes: [
      { wrong: ['Breaking bonds gives out energy.', 'बंध टूटने से ऊर्जा मिलती है।'], right: ['Breaking always costs energy. Only forming new bonds gives it back.', 'बंध तोड़ने में हमेशा ऊर्जा लगती है। केवल नए बंध बनने से वह लौटती है।'] },
      { wrong: ['A catalyst makes a reaction give more heat.', 'उत्प्रेरक से अभिक्रिया अधिक ऊष्मा देती है।'], right: ['It only lowers the hill. Start and end stay the same.', 'वह केवल पहाड़ी को नीचा करता है। आरंभ और अंत वही रहते हैं।'] },
    ],
  },
  'cell-division': {
    open: ['A cut on your finger closes within a week. Where do the new cells come from?', 'उँगली का घाव एक सप्ताह में भर जाता है। नई कोशिकाएँ कहाँ से आती हैं?'],
    mistakes: [
      { wrong: ['Mitosis halves the number of chromosomes.', 'समसूत्री विभाजन गुणसूत्रों की संख्या आधी करता है।'], right: ['Both new cells have the full number. Only meiosis halves it.', 'दोनों नई कोशिकाओं में पूरी संख्या होती है। केवल अर्धसूत्री उसे आधा करता है।'] },
      { wrong: ['The two copies of a chromosome are the partners.', 'गुणसूत्र की दो प्रतियाँ ही साथी हैं।'], right: ['The copies are equal. Partners come from the mother and the father and differ.', 'प्रतियाँ समान होती हैं। साथी माता और पिता से आते हैं और अलग होते हैं।'] },
    ],
  },
  'heart': {
    open: ['Count your pulse for 30 seconds, then do 20 squats and count again. What changed?', '30 सेकंड तक अपनी नाड़ी गिनें, फिर 20 बार उठक-बैठक करें और फिर गिनें। क्या बदला?'],
    mistakes: [
      { wrong: ['Blood with little oxygen is blue.', 'कम ऑक्सीजन वाला रक्त नीला होता है।'], right: ['It is dark red. Only pictures use blue.', 'वह गहरा लाल होता है। केवल चित्रों में नीला दिखाते हैं।'] },
      { wrong: ['The heart pumps the blood once around the body and back.', 'हृदय रक्त को शरीर में एक चक्कर घुमाकर वापस लाता है।'], right: ['The blood passes the heart twice in each round: once on the way to the lungs, once on the way to the body.', 'हर चक्कर में रक्त हृदय से दो बार गुज़रता है: एक बार फेफड़ों को जाते समय, एक बार शरीर को जाते समय।'] },
    ],
  },
  'natural-selection': {
    open: ['In 1850 almost all peppered moths in Manchester were light, and by 1900 most were dark. What had happened?', '1850 में मैनचेस्टर के लगभग सभी पेपर्ड मॉथ हल्के थे, और 1900 तक अधिकतर गहरे। क्या हुआ था?'],
    mistakes: [
      { wrong: ['The moths turned dark because they needed to.', 'पतंगे गहरे हुए क्योंकि उन्हें इसकी ज़रूरत थी।'], right: ['Dark moths existed by chance already. They survived more often and had more young.', 'गहरे पतंगे संयोग से पहले से थे। वे अधिक बार बचे और उनके अधिक बच्चे हुए।'] },
      { wrong: ['Evolution always makes living things better.', 'विकास जीवों को हमेशा बेहतर बनाता है।'], right: ['It fits them to their surroundings. When these change, the advantage can turn round.', 'वह उन्हें परिवेश के अनुकूल बनाता है। परिवेश बदले तो लाभ उलट सकता है।'] },
    ],
  },
  'reflex': {
    open: ['Let a partner drop a ruler between your fingers. How far does it fall before you catch it?', 'साथी से कहें कि वह आपकी उँगलियों के बीच पैमाना छोड़े। पकड़ने से पहले वह कितना गिरता है?'],
    mistakes: [
      { wrong: ['The brain orders every movement.', 'हर गति का आदेश मस्तिष्क देता है।'], right: ['In a reflex the spinal cord answers by itself. The brain hears about it later.', 'प्रतिवर्त में मेरुरज्जु स्वयं उत्तर देता है। मस्तिष्क को बाद में पता चलता है।'] },
      { wrong: ['Catching the ruler is a reflex.', 'पैमाना पकड़ना प्रतिवर्त है।'], right: ['It is a decision, so it takes about 200 ms and more.', 'वह निर्णय है, इसलिए उसमें लगभग 200 ms या अधिक लगते हैं।'] },
    ],
  },
  'pythagoras': {
    open: ['How can a builder check that the corner of a room is a right angle, with only a piece of string?', 'राजमिस्त्री केवल एक डोरी से कैसे जाँच सकता है कि कमरे का कोना समकोण है?'],
    mistakes: [
      { wrong: ['You can simply add the sides: 3 + 4 = 7.', 'भुजाओं को सीधे जोड़ सकते हैं: 3 + 4 = 7।'], right: ['The squares are added: 9 + 16 = 25, so the long side is 5.', 'वर्ग जोड़े जाते हैं: 9 + 16 = 25, इसलिए लंबी भुजा 5 है।'] },
      { wrong: ['The theorem holds for every triangle.', 'प्रमेय हर त्रिभुज के लिए सही है।'], right: ['It holds only for right triangles. That is why it can test a corner.', 'वह केवल समकोण त्रिभुज के लिए सही है। इसीलिए उससे कोना जाँच सकते हैं।'] },
    ],
  },
  'two-lines': {
    open: ['Two phone plans: one costs more each month, the other more for each call. When is which one cheaper?', 'दो फ़ोन प्लान: एक में मासिक ख़र्च अधिक है, दूसरे में हर कॉल का। कब कौन सा सस्ता है?'],
    mistakes: [
      { wrong: ['Two equations always have one solution.', 'दो समीकरणों का हमेशा एक हल होता है।'], right: ['Parallel lines have none, and equal lines have endless ones.', 'समांतर रेखाओं का कोई हल नहीं होता, और एक ही रेखा के अनगिनत हल होते हैं।'] },
      { wrong: ['It is enough if the point fits one equation.', 'बिंदु का एक समीकरण को पूरा करना काफ़ी है।'], right: ['It must fit both. Always test it in both.', 'उसे दोनों को पूरा करना चाहिए। हमेशा दोनों में जाँचें।'] },
    ],
  },
  'solids': {
    open: ['Take an empty cereal box apart. Which shapes do you get, and how much cardboard is it?', 'अनाज का ख़ाली डिब्बा खोलें। कौन सी आकृतियाँ मिलती हैं, और कितना गत्ता लगा है?'],
    mistakes: [
      { wrong: ['Twice as large in every direction means twice the volume.', 'हर दिशा में दोगुना होने का अर्थ है दोगुना आयतन।'], right: ['It means 8 times the volume and 4 times the surface.', 'इसका अर्थ है 8 गुना आयतन और 4 गुना पृष्ठीय क्षेत्रफल।'] },
      { wrong: ['Volume and surface have the same unit.', 'आयतन और क्षेत्रफल की इकाई एक ही है।'], right: ['The volume is counted in cubes (cm³), the surface in squares (cm²).', 'आयतन घनों (cm³) में गिना जाता है, क्षेत्रफल वर्गों (cm²) में।'] },
    ],
  },
  'sequences': {
    open: ['Would you rather get 100 every day for a month, or 1 on the first day and always double the next day?', 'आप क्या लेंगे: एक महीने तक हर दिन 100, या पहले दिन 1 और फिर हर दिन दोगुना?'],
    mistakes: [
      { wrong: ['The 10th term is 10 times the difference more than the first.', '10वाँ पद पहले से सार्व अंतर का 10 गुना अधिक होता है।'], right: ['It is only 9 steps away, so 9 times.', 'वह केवल 9 क़दम दूर है, इसलिए 9 गुना।'] },
      { wrong: ['10% interest for 10 years doubles the money exactly.', '10 वर्ष तक 10% ब्याज से धन ठीक दोगुना होता है।'], right: ['With compound interest it becomes about 2.6 times as much.', 'चक्रवृद्धि ब्याज से वह लगभग 2.6 गुना हो जाता है।'] },
    ],
  },
  'angles-symmetry': {
    open: ['Open a door a little, half, and all the way. How can you say exactly how far it is open?', 'दरवाज़ा थोड़ा, आधा और पूरा खोलें। ठीक-ठीक कैसे बताएँगे कि वह कितना खुला है?'],
    mistakes: [
      { wrong: ['Longer arms make a larger angle.', 'लंबी भुजाओं से कोण बड़ा होता है।'], right: ['Only the turn counts. A small and a large clock show the same angle at 3 o’clock.', 'केवल घुमाव गिना जाता है। 3 बजे छोटी और बड़ी घड़ी में कोण समान है।'] },
      { wrong: ['A rectangle can be folded along its diagonal.', 'आयत को उसके विकर्ण पर मोड़ सकते हैं।'], right: ['Try it with paper: the corners do not meet.', 'काग़ज़ से करके देखें: कोने नहीं मिलते।'] },
    ],
  },
  'number-zoom': {
    open: ['A lift goes from floor 4 down 7 floors. Where does it stop?', 'एक लिफ़्ट चौथी मंज़िल (4) से 7 मंज़िल नीचे जाती है। वह कहाँ रुकती है?'],
    mistakes: [
      { wrong: ['−8 is larger than −3 because 8 is larger than 3.', '−8, −3 से बड़ा है क्योंकि 8, 3 से बड़ा है।'], right: ['Farther to the left means smaller.', 'जितना बाईं ओर, उतना छोटा।'] },
      { wrong: ['3.35 is larger than 3.4 because it has more digits.', '3.35, 3.4 से बड़ा है क्योंकि उसमें अधिक अंक हैं।'], right: ['Compare the tenths first: 4 is more than 3.', 'पहले दशमांश की तुलना करें: 4, 3 से अधिक है।'] },
    ],
  },
  'data-charts': {
    open: ['Which fruit do we buy for the class party? How do we find out fairly?', 'कक्षा की पार्टी के लिए कौन सा फल लाएँ? यह निष्पक्ष रूप से कैसे पता करें?'],
    mistakes: [
      { wrong: ['In a picture chart every picture is one vote.', 'चित्रालेख में हर चित्र एक वोट है।'], right: ['Always look at the key. Here one picture stands for 2 votes.', 'हमेशा संकेत देखें। यहाँ एक चित्र का अर्थ 2 वोट है।'] },
      { wrong: ['A pie chart shows how many voted.', 'वृत्त आलेख दिखाता है कि कितनों ने वोट दिया।'], right: ['It shows only parts. You need the total as well.', 'वह केवल भाग दिखाता है। कुल संख्या भी चाहिए।'] },
    ],
  },
  'digestion-breathing': {
    open: ['You eat an apple standing on your head. Does it still reach the stomach?', 'आप सिर के बल खड़े होकर सेब खाते हैं। क्या वह फिर भी आमाशय में पहुँचता है?'],
    mistakes: [
      { wrong: ['Food falls down into the stomach.', 'भोजन गिरकर आमाशय में जाता है।'], right: ['Muscles push it along in waves, even when you are upside down.', 'पेशियाँ उसे लहरों में धकेलती हैं, चाहे आप उलटे हों।'] },
      { wrong: ['The lungs suck the air in by themselves.', 'फेफड़े अपने आप वायु खींचते हैं।'], right: ['The diaphragm and the ribs make room, and the air flows in.', 'डायाफ़्राम और पसलियाँ जगह बनाते हैं, और वायु भीतर बहती है।'] },
    ],
  },
  'eye-prism': {
    open: ['Hold your finger close to your nose and look at it, then at the board. What changes in your eye?', 'उँगली को नाक के पास रखकर देखें, फिर बोर्ड को। आपकी आँख में क्या बदलता है?'],
    mistakes: [
      { wrong: ['Glasses make the eye stronger.', 'चश्मा आँख को मज़बूत बनाता है।'], right: ['They only bend the light so that the picture falls on the retina.', 'वह केवल प्रकाश को मोड़ता है ताकि चित्र दृष्टिपटल पर बने।'] },
      { wrong: ['The prism colours the light.', 'प्रिज़्म प्रकाश को रंगता है।'], right: ['The colours are in white light already. The prism only separates them.', 'रंग सफ़ेद प्रकाश में पहले से होते हैं। प्रिज़्म केवल उन्हें अलग करता है।'] },
    ],
  },
  'levers-pressure': {
    open: ['Can a child lift its father on a seesaw? Where must each of them sit?', 'क्या एक बच्चा सी-सॉ पर अपने पिता को उठा सकता है? दोनों को कहाँ बैठना होगा?'],
    mistakes: [
      { wrong: ['Only the weight counts on a seesaw.', 'सी-सॉ पर केवल भार गिना जाता है।'], right: ['Weight times distance counts.', 'भार गुणा दूरी गिनी जाती है।'] },
      { wrong: ['The hydraulic press gives us energy for nothing.', 'द्रवचालित प्रेस मुफ़्त में ऊर्जा देता है।'], right: ['The force gets larger, but the way gets shorter by the same factor.', 'बल बढ़ता है, पर दूरी उतनी ही गुना घट जाती है।'] },
    ],
  },
  'atom-light': {
    open: ['Street lamps are yellow, neon signs are red. Why does every gas have its own colour?', 'सड़क की बत्तियाँ पीली और नियॉन के बोर्ड लाल होते हैं। हर गैस का अपना रंग क्यों होता है?'],
    mistakes: [
      { wrong: ['The electron may have any energy.', 'इलेक्ट्रॉन की ऊर्जा कुछ भी हो सकती है।'], right: ['Only certain levels are allowed, so only certain colours appear.', 'केवल कुछ स्तर संभव हैं, इसलिए केवल कुछ रंग दिखते हैं।'] },
      { wrong: ['A jump down needs light.', 'नीचे कूदने के लिए प्रकाश चाहिए।'], right: ['A jump down gives light. A jump up needs it.', 'नीचे कूदने से प्रकाश निकलता है। ऊपर कूदने के लिए वह चाहिए।'] },
    ],
  },
  'organic-molecules': {
    open: ['Cooking gas, petrol and candle wax are all made of carbon and hydrogen. Why are they so different?', 'रसोई गैस, पेट्रोल और मोमबत्ती का मोम, सब कार्बन और हाइड्रोजन से बने हैं। वे इतने अलग क्यों हैं?'],
    mistakes: [
      { wrong: ['Carbon can have 3 or 5 bonds.', 'कार्बन के 3 या 5 आबंध हो सकते हैं।'], right: ['In these molecules it always has 4. A double bond counts as 2.', 'इन अणुओं में हमेशा 4 होते हैं। द्विआबंध 2 गिना जाता है।'] },
      { wrong: ['Every substance with OH is a base.', 'OH वाला हर पदार्थ क्षार है।'], right: ['In alcohols the OH group is bound firmly. Alcohols are not bases like sodium hydroxide.', 'ऐल्कोहॉल में OH समूह मज़बूती से जुड़ा होता है। वे सोडियम हाइड्रॉक्साइड जैसे क्षार नहीं हैं।'] },
    ],
  },
  'dna-protein': {
    open: ['Change one letter in “The cat sat on the mat”. When does the sentence still make sense?', '“बिल्ली चटाई पर बैठी” में एक अक्षर बदलें। वाक्य कब तक समझ में आता है?'],
    mistakes: [
      { wrong: ['Every mutation is harmful.', 'हर उत्परिवर्तन हानिकारक है।'], right: ['Many change nothing at all, and a few are even useful.', 'बहुत से कुछ नहीं बदलते, और कुछ उपयोगी भी होते हैं।'] },
      { wrong: ['The DNA itself becomes the protein.', 'DNA स्वयं प्रोटीन बन जाता है।'], right: ['It is only the recipe. A copy of it is read at the ribosome.', 'वह केवल विधि है। उसकी प्रतिलिपि राइबोसोम पर पढ़ी जाती है।'] },
    ],
  },
  'enzymes': {
    open: ['Chew a piece of bread for one minute. Why does it begin to taste sweet?', 'रोटी का एक टुकड़ा एक मिनट तक चबाएँ। वह मीठा क्यों लगने लगता है?'],
    mistakes: [
      { wrong: ['Heat kills enzymes.', 'ताप एंज़ाइमों को मार देता है।'], right: ['Enzymes are not alive. Heat destroys their shape.', 'एंज़ाइम जीवित नहीं होते। ताप उनका आकार बिगाड़ता है।'] },
      { wrong: ['The warmer, the faster.', 'जितना गर्म, उतना तेज़।'], right: ['That holds only up to the best temperature. Beyond it the speed falls quickly.', 'यह केवल सर्वोत्तम तापमान तक सही है। उसके आगे चाल तेज़ी से गिरती है।'] },
    ],
  },
  'epidemic': {
    open: ['One pupil has the flu on Monday. How many could be ill by Friday, and what could stop it?', 'सोमवार को एक विद्यार्थी को फ़्लू है। शुक्रवार तक कितने बीमार हो सकते हैं, और इसे क्या रोक सकता है?'],
    mistakes: [
      { wrong: ['A vaccine only helps the person who gets it.', 'टीका केवल लगवाने वाले की मदद करता है।'], right: ['It also protects others, because the disease finds fewer people to pass through.', 'वह दूसरों को भी बचाता है, क्योंकि रोग को आगे बढ़ने के लिए कम लोग मिलते हैं।'] },
      { wrong: ['The wave ends because the germs get tired.', 'लहर इसलिए रुकती है क्योंकि रोगाणु थक जाते हैं।'], right: ['It ends because there are too few people left who can catch it.', 'वह इसलिए रुकती है क्योंकि ऐसे लोग कम बचते हैं जिन्हें रोग हो सके।'] },
    ],
  },
  'kidneys': {
    open: ['Why must you go to the toilet so often in winter, and so rarely on a hot day?', 'सर्दी में बार-बार और गर्म दिन में कम शौचालय क्यों जाना पड़ता है?'],
    mistakes: [
      { wrong: ['The kidneys make water.', 'वृक्क पानी बनाते हैं।'], right: ['They can only save it. If you sweat, you must drink.', 'वे उसे केवल बचा सकते हैं। पसीना आए तो पीना ज़रूरी है।'] },
      { wrong: ['Everything that is filtered becomes urine.', 'जो भी छनता है वह मूत्र बन जाता है।'], right: ['More than 99% goes back into the blood.', '99% से अधिक रक्त में वापस जाता है।'] },
    ],
  },
  'circle-theorems': {
    open: ['From which seats in a round theatre do you see the stage under the same angle?', 'गोल रंगमंच की किन सीटों से मंच समान कोण में दिखता है?'],
    mistakes: [
      { wrong: ['The angle at P changes when P moves along the arc.', 'P चाप पर चले तो उसका कोण बदलता है।'], right: ['It stays the same. Only the length of its arms changes.', 'वह वही रहता है। केवल भुजाओं की लंबाई बदलती है।'] },
      { wrong: ['Similar triangles with half the sides have half the area.', 'आधी भुजाओं वाले समरूप त्रिभुज का क्षेत्रफल आधा होता है।'], right: ['The area is a quarter, because both directions are halved.', 'वह एक चौथाई होता है, क्योंकि दोनों दिशाएँ आधी होती हैं।'] },
    ],
  },
  'correlation': {
    open: ['Do tall people have larger feet? Measure your class and draw the points.', 'क्या लंबे लोगों के पैर बड़े होते हैं? अपनी कक्षा को मापें और बिंदु बनाएँ।'],
    mistakes: [
      { wrong: ['Correlation shows the cause.', 'सहसंबंध कारण दिखाता है।'], right: ['It shows only that two things go together. A third one may cause both.', 'वह केवल दिखाता है कि दो बातें साथ चलती हैं। दोनों का कारण कोई तीसरी बात हो सकती है।'] },
      { wrong: ['The best line must pass through most of the points.', 'सर्वोत्तम रेखा को अधिकतर बिंदुओं से गुज़रना चाहिए।'], right: ['It may miss all of them. It only keeps the distances small.', 'वह सब से चूक सकती है। वह केवल दूरियाँ छोटी रखती है।'] },
    ],
  },
  'optimum-slopes': {
    open: ['Fold a box from a sheet of paper by cutting out the corners. Whose box holds the most?', 'काग़ज़ के कोने काटकर डिब्बा बनाएँ। किसके डिब्बे में सबसे अधिक आता है?'],
    mistakes: [
      { wrong: ['The larger the cut, the larger the box.', 'जितनी बड़ी काट, उतना बड़ा डिब्बा।'], right: ['A deep box has a tiny base. The best cut is a sixth of the side.', 'गहरे डिब्बे का आधार बहुत छोटा होता है। सबसे अच्छी काट भुजा का छठा भाग है।'] },
      { wrong: ['Where the derivative is zero there is always a maximum.', 'जहाँ अवकलज शून्य है वहाँ हमेशा उच्चतम होता है।'], right: ['It can be a minimum too. Check the slope on both sides.', 'वहाँ निम्नतम भी हो सकता है। दोनों ओर ढाल जाँचें।'] },
    ],
  },
  'counting-trees': {
    open: ['Two of you will tidy up the classroom. How many different pairs are possible?', 'आप में से दो कक्षा साफ़ करेंगे। कितनी अलग जोड़ियाँ संभव हैं?'],
    mistakes: [
      { wrong: ['Two different colours means one way in the tree.', 'दो अलग रंगों का अर्थ वृक्ष में एक रास्ता है।'], right: ['There are 2: red then blue, and blue then red.', 'रास्ते 2 हैं: लाल फिर नीली, और नीली फिर लाल।'] },
      { wrong: ['After 5 heads in a row, tails is more likely.', 'लगातार 5 चित के बाद पट अधिक संभव है।'], right: ['The coin has no memory. The chance is 50% again.', 'सिक्के को कुछ याद नहीं रहता। प्रायिकता फिर 50% है।'] },
    ],
  },
}
