/** Step-by-step guides. Each step sets the controls, asks what the student sees, then tells them. */
export interface GuideStep {
  /** Settings for this step, such as "angle=30,mode=series". */
  set: string
  /** English, then Hindi. */
  ask: [string, string]
  see: [string, string]
}

export const guides: Record<string, GuideStep[]> = {
  'function-transformer': [
    {
      set: 'base=square,k=3',
      ask: ['k is now 3. Where did the lowest point of the curve go?', 'k अब 3 है। वक्र का सबसे निचला बिंदु कहाँ गया?'],
      see: ['It moved up 3, to (0, 3).', 'वह 3 ऊपर, (0, 3) पर गया।'],
    },
    {
      set: 'base=square,h=2',
      ask: ['Now h is 2 and k is 0. Which way did the curve move?', 'अब h, 2 है और k, 0 है। वक्र किस ओर गया?'],
      see: ['To the right by 2, even though the formula says x − 2.', '2 दाईं ओर, हालाँकि सूत्र में x − 2 लिखा है।'],
    },
    {
      set: 'base=square,a=-1',
      ask: ['a is −1. What happened to the curve? Then change a to −2 yourself.', 'a, −1 है। वक्र का क्या हुआ? फिर a को स्वयं −2 करें।'],
      see: ['It turned upside down. With −2 it is also narrower.', 'वह उल्टा हो गया। −2 पर वह सँकरा भी हो जाता है।'],
    },
  ],
  'unit-circle': [
    {
      set: 'angle=30',
      ask: ['The angle is 30°. How high is the point above the middle line?', 'कोण 30° है। बिंदु बीच की रेखा से कितना ऊपर है?'],
      see: ['0.5. This height is sin 30°.', '0.5। यही ऊँचाई sin 30° है।'],
    },
    {
      set: 'angle=150',
      ask: ['Now the angle is 150°. Compare the height with 30°. What about cos θ?', 'अब कोण 150° है। ऊँचाई की 30° से तुलना करें। cos θ का क्या हुआ?'],
      see: ['The height is the same, 0.5. cos θ is negative, because the point is on the left.', 'ऊँचाई वही है, 0.5। cos θ ऋणात्मक है, क्योंकि बिंदु बाईं ओर है।'],
    },
    {
      set: 'angle=0',
      ask: ['Turn the angle slowly from 0° to 360°. Which shape does the height draw?', 'कोण को 0° से 360° तक धीरे-धीरे घुमाएँ। ऊँचाई कौन सा आकार बनाती है?'],
      see: ['A sine wave: up to 1 at 90°, 0 at 180°, down to −1 at 270° and back to 0.', 'साइन तरंग: 90° पर 1, 180° पर 0, 270° पर −1 और फिर 0।'],
    },
  ],
  'fractions-lab': [
    {
      set: 'denA=2,denB=4,numA=1,numB=2',
      ask: ['A is 1/2 and B is 2/4. Compare the two bars.', 'A, 1/2 है और B, 2/4 है। दोनों पट्टियों की तुलना करें।'],
      see: ['They are equally long. 1/2 and 2/4 are the same amount.', 'वे बराबर लंबी हैं। 1/2 और 2/4 एक ही मात्रा हैं।'],
    },
    {
      set: 'denA=3,denB=6,numA=1,numB=1',
      ask: ['Now compare 1/3 and 1/6. The bottom number is bigger in 1/6. Is the fraction bigger too?', 'अब 1/3 और 1/6 की तुलना करें। 1/6 में नीचे की संख्या बड़ी है। क्या भिन्न भी बड़ी है?'],
      see: ['No. More parts means smaller parts, so 1/6 is half of 1/3.', 'नहीं। अधिक भाग यानी छोटे भाग, इसलिए 1/6, 1/3 का आधा है।'],
    },
    {
      set: 'denA=3,denB=4,numA=2,numB=3',
      ask: ['Which is larger, 2/3 or 3/4? Use the number line below.', '2/3 और 3/4 में कौन बड़ा है? नीचे की संख्या रेखा देखें।'],
      see: ['3/4. It is a little closer to 1.', '3/4। वह 1 के थोड़ा अधिक पास है।'],
    },
  ],
  'area-under-curve': [
    {
      set: 'fn=square,rule=left,n=4',
      ask: ['4 rectangles start at the left of each slice. Do they fill the area under the curve?', '4 आयत हर पट्टी के बाएँ सिरे से बने हैं। क्या वे वक्र के नीचे का पूरा भाग भरते हैं?'],
      see: ['No. There are gaps, so the answer 1.750 is too small.', 'नहीं। खाली जगह बचती है, इसलिए उत्तर 1.750 कम है।'],
    },
    {
      set: 'fn=square,rule=left,n=40',
      ask: ['Now there are 40 rectangles. What happened to the gaps and the error?', 'अब 40 आयत हैं। खाली जगह और त्रुटि का क्या हुआ?'],
      see: ['The gaps almost vanish and the error is only a few percent.', 'खाली जगह लगभग मिट गई और त्रुटि कुछ ही प्रतिशत है।'],
    },
    {
      set: 'fn=square,rule=mid,n=4',
      ask: ['Back to 4 rectangles, but with the height taken at the middle. Is the answer better than 1.750?', 'फिर से 4 आयत, पर ऊँचाई बीच से ली गई है। क्या उत्तर 1.750 से बेहतर है?'],
      see: ['Much better: 2.625, very close to the exact 2.667.', 'बहुत बेहतर: 2.625, जो सही मान 2.667 के बहुत पास है।'],
    },
  ],
  'projectile-motion': [
    {
      set: 'speed=20,angle=45,height=0,gravity=earth',
      ask: ['Press Launch and watch the arrow. Which way does it point at the top?', 'प्रक्षेपित करें दबाएँ और तीर देखें। सबसे ऊपर वह किस ओर होता है?'],
      see: ['Straight sideways. The upward speed is 0 there.', 'ठीक आड़ा। वहाँ ऊपर की चाल 0 है।'],
    },
    {
      set: 'speed=20,angle=30,height=0,gravity=earth',
      ask: ['The angle is 30°. Write down the range. Then try 60°.', 'कोण 30° है। परास लिखें। फिर 60° आज़माएँ।'],
      see: ['Both give about 35.3 m. Angles that add up to 90° have the same range.', 'दोनों पर लगभग 35.3 m। जिन कोणों का योग 90° है, उनका परास समान होता है।'],
    },
    {
      set: 'speed=20,angle=45,height=0,gravity=moon',
      ask: ['The same throw on the Moon. How many times farther does it go?', 'वही फेंक चंद्रमा पर। वह कितने गुना दूर जाती है?'],
      see: ['About 6 times, because gravity there is about 6 times weaker.', 'लगभग 6 गुना, क्योंकि वहाँ गुरुत्व लगभग 6 गुना कम है।'],
    },
  ],
  'wave-interference': [
    {
      set: 'separation=3,wavelength=1.5',
      ask: ['Look for the lines where the water stays calm. Why is it calm there?', 'वे रेखाएँ खोजें जहाँ पानी शांत है। वहाँ शांति क्यों है?'],
      see: ['Crests from one source meet troughs from the other and cancel.', 'एक स्रोत के शृंग दूसरे के गर्त से मिलकर मिट जाते हैं।'],
    },
    {
      set: 'separation=6,wavelength=1.5',
      ask: ['The sources are now twice as far apart. Are there more bands or fewer?', 'स्रोत अब दोगुने दूर हैं। पट्टियाँ अधिक हैं या कम?'],
      see: ['More. d/λ went from 2 to 4.', 'अधिक। d/λ, 2 से 4 हो गया।'],
    },
    {
      set: 'separation=3,wavelength=3',
      ask: ['The wavelength is long now. What happened to the bands?', 'तरंगदैर्ध्य अब बड़ी है। पट्टियों का क्या हुआ?'],
      see: ['There are fewer, and they are wider.', 'वे कम और चौड़ी हो गईं।'],
    },
  ],
  'circuit-builder': [
    {
      set: 'mode=series,voltage=6,r1=10,r2=10',
      ask: ['Two 10 Ω resistors share one path. What are the current and the voltages?', 'दो 10 Ω प्रतिरोधक एक ही मार्ग पर हैं। धारा और विभवांतर कितने हैं?'],
      see: ['0.30 A everywhere, and 3 V across each.', 'हर जगह 0.30 A, और हर एक पर 3 V।'],
    },
    {
      set: 'mode=parallel,voltage=6,r1=10,r2=10',
      ask: ["Now each resistor has its own path. How did the battery's current change?", 'अब हर प्रतिरोधक का अपना मार्ग है। बैटरी की धारा कैसे बदली?'],
      see: ['It is 4 times as large: 1.20 A. Each branch carries 0.60 A.', 'वह 4 गुना है: 1.20 A। हर शाखा में 0.60 A है।'],
    },
    {
      set: 'mode=parallel,voltage=6,r1=5,r2=20',
      ask: ['One branch has 5 Ω and the other 20 Ω. Which one gets more current?', 'एक शाखा में 5 Ω और दूसरी में 20 Ω है। किसमें अधिक धारा है?'],
      see: ['The 5 Ω branch. Less resistance lets more current through.', '5 Ω वाली में। कम प्रतिरोध से अधिक धारा जाती है।'],
    },
  ],
  'force-ramp': [
    {
      set: 'angle=0,mass=4,friction=0.2,applied=0',
      ask: ['The ramp is flat. Which forces act on the block, and why does it stay still?', 'तल समतल है। ब्लॉक पर कौन से बल हैं, और वह स्थिर क्यों है?'],
      see: ['Its weight pulls down and the ramp pushes up equally. They balance.', 'भार नीचे खींचता है और तल उतना ही ऊपर धकेलता है। वे संतुलित हैं।'],
    },
    {
      set: 'angle=10,mass=4,friction=0.2,applied=0',
      ask: ['The ramp is tilted by 10°. Why does the block still not slide?', 'तल 10° झुका है। ब्लॉक अब भी क्यों नहीं फिसलता?'],
      see: ['Friction can hold it, because tan 10° ≈ 0.18 is less than μ = 0.2.', 'घर्षण उसे रोक लेता है, क्योंकि tan 10° ≈ 0.18, μ = 0.2 से कम है।'],
    },
    {
      set: 'angle=30,mass=4,friction=0.2,applied=0',
      ask: ['At 30° it slides. Double the mass. Does a change?', '30° पर वह फिसलता है। द्रव्यमान दोगुना करें। क्या a बदलता है?'],
      see: ['No. More weight pulls it, but there is also more mass to move and more friction.', 'नहीं। भार अधिक खींचता है, पर हिलाने को द्रव्यमान और घर्षण भी अधिक है।'],
    },
  ],
  'balance-equations': [
    {
      set: 'a=2,b=3,c=9,x=1',
      ask: ['This is 2x + 3 = 9 with x = 1. Which side is heavier?', 'यह 2x + 3 = 9 है, और x = 1 है। कौन सा पक्ष भारी है?'],
      see: ['The right side. 2 × 1 + 3 is only 5.', 'दायाँ। 2 × 1 + 3 केवल 5 है।'],
    },
    {
      set: 'a=2,b=3,c=9,x=5',
      ask: ['Now x is 5. What does the scale show?', 'अब x, 5 है। तराजू क्या दिखाता है?'],
      see: ['The left side is too heavy: 2 × 5 + 3 = 13.', 'बायाँ पक्ष अधिक भारी है: 2 × 5 + 3 = 13।'],
    },
    {
      set: 'a=2,b=3,c=9,x=2',
      ask: ['Move x until the scale is level. Then solve it on paper to check.', 'तराजू बराबर होने तक x बदलें। फिर काग़ज़ पर हल करके जाँचें।'],
      see: ['x = 3. On paper: 2x = 9 − 3 = 6, so x = 3.', 'x = 3। काग़ज़ पर: 2x = 9 − 3 = 6, इसलिए x = 3।'],
    },
  ],
  'coordinate-plane': [
    {
      set: 'm=2,b=0,px=1',
      ask: ['The slope is 2. When x goes 1 to the right, how far does the line go up?', 'ढाल 2 है। x, 1 दाईं ओर जाए तो रेखा कितनी ऊपर जाती है?'],
      see: ['2. Slope means rise for each 1 of run.', '2। ढाल का अर्थ है हर 1 क्षैतिज दूरी पर चढ़ाव।'],
    },
    {
      set: 'm=2,b=3,px=1',
      ask: ['Now b is 3. Did the line get steeper?', 'अब b, 3 है। क्या रेखा अधिक खड़ी हुई?'],
      see: ['No. It only moved up 3 and crosses the y-axis at 3.', 'नहीं। वह केवल 3 ऊपर गई और y-अक्ष को 3 पर काटती है।'],
    },
    {
      set: 'm=-1,b=3,px=3',
      ask: ['The slope is −1. Where does the line cross the x-axis?', 'ढाल −1 है। रेखा x-अक्ष को कहाँ काटती है?'],
      see: ['At x = 3. It goes down 1 for each 1 to the right.', 'x = 3 पर। हर 1 दाईं ओर वह 1 नीचे जाती है।'],
    },
  ],
  'quadratic-explorer': [
    {
      set: 'a=1,b=0,c=-4',
      ask: ['This is y = x² − 4. Where does it cross the x-axis?', 'यह y = x² − 4 है। यह x-अक्ष को कहाँ काटता है?'],
      see: ['At −2 and 2. These are its roots.', '−2 और 2 पर। ये इसके मूल हैं।'],
    },
    {
      set: 'a=1,b=0,c=0',
      ask: ['Now c is 0. How many times does it touch the x-axis?', 'अब c, 0 है। वह x-अक्ष को कितनी बार छूता है?'],
      see: ['Once, at 0. The discriminant D is 0.', 'एक बार, 0 पर। विविक्तकर D शून्य है।'],
    },
    {
      set: 'a=1,b=0,c=3',
      ask: ['c is 3. Where are the roots now? Look at D.', 'c, 3 है। अब मूल कहाँ हैं? D देखें।'],
      see: ['There are none. D is −12, and the curve stays above the axis.', 'कोई नहीं। D, −12 है और वक्र अक्ष के ऊपर रहता है।'],
    },
  ],
  'ratio-percent': [
    {
      set: 'percent=50,total=80',
      ask: ['50% of 80 is shown. What part of the whole is it?', '80 का 50% दिखाया गया है। यह पूरे का कितना भाग है?'],
      see: ['Half: 40.', 'आधा: 40।'],
    },
    {
      set: 'percent=25,total=80',
      ask: ['Now it is 25%. How can you get this from the last answer?', 'अब 25% है। पिछले उत्तर से यह कैसे मिलेगा?'],
      see: ['Halve it again: 20.', 'उसे फिर आधा करें: 20।'],
    },
    {
      set: 'percent=25,total=160',
      ask: ['The whole doubled to 160 and the percent stayed. What happened to the part?', 'पूरा दोगुना होकर 160 हुआ और प्रतिशत वही रहा। भाग का क्या हुआ?'],
      see: ['It doubled too: 40.', 'वह भी दोगुना हुआ: 40।'],
    },
  ],
  'circle-pi': [
    {
      set: 'n=3,r=4',
      ask: ["A triangle is inside the circle. Is its perimeter close to the circle's?", 'वृत्त के भीतर एक त्रिभुज है। क्या उसका परिमाप वृत्त की परिधि के पास है?'],
      see: ['No. It gives about 2.6 for π, far too small.', 'नहीं। उससे π लगभग 2.6 मिलता है, जो बहुत कम है।'],
    },
    {
      set: 'n=12,r=4',
      ask: ['Now there are 12 sides. What estimate of π do you get?', 'अब 12 भुजाएँ हैं। π का क्या अनुमान मिलता है?'],
      see: ['About 3.106. The sides hug the circle better.', 'लगभग 3.106। भुजाएँ वृत्त से अधिक सटी हुई हैं।'],
    },
    {
      set: 'n=48,r=4',
      ask: ['With 48 sides, change the radius. Does the estimate of π change?', '48 भुजाओं पर त्रिज्या बदलें। क्या π का अनुमान बदलता है?'],
      see: ['No. It stays about 3.139 for every circle.', 'नहीं। हर वृत्त के लिए वह लगभग 3.139 रहता है।'],
    },
  ],
  'derivative-visualizer': [
    {
      set: 'fn=square,a=1,h=2',
      ask: ['The line joins two points on x². What is its slope?', 'रेखा x² के दो बिंदुओं को जोड़ती है। उसकी ढाल कितनी है?'],
      see: ['4. This is the average steepness between the two points.', '4। यह दोनों बिंदुओं के बीच की औसत ढाल है।'],
    },
    {
      set: 'fn=square,a=1,h=0.1',
      ask: ['Now the points are very close. Which value is the slope getting near?', 'अब बिंदु बहुत पास हैं। ढाल किस मान के पास पहुँच रही है?'],
      see: ['2. The secant shows 2.10, and the derivative is 2.', '2। छेदक 2.10 दिखाता है और अवकलज 2 है।'],
    },
    {
      set: 'fn=square,a=-2,h=0.1',
      ask: ['a is −2. Why is the slope negative?', 'a, −2 है। ढाल ऋणात्मक क्यों है?'],
      see: ['The curve goes down there. The derivative is 2 × (−2) = −4.', 'वहाँ वक्र नीचे जाता है। अवकलज 2 × (−2) = −4 है।'],
    },
  ],
  'geometry-transformations': [
    {
      set: 'dx=3,dy=2',
      ask: ['The triangle moved 3 right and 2 up. Did its size or shape change?', 'त्रिभुज 3 दाईं ओर और 2 ऊपर गया। क्या उसका आकार या माप बदला?'],
      see: ['No. A translation only changes the place.', 'नहीं। स्थानांतरण केवल जगह बदलता है।'],
    },
    {
      set: 'reflect=y',
      ask: ['Now it is reflected in the y-axis. Compare A and A′.', 'अब y-अक्ष में प्रतिबिंब लिया गया है। A और A′ की तुलना करें।'],
      see: ['(−3, −1) became (3, −1). Only the sign of x changed.', '(−3, −1), (3, −1) हो गया। केवल x का चिह्न बदला।'],
    },
    {
      set: 'scale=2',
      ask: ['The scale is 2. How many of the small triangles would fit in the big one?', 'मापक 2 है। बड़े त्रिभुज में कितने छोटे त्रिभुज समाएँगे?'],
      see: ['4. The sides double, so the area becomes 2 × 2 = 4 times as large.', '4। भुजाएँ दोगुनी होती हैं, इसलिए क्षेत्रफल 2 × 2 = 4 गुना होता है।'],
    },
  ],
  'probability-lab': [
    {
      set: 'rows=8,p=0.5',
      ask: ['Let about 50 balls fall. Where is the pile highest?', 'लगभग 50 गेंदें गिरने दें। ढेर सबसे ऊँचा कहाँ है?'],
      see: ['Near the middle, around bin 4.', 'बीच के पास, बिन 4 के आसपास।'],
    },
    {
      set: 'rows=8,p=0.8',
      ask: ['Now balls go right 80% of the time. Where does the pile move?', 'अब गेंदें 80% बार दाईं ओर जाती हैं। ढेर कहाँ जाता है?'],
      see: ['To the right, around bin 6. The average is 8 × 0.8 = 6.4.', 'दाईं ओर, बिन 6 के आसपास। औसत 8 × 0.8 = 6.4 है।'],
    },
    {
      set: 'rows=4,p=0.5',
      ask: ['With 4 rows, why is bin 2 more common than bin 0?', '4 पंक्तियों पर बिन 2, बिन 0 से अधिक क्यों भरता है?'],
      see: ['6 paths lead to bin 2, but only 1 leads to bin 0.', 'बिन 2 तक 6 मार्ग हैं, पर बिन 0 तक केवल 1।'],
    },
  ],
  'data-distributions': [
    {
      set: 'v1=5,v2=6,v3=7,v4=8,v5=9',
      ask: ['The values are 5, 6, 7, 8 and 9. Compare the mean and the median.', 'मान 5, 6, 7, 8 और 9 हैं। माध्य और माध्यिका की तुलना करें।'],
      see: ['Both are 7, because the values are evenly spread.', 'दोनों 7 हैं, क्योंकि मान बराबर दूरी पर हैं।'],
    },
    {
      set: 'v1=5,v2=6,v3=7,v4=8,v5=19',
      ask: ['Only the last value changed, from 9 to 19. Which average moved?', 'केवल अंतिम मान 9 से 19 हुआ। कौन सा औसत बदला?'],
      see: ['The mean rose to 9. The median is still 7.', 'माध्य बढ़कर 9 हो गया। माध्यिका अब भी 7 है।'],
    },
    {
      set: 'v1=7,v2=7,v3=7,v4=7,v5=7',
      ask: ['All values are 7. What is σ, and why?', 'सभी मान 7 हैं। σ कितना है, और क्यों?'],
      see: ['0. No value is away from the mean.', '0। कोई भी मान माध्य से दूर नहीं है।'],
    },
  ],
  'optics-bench': [
    {
      set: 'f=15,d0=45',
      ask: ['The object is far away, at 3f. Describe the image.', 'वस्तु दूर, 3f पर है। प्रतिबिंब कैसा है?'],
      see: ['Real, inverted and smaller: m = −0.50.', 'वास्तविक, उल्टा और छोटा: m = −0.50।'],
    },
    {
      set: 'f=15,d0=20',
      ask: ['The object moved closer, between f and 2f. What changed?', 'वस्तु पास आ गई, f और 2f के बीच। क्या बदला?'],
      see: ['The image is farther away and 3 times as large.', 'प्रतिबिंब दूर चला गया और 3 गुना बड़ा है।'],
    },
    {
      set: 'f=15,d0=10',
      ask: ['Now the object is inside f. Where is the image?', 'अब वस्तु f के भीतर है। प्रतिबिंब कहाँ है?'],
      see: ['On the same side as the object. It is virtual, upright and 3 times as tall, like in a magnifying glass.', 'वस्तु की ही ओर। वह आभासी, सीधा और 3 गुना ऊँचा है, जैसे आवर्धक काँच में।'],
    },
  ],
  'energy-skate-park': [
    {
      set: 'startHeight=5,friction=0',
      ask: ['Watch the KE and PE bars. When is each one largest?', 'KE और PE की पट्टियाँ देखें। हर एक सबसे बड़ी कब होती है?'],
      see: ['KE at the bottom, PE at the top. Together they stay the same.', 'KE सबसे नीचे, PE सबसे ऊपर। दोनों का योग वही रहता है।'],
    },
    {
      set: 'startHeight=2,friction=0',
      ask: ['The start is lower. How does the top speed compare?', 'शुरुआत नीची है। सबसे अधिक चाल कैसी है?'],
      see: ['It is lower: less potential energy can turn into kinetic energy.', 'कम: गतिज ऊर्जा में बदलने के लिए स्थितिज ऊर्जा कम है।'],
    },
    {
      set: 'startHeight=5,friction=0.1',
      ask: ['There is friction now. What happens to the climb each time, and why?', 'अब घर्षण है। हर बार चढ़ाई का क्या होता है, और क्यों?'],
      see: ['It gets lower. Friction turns some energy into heat.', 'वह घटती है। घर्षण कुछ ऊर्जा को ऊष्मा में बदलता है।'],
    },
  ],
  'collisions-lab': [
    {
      set: 'm1=2,m2=2,v1=4,v2=0,e=1',
      ask: ['Two equal carts, and one is at rest. What happens after they hit?', 'दो समान गाड़ियाँ, एक स्थिर। टक्कर के बाद क्या होता है?'],
      see: ['They swap speeds. The first stops and the second leaves at 4 m/s.', 'वे चाल बदल लेती हैं। पहली रुकती है और दूसरी 4 m/s से जाती है।'],
    },
    {
      set: 'm1=2,m2=2,v1=4,v2=0,e=0',
      ask: ['Now e = 0, so they stick. Compare KE before and after.', 'अब e = 0 है, इसलिए वे चिपक जाती हैं। KE की पहले और बाद में तुलना करें।'],
      see: ['It drops from 16 J to 8 J. Momentum stays 8 kg·m/s.', 'वह 16 J से 8 J रह जाती है। संवेग 8 kg·m/s ही रहता है।'],
    },
    {
      set: 'm1=1,m2=10,v1=5,v2=0,e=1',
      ask: ['A light cart hits a very heavy one. What do you expect? Check it.', 'हल्की गाड़ी बहुत भारी गाड़ी से टकराती है। क्या होगा? जाँचें।'],
      see: ['The light cart bounces back at about 4.1 m/s. The heavy one hardly moves.', 'हल्की गाड़ी लगभग 4.1 m/s से वापस लौटती है। भारी वाली मुश्किल से हिलती है।'],
    },
  ],
  'pendulum-springs': [
    {
      set: 'length=1,mass=1,k=20',
      ask: ["Note the pendulum's period at 1 m. Then change the mass. What happens?", '1 m पर लोलक का आवर्तकाल लिखें। फिर द्रव्यमान बदलें। क्या होता है?'],
      see: ['The pendulum stays at 2.01 s. Only the spring slows down.', 'लोलक 2.01 s पर ही रहता है। केवल स्प्रिंग धीमी होती है।'],
    },
    {
      set: 'length=2,mass=1,k=20',
      ask: ['The pendulum is twice as long. Did its period double?', 'लोलक दोगुना लंबा है। क्या आवर्तकाल दोगुना हुआ?'],
      see: ['No. It grew only 1.4 times (√2), to 2.84 s.', 'नहीं। वह केवल 1.4 गुना (√2) बढ़कर 2.84 s हुआ।'],
    },
    {
      set: 'length=1,mass=1,k=40',
      ask: ['The spring is stiffer. Does it swing faster or slower?', 'स्प्रिंग अधिक कड़ी है। वह तेज़ झूलती है या धीमी?'],
      see: ['Faster. A stiff spring pulls back harder.', 'तेज़। कड़ी स्प्रिंग अधिक ज़ोर से वापस खींचती है।'],
    },
  ],
  'sound-harmonics': [
    {
      set: 'n=1,length=2,speed=40',
      ask: ['This is the first harmonic. How many humps does the string have?', 'यह पहला हार्मोनिक है। तार में कितने उभार हैं?'],
      see: ['One. The wavelength is twice the string: 4 m.', 'एक। तरंगदैर्ध्य तार की दोगुनी है: 4 m।'],
    },
    {
      set: 'n=2,length=2,speed=40',
      ask: ['Now n is 2. What happened to the frequency?', 'अब n, 2 है। आवृत्ति का क्या हुआ?'],
      see: ['It doubled, from 10 Hz to 20 Hz: one octave higher.', 'वह 10 Hz से 20 Hz, यानी दोगुनी हुई: एक सप्तक ऊपर।'],
    },
    {
      set: 'n=1,length=1,speed=40',
      ask: ['The string is half as long. Compare the frequency with step 1.', 'तार आधा लंबा है। चरण 1 की आवृत्ति से तुलना करें।'],
      see: ['It doubled to 20 Hz. Short strings sound higher.', 'वह दोगुनी, 20 Hz हुई। छोटे तार ऊँचा स्वर देते हैं।'],
    },
  ],
  'ph-scale': [
    {
      set: 'ph=2',
      ask: ['This is as acidic as lemon juice. What colour is litmus?', 'यह नींबू के रस जितना अम्लीय है। लिटमस किस रंग का है?'],
      see: ['Red. Acids have a pH below 7.', 'लाल। अम्लों का pH 7 से कम होता है।'],
    },
    {
      set: 'ph=7',
      ask: ['Now pH 7, pure water. Why does it count as neutral?', 'अब pH 7, शुद्ध जल। इसे उदासीन क्यों कहते हैं?'],
      see: ['It has equal amounts of H⁺ and OH⁻ ions.', 'इसमें H⁺ और OH⁻ आयन बराबर होते हैं।'],
    },
    {
      set: 'ph=9',
      ask: ['At pH 9, look at all three indicators. Which ones changed?', 'pH 9 पर तीनों सूचक देखें। कौन से बदले?'],
      see: ['Litmus is blue, phenolphthalein is pink and turmeric is reddish. The solution is basic.', 'लिटमस नीला, फेनॉलफ्थैलिन गुलाबी और हल्दी लालिमा लिए है। विलयन क्षारीय है।'],
    },
  ],
  'balancing-equations': [
    {
      set: 'reaction=methane,c1=1,c2=1,c3=1,c4=1',
      ask: ['Count the atoms on both sides. Which elements do not match?', 'दोनों ओर के परमाणु गिनें। कौन से तत्व मेल नहीं खाते?'],
      see: ['H (4 and 2) and O (2 and 3). Carbon is fine.', 'H (4 और 2) और O (2 और 3)। कार्बन ठीक है।'],
    },
    {
      set: 'reaction=methane,c1=1,c2=1,c3=1,c4=2',
      ask: ['Two H₂O fix the hydrogen. What is still wrong?', 'दो H₂O से हाइड्रोजन ठीक हुई। अब क्या बाकी है?'],
      see: ['Oxygen: 2 on the left and 4 on the right.', 'ऑक्सीजन: बाईं ओर 2 और दाईं ओर 4।'],
    },
    {
      set: 'reaction=methane,c1=1,c2=2,c3=1,c4=2',
      ask: ['Now there are two O₂. Check every element.', 'अब दो O₂ हैं। हर तत्व जाँचें।'],
      see: ['All match: 1 C, 4 H and 4 O on each side. Balanced!', 'सब मेल खाते हैं: दोनों ओर 1 C, 4 H और 4 O। संतुलित!'],
    },
  ],
  'atomic-explorer': [
    {
      set: 'element=6',
      ask: ['This is carbon. How many electrons are in the outer shell?', 'यह कार्बन है। बाहरी कोश में कितने इलेक्ट्रॉन हैं?'],
      see: ['4. That is why carbon can make 4 bonds.', '4। इसीलिए कार्बन 4 आबंध बना सकता है।'],
    },
    {
      set: 'element=10',
      ask: ['This is neon. What is special about its outer shell?', 'यह नियॉन है। इसकी बाहरी कोश में क्या खास है?'],
      see: ['It is full, with 8 electrons, so neon hardly reacts.', 'वह 8 इलेक्ट्रॉनों से पूर्ण है, इसलिए नियॉन मुश्किल से अभिक्रिया करता है।'],
    },
    {
      set: 'element=6,neutrons=8',
      ask: ['Carbon again, with 8 neutrons. Is it still carbon?', 'फिर कार्बन, पर 8 न्यूट्रॉन के साथ। क्या यह अब भी कार्बन है?'],
      see: ['Yes. It still has 6 protons. It is the isotope carbon-14.', 'हाँ। इसमें अब भी 6 प्रोटॉन हैं। यह समस्थानिक कार्बन-14 है।'],
    },
  ],
  'periodic-trends': [
    {
      set: 'z=3',
      ask: ['Start at lithium and step to neon with +. What happens to the radius?', 'लिथियम से शुरू करके + से नियॉन तक जाएँ। त्रिज्या का क्या होता है?'],
      see: ['It shrinks from 167 pm to 38 pm.', 'वह 167 pm से घटकर 38 pm हो जाती है।'],
    },
    {
      set: 'z=11',
      ask: ['One step after neon comes sodium. Why is it suddenly so big?', 'नियॉन के ठीक बाद सोडियम है। वह अचानक इतना बड़ा क्यों है?'],
      see: ['Its last electron starts a new shell, farther out.', 'उसका अंतिम इलेक्ट्रॉन एक नई, बाहर वाली कोश में जाता है।'],
    },
    {
      set: 'z=19',
      ask: ['Compare potassium with lithium and sodium above it. What is the trend down a group?', 'पोटैशियम की ऊपर के लिथियम और सोडियम से तुलना करें। समूह में नीचे क्या होता है?'],
      see: ['Atoms get bigger: 167, 190 and 243 pm. Each has one more shell.', 'परमाणु बड़े होते हैं: 167, 190 और 243 pm। हर बार एक कोश बढ़ती है।'],
    },
  ],
  'gas-laws': [
    {
      set: 'amount=1,pressure=100,temp=300',
      ask: ['Note the volume. Then double the pressure to 200 kPa. What happens?', 'आयतन लिखें। फिर दाब दोगुना, 200 kPa करें। क्या होता है?'],
      see: ["It halves, from 24.9 L to 12.5 L. This is Boyle's law.", 'वह 24.9 L से आधा, 12.5 L हो जाता है। यह बॉयल का नियम है।'],
    },
    {
      set: 'amount=1,pressure=100,temp=400',
      ask: ['The gas is hotter now. Why does it take more space?', 'गैस अब अधिक गर्म है। वह अधिक जगह क्यों लेती है?'],
      see: ['The particles move faster and push the piston up until the pressure is equal again.', 'कण तेज़ चलते हैं और दाब बराबर होने तक पिस्टन को ऊपर धकेलते हैं।'],
    },
    {
      set: 'amount=2,pressure=100,temp=300',
      ask: ['There are 2 mol now. Compare with 1 mol.', 'अब 2 mol हैं। 1 mol से तुलना करें।'],
      see: ['Twice as many particles take twice the volume: 49.9 L.', 'दोगुने कण दोगुना आयतन लेते हैं: 49.9 L।'],
    },
  ],
  'titration-lab': [
    {
      set: 'acidVol=25,baseVol=0',
      ask: ['There is only acid in the flask. What is the pH? Now add 10 mL of base. Does it jump?', 'फ्लास्क में केवल अम्ल है। pH कितना है? अब 10 mL क्षार मिलाएँ। क्या वह उछलता है?'],
      see: ['pH 1.00. After 10 mL it is only about 1.4, a slow change.', 'pH 1.00। 10 mL के बाद केवल लगभग 1.4, यानी धीमा बदलाव।'],
    },
    {
      set: 'acidVol=25,baseVol=24',
      ask: ['24 mL is in. Add 1 mL more, and then 1 more. Watch the pH.', '24 mL मिल चुका है। 1 mL और मिलाएँ, फिर 1 और। pH देखें।'],
      see: ['It jumps from 2.7 to 7 and then to 11.3. This is the equivalence point.', 'वह 2.7 से 7 और फिर 11.3 पर उछलता है। यही तुल्यता बिंदु है।'],
    },
    {
      set: 'acidVol=25,baseVol=40',
      ask: ['Lots of base now. Why does the curve go flat again?', 'अब बहुत क्षार है। वक्र फिर सपाट क्यों हो जाता है?'],
      see: ['The solution is already strongly basic, so more base changes it only a little.', 'विलयन पहले से प्रबल क्षारीय है, इसलिए और क्षार से थोड़ा ही बदलाव होता है।'],
    },
  ],
  'solutions-concentration': [
    {
      set: 'solute=NaCl,mass=117,volume=1',
      ask: ['117 g of salt is 2 mol. What is the molarity in 1 L?', '117 g नमक 2 mol है। 1 L में मोलरता कितनी है?'],
      see: ['2.00 mol/L.', '2.00 mol/L।'],
    },
    {
      set: 'solute=NaCl,mass=117,volume=2',
      ask: ['The same salt is now in 2 L. What changed and what did not?', 'वही नमक अब 2 L में है। क्या बदला और क्या नहीं?'],
      see: ['The molarity halved to 1.00 mol/L. The moles are still 2.', 'मोलरता आधी, 1.00 mol/L हुई। मोल अब भी 2 हैं।'],
    },
    {
      set: 'solute=glucose,mass=117,volume=1',
      ask: ['Now 117 g of glucose. Why is the molarity so much lower?', 'अब 117 g ग्लूकोज़ है। मोलरता इतनी कम क्यों है?'],
      see: ['Glucose has a bigger molar mass (180), so 117 g is only 0.65 mol.', 'ग्लूकोज़ का मोलर द्रव्यमान बड़ा (180) है, इसलिए 117 g केवल 0.65 mol है।'],
    },
  ],
  'electrolysis-water': [
    {
      set: 'voltage=1',
      ask: ['The battery gives 1 V. Press Play. Does any gas form?', 'बैटरी 1 V देती है। चलाएँ दबाएँ। क्या कोई गैस बनती है?'],
      see: ['No. Water needs at least 1.23 V to split.', 'नहीं। जल को तोड़ने के लिए कम से कम 1.23 V चाहिए।'],
    },
    {
      set: 'voltage=6',
      ask: ['Now 6 V. Press Play and compare the two tubes.', 'अब 6 V है। चलाएँ दबाएँ और दोनों नलियों की तुलना करें।'],
      see: ['There is always twice as much hydrogen as oxygen.', 'हाइड्रोजन हमेशा ऑक्सीजन की दोगुनी होती है।'],
    },
    {
      set: 'voltage=12',
      ask: ['The voltage is higher. What changes, the ratio or the speed?', 'विभवांतर अधिक है। क्या बदलता है, अनुपात या गति?'],
      see: ['Only the speed. The ratio stays 2 : 1, because water is H₂O.', 'केवल गति। अनुपात 2 : 1 ही रहता है, क्योंकि जल H₂O है।'],
    },
  ],
  'carbon-compounds': [
    {
      set: 'carbons=1',
      ask: ['This is methane. Count the bonds on the carbon atom.', 'यह मीथेन है। कार्बन परमाणु के आबंध गिनें।'],
      see: ['4, one to each hydrogen.', '4, हर हाइड्रोजन से एक।'],
    },
    {
      set: 'carbons=2',
      ask: ['Ethane has one more carbon. How many hydrogens were added?', 'ईथेन में एक कार्बन अधिक है। कितने हाइड्रोजन बढ़े?'],
      see: ['2, from CH₄ to C₂H₆. Each step adds CH₂.', '2, CH₄ से C₂H₆। हर कदम CH₂ जोड़ता है।'],
    },
    {
      set: 'carbons=6',
      ask: ['Six carbons make hexane. Check the rule 2n + 2 for the hydrogens.', 'छह कार्बन से हेक्सेन बनता है। हाइड्रोजन के लिए नियम 2n + 2 जाँचें।'],
      see: ['2 × 6 + 2 = 14, so C₆H₁₄.', '2 × 6 + 2 = 14, इसलिए C₆H₁₄।'],
    },
  ],
  'mole-concept': [
    {
      set: 'substance=water,mass=18',
      ask: ['18 g of water. How many moles is that?', '18 g जल। यह कितने मोल है?'],
      see: ['Exactly 1 mol, because one mole of water has a mass of 18 g.', 'ठीक 1 mol, क्योंकि एक मोल जल का द्रव्यमान 18 g है।'],
    },
    {
      set: 'substance=glucose,mass=18',
      ask: ['The same 18 g, but of glucose. Why is it only 0.1 mol?', 'वही 18 g, पर ग्लूकोज़ का। यह केवल 0.1 mol क्यों है?'],
      see: ['Glucose molecules are 10 times heavier, so there are 10 times fewer.', 'ग्लूकोज़ के अणु 10 गुना भारी हैं, इसलिए उनकी संख्या 10 गुना कम है।'],
    },
    {
      set: 'substance=carbondioxide,mass=88',
      ask: ['Predict the moles in 88 g of CO₂ before you look.', 'देखने से पहले बताएँ कि 88 g CO₂ में कितने मोल हैं।'],
      see: ['88 ÷ 44 = 2 mol.', '88 ÷ 44 = 2 mol।'],
    },
  ],
  'fourier-series': [
    {
      set: 'wave=square,n=1',
      ask: ['Only one circle turns. What wave does it draw?', 'केवल एक वृत्त घूम रहा है। वह कौन सी तरंग बनाता है?'],
      see: ['A plain sine wave, a rough start for the square wave.', 'सादी साइन तरंग, जो वर्ग तरंग की पहली झलक है।'],
    },
    {
      set: 'wave=square,n=15',
      ask: ['Now smaller circles are added. Where is the wave still not square?', 'अब छोटे वृत्त भी जुड़ गए। तरंग कहाँ अब भी वर्ग जैसी नहीं है?'],
      see: ['At the jumps: it shoots past the edge a little. This is the Gibbs effect.', 'उछाल वाली जगह पर: वह किनारे से थोड़ी आगे निकलती है। यह गिब्स प्रभाव है।'],
    },
    {
      set: 'wave=triangle,n=3',
      ask: ['This is a triangle wave with n = 3. Why does it look good so soon?', 'यह n = 3 पर त्रिभुज तरंग है। यह इतनी जल्दी ठीक क्यों दिखती है?'],
      see: ['Its circles shrink quickly, like 1/k².', 'इसके वृत्त जल्दी छोटे होते हैं, 1/k² की तरह।'],
    },
  ],
  'cell-explorer': [
    {
      set: 'cell=animal,organelle=nucleus',
      ask: ['This is the nucleus. Read what it does. Why is it called the control centre?', 'यह केंद्रक है। पढ़ें कि वह क्या करता है। उसे नियंत्रण केंद्र क्यों कहते हैं?'],
      see: ['It holds the DNA, the instructions for everything the cell makes.', 'उसमें DNA है, यानी कोशिका की हर चीज़ बनाने के निर्देश।'],
    },
    {
      set: 'cell=animal,organelle=mitochondria',
      ask: ['These are mitochondria. Which cells need many of them?', 'ये सूत्रकणिकाएँ हैं। किन कोशिकाओं को ये अधिक चाहिए?'],
      see: ['Cells that use a lot of energy, such as muscle cells.', 'जो बहुत ऊर्जा लगाती हैं, जैसे पेशी कोशिकाएँ।'],
    },
    {
      set: 'cell=plant,organelle=chloroplast',
      ask: ['This is a plant cell. Which three parts does an animal cell not have?', 'यह पादप कोशिका है। जंतु कोशिका में कौन से तीन भाग नहीं होते?'],
      see: ['The cell wall, the chloroplasts and the large central vacuole.', 'कोशिका भित्ति, हरितलवक और बड़ी केंद्रीय रिक्तिका।'],
    },
  ],
  'solar-system': [
    {
      set: 'focus=earth',
      ask: ['This is Earth. How long is one trip around the Sun?', 'यह पृथ्वी है। सूर्य का एक चक्कर कितने समय का है?'],
      see: ['1 year. Its distance from the Sun is called 1 AU.', '1 वर्ष। सूर्य से उसकी दूरी को 1 AU कहते हैं।'],
    },
    {
      set: 'focus=mercury',
      ask: ['Now Mercury, the closest planet. Is its year longer or shorter?', 'अब बुध, सबसे पास का ग्रह। उसका वर्ष लंबा है या छोटा?'],
      see: ['Shorter: 0.24 years, about 88 days.', 'छोटा: 0.24 वर्ष, लगभग 88 दिन।'],
    },
    {
      set: 'focus=saturn',
      ask: ['Compare T² and a³ for Saturn. What do you notice?', 'शनि के लिए T² और a³ की तुलना करें। क्या दिखता है?'],
      see: ["They are almost equal, for every planet. This is Kepler's third law.", 'वे लगभग बराबर हैं, हर ग्रह के लिए। यह केप्लर का तीसरा नियम है।'],
    },
  ],
  'dna-genetics': [
    {
      set: 'mother=TT,father=tt',
      ask: ['One parent is TT and one is tt. Are any of the offspring short?', 'एक जनक TT और एक tt है। क्या कोई संतति बौनी है?'],
      see: ['No. All are Tt, and T hides t.', 'नहीं। सभी Tt हैं, और T, t को छिपा देता है।'],
    },
    {
      set: 'mother=Tt,father=Tt',
      ask: ['Now cross two of those Tt plants. What comes back?', 'अब ऐसे दो Tt पौधों का संकरण करें। क्या लौट आता है?'],
      see: ['Short plants: 1 in 4 is tt.', 'बौने पौधे: 4 में से 1, tt है।'],
    },
    {
      set: 'mother=Tt,father=tt',
      ask: ['A tall plant is crossed with a short one. What can the short offspring tell you?', 'लंबे पौधे का बौने से संकरण हुआ। बौनी संतति से क्या पता चलता है?'],
      see: ['The tall parent must be Tt, because it gave a t.', 'लंबा जनक Tt ही है, क्योंकि उसने एक t दिया।'],
    },
  ],
  'neural-network': [
    {
      set: 'dataset=and,w1=1,w2=1,b=-1.5',
      ask: ['The line splits the four points. Which points are on the 1 side?', 'रेखा चार बिंदुओं को बाँटती है। 1 की ओर कौन से बिंदु हैं?'],
      see: ['Only (1, 1). The neuron has learned AND.', 'केवल (1, 1)। न्यूरॉन ने AND सीख लिया।'],
    },
    {
      set: 'dataset=or,w1=1,w2=1,b=-1.5',
      ask: ['Same weights, but now the goal is OR. Raise the bias until the accuracy is 100%.', 'वही भार, पर अब लक्ष्य OR है। सटीकता 100% होने तक बायस बढ़ाएँ।'],
      see: ['Any bias from −1 to just below 0 works. The line slides towards (0, 0).', '−1 से 0 से ठीक नीचे तक कोई भी बायस सही है। रेखा (0, 0) की ओर खिसकती है।'],
    },
    {
      set: 'dataset=xor,w1=1,w2=1,b=-0.5',
      ask: ['This is XOR. Try for a minute. What is the best you can get?', 'यह XOR है। एक मिनट कोशिश करें। सबसे अच्छा कितना मिलता है?'],
      see: ['75%. One straight line cannot separate these points.', '75%। एक सीधी रेखा इन बिंदुओं को अलग नहीं कर सकती।'],
    },
  ],
  'sorting-visualizer': [
    {
      set: 'algo=bubble,size=8',
      ask: ['Watch the bars. Where does the tallest bar end up after the first pass?', 'पट्टियाँ देखें। पहले दौर के बाद सबसे ऊँची पट्टी कहाँ पहुँचती है?'],
      see: ['At the right end. Big values "bubble" to the end.', 'दाएँ सिरे पर। बड़े मान अंत की ओर "उठते" हैं।'],
    },
    {
      set: 'algo=selection,size=8',
      ask: ['Selection sort searches first and swaps later. Count its swaps.', 'सिलेक्शन सॉर्ट पहले खोजता है, फिर बदलता है। उसकी अदला-बदली गिनें।'],
      see: ['At most 7 for 8 bars: one swap for each pass.', '8 पट्टियों के लिए अधिकतम 7: हर दौर में एक।'],
    },
    {
      set: 'algo=insertion,size=8',
      ask: ['Insertion sort works like sorting cards in your hand. Which part is always in order?', 'इंसर्शन सॉर्ट हाथ के ताश लगाने जैसा है। कौन सा भाग हमेशा क्रम में रहता है?'],
      see: ['The left part. Each new bar slides into its place there.', 'बायाँ भाग। हर नई पट्टी वहाँ अपनी जगह पर सरकती है।'],
    },
  ],
  'ac-circuits': [
    {
      set: 'f=50,R=20,L=0.2,C=10',
      ask: ['At 50 Hz, which is larger, X_L or X_C?', '50 Hz पर कौन बड़ा है, X_L या X_C?'],
      see: ['X_C, 318.3 Ω against 62.8 Ω. The current is small.', 'X_C: 318.3 Ω, जबकि X_L 62.8 Ω है। धारा कम है।'],
    },
    {
      set: 'f=113,R=20,L=0.2,C=10',
      ask: ['Now f is 113 Hz. Compare X_L and X_C again, and look at the current.', 'अब f, 113 Hz है। X_L और X_C की फिर तुलना करें, और धारा देखें।'],
      see: ['They are almost equal and cancel. Z is about R and the current is largest. This is resonance.', 'वे लगभग बराबर हैं और कट जाते हैं। Z लगभग R है और धारा सबसे अधिक। यह अनुनाद है।'],
    },
    {
      set: 'f=200,R=20,L=0.2,C=10',
      ask: ['Above resonance, what is the sign of the phase φ?', 'अनुनाद के ऊपर कला φ का चिह्न क्या है?'],
      see: ['Positive. X_L is larger now, so the current lags the voltage.', 'धनात्मक। अब X_L बड़ा है, इसलिए धारा विभवांतर से पीछे है।'],
    },
  ],
  'rotational-motion': [
    {
      set: 'torque=10,mass=2,radius=1',
      ask: ['A torque of 10 N·m turns a disc with I = 1. What is α?', '10 N·m का बल आघूर्ण I = 1 वाली चकती घुमाता है। α कितना है?'],
      see: ['10 rad/s². α = τ/I, like a = F/m.', '10 rad/s²। α = τ/I, जैसे a = F/m।'],
    },
    {
      set: 'torque=10,mass=4,radius=1',
      ask: ['The mass doubled. What happened to α?', 'द्रव्यमान दोगुना हुआ। α का क्या हुआ?'],
      see: ['It halved, to 5 rad/s².', 'वह आधा, 5 rad/s² हुआ।'],
    },
    {
      set: 'torque=10,mass=2,radius=2',
      ask: ['Now the radius doubled instead. Is the effect the same?', 'अब द्रव्यमान की जगह त्रिज्या दोगुनी है। क्या असर वही है?'],
      see: ['No, it is stronger: α fell to a quarter, 2.5 rad/s², because I depends on r².', 'नहीं, अधिक है: α एक चौथाई, 2.5 rad/s² रह गया, क्योंकि I, r² पर निर्भर है।'],
    },
  ],
  'molecular-viewer': [
    {
      set: 'molecule=water',
      ask: ['Drag to turn the water molecule. Is it straight or bent?', 'जल के अणु को खींचकर घुमाएँ। वह सीधा है या मुड़ा हुआ?'],
      see: ['Bent, with an angle of about 104.5°.', 'मुड़ा हुआ, लगभग 104.5° के कोण पर।'],
    },
    {
      set: 'molecule=methane',
      ask: ['This is methane. Can you turn it so that all atoms lie flat?', 'यह मीथेन है। क्या आप इसे ऐसे घुमा सकते हैं कि सभी परमाणु समतल दिखें?'],
      see: ['No. It is a tetrahedron, a true 3D shape.', 'नहीं। यह चतुष्फलक है, सच्ची 3D आकृति।'],
    },
    {
      set: 'molecule=co2',
      ask: ['Now CO₂. Compare its shape with water.', 'अब CO₂। इसके आकार की जल से तुलना करें।'],
      see: ['It is a straight line, so its two sides pull equally and it is not polar.', 'यह सीधी रेखा है, इसलिए दोनों ओर का खिंचाव बराबर है और यह ध्रुवीय नहीं है।'],
    },
  ],
  'ecosystem': [
    {
      set: 'a=0.8,b=0.05,c=0.5,d=0.02',
      ask: ["Watch the two lines for a while. Which animal's number peaks first?", 'दोनों रेखाएँ कुछ देर देखें। किस जंतु की संख्या पहले शिखर पर पहुँचती है?'],
      see: ['The rabbits. The foxes peak later, after they have had plenty to eat.', 'खरगोशों की। भरपूर भोजन मिलने के बाद लोमड़ियाँ बाद में बढ़ती हैं।'],
    },
    {
      set: 'a=1.6,b=0.05,c=0.5,d=0.02',
      ask: ['Rabbits now breed faster. Who gains more in the end?', 'खरगोश अब तेज़ी से बढ़ते हैं। अंत में किसे अधिक लाभ होता है?'],
      see: ["The foxes. Their average, a/b, doubles, while the rabbits' average stays the same.", 'लोमड़ियों को। उनका औसत a/b दोगुना होता है, जबकि खरगोशों का औसत वही रहता है।'],
    },
    {
      set: 'a=0.8,b=0.05,c=1,d=0.02',
      ask: ['Foxes now die sooner. What happens to the average number of rabbits?', 'लोमड़ियाँ अब जल्दी मरती हैं। खरगोशों की औसत संख्या का क्या होता है?'],
      see: ['It rises from 25 to 50, because the average is c/d.', 'वह 25 से 50 हो जाती है, क्योंकि औसत c/d है।'],
    },
  ],
  'electromagnetic-induction': [
    {
      set: 'speed=2,turns=20,strength=1',
      ask: ['Watch the needle as the magnet goes through the coil. When does it move?', 'चुंबक कुंडली से गुज़रे तब सुई देखें। वह कब हिलती है?'],
      see: ['Only while the magnet moves in or out, when the flux is changing.', 'केवल जब चुंबक भीतर या बाहर जाता है, यानी जब फ्लक्स बदलता है।'],
    },
    {
      set: 'speed=5,turns=20,strength=1',
      ask: ['The magnet is faster. Compare the height of the peaks.', 'चुंबक अधिक तेज़ है। शिखरों की ऊँचाई की तुलना करें।'],
      see: ['They are higher. The flux changes more quickly.', 'वे ऊँचे हैं। फ्लक्स अधिक तेज़ी से बदलता है।'],
    },
    {
      set: 'speed=2,turns=50,strength=1',
      ask: ['Now there are 50 turns. Why does this help?', 'अब 50 फेरे हैं। इससे लाभ क्यों होता है?'],
      see: ['Each turn adds its own EMF, so 50 turns give more than 20.', 'हर फेरा अपना EMF जोड़ता है, इसलिए 50 फेरे 20 से अधिक देते हैं।'],
    },
  ],
  'half-life': [
    {
      set: 'halfLife=4,time=0',
      ask: ['At the start there are 120 nuclei. Move the time to 4. How many are left?', 'शुरू में 120 नाभिक हैं। समय को 4 तक ले जाएँ। कितने बचे?'],
      see: ['60, half of them.', '60, यानी आधे।'],
    },
    {
      set: 'halfLife=4,time=8',
      ask: ['Another 4 has passed. Are they all gone?', 'और 4 बीत गए। क्या सब समाप्त हो गए?'],
      see: ['No. Half of the 60 are left: 30.', 'नहीं। 60 के आधे बचे हैं: 30।'],
    },
    {
      set: 'halfLife=8,time=8',
      ask: ['The half-life is now 8. How many are left at the same time?', 'अर्ध-आयु अब 8 है। उसी समय पर कितने बचे हैं?'],
      see: ['60. A longer half-life means slower decay.', '60। लंबी अर्ध-आयु यानी धीमा क्षय।'],
    },
  ],
  'photosynthesis': [
    {
      set: 'light=0,co2=60',
      ask: ['It is dark. Which gas does the leaf take in?', 'अँधेरा है। पत्ती कौन सी गैस लेती है?'],
      see: ['Oxygen. Only respiration goes on, so net O₂ is −0.35.', 'ऑक्सीजन। केवल श्वसन होता है, इसलिए शुद्ध O₂ −0.35 है।'],
    },
    {
      set: 'light=15,co2=60',
      ask: ['There is a little light. Why is net O₂ almost 0?', 'थोड़ा प्रकाश है। शुद्ध O₂ लगभग 0 क्यों है?'],
      see: ['Photosynthesis makes as much O₂ as respiration uses.', 'प्रकाश संश्लेषण उतनी ही O₂ बनाता है जितनी श्वसन में लगती है।'],
    },
    {
      set: 'light=100,co2=10',
      ask: ['The light is strong but there is little CO₂. Raise the CO₂. What happens?', 'प्रकाश तेज़ है पर CO₂ कम है। CO₂ बढ़ाएँ। क्या होता है?'],
      see: ['Net O₂ rises a lot. CO₂ was the limiting factor.', 'शुद्ध O₂ बहुत बढ़ती है। CO₂ सीमाकारी कारक थी।'],
    },
  ],
  'photoelectric-effect': [
    {
      set: 'metal=sodium,frequency=4.5,intensity=100',
      ask: ['The light is very bright, but its frequency is low. Do electrons come out?', 'प्रकाश बहुत तेज़ है, पर आवृत्ति कम है। क्या इलेक्ट्रॉन निकलते हैं?'],
      see: ['No. Each photon has only 1.86 eV, less than the 2.28 eV needed.', 'नहीं। हर फोटॉन में केवल 1.86 eV है, जो ज़रूरी 2.28 eV से कम है।'],
    },
    {
      set: 'metal=sodium,frequency=8,intensity=20',
      ask: ['Now the light is dim, but its frequency is higher. What happens?', 'अब प्रकाश धीमा है, पर आवृत्ति अधिक है। क्या होता है?'],
      see: ['Electrons come out, though only a few. Each photon has enough energy.', 'इलेक्ट्रॉन निकलते हैं, हालाँकि कम। हर फोटॉन में पर्याप्त ऊर्जा है।'],
    },
    {
      set: 'metal=sodium,frequency=8,intensity=100',
      ask: ['The same light, but brighter. Did KE change?', 'वही प्रकाश, पर अधिक तेज़। क्या KE बदली?'],
      see: ['No. More electrons come out, each with the same energy.', 'नहीं। अधिक इलेक्ट्रॉन निकलते हैं, हर एक की ऊर्जा वही है।'],
    },
  ],
  'chemical-equilibrium': [
    {
      set: 'kf=0.6,kr=0.3,initialA=6',
      ask: ['A turns into B. When do the lines go flat?', 'A, B में बदलता है। रेखाएँ कब सपाट होती हैं?'],
      see: ['When both reactions run at the same rate: [A] = 2 and [B] = 4.', 'जब दोनों अभिक्रियाओं की दर बराबर हो: [A] = 2 और [B] = 4।'],
    },
    {
      set: 'kf=1.2,kr=0.6,initialA=6',
      ask: ['Both rates are doubled. What is different?', 'दोनों दरें दोगुनी हैं। क्या अलग है?'],
      see: ['Equilibrium comes sooner, but at the same amounts. K is still 2.', 'साम्य जल्दी आता है, पर मात्राएँ वही हैं। K अब भी 2 है।'],
    },
    {
      set: 'kf=0.3,kr=0.6,initialA=6',
      ask: ['Now the reverse reaction is faster. Which one is there more of at the end?', 'अब पश्च अभिक्रिया तेज़ है। अंत में कौन अधिक है?'],
      see: ['A: [A] = 4 and [B] = 2. K is 0.5, less than 1.', 'A: [A] = 4 और [B] = 2। K, 0.5 है, 1 से कम।'],
    },
  ],
  'osmosis': [
    {
      set: 'cell=animal,outside=50',
      ask: ['Inside and outside are equally concentrated. Does the cell change?', 'भीतर और बाहर की सांद्रता बराबर है। क्या कोशिका बदलती है?'],
      see: ['No. As much water goes in as comes out.', 'नहीं। जितना जल भीतर जाता है, उतना बाहर आता है।'],
    },
    {
      set: 'cell=animal,outside=90',
      ask: ['The outside is now much more concentrated. Watch the cell.', 'बाहर की सांद्रता अब बहुत अधिक है। कोशिका देखें।'],
      see: ['It shrinks, because water leaves it.', 'वह सिकुड़ती है, क्योंकि जल बाहर निकलता है।'],
    },
    {
      set: 'cell=plant,outside=20',
      ask: ['This is a plant cell in a weak solution. What stops it from bursting?', 'यह तनु विलयन में पादप कोशिका है। उसे फटने से कौन रोकता है?'],
      see: ['Its strong cell wall. The cell becomes firm instead.', 'उसकी मज़बूत कोशिका भित्ति। कोशिका फटने की जगह कड़ी हो जाती है।'],
    },
  ],
  'logic-gates': [
    {
      set: 'gate=AND,a=1,b=0',
      ask: ['This is an AND gate. Tap the switches. When does Y become 1?', 'यह AND द्वार है। स्विच दबाएँ। Y कब 1 होता है?'],
      see: ['Only when both A and B are 1.', 'केवल जब A और B दोनों 1 हों।'],
    },
    {
      set: 'gate=OR,a=1,b=0',
      ask: ['Now it is OR. How many of the four rows give 1?', 'अब यह OR है। चार पंक्तियों में से कितनी 1 देती हैं?'],
      see: ['3. Only 0 and 0 gives 0.', '3। केवल 0 और 0 पर 0 मिलता है।'],
    },
    {
      set: 'gate=XOR,a=1,b=1',
      ask: ['XOR with two 1s gives 0. How is it different from OR?', 'दो 1 पर XOR, 0 देता है। वह OR से कैसे अलग है?'],
      see: ['XOR needs exactly one 1. OR also accepts two.', 'XOR को ठीक एक 1 चाहिए। OR दो 1 भी मानता है।'],
    },
  ],
  'normal-distribution': [
    {
      set: 'mean=0,sd=1,x=1',
      ask: ['x is one σ above the mean. What part of the area lies to its right?', 'x माध्य से एक σ ऊपर है। उसके दाईं ओर कितना क्षेत्रफल है?'],
      see: ['About 0.159, or 16%.', 'लगभग 0.159, यानी 16%।'],
    },
    {
      set: 'mean=0,sd=1,x=2',
      ask: ['Now x is 2. Did the area on the right shrink to half?', 'अब x, 2 है। क्या दाईं ओर का क्षेत्रफल आधा हुआ?'],
      see: ['Much less than half: about 0.023.', 'आधे से बहुत कम: लगभग 0.023।'],
    },
    {
      set: 'mean=0,sd=2,x=2',
      ask: ['x is still 2, but σ is 2. Why is z only 1?', 'x अब भी 2 है, पर σ, 2 है। z केवल 1 क्यों है?'],
      see: ['The curve is wider, so 2 is now just one σ from the mean.', 'वक्र चौड़ा है, इसलिए 2 अब माध्य से केवल एक σ दूर है।'],
    },
  ],
  'vectors-matrices': [
    {
      set: 'a=2,b=0,c=0,d=1',
      ask: ['a is 2. What happened to the square?', 'a, 2 है। वर्ग का क्या हुआ?'],
      see: ['It is twice as wide. Its area, det M, is 2.', 'वह दोगुना चौड़ा है। उसका क्षेत्रफल, det M, 2 है।'],
    },
    {
      set: 'a=0,b=-1,c=1,d=0',
      ask: ['Compare the square with the start. What did this matrix do?', 'वर्ग की शुरुआत से तुलना करें। इस आव्यूह ने क्या किया?'],
      see: ['It turned everything by 90° anticlockwise. det M is still 1.', 'सब कुछ 90° वामावर्त घुमाया। det M अब भी 1 है।'],
    },
    {
      set: 'a=1,b=1,c=1,d=1',
      ask: ['The determinant is 0. What happened to the square?', 'सारणिक 0 है। वर्ग का क्या हुआ?'],
      see: ['It was squashed flat onto a line, so it has no area.', 'वह एक रेखा पर सिमट गया, इसलिए उसका क्षेत्रफल नहीं है।'],
    },
  ],
  'number-line': [
    {
      set: 'op=+,start=8,jump=3',
      ask: ['Start at 8. Jump 3 to the right. Where do you land?', '8 से शुरू करें। 3 दाईं ओर कूदें। कहाँ पहुँचे?'],
      see: ['11, so 8 + 3 = 11.', '11 पर, यानी 8 + 3 = 11।'],
    },
    {
      set: 'op=-,start=8,jump=3',
      ask: ['Now jump 3 to the left. Where do you land?', 'अब 3 बाईं ओर कूदें। कहाँ पहुँचे?'],
      see: ['5, so 8 − 3 = 5.', '5 पर, यानी 8 − 3 = 5।'],
    },
    {
      set: 'op=+,start=6,jump=1',
      ask: ['Change the jump until you land on 10. How big is it?', 'छलाँग बदलें ताकि आप 10 पर पहुँचें। वह कितनी बड़ी है?'],
      see: ['4, because 6 + 4 = 10.', '4, क्योंकि 6 + 4 = 10।'],
    },
  ],
  'place-value': [
    {
      set: 'number=34',
      ask: ['Count the blocks for 34. How many tens and how many ones?', '34 के ब्लॉक गिनें। कितनी दहाई और कितनी इकाई हैं?'],
      see: ['3 tens and 4 ones.', '3 दहाई और 4 इकाई।'],
    },
    {
      set: 'number=99',
      ask: ['This is 99. Press + once. What happens to the blocks?', 'यह 99 है। एक बार + दबाएँ। ब्लॉकों का क्या होता है?'],
      see: ['9 tens and 9 ones become 1 hundred.', '9 दहाई और 9 इकाई मिलकर 1 सैकड़ा बन जाती हैं।'],
    },
    {
      set: 'number=305',
      ask: ['This is 305. Why do we write a 0 in the middle?', 'यह 305 है। बीच में 0 क्यों लिखते हैं?'],
      see: ['There are no tens. The 0 keeps the 3 in the hundreds place.', 'दहाई एक भी नहीं है। 0, 3 को सैकड़े के स्थान पर रखता है।'],
    },
  ],
  'plate-tectonics': [
    {
      set: 'type=convergent',
      ask: ['These plates push together. What forms at the surface?', 'ये प्लेटें पास आती हैं। सतह पर क्या बनता है?'],
      see: ['A deep trench and a row of volcanoes.', 'गहरी खाई और ज्वालामुखियों की पंक्ति।'],
    },
    {
      set: 'type=divergent',
      ask: ['Now the plates move apart. What fills the gap?', 'अब प्लेटें दूर जाती हैं। खाली जगह किससे भरती है?'],
      see: ['Magma rises, cools and makes new crust.', 'मैग्मा ऊपर आता है, ठंडा होता है और नई पर्पटी बनाता है।'],
    },
    {
      set: 'type=transform',
      ask: ['Here the plates slide past each other. Look at the road. What happened to it?', 'यहाँ प्लेटें बगल से सरकती हैं। सड़क देखें। उसका क्या हुआ?'],
      see: ['It broke and shifted. Sudden slips like this cause earthquakes.', 'वह टूटकर खिसक गई। ऐसी अचानक सरकन से भूकंप आते हैं।'],
    },
  ],
  'shapes': [
    {
      set: 'sides=3',
      ask: ['Count the sides. Then count the corners.', 'भुजाएँ गिनें। फिर कोने गिनें।'],
      see: ['3 sides and 3 corners. It is a triangle.', '3 भुजाएँ और 3 कोने। यह त्रिभुज है।'],
    },
    {
      set: 'sides=6',
      ask: ['How many sides does this shape have? What is it called?', 'इस आकृति में कितनी भुजाएँ हैं? इसका नाम क्या है?'],
      see: ['6 sides. It is a hexagon, like a honeycomb cell.', '6 भुजाएँ। यह षट्भुज है, मधुमक्खी के छत्ते जैसा।'],
    },
    {
      set: 'sides=8,size=5',
      ask: ['This one has 8 sides. If you add more and more sides, what will it look like?', 'इसकी 8 भुजाएँ हैं। भुजाएँ बढ़ाते जाएँ तो यह कैसी दिखेगी?'],
      see: ['It will look rounder and rounder, like a circle.', 'वह और गोल होती जाएगी, वृत्त जैसी।'],
    },
  ],
  'times-tables': [
    {
      set: 'rows=3,cols=5',
      ask: ['There are 3 rows with 5 dots each. Read the numbers at the ends of the rows.', '5-5 बिंदुओं की 3 पंक्तियाँ हैं। पंक्तियों के अंत की संख्याएँ पढ़ें।'],
      see: ['5, 10, 15. So 3 × 5 = 15.', '5, 10, 15। यानी 3 × 5 = 15।'],
    },
    {
      set: 'rows=5,cols=3',
      ask: ['Now there are 5 rows of 3. Is the number of dots different?', 'अब 3 की 5 पंक्तियाँ हैं। क्या बिंदुओं की संख्या बदली?'],
      see: ['No. It is still 15. The picture is only turned.', 'नहीं। अब भी 15 हैं। चित्र केवल घूम गया है।'],
    },
    {
      set: 'rows=6,cols=6',
      ask: ['This is 6 × 6. What shape do the dots make?', 'यह 6 × 6 है। बिंदु कौन सी आकृति बनाते हैं?'],
      see: ['A square with 36 dots. Numbers like 36 are called square numbers.', '36 बिंदुओं का वर्ग। 36 जैसी संख्याओं को वर्ग संख्या कहते हैं।'],
    },
  ],
  'clock-time': [
    {
      set: 'hour=5,minute=0',
      ask: ['The long hand points to 12. What time is it?', 'लंबी सुई 12 पर है। क्या समय हुआ है?'],
      see: ["5 o'clock. The short hand shows the hour.", '5 बजे। छोटी सुई घंटा बताती है।'],
    },
    {
      set: 'hour=5,minute=30',
      ask: ['Now the long hand is on 6. Where is the short hand?', 'अब लंबी सुई 6 पर है। छोटी सुई कहाँ है?'],
      see: ['Halfway between 5 and 6. It is half past 5.', '5 और 6 के ठीक बीच। साढ़े 5 बजे हैं।'],
    },
    {
      set: 'hour=5,minute=45',
      ask: ['The time is 5:45. How many minutes are left until 6?', 'समय 5:45 है। 6 बजने में कितने मिनट हैं?'],
      see: ['15. That is why we say quarter to 6.', '15। इसीलिए इसे पौने 6 कहते हैं।'],
    },
  ],
  'area-perimeter': [
    {
      set: 'length=5,width=3',
      ask: ['Count the squares inside. Can you find the number faster?', 'भीतर के वर्ग गिनें। क्या यह संख्या जल्दी मिल सकती है?'],
      see: ['15. It is 5 × 3, five in each of three rows.', '15। यह 5 × 3 है: तीन पंक्तियाँ, हर एक में पाँच।'],
    },
    {
      set: 'length=6,width=2',
      ask: ['Here the area is 12. Look at the perimeter. Then try 4 by 3.', 'यहाँ क्षेत्रफल 12 है। परिमाप देखें। फिर 4 और 3 आज़माएँ।'],
      see: ['The area stays 12, but the perimeter drops from 16 to 14 cm.', 'क्षेत्रफल 12 ही रहता है, पर परिमाप 16 से 14 cm हो जाता है।'],
    },
    {
      set: 'length=4,width=4',
      ask: ['This is a square. Try other shapes with a perimeter of 16 cm. Which has the largest area?', 'यह वर्ग है। 16 cm परिमाप के दूसरे आयत बनाएँ। किसका क्षेत्रफल सबसे बड़ा है?'],
      see: ['The square, with 16 cm².', 'वर्ग का, 16 cm²।'],
    },
  ],
  'states-of-matter': [
    {
      set: 'temp=-10',
      ask: ['It is −10 °C. Do the particles of ice move?', 'तापमान −10 °C है। क्या बर्फ़ के कण हिलते हैं?'],
      see: ['Yes. They shake, but each stays in its place.', 'हाँ। वे कंपन करते हैं, पर अपनी जगह पर रहते हैं।'],
    },
    {
      set: 'temp=25',
      ask: ['Now it is 25 °C. What shape does the water take?', 'अब 25 °C है। पानी कौन सा आकार लेता है?'],
      see: ['It spreads over the bottom of the box. The particles slide but stay close.', 'वह डिब्बे के तल में फैल जाता है। कण सरकते हैं, पर पास-पास रहते हैं।'],
    },
    {
      set: 'temp=110',
      ask: ['At 110 °C, where are the particles?', '110 °C पर कण कहाँ हैं?'],
      see: ['Everywhere in the box. They fly fast and far apart. This is a gas.', 'डिब्बे में हर जगह। वे तेज़ और दूर-दूर उड़ते हैं। यह गैस है।'],
    },
  ],
  'day-night': [
    {
      set: 'hour=12',
      ask: ['The child is on the side facing the Sun. What time of day is it?', 'बच्चा सूर्य की ओर वाले भाग में है। दिन का कौन सा समय है?'],
      see: ['Noon. The Sun is high in the sky.', 'दोपहर। सूर्य आकाश में ऊँचा है।'],
    },
    {
      set: 'hour=0',
      ask: ['Now the child is on the other side. Why is it dark?', 'अब बच्चा दूसरी ओर है। अँधेरा क्यों है?'],
      see: ['The Earth itself blocks the sunlight. It is midnight.', 'पृथ्वी स्वयं सूर्य का प्रकाश रोकती है। आधी रात है।'],
    },
    {
      set: 'hour=6',
      ask: ['It is 6 in the morning. Where does the Sun appear?', 'सुबह के 6 बजे हैं। सूर्य कहाँ दिखता है?'],
      see: ['In the east, low in the sky. The child is just turning into the light.', 'पूर्व में, नीचे। बच्चा अभी उजाले में आ रहा है।'],
    },
  ],
  'food-chain': [
    {
      set: 'habitat=grassland,removed=none',
      ask: ['Read the chain from the left. Who eats the grasshopper?', 'शृंखला को बाईं ओर से पढ़ें। टिड्डे को कौन खाता है?'],
      see: ['The frog. And the snake eats the frog.', 'मेंढक। और साँप मेंढक को खाता है।'],
    },
    {
      set: 'habitat=grassland,removed=3',
      ask: ['The snakes are gone. Who has more and who has fewer now?', 'साँप नहीं रहे। अब कौन अधिक है और कौन कम?'],
      see: ['More frogs, so fewer grasshoppers, so more grass.', 'मेंढक अधिक, इसलिए टिड्डे कम, इसलिए घास अधिक।'],
    },
    {
      set: 'habitat=ocean,removed=0',
      ask: ['In the ocean the algae are gone. Why does even the shark suffer?', 'महासागर में शैवाल नहीं रहे। शार्क को भी नुकसान क्यों होता है?'],
      see: ['Its food depends on the algae: no algae, no shrimp, no fish.', 'उसका भोजन शैवाल पर निर्भर है: शैवाल नहीं, तो झींगे नहीं, मछली नहीं।'],
    },
  ],
  'money': [
    {
      set: 'price=37,paid=50',
      ask: ['Something costs 37 and you paid 50. How much change is there?', 'चीज़ 37 की है और आपने 50 दिए। कितने वापस मिलेंगे?'],
      see: ['13, because 50 − 37 = 13.', '13, क्योंकि 50 − 37 = 13।'],
    },
    {
      set: 'price=37,paid=20',
      ask: ['You have paid 20 so far. What do you still need? Tap the money until the red text is gone.', 'अब तक आपने 20 दिए हैं। और कितने चाहिए? लाल शब्द मिटने तक पैसे छुएँ।'],
      see: ['17 more, for example 10 + 5 + 2.', '17 और, जैसे 10 + 5 + 2।'],
    },
    {
      set: 'price=64,paid=100',
      ask: ['The price is 64 and you paid 100. Count up from 64 to 100.', 'दाम 64 है और आपने 100 दिए। 64 से 100 तक गिनें।'],
      see: ['6 makes 70, and 30 more makes 100. The change is 36.', '6 से 70 होता है और 30 से 100। वापसी 36 है।'],
    },
  ],
  'water-cycle': [
    {
      set: 'heat=8,wind=0',
      ask: ['The Sun is hot, but there is no wind. Where does the rain fall?', 'सूर्य गर्म है, पर हवा नहीं है। वर्षा कहाँ होती है?'],
      see: ['Back on the sea. The cloud stays above it.', 'वापस समुद्र पर। बादल उसी के ऊपर रहता है।'],
    },
    {
      set: 'heat=8,wind=10',
      ask: ['Now a strong wind blows towards the land. What changed?', 'अब भूमि की ओर तेज़ हवा है। क्या बदला?'],
      see: ['The cloud moves over the hills, and all the rain falls on the land and fills the river.', 'बादल पहाड़ियों पर चला जाता है और सारी वर्षा भूमि पर होकर नदी भरती है।'],
    },
    {
      set: 'heat=0,wind=5',
      ask: ['The Sun gives no heat. Why does everything stop?', 'सूर्य गर्मी नहीं देता। सब कुछ रुक क्यों जाता है?'],
      see: ['No water rises, so there is no cloud and no rain. The Sun drives the cycle.', 'पानी ऊपर नहीं जाता, इसलिए न बादल है न वर्षा। चक्र को सूर्य चलाता है।'],
    },
  ],
  'magnets': [
    {
      set: 'thing=south,distance=6',
      ask: ['N faces S. Guess what will happen, then press the button to let it go.', 'N के सामने S है। अनुमान लगाएँ, फिर बटन दबाकर छोड़ें।'],
      see: ['The magnets pull each other and snap together.', 'चुंबक एक-दूसरे को खींचकर जुड़ जाते हैं।'],
    },
    {
      set: 'thing=north,distance=2',
      ask: ['Now N faces N. Let it go again.', 'अब N के सामने N है। फिर से छोड़ें।'],
      see: ['They push each other away.', 'वे एक-दूसरे को दूर धकेलते हैं।'],
    },
    {
      set: 'thing=copper,distance=2',
      ask: ['This is a copper wire. Is there a force? Try the other materials too.', 'यह ताँबे का तार है। क्या कोई बल है? बाकी पदार्थ भी आज़माएँ।'],
      see: ['No. Only the iron nail and the steel clip are pulled.', 'नहीं। केवल लोहे की कील और स्टील की क्लिप खिंचती हैं।'],
    },
  ],
  'light-shadow': [
    {
      set: 'distance=50,height=15,material=wood',
      ask: ['The object is halfway to the wall. Compare its height with its shadow.', 'वस्तु दीवार के आधे रास्ते पर है। उसकी ऊँचाई की छाया से तुलना करें।'],
      see: ['The shadow is 30 cm, twice as tall as the object.', 'छाया 30 cm है, वस्तु से दोगुनी।'],
    },
    {
      set: 'distance=90,height=15,material=wood',
      ask: ['Now the object is near the wall. What happened to the shadow?', 'अब वस्तु दीवार के पास है। छाया का क्या हुआ?'],
      see: ['It shrank to about 17 cm, almost the size of the object.', 'वह घटकर लगभग 17 cm रह गई, वस्तु के लगभग बराबर।'],
    },
    {
      set: 'distance=50,height=15,material=glass',
      ask: ['The object is made of clear glass. Where did the shadow go?', 'वस्तु साफ़ काँच की है। छाया कहाँ गई?'],
      see: ['Almost all the light passes through the glass, so hardly any shadow is left.', 'लगभग सारा प्रकाश काँच के पार जाता है, इसलिए छाया लगभग नहीं बनती।'],
    },
  ],
  'filters': [
    {
      set: 'circuit=low,f=100,R=1000,C=100',
      ask: ['The input is 100 Hz, far below the cutoff. Compare the output with the input.', 'इनपुट 100 Hz है, कटऑफ़ से बहुत नीचे। आउटपुट की इनपुट से तुलना करें।'],
      see: ['They are almost the same: 0.998 V out of 1 V.', 'वे लगभग समान हैं: 1 V में से 0.998 V।'],
    },
    {
      set: 'circuit=low,f=10000,R=1000,C=100',
      ask: ['Now it is 10 kHz. How large is the output, and is it in step with the input?', 'अब 10 kHz है। आउटपुट कितना है, और क्या वह इनपुट के साथ है?'],
      see: ['Only about 0.16 V, −16.1 dB, and it lags by about 81°.', 'केवल लगभग 0.16 V, −16.1 dB, और वह लगभग 81° पीछे है।'],
    },
    {
      set: 'circuit=band,f=1590,R=100,C=100,L=100',
      ask: ['This RLC circuit has a small R. Move the point a little to each side. What do you notice?', 'इस RLC परिपथ में R छोटा है। बिंदु को दोनों ओर थोड़ा सरकाएँ। क्या दिखता है?'],
      see: ['The output drops quickly. With Q = 10 only a narrow band passes.', 'आउटपुट तेज़ी से गिरता है। Q = 10 पर केवल सँकरी पट्टी गुज़रती है।'],
    },
  ],
  'beam-bending': [
    {
      set: 'support=simple,material=steel,load=10,at=2,span=4,depth=200',
      ask: ['The load is in the middle. Where is the bending moment largest, and what is the shear force there?', 'भार बीच में है। बंकन आघूर्ण कहाँ सबसे अधिक है, और वहाँ अपरूपण बल कैसा है?'],
      see: ['In the middle, 10 kN·m. The shear force jumps from +5 to −5 kN there.', 'बीच में, 10 kN·m। वहाँ अपरूपण बल +5 से −5 kN पर उछलता है।'],
    },
    {
      set: 'support=simple,material=steel,load=10,at=2,span=4,depth=100',
      ask: ['The beam is only half as high. How much more does it bend?', 'धरन की ऊँचाई आधी है। वह कितना अधिक झुकती है?'],
      see: ['8 times as much: 8 mm, where it was 1 mm.', '8 गुना: 1 mm की जगह 8 mm।'],
    },
    {
      set: 'support=cantilever,material=steel,load=10,at=4,span=4,depth=200',
      ask: ['The same beam as a cantilever, with the load at the end. Where must it be strongest?', 'वही धरन कैंटिलीवर के रूप में, भार सिरे पर। वह कहाँ सबसे मज़बूत होनी चाहिए?'],
      see: ['At the wall. The moment there is 40 kN·m, 4 times as large, and it bends 16 mm.', 'दीवार पर। वहाँ आघूर्ण 40 kN·m, यानी 4 गुना है, और वह 16 mm झुकती है।'],
    },
  ],
  'pid-control': [
    {
      set: 'kp=4,ki=0,kd=0,load=0',
      ask: ['Only P is on. Does the motor reach 100 rpm?', 'केवल P चालू है। क्या मोटर 100 rpm तक पहुँचती है?'],
      see: ['No. It settles at 80 rpm. P needs an error to keep pushing.', 'नहीं। वह 80 rpm पर ठहरती है। धकेलते रहने के लिए P को त्रुटि चाहिए।'],
    },
    {
      set: 'kp=4,ki=2,kd=0,load=50',
      ask: ['Now I is added, and a load comes at 5 s. What does I do?', 'अब I भी है, और 5 s पर भार आता है। I क्या करता है?'],
      see: ['It brings the speed to 100 rpm, and again after the load slows the motor down.', 'वह चाल को 100 rpm पर लाता है, और भार से धीमी होने पर फिर से लाता है।'],
    },
    {
      set: 'kp=17,ki=2,kd=3,load=0',
      ask: ['With some D the response is fast and smooth. Set D to 0 and compare.', 'थोड़े D के साथ प्रतिक्रिया तेज़ और सहज है। D को 0 करके तुलना करें।'],
      see: ['Without D the speed shoots far past the target and swings.', 'D के बिना चाल लक्ष्य से बहुत आगे निकलती है और डोलती है।'],
    },
  ],
  'gears': [
    {
      set: 'n1=12,n2=36,speed=60,torque=5,idler=no',
      ask: ['A small gear drives a large one. Compare speed and torque on both sides.', 'छोटा गियर बड़े को चलाता है। दोनों ओर की चाल और बल आघूर्ण की तुलना करें।'],
      see: ['3 times slower, 3 times more torque. The power stays 31.4 W.', '3 गुना धीमा, 3 गुना अधिक बल आघूर्ण। शक्ति 31.4 W ही रहती है।'],
    },
    {
      set: 'n1=36,n2=12,speed=60,torque=6,idler=no',
      ask: ['Now the large gear drives the small one. What do you gain and what do you lose?', 'अब बड़ा गियर छोटे को चलाता है। क्या मिलता है और क्या घटता है?'],
      see: ['Speed: 180 rpm. The torque falls from 6 to 2 N·m.', 'चाल: 180 rpm। बल आघूर्ण 6 से 2 N·m रह जाता है।'],
    },
    {
      set: 'n1=12,n2=36,speed=60,torque=5,idler=yes',
      ask: ['There is a third gear in between. What changed?', 'बीच में तीसरा गियर है। क्या बदला?'],
      see: ['Only the direction: motor and output now turn the same way.', 'केवल दिशा: अब मोटर और आउटपुट एक ही ओर घूमते हैं।'],
    },
  ],
  'truss-bridge': [
    {
      set: 'load=100,at=2,height=3,panel=4',
      ask: ['The truck is in the middle. Which bars are pushed and which are pulled?', 'ट्रक बीच में है। कौन सी छड़ें दबती हैं और कौन सी खिंचती हैं?'],
      see: ['The top is pushed, up to 133 kN. The bottom is pulled, up to 100 kN.', 'ऊपर की दबती हैं, 133 kN तक। नीचे की खिंचती हैं, 100 kN तक।'],
    },
    {
      set: 'load=100,at=1,height=3,panel=4',
      ask: ['The truck moved to joint 1. How do the supports share the load now?', 'ट्रक जोड़ 1 पर आ गया। अब आधार भार कैसे बाँटते हैं?'],
      see: ['The left one carries 75 kN and the right one 25 kN.', 'बायाँ 75 kN और दायाँ 25 kN उठाता है।'],
    },
    {
      set: 'load=100,at=2,height=6,panel=4',
      ask: ['The truss is twice as high. What happened to the largest push?', 'ट्रस दोगुना ऊँचा है। सबसे बड़े दबाव का क्या हुआ?'],
      see: ['It halved, from 133 to 67 kN. Taller trusses need less force along the top and bottom.', 'वह 133 से आधा, 67 kN हो गया। ऊँचे ट्रस में ऊपर और नीचे कम बल लगता है।'],
    },
  ],
  'rectifier': [
    {
      set: 'circuit=half,peak=12,load=500,capacitor=0',
      ask: ['One diode, no capacitor. Compare the blue output with the dashed input.', 'एक डायोड, संधारित्र नहीं। नीले आउटपुट की तुलना टूटी रेखा वाले इनपुट से करें।'],
      see: ['Only the upper halves get through. The average is 3.48 V.', 'केवल ऊपरी आधे भाग निकल पाते हैं। औसत 3.48 V है।'],
    },
    {
      set: 'circuit=bridge,peak=12,load=500,capacitor=0',
      ask: ['Now four diodes. How many pulses do you count in each period of the input?', 'अब चार डायोड। इनपुट के हर आवर्त में कितने स्पंद दिखते हैं?'],
      see: ['Two. The bridge turns the lower halves up, and the average rises to 6.29 V.', 'दो। सेतु निचले आधे भागों को ऊपर कर देता है, और औसत 6.29 V हो जाता है।'],
    },
    {
      set: 'circuit=bridge,peak=12,load=500,capacitor=500',
      ask: ['A capacitor of 500 µF is added. When are the diodes green now?', '500 µF का संधारित्र जोड़ा गया है। अब डायोड कब हरे होते हैं?'],
      see: ['Only for a short time at each peak. The capacitor feeds the load in between, and the ripple is just 0.38 V.', 'हर शिखर पर केवल थोड़ी देर। बीच में संधारित्र भार को धारा देता है, और ऊर्मिका केवल 0.38 V है।'],
    },
  ],
  'op-amp': [
    {
      set: 'circuit=inverting,amplitude=1,rin=10,rf=30',
      ask: ['Compare the two waves. What did the amplifier do?', 'दोनों तरंगों की तुलना करें। प्रवर्धक ने क्या किया?'],
      see: ['The output is 3 times as large and upside down. The gain is −30/10 = −3.', 'आउटपुट 3 गुना बड़ा और उलटा है। लब्धि −30/10 = −3 है।'],
    },
    {
      set: 'circuit=inverting,amplitude=5,rin=10,rf=30',
      ask: ['The input now has a peak of 5 V. Why are the tops of the output flat?', 'अब इनपुट का शिखर 5 V है। आउटपुट के सिरे सपाट क्यों हैं?'],
      see: ['It should reach 15 V, but the supply gives only 12 V.', 'उसे 15 V तक जाना चाहिए, पर आपूर्ति केवल 12 V देती है।'],
    },
    {
      set: 'circuit=comparator,amplitude=3,second=1',
      ask: ['This is a comparator. When does the output jump?', 'यह तुलनित्र है। आउटपुट कब कूदता है?'],
      see: ['Each time the input crosses the pink line at 1 V.', 'हर बार जब इनपुट 1 V वाली गुलाबी रेखा को पार करता है।'],
    },
  ],
  'transistor-amplifier': [
    {
      set: 'bias=30,signal=10,beta=100,rc=2',
      ask: ['The signal is small, only 10 µA. How large is the output?', 'संकेत छोटा है, केवल 10 µA। आउटपुट कितना बड़ा है?'],
      see: ['It swings by 4 V from peak to peak around 6 V, and it is clean.', 'वह 6 V के आसपास शिखर से शिखर तक 4 V झूलता है, और साफ़ है।'],
    },
    {
      set: 'bias=8,signal=20,beta=100,rc=2',
      ask: ['The resting point is now near the end of the load line. Which part of the output is missing?', 'विराम बिंदु अब भार रेखा के सिरे के पास है। आउटपुट का कौन सा भाग ग़ायब है?'],
      see: ['The top. The base current would have to go below zero.', 'ऊपरी भाग। बेस धारा को शून्य से नीचे जाना पड़ता।'],
    },
    {
      set: 'bias=50,signal=20,beta=100,rc=2',
      ask: ['Now it rests near the other end. What happens?', 'अब विराम बिंदु दूसरे सिरे के पास है। क्या होता है?'],
      see: ['The bottom is cut off. The transistor is fully on, and only 0.2 V is left across it.', 'निचला भाग कट जाता है। ट्रांज़िस्टर पूरी तरह चालू है और उस पर केवल 0.2 V बचता है।'],
    },
  ],
  'transformer': [
    {
      set: 'supply=ac,v1=230,n1=460,n2=24,load=6',
      ask: ['Compare the numbers of turns and the voltages.', 'फेरों की संख्या और विभवांतरों की तुलना करें।'],
      see: ['460 turns to 24 turns, and 230 V to 12 V: the ratio is the same.', '460 से 24 फेरे, और 230 V से 12 V: अनुपात समान है।'],
    },
    {
      set: 'supply=ac,v1=20,n1=100,n2=1000,load=200,efficiency=100',
      ask: ['This one steps the voltage up to 200 V. What happened to the current?', 'यह विभवांतर को 200 V तक बढ़ाता है। धारा का क्या हुआ?'],
      see: ['It went down from 10 A to 1 A. The power is 200 W on both sides.', 'वह 10 A से घटकर 1 A हो गई। शक्ति दोनों ओर 200 W है।'],
    },
    {
      set: 'supply=dc,v1=230,n1=460,n2=24',
      ask: ['Now the supply is DC. Why is the lamp dark?', 'अब आपूर्ति DC है। लैंप बुझा क्यों है?'],
      see: ['The field is there, but it does not change, so nothing is induced.', 'क्षेत्र है, पर वह बदलता नहीं, इसलिए कुछ प्रेरित नहीं होता।'],
    },
  ],
  'three-phase': [
    {
      set: 'connection=star,line=400,resistance=40',
      ask: ['Watch the three arrows. How are they placed?', 'तीनों तीर देखें। वे कैसे रखे हैं?'],
      see: ['They are always 120° apart, so their heights add up to zero.', 'वे हमेशा 120° के अंतर पर हैं, इसलिए उनकी ऊँचाइयों का योग शून्य है।'],
    },
    {
      set: 'connection=star,line=400,resistance=20',
      ask: ['There are 400 V between two lines. Why does each resistor get only 231 V?', 'दो लाइनों के बीच 400 V है। हर प्रतिरोधक को केवल 231 V क्यों मिलता है?'],
      see: ['In a star each resistor sits between a line and the centre: 400/√3 ≈ 231 V.', 'स्टार में हर प्रतिरोधक एक लाइन और केंद्र के बीच है: 400/√3 ≈ 231 V।'],
    },
    {
      set: 'connection=delta,line=400,resistance=20',
      ask: ['The same resistors are now in delta. Compare the power with the 8 kW they took before.', 'वही प्रतिरोधक अब डेल्टा में हैं। शक्ति की तुलना पहले के 8 kW से करें।'],
      see: ['It is 24 kW, three times as much.', 'अब 24 kW है, तीन गुना।'],
    },
  ],
  'mohrs-circle': [
    {
      set: 'sx=80,sy=0,txy=0,angle=0',
      ask: ['The square is pulled sideways with 80 MPa. Is there any shear on its sides?', 'वर्ग को 80 MPa से बग़ल में खींचा जा रहा है। क्या उसकी भुजाओं पर अपरूपण है?'],
      see: ['No. The point lies on the horizontal axis of the circle.', 'नहीं। बिंदु वृत्त के क्षैतिज अक्ष पर है।'],
    },
    {
      set: 'sx=80,sy=0,txy=0,angle=45',
      ask: ['Same pull, but the square is turned by 45°. What do you see now?', 'वही खिंचाव, पर वर्ग 45° घूमा है। अब क्या दिखता है?'],
      see: ['Orange shear arrows of 40 MPa, the largest possible. The point on the circle moved by 90°.', '40 MPa के नारंगी अपरूपण तीर, जो सबसे बड़े हो सकते हैं। वृत्त पर बिंदु 90° चला।'],
    },
    {
      set: 'sx=0,sy=0,txy=40,angle=45',
      ask: ['Here the material is only sheared, with 40 MPa. What acts on the square turned by 45°?', 'यहाँ पदार्थ पर केवल 40 MPa का अपरूपण है। 45° घूमे वर्ग पर क्या लगता है?'],
      see: ['A pull of 40 MPa one way and a push of 40 MPa the other way, without shear.', 'एक ओर 40 MPa का खिंचाव और दूसरी ओर 40 MPa का दबाव, बिना अपरूपण के।'],
    },
  ],
  'heat-engine': [
    {
      set: 'cycle=otto,hot=1800,cold=300,ratio=9',
      ask: ['Follow the piston. In which part does the gas do work on it?', 'पिस्टन का पीछा करें। किस भाग में गैस उस पर कार्य करती है?'],
      see: ['In the power stroke, when the hot gas expands. Of 898 J of heat, 525 J become work.', 'शक्ति स्ट्रोक में, जब गर्म गैस फैलती है। 898 J ऊष्मा में से 525 J कार्य बनते हैं।'],
    },
    {
      set: 'cycle=diesel,hot=1800,cold=300,ratio=18',
      ask: ['This is a diesel engine with a ratio of 18. How does the burning differ in the graph?', 'यह 18 अनुपात वाला डीज़ल इंजन है। ग्राफ़ में दहन कैसे अलग है?'],
      see: ['The pressure stays the same while the gas expands. The efficiency is 63.7%.', 'गैस के फैलते समय दाब समान रहता है। दक्षता 63.7% है।'],
    },
    {
      set: 'cycle=carnot,hot=600,cold=300',
      ask: ['The perfect engine works between 600 K and 300 K. What is its efficiency?', 'आदर्श इंजन 600 K और 300 K के बीच काम करता है। उसकी दक्षता कितनी है?'],
      see: ['Only 50%. No engine between these two temperatures can do better.', 'केवल 50%। इन दो तापमानों के बीच कोई इंजन इससे अच्छा नहीं हो सकता।'],
    },
  ],
  'pipe-flow': [
    {
      set: 'fluid=water,flow=1,wide=50,narrow=25',
      ask: ['The middle has half the diameter. Compare the two speeds.', 'बीच का व्यास आधा है। दोनों चालों की तुलना करें।'],
      see: ['0.51 m/s and 2.04 m/s: 4 times faster, because the area is a quarter.', '0.51 m/s और 2.04 m/s: 4 गुना तेज़, क्योंकि क्षेत्रफल एक चौथाई है।'],
    },
    {
      set: 'fluid=water,flow=5,wide=50,narrow=25',
      ask: ['The flow is now 5 L/s. Look at the two standing tubes.', 'अब प्रवाह 5 L/s है। दोनों खड़ी नलियाँ देखें।'],
      see: ['The pressure in the narrow part has dropped from 150 kPa to 101.4 kPa. Faster means less pressure.', 'सँकरे भाग में दाब 150 kPa से घटकर 101.4 kPa हो गया है। तेज़ चाल का अर्थ है कम दाब।'],
    },
    {
      set: 'fluid=oil,flow=1,wide=50,narrow=25',
      ask: ['Oil flows here. How do the dots move?', 'यहाँ तेल बहता है। बिंदु कैसे चलते हैं?'],
      see: ['In straight lines, fastest in the middle. The Reynolds number is only 443, so the flow is smooth.', 'सीधी रेखाओं में, बीच में सबसे तेज़। रेनॉल्ड्स संख्या केवल 443 है, इसलिए प्रवाह सहज है।'],
    },
  ],
  'vibration': [
    {
      set: 'mass=1,stiffness=160,damping=3,drive=0.3',
      ask: ['The support moves slowly. What does the mass do?', 'आधार धीरे चलता है। द्रव्यमान क्या करता है?'],
      see: ['It simply follows: its swing is about as large as that of the support.', 'वह बस साथ चलता है: उसका दोलन लगभग आधार जितना ही है।'],
    },
    {
      set: 'mass=1,stiffness=160,damping=3,drive=2',
      ask: ['Now it is shaken at 2 Hz, close to its natural frequency. Wait a little. What happens?', 'अब उसे 2 Hz पर हिलाया जाता है, स्वाभाविक आवृत्ति के पास। थोड़ा रुकें। क्या होता है?'],
      see: ['Resonance: the swing grows to 4.24 times that of the support.', 'अनुनाद: दोलन आधार के 4.24 गुना तक बढ़ता है।'],
    },
    {
      set: 'mass=1,stiffness=160,damping=3,drive=5',
      ask: ['And at 5 Hz?', 'और 5 Hz पर?'],
      see: ['The mass hardly moves, only 0.19 times as much as the support.', 'द्रव्यमान बहुत कम हिलता है, आधार का केवल 0.19 गुना।'],
    },
  ],
  'sampling': [
    {
      set: 'signal=2,rate=16,bits=4',
      ask: ['There are 8 samples for each wave. Is the rebuilt wave right?', 'हर तरंग के 8 नमूने हैं। क्या दोबारा बनी तरंग सही है?'],
      see: ['Yes. Both have 2 kHz, because 16 kHz is more than twice as much.', 'हाँ। दोनों 2 kHz की हैं, क्योंकि 16 kHz दोगुने से अधिक है।'],
    },
    {
      set: 'signal=14,rate=16,bits=4',
      ask: ['Now the wave has 14 kHz. What does the computer see in the dots?', 'अब तरंग 14 kHz की है। कंप्यूटर को बिंदुओं में क्या दिखता है?'],
      see: ['A slow wave of 2 kHz that was never there.', '2 kHz की धीमी तरंग, जो कभी थी ही नहीं।'],
    },
    {
      set: 'signal=2,rate=32,bits=2',
      ask: ['Only 2 bits for each sample. How many heights can the dots have?', 'हर नमूने के लिए केवल 2 बिट। बिंदुओं की कितनी ऊँचाइयाँ हो सकती हैं?'],
      see: ['Just 4. The dots miss the wave: this error sounds like noise.', 'केवल 4। बिंदु तरंग से चूक जाते हैं: यह त्रुटि शोर जैसी सुनाई देती है।'],
    },
  ],
  'flip-flops': [
    {
      set: 'circuit=d,first=1,pulses=1',
      ask: ['The input is 1 and the clock went up once. Now set the switch to 0. Does the output change?', 'इनपुट 1 है और घड़ी एक बार ऊपर गई। अब स्विच को 0 करें। क्या आउटपुट बदलता है?'],
      see: ['Not yet. It keeps the 1 until the next clock pulse. That is memory.', 'अभी नहीं। अगले स्पंद तक वह 1 को रखता है। यही स्मृति है।'],
    },
    {
      set: 'circuit=counter,bits=3,first=1,pulses=8',
      ask: ['The counter got 8 pulses. Compare the rows Q₀, Q₁ and Q₂.', 'गणक को 8 स्पंद मिले। पंक्तियों Q₀, Q₁ और Q₂ की तुलना करें।'],
      see: ['Each row changes half as often as the one above. After 7 comes 0 again.', 'हर पंक्ति अपने ऊपर वाली से आधी बार बदलती है। 7 के बाद फिर 0 आता है।'],
    },
    {
      set: 'circuit=shift,bits=4,first=1,pulses=1',
      ask: ['A single 1 is in the shift register. Set the switch to 0 and press the clock 3 times.', 'शिफ़्ट रजिस्टर में एक 1 है। स्विच को 0 करें और घड़ी 3 बार दबाएँ।'],
      see: ['The 1 moves one place to the right with each pulse.', 'हर स्पंद पर 1 एक स्थान दाईं ओर जाता है।'],
    },
  ],
  'root-locus': [
    {
      set: 'plant=second,a=2,gain=1',
      ask: ['Both poles are at −1. How does the output reach its goal?', 'दोनों ध्रुव −1 पर हैं। आउटपुट अपने लक्ष्य तक कैसे पहुँचता है?'],
      see: ['Quickly and without going past it: the overshoot is 0%.', 'जल्दी और उससे आगे गए बिना: अतिलंघन 0% है।'],
    },
    {
      set: 'plant=second,a=2,gain=10',
      ask: ['More gain. The poles moved up and down to −1 ± 3j. What does the output do?', 'लब्धि बढ़ी। ध्रुव ऊपर-नीचे −1 ± 3j पर चले गए। आउटपुट क्या करता है?'],
      see: ['It swings, with an overshoot of 35%, but it still settles.', 'वह 35% अतिलंघन के साथ झूलता है, पर अंत में ठहर जाता है।'],
    },
    {
      set: 'plant=third,a=1,b=4,gain=20',
      ask: ['Three poles, and two of them stand exactly on the upright line. What do you see?', 'तीन ध्रुव, और उनमें से दो ठीक खड़ी रेखा पर हैं। क्या दिखता है?'],
      see: ['The output swings for ever. With any more gain it runs away.', 'आउटपुट सदा झूलता है। लब्धि ज़रा भी बढ़ी तो वह बेकाबू हो जाता है।'],
    },
  ],
  'graph-paths': [
    {
      set: 'method=breadth,start=A,goal=J,map=4,step=10',
      ask: ['Breadth-first search is done. How many roads does the green route have, and how long is it?', 'चौड़ाई-प्रथम खोज पूरी हुई। हरे मार्ग में कितनी सड़कें हैं, और वह कितना लंबा है?'],
      see: ['It has only 3 roads, but it is 28 km long.', 'उसमें केवल 3 सड़कें हैं, पर वह 28 km लंबा है।'],
    },
    {
      set: 'method=dijkstra,start=A,goal=J,map=4,step=10',
      ask: ['Dijkstra’s method on the same map. What changed?', 'उसी नक़्शे पर डाइक्स्ट्रा की विधि। क्या बदला?'],
      see: ['The route now has 4 roads but only 21 km.', 'अब मार्ग में 4 सड़कें हैं पर दूरी केवल 21 km है।'],
    },
    {
      set: 'method=astar,start=A,goal=J,map=7,step=10',
      ask: ['A* on map 7. Dijkstra’s method visits all 10 towns here. How many does A* need?', 'नक़्शा 7 पर A*। यहाँ डाइक्स्ट्रा की विधि सभी 10 नगर देखती है। A* को कितने चाहिए?'],
      see: ['Only 7. Its guess leads it towards the goal.', 'केवल 7। उसका अनुमान उसे लक्ष्य की ओर ले जाता है।'],
    },
  ],
  'motion-graphs': [
    {
      set: 'start=0,speed=6,acceleration=0,time=5',
      ask: ['The car keeps the same velocity. What do the two graphs look like?', 'कार का वेग समान रहता है। दोनों ग्राफ़ कैसे दिखते हैं?'],
      see: ['The position climbs in a straight line, and the velocity is level at 6 m/s.', 'स्थिति सीधी रेखा में बढ़ती है, और वेग 6 m/s पर समतल है।'],
    },
    {
      set: 'start=0,speed=0,acceleration=2,time=5',
      ask: ['Now it starts from rest and accelerates. How does the position graph change?', 'अब वह विराम से त्वरित होती है। स्थिति का ग्राफ़ कैसे बदलता है?'],
      see: ['It curves upwards. The orange slope is now 10 m/s, and the area under the velocity is 25 m.', 'वह ऊपर की ओर मुड़ता है। नारंगी ढाल अब 10 m/s है, और वेग के नीचे का क्षेत्रफल 25 m है।'],
    },
    {
      set: 'start=0,speed=10,acceleration=-2,time=5',
      ask: ['Here the car brakes. What is special at 5 s?', 'यहाँ कार ब्रेक लगाती है। 5 s पर क्या ख़ास है?'],
      see: ['The velocity is 0 and the curve is at its top. After that the car would roll back.', 'वेग 0 है और वक्र अपने शिखर पर है। उसके बाद कार पीछे चलने लगती।'],
    },
  ],
  'electric-field': [
    {
      set: 'q1=3,q2=-3,d=2,x=0,y=0.6',
      ask: ['One positive and one negative charge. How do the lines run?', 'एक धनात्मक और एक ऋणात्मक आवेश। रेखाएँ कैसे चलती हैं?'],
      see: ['From the positive to the negative charge. The probe is pushed to the right.', 'धनात्मक से ऋणात्मक आवेश की ओर। परीक्षण बिंदु दाईं ओर धकेला जाता है।'],
    },
    {
      set: 'q1=2,q2=3,d=2,x=0,y=0.8',
      ask: ['Now both are positive. What do the lines do between them?', 'अब दोनों धनात्मक हैं। उनके बीच रेखाएँ क्या करती हैं?'],
      see: ['They bend away from each other. The charges repel with 13.5 mN, both equally.', 'वे एक-दूसरे से दूर मुड़ती हैं। आवेश 13.5 mN से प्रतिकर्षित करते हैं, दोनों बराबर।'],
    },
    {
      set: 'q1=4,q2=1,d=3,x=0.5,y=0',
      ask: ['The probe sits between two unequal charges. Why is the field zero here?', 'परीक्षण बिंदु दो असमान आवेशों के बीच है। यहाँ क्षेत्र शून्य क्यों है?'],
      see: ['The larger charge pushes as strongly from 2 m as the smaller one from 1 m.', 'बड़ा आवेश 2 m से उतना ही धकेलता है जितना छोटा 1 m से।'],
    },
  ],
  'magnetic-current': [
    {
      set: 'view=wire,current=5,distance=5',
      ask: ['The current comes towards you. Which way does the compass needle point?', 'धारा आपकी ओर आती है। कंपास की सुई किस ओर है?'],
      see: ['Along the circle around the wire. The field there is 20 µT.', 'तार के चारों ओर के वृत्त के साथ। वहाँ क्षेत्र 20 µT है।'],
    },
    {
      set: 'view=coil,current=5,turns=200',
      ask: ['Many turns make a coil. Where are the field lines closest together?', 'कई फेरों से कुंडली बनती है। क्षेत्र रेखाएँ सबसे पास-पास कहाँ हैं?'],
      see: ['Inside the coil. It has a north and a south pole, just like a bar magnet.', 'कुंडली के भीतर। उसके उत्तर और दक्षिण ध्रुव हैं, ठीक छड़ चुंबक की तरह।'],
    },
    {
      set: 'view=motor,current=5,magnet=200,turns=100',
      ask: ['Look at the two sides of the loop. Why does it turn?', 'लूप की दोनों भुजाएँ देखें। वह क्यों घूमता है?'],
      see: ['One side is pushed up and the other one down. The current changes sides every half turn.', 'एक भुजा ऊपर और दूसरी नीचे धकेली जाती है। धारा हर आधे चक्कर पर भुजा बदलती है।'],
    },
  ],
  'heating-curve': [
    {
      set: 'mode=heat,substance=water,mass=0.5,power=1000,start=-20,time=2',
      ask: ['Ice from −20 °C has been on the burner for 2 minutes. Why does the thermometer show 0 °C?', '−20 °C की बर्फ़ 2 मिनट से बर्नर पर है। थर्मामीटर 0 °C क्यों दिखाता है?'],
      see: ['The ice is melting. All the heat goes into loosening the particles.', 'बर्फ़ पिघल रही है। सारी ऊष्मा कणों को अलग करने में लगती है।'],
    },
    {
      set: 'mode=heat,substance=water,mass=0.5,power=1000,start=-20,time=15',
      ask: ['Now 15 minutes have passed. Compare the second level part with the first.', 'अब 15 मिनट हो गए। दूसरे समतल भाग की पहले से तुलना करें।'],
      see: ['It is much longer: boiling needs almost 7 times as much heat as melting.', 'वह बहुत लंबा है: उबलने में पिघलने से लगभग 7 गुना ऊष्मा लगती है।'],
    },
    {
      set: 'mode=mix,substance=iron,mass=1,hot=90,time=20',
      ask: ['A piece of iron at 90 °C lies in 1 kg of water at 20 °C. Where do they meet?', '90 °C का लोहे का टुकड़ा 20 °C के 1 kg पानी में है। वे कहाँ मिलते हैं?'],
      see: ['At only 26.8 °C. The same heat changes iron much more than water.', 'केवल 26.8 °C पर। समान ऊष्मा लोहे को पानी से बहुत अधिक बदलती है।'],
    },
  ],
  'reaction-rate': [
    {
      set: 'order=1,catalyst=no,temperature=25,amount=1,time=69',
      ask: ['The blue curve falls. When is half of the starting substance gone?', 'नीला वक्र गिरता है। आरंभिक पदार्थ का आधा कब समाप्त होता है?'],
      see: ['After 69.3 s. After the same time again, half of the rest is gone too.', '69.3 s बाद। उतना ही समय और बीतने पर बचे हुए का भी आधा समाप्त हो जाता है।'],
    },
    {
      set: 'order=1,catalyst=no,temperature=35,amount=1,time=69',
      ask: ['It is 10 °C warmer. What has changed?', 'तापमान 10 °C अधिक है। क्या बदला?'],
      see: ['The half-life is only 36.0 s. More particles have enough energy: the orange area has grown.', 'अर्ध-आयु केवल 36.0 s है। अधिक कणों के पास पर्याप्त ऊर्जा है: नारंगी क्षेत्र बढ़ गया है।'],
    },
    {
      set: 'order=1,catalyst=yes,temperature=25,amount=1,time=69',
      ask: ['Back at 25 °C, but with a catalyst. How does it help?', 'फिर 25 °C, पर उत्प्रेरक के साथ। वह कैसे मदद करता है?'],
      see: ['It lowers the energy that is needed. The half-life is just 13.8 s.', 'वह ज़रूरी ऊर्जा घटाता है। अर्ध-आयु केवल 13.8 s है।'],
    },
  ],
  'reactivity-series': [
    {
      set: 'mode=salt,metal=zn,other=cu,time=15',
      ask: ['Zinc has been in a blue copper solution for 15 minutes. What do you see?', 'ज़िंक 15 मिनट से ताँबे के नीले विलयन में है। क्या दिखता है?'],
      see: ['Brown copper on the zinc, and the blue colour is almost gone.', 'ज़िंक पर भूरा ताँबा, और नीला रंग लगभग ग़ायब है।'],
    },
    {
      set: 'mode=salt,metal=cu,other=zn,time=15',
      ask: ['Now copper is in a zinc solution. What happens?', 'अब ताँबा ज़िंक के विलयन में है। क्या होता है?'],
      see: ['Nothing. Copper is lower in the series and cannot push zinc out.', 'कुछ नहीं। ताँबा श्रेणी में नीचे है और ज़िंक को बाहर नहीं कर सकता।'],
    },
    {
      set: 'mode=cell,metal=zn,other=cu',
      ask: ['The same two metals now make a cell. Which way do the electrons go?', 'वही दो धातुएँ अब सेल बनाती हैं। इलेक्ट्रॉन किस ओर जाते हैं?'],
      see: ['From zinc through the wire to copper, with 1.10 V.', 'ज़िंक से तार द्वारा ताँबे की ओर, 1.10 V के साथ।'],
    },
  ],
  'separating-mixtures': [
    {
      set: 'mixture=salt,method=filter,progress=80',
      ask: ['Salt water runs through a filter. What is left in the paper?', 'नमकीन पानी छन्नी से गुज़रता है। काग़ज़ में क्या बचता है?'],
      see: ['Nothing. The salt is dissolved and passes through.', 'कुछ नहीं। नमक घुला हुआ है और निकल जाता है।'],
    },
    {
      set: 'mixture=salt,method=distil,progress=80',
      ask: ['Now the same water is distilled. Where is the salt, and where is the water?', 'अब उसी पानी का आसवन होता है। नमक कहाँ है और पानी कहाँ?'],
      see: ['The salt stays in the flask. Pure water drips into the cup.', 'नमक फ़्लास्क में रहता है। शुद्ध पानी कप में टपकता है।'],
    },
    {
      set: 'mixture=ink,method=paper,progress=80',
      ask: ['Ink on paper: the water has climbed 8.0 cm. What happened to the black spot?', 'काग़ज़ पर स्याही: पानी 8.0 cm चढ़ा है। काले धब्बे का क्या हुआ?'],
      see: ['It split into three dyes. The pink one travelled 4.4 cm, so its Rf value is 0.55.', 'वह तीन रंजकों में बँट गया। गुलाबी 4.4 cm गया, इसलिए उसका Rf मान 0.55 है।'],
    },
  ],
  'reaction-energy': [
    {
      set: 'reaction=neutral,amount=0.2,water=200',
      ask: ['Acid meets alkali. Where is the end compared with the start on the energy curve?', 'अम्ल क्षार से मिलता है। ऊर्जा वक्र पर अंत, आरंभ की तुलना में कहाँ है?'],
      see: ['Lower. The difference went into the water as heat.', 'नीचे। यह अंतर ऊष्मा बनकर पानी में गया।'],
    },
    {
      set: 'reaction=ammonium,amount=0.3,water=200',
      ask: ['This salt dissolves, and the cup gets cold. What is different now?', 'यह लवण घुलता है और कप ठंडा होता है। अब क्या अलग है?'],
      see: ['The end is higher than the start. The energy comes out of the water.', 'अंत, आरंभ से ऊपर है। ऊर्जा पानी से आती है।'],
    },
    {
      set: 'reaction=neutral,catalyst=yes,amount=0.2,water=200',
      ask: ['Here a catalyst helps. Compare the hill and the end with before.', 'यहाँ उत्प्रेरक मदद करता है। पहाड़ी और अंत की पहले से तुलना करें।'],
      see: ['The hill is lower, but the end is the same. The water gets just as warm.', 'पहाड़ी नीची है, पर अंत वही है। पानी उतना ही गर्म होता है।'],
    },
  ],
  'cell-division': [
    {
      set: 'kind=mitosis,stage=3,pairs=2',
      ask: ['This is the metaphase of mitosis. How do the 4 chromosomes stand?', 'यह समसूत्री विभाजन की मध्यावस्था है। 4 गुणसूत्र कैसे खड़े हैं?'],
      see: ['One behind the other in the middle, each with two equal copies.', 'बीच में एक के पीछे एक, हर एक की दो समान प्रतियाँ।'],
    },
    {
      set: 'kind=meiosis,stage=3,pairs=2',
      ask: ['Now metaphase I of meiosis. What is different?', 'अब अर्धसूत्री की मध्यावस्था I। क्या अलग है?'],
      see: ['Partners stand side by side: blue from the mother and orange from the father.', 'साथी साथ-साथ खड़े हैं: नीला माता से और नारंगी पिता से।'],
    },
    {
      set: 'kind=meiosis,stage=8,pairs=2',
      ask: ['These are the four cells at the end. Compare them.', 'ये अंत की चार कोशिकाएँ हैं। उनकी तुलना करें।'],
      see: ['Each has only 2 chromosomes instead of 4, and no two cells are the same.', 'हर एक में 4 की जगह केवल 2 गुणसूत्र हैं, और कोई दो कोशिकाएँ समान नहीं हैं।'],
    },
  ],
  'heart': [
    {
      set: 'activity=rest,rate=70,stroke=70',
      ask: ['Follow the blue blood. Where does it turn red?', 'नीले रक्त का पीछा करें। वह लाल कहाँ होता है?'],
      see: ['In the lungs. There it takes up oxygen and then returns to the left half of the heart.', 'फेफड़ों में। वहाँ वह ऑक्सीजन लेता है और फिर हृदय के बाएँ आधे में लौटता है।'],
    },
    {
      set: 'activity=run',
      ask: ['This person is running. Which two numbers have grown?', 'यह व्यक्ति दौड़ रहा है। कौन सी दो संख्याएँ बढ़ी हैं?'],
      see: ['The pulse and the blood of each beat. Together they give 17.6 L per minute.', 'नाड़ी और हर धड़कन का रक्त। मिलकर वे हर मिनट 17.6 L देते हैं।'],
    },
    {
      set: 'activity=athlete',
      ask: ['A trained athlete at rest has a pulse of only 50. Is that enough?', 'आराम में प्रशिक्षित खिलाड़ी की नाड़ी केवल 50 है। क्या यह पर्याप्त है?'],
      see: ['Yes. The heart pumps 100 mL with each beat, which makes 5 L per minute.', 'हाँ। हृदय हर धड़कन में 100 mL पंप करता है, यानी हर मिनट 5 L।'],
    },
  ],
  'natural-selection': [
    {
      set: 'where=dark,start=5,eaten=20,generation=0',
      ask: ['Dark bark, and almost all moths are light. Which ones will the bird find?', 'गहरी छाल, और लगभग सभी पतंगे हल्के हैं। पक्षी को कौन से मिलेंगे?'],
      see: ['The light ones. The few dark moths are hard to see.', 'हल्के रंग वाले। थोड़े से गहरे पतंगे मुश्किल से दिखते हैं।'],
    },
    {
      set: 'where=dark,start=5,eaten=20,generation=14',
      ask: ['14 generations later. What has changed?', '14 पीढ़ियों बाद। क्या बदला?'],
      see: ['More than half are dark now. No moth changed its colour: the dark ones simply had more young.', 'अब आधे से अधिक गहरे हैं। किसी पतंगे ने रंग नहीं बदला: गहरे पतंगों के बस अधिक बच्चे हुए।'],
    },
    {
      set: 'where=change,start=5,eaten=20,generation=60',
      ask: ['After generation 30 the bark became light again. What did the curve do?', 'पीढ़ी 30 के बाद छाल फिर हल्की हो गई। वक्र ने क्या किया?'],
      see: ['It fell back to 5%. What helps depends on the surroundings.', 'वह फिर 5% पर आ गया। क्या लाभ देता है, यह परिवेश पर निर्भर है।'],
    },
  ],
  'reflex': [
    {
      set: 'mode=reflex,distance=0.8,speed=60',
      ask: ['Follow the yellow signal. Which part of the body gives the answer?', 'पीले संकेत का पीछा करें। शरीर का कौन सा भाग उत्तर देता है?'],
      see: ['The spinal cord. The hand pulls back after about 55 ms.', 'मेरुरज्जु। हाथ लगभग 55 ms बाद पीछे हटता है।'],
    },
    {
      set: 'mode=thought,distance=0.8,speed=60',
      ask: ['Now the signal goes up to the brain. How much longer does it take?', 'अब संकेत मस्तिष्क तक जाता है। कितना अधिक समय लगता है?'],
      see: ['About 195 ms, most of it for thinking.', 'लगभग 195 ms, अधिकतर सोचने में।'],
    },
    {
      set: 'mode=test',
      ask: ['Now it is your turn. Tap, wait for green, and tap again as fast as you can.', 'अब आपकी बारी। छुएँ, हरे रंग की प्रतीक्षा करें, और जितनी जल्दी हो सके फिर छुएँ।'],
      see: ['Most people need 200 to 300 ms. It is a decision and not a reflex.', 'अधिकतर लोगों को 200 से 300 ms लगते हैं। यह निर्णय है, प्रतिवर्त नहीं।'],
    },
  ],
  'pythagoras': [
    {
      set: 'mode=squares,a=4,b=3',
      ask: ['Count the small squares on the two short sides, and then on the long one.', 'दोनों छोटी भुजाओं के छोटे वर्ग गिनें, फिर लंबी भुजा के।'],
      see: ['16 + 9 = 25. So the longest side is 5.', '16 + 9 = 25। इसलिए सबसे लंबी भुजा 5 है।'],
    },
    {
      set: 'mode=ratios,a=8,b=6',
      ask: ['This triangle has the same shape but twice the size. What is sin θ?', 'इस त्रिभुज की आकृति वही है पर आकार दोगुना। sin θ कितना है?'],
      see: ['6/10 = 0.6, just as 3/5. The size does not matter, only the shape.', '6/10 = 0.6, ठीक 3/5 जितना। आकार नहीं, केवल आकृति मायने रखती है।'],
    },
    {
      set: 'mode=tower,far=40,angle=35',
      ask: ['Nobody climbs this tower. How do we know that it is 29.5 m high?', 'इस मीनार पर कोई नहीं चढ़ा। हमें कैसे पता कि वह 29.5 m ऊँची है?'],
      see: ['From the distance and the angle: 40 × tan 35° + 1.5.', 'दूरी और कोण से: 40 × tan 35° + 1.5।'],
    },
  ],
  'two-lines': [
    {
      set: 'show=lines,m1=1,c1=1,m2=-1,c2=5',
      ask: ['Read the point where the lines meet. Does it fit y = x + 1?', 'वह बिंदु पढ़ें जहाँ रेखाएँ मिलती हैं। क्या वह y = x + 1 को पूरा करता है?'],
      see: ['The point is (2, 3), and 3 = 2 + 1. It fits y = −x + 5 too.', 'बिंदु (2, 3) है, और 3 = 2 + 1। वह y = −x + 5 को भी पूरा करता है।'],
    },
    {
      set: 'show=lines,m1=1,c1=1,m2=1,c2=5',
      ask: ['Both slopes are 1 now. Where do the lines meet?', 'अब दोनों ढाल 1 हैं। रेखाएँ कहाँ मिलती हैं?'],
      see: ['Nowhere. They are parallel, so there is no solution.', 'कहीं नहीं। वे समांतर हैं, इसलिए कोई हल नहीं है।'],
    },
    {
      set: 'show=between,m1=0.5,c1=-2,m2=-1,c2=5',
      ask: ['Two inequalities. Which region fits both of them?', 'दो असमिकाएँ। कौन सा क्षेत्र दोनों को पूरा करता है?'],
      see: ['The one where both colours overlap: above the blue line and below the orange one.', 'जहाँ दोनों रंग मिलते हैं: नीली रेखा के ऊपर और नारंगी के नीचे।'],
    },
  ],
  'solids': [
    {
      set: 'solid=cuboid,a=6,b=4,h=5,open=100',
      ask: ['The box lies unfolded. How many rectangles do you see?', 'डिब्बा खुला पड़ा है। कितने आयत दिखते हैं?'],
      see: ['Six, always two of the same size. Together they have 148 cm².', 'छह, हमेशा दो समान आकार के। कुल 148 cm² हैं।'],
    },
    {
      set: 'solid=cylinder,a=3,h=7,open=100',
      ask: ['Now a cylinder. How long is the rectangle?', 'अब एक बेलन। आयत कितना लंबा है?'],
      see: ['As long as the edge of the circle: 2 × π × 3 ≈ 18.8 cm.', 'वृत्त की परिधि जितना: 2 × π × 3 ≈ 18.8 cm।'],
    },
    {
      set: 'solid=cone,a=3,h=7,open=0',
      ask: ['A cone with the same radius and height. Compare its volume with 197.9 cm³.', 'समान त्रिज्या और ऊँचाई वाला शंकु। उसके आयतन की तुलना 197.9 cm³ से करें।'],
      see: ['It has 66 cm³, exactly a third of the cylinder.', 'उसका आयतन 66 cm³ है, बेलन का ठीक एक तिहाई।'],
    },
  ],
  'sequences': [
    {
      set: 'kind=arithmetic,first=3,difference=4,n=8',
      ask: ['Look at the orange parts of the bars. What do you notice?', 'पट्टियों के नारंगी भाग देखें। क्या दिखता है?'],
      see: ['They are all equal: every step adds 4. The 8th term is 31.', 'वे सब बराबर हैं: हर क़दम 4 जोड़ता है। 8वाँ पद 31 है।'],
    },
    {
      set: 'kind=geometric,first=3,ratio=1.5,n=10',
      ask: ['And in a geometric sequence?', 'और गुणोत्तर श्रेढ़ी में?'],
      see: ['They grow and grow, because each bar is 1.5 times the one before.', 'वे बढ़ते जाते हैं, क्योंकि हर पट्टी पिछली की 1.5 गुना है।'],
    },
    {
      set: 'kind=interest,rate=8,n=20',
      ask: ['1000 is saved at 8% for 20 years. Compare the green bar with the orange line.', '1000 को 8% पर 20 वर्ष बचाया गया। हरी पट्टी की नारंगी रेखा से तुलना करें।'],
      see: ['Compound interest gives 4661, simple interest only 2600.', 'चक्रवृद्धि ब्याज 4661 देता है, साधारण ब्याज केवल 2600।'],
    },
  ],
  'angles-symmetry': [
    {
      set: 'mode=angle,angle=90',
      ask: ['The ray made a quarter turn. What do we call this angle?', 'किरण ने चौथाई चक्कर लगाया। इस कोण को क्या कहते हैं?'],
      see: ['A right angle: 90°. You find it in the corner of a book.', 'समकोण: 90°। वह किताब के कोने में मिलता है।'],
    },
    {
      set: 'mode=angle,angle=250',
      ask: ['Now it has turned further than half a circle. What is the name of such an angle?', 'अब वह आधे चक्कर से आगे घूम चुकी है। ऐसे कोण का क्या नाम है?'],
      see: ['A reflex angle, between 180° and 360°.', 'प्रतिवर्ती कोण, 180° और 360° के बीच।'],
    },
    {
      set: 'mode=mirror,shape=rectangle,line=45',
      ask: ['Does the mirror image cover the rectangle?', 'क्या प्रतिबिंब आयत को ढक लेता है?'],
      see: ['No. Only the 2 lines through the middles of the sides work.', 'नहीं। केवल भुजाओं के मध्य से जाने वाली 2 रेखाएँ काम करती हैं।'],
    },
  ],
  'number-zoom': [
    {
      set: 'mode=add,a=4,b=-7',
      ask: ['We start at 4 and add −7. In which direction do the jumps go?', 'हम 4 से चलकर −7 जोड़ते हैं। छलाँगें किस दिशा में जाती हैं?'],
      see: ['To the left, across zero, down to −3.', 'बाईं ओर, शून्य के पार, −3 तक।'],
    },
    {
      set: 'mode=subtract,a=2,b=-5',
      ask: ['Now we subtract −5 from 2. Why does the arrow point to the right?', 'अब हम 2 में से −5 घटाते हैं। तीर दाईं ओर क्यों है?'],
      see: ['Taking away a negative number is the same as adding 5. We land on 7.', 'ऋणात्मक संख्या घटाना 5 जोड़ने के बराबर है। हम 7 पर पहुँचते हैं।'],
    },
    {
      set: 'mode=zoom,x=3.407',
      ask: ['Look at the four lines. Which one shows the 7?', 'चारों रेखाएँ देखें। 7 किस पर दिखता है?'],
      see: ['The last one. It stands for 7 thousandths; the hundredths are 0.', 'अंतिम पर। वह 7 सहस्रांश है; शतांश 0 हैं।'],
    },
  ],
  'data-charts': [
    {
      set: 'chart=bar,mango=8,apple=5,banana=6,grapes=3,guava=2',
      ask: ['This is how a class voted. Which fruit won, and by how many votes?', 'एक कक्षा ने ऐसे वोट दिए। कौन सा फल जीता, और कितने वोट से?'],
      see: ['Mango won with 8 votes, 2 more than banana.', 'आम 8 वोट से जीता, केले से 2 अधिक।'],
    },
    {
      set: 'chart=picture,mango=8,apple=5,banana=6,grapes=3,guava=2',
      ask: ['The same votes as pictures. Why does the apple end with half a picture?', 'वही वोट चित्रों में। सेब में आधा चित्र क्यों है?'],
      see: ['One picture stands for 2 votes, and 5 is an odd number.', 'एक चित्र का अर्थ 2 वोट है, और 5 विषम संख्या है।'],
    },
    {
      set: 'chart=pie,mango=8,apple=5,banana=6,grapes=3,guava=2',
      ask: ['Now as a pie. Which fruit got a quarter of all votes?', 'अब वृत्त में। किस फल को एक चौथाई वोट मिले?'],
      see: ['Banana: 6 of 24 votes are 25%.', 'केले को: 24 में से 6 वोट 25% हैं।'],
    },
  ],
  'digestion-breathing': [
    {
      set: 'mode=food,place=3',
      ask: ['The food has reached the stomach. What happens to it here?', 'भोजन आमाशय में पहुँचा। यहाँ उसका क्या होता है?'],
      see: ['Acid kills germs, and the digestion of proteins begins. It stays for 2 to 4 hours.', 'अम्ल रोगाणुओं को मारता है और प्रोटीन का पाचन शुरू होता है। वह 2 से 4 घंटे रहता है।'],
    },
    {
      set: 'mode=food,place=4',
      ask: ['Now it is in the small intestine. Why is this place so important?', 'अब वह छोटी आँत में है। यह जगह इतनी महत्वपूर्ण क्यों है?'],
      see: ['Here the nutrients go into the blood.', 'यहाँ पोषक तत्व रक्त में जाते हैं।'],
    },
    {
      set: 'mode=air,rate=15,depth=0.5',
      ask: ['Watch the red line under the lungs. What does it do when the air goes in?', 'फेफड़ों के नीचे की लाल रेखा देखें। वायु भीतर जाते समय वह क्या करती है?'],
      see: ['It moves down and makes room. With 15 breaths of 0.5 L you get 7.5 L of air each minute.', 'वह नीचे जाकर जगह बनाती है। 0.5 L की 15 साँसों से हर मिनट 7.5 L वायु मिलती है।'],
    },
  ],
  'eye-prism': [
    {
      set: 'mode=eye,eye=short,strength=2,glasses=0,distance=6',
      ask: ['This eye looks into the distance. Where do the rays meet?', 'यह आँख दूर देख रही है। किरणें कहाँ मिलती हैं?'],
      see: ['In front of the retina. That is why far things look blurred: the eye is short-sighted.', 'दृष्टिपटल से पहले। इसीलिए दूर की वस्तुएँ धुंधली दिखती हैं: यह निकट-दृष्टि दोष है।'],
    },
    {
      set: 'mode=eye,eye=short,strength=2,glasses=-2,distance=6',
      ask: ['Now with glasses of −2 D. What did the lens do?', 'अब −2 D के चश्मे के साथ। लेंस ने क्या किया?'],
      see: ['It spread the rays a little, so that they meet on the retina.', 'उसने किरणों को थोड़ा फैलाया, ताकि वे दृष्टिपटल पर मिलें।'],
    },
    {
      set: 'mode=prism,material=crown,apex=60,incidence=50',
      ask: ['White light goes into a prism. Which colour is at the bottom of the fan?', 'सफ़ेद प्रकाश प्रिज़्म में जाता है। पंखे में सबसे नीचे कौन सा रंग है?'],
      see: ['Violet. Glass bends it most, and red least.', 'बैंगनी। काँच उसे सबसे अधिक मोड़ता है और लाल को सबसे कम।'],
    },
  ],
  'levers-pressure': [
    {
      set: 'mode=lever,left=6,leftAt=2,right=4,rightAt=3',
      ask: ['4 kg hold up 6 kg here. How is that possible?', 'यहाँ 4 kg, 6 kg को सँभालता है। यह कैसे संभव है?'],
      see: ['The lighter weight sits farther out: 6 × 2 = 4 × 3.', 'हल्का भार अधिक दूर है: 6 × 2 = 4 × 3।'],
    },
    {
      set: 'mode=depth,liquid=water,depth=10',
      ask: ['You are 10 m deep in water. From which side does the water push?', 'आप पानी में 10 m गहरे हैं। पानी किस ओर से धकेलता है?'],
      see: ['From all sides equally, with 98 kPa. That is almost as much as all the air above us.', 'सब ओर से बराबर, 98 kPa से। यह लगभग हमारे ऊपर की सारी वायु जितना है।'],
    },
    {
      set: 'mode=press,push=100,large=100',
      ask: ['You push with only 100 N. Why does the large piston push with 2000 N?', 'आप केवल 100 N से दबाते हैं। बड़ा पिस्टन 2000 N से क्यों धकेलता है?'],
      see: ['The pressure is the same everywhere, and the large piston has 20 times the area.', 'दाब हर जगह समान है, और बड़े पिस्टन का क्षेत्रफल 20 गुना है।'],
    },
  ],
  'atom-light': [
    {
      set: 'from=3,to=2',
      ask: ['The electron jumps from level 3 down to 2. What leaves the atom?', 'इलेक्ट्रॉन स्तर 3 से 2 पर कूदता है। परमाणु से क्या निकलता है?'],
      see: ['Red light of 656 nm. Its energy is exactly the difference of the two levels.', '656 nm का लाल प्रकाश। उसकी ऊर्जा ठीक दोनों स्तरों का अंतर है।'],
    },
    {
      set: 'from=2,to=1',
      ask: ['Now from 2 to 1. The arrow is much longer. What does that mean for the light?', 'अब 2 से 1 पर। तीर बहुत लंबा है। प्रकाश के लिए इसका क्या अर्थ है?'],
      see: ['It has more energy and a shorter wavelength: ultraviolet light of 121 nm that we cannot see.', 'उसमें अधिक ऊर्जा और छोटा तरंगदैर्ध्य है: 121 nm का पराबैंगनी प्रकाश, जो हमें नहीं दिखता।'],
    },
    {
      set: 'from=1,to=3',
      ask: ['And upwards? Watch the wave.', 'और ऊपर की ओर? तरंग देखें।'],
      see: ['It comes in and is swallowed. The atom takes exactly the light that fits.', 'वह भीतर आती है और अवशोषित हो जाती है। परमाणु ठीक वही प्रकाश लेता है जो मेल खाता है।'],
    },
  ],
  'organic-molecules': [
    {
      set: 'family=alkane,carbons=3,position=1',
      ask: ['This is propane. Count the bonds of each carbon atom.', 'यह प्रोपेन है। हर कार्बन परमाणु के आबंध गिनें।'],
      see: ['Always 4. The formula is C₃H₈, and it is a gas at room temperature.', 'हमेशा 4। सूत्र C₃H₈ है, और कमरे के ताप पर यह गैस है।'],
    },
    {
      set: 'family=alcohol,carbons=3,position=1',
      ask: ['One hydrogen atom became an OH group. What happened to the boiling point?', 'एक हाइड्रोजन परमाणु की जगह OH समूह आया। क्वथनांक का क्या हुआ?'],
      see: ['It jumped from −42 °C to 97 °C. The OH groups hold on to each other.', 'वह −42 °C से बढ़कर 97 °C हो गया। OH समूह एक-दूसरे को पकड़े रहते हैं।'],
    },
    {
      set: 'family=acid,carbons=2,position=1',
      ask: ['Two carbon atoms with a COOH group. Where do you know this from?', 'COOH समूह वाले दो कार्बन परमाणु। इसे आप कहाँ से जानते हैं?'],
      see: ['It is ethanoic acid, the sour part of vinegar.', 'यह एथेनोइक अम्ल है, सिरके का खट्टा भाग।'],
    },
  ],
  'dna-protein': [
    {
      set: 'base=same,place=20,step=14',
      ask: ['The copy is being written. Compare it with the upper strand of the DNA.', 'प्रतिलिपि लिखी जा रही है। उसकी तुलना DNA की ऊपरी लड़ी से करें।'],
      see: ['It has the same letters, but U in place of every T.', 'अक्षर वही हैं, पर हर T की जगह U है।'],
    },
    {
      set: 'base=same,place=20,step=36',
      ask: ['Now the protein is ready. How many letters stand for one block?', 'अब प्रोटीन तैयार है। एक खंड के लिए कितने अक्षर हैं?'],
      see: ['Always 3. The last three letters mean stop.', 'हमेशा 3। अंतिम तीन अक्षरों का अर्थ है रुकें।'],
    },
    {
      set: 'base=T,place=20,step=36',
      ask: ['Only letter 20 was changed from A to T. What is different in the chain?', 'केवल अक्षर 20 को A से T किया गया। श्रृंखला में क्या अलग है?'],
      see: ['Block 7 is now valine. This single letter causes sickle-cell disease.', 'खंड 7 अब वैलिन है। यही एक अक्षर दात्र कोशिका रोग का कारण है।'],
    },
  ],
  'enzymes': [
    {
      set: 'enzyme=amylase,axis=temperature,temperature=20,ph=7,amount=10',
      ask: ['The enzyme is cold. Follow the curve to the right. What happens up to 39 °C?', 'एंज़ाइम ठंडा है। वक्र को दाईं ओर देखें। 39 °C तक क्या होता है?'],
      see: ['It gets faster and faster: about twice as fast for every 10 °C.', 'वह तेज़ होता जाता है: हर 10 °C पर लगभग दोगुना।'],
    },
    {
      set: 'enzyme=amylase,axis=temperature,temperature=60,ph=7,amount=10',
      ask: ['Now it is 60 °C. Look at the enzyme. Why is the speed 0?', 'अब 60 °C है। एंज़ाइम को देखें। चाल 0 क्यों है?'],
      see: ['It has lost its shape. The key no longer fits the lock.', 'उसका आकार बिगड़ गया है। चाबी अब ताले में नहीं बैठती।'],
    },
    {
      set: 'enzyme=pepsin,axis=ph,temperature=37,ph=2,amount=10',
      ask: ['Pepsin comes from the stomach. Where is the top of its curve?', 'पेप्सिन आमाशय से है। उसके वक्र का शिखर कहाँ है?'],
      see: ['At pH 2, in strong acid. Most other enzymes would not work there.', 'pH 2 पर, तेज़ अम्ल में। अधिकतर दूसरे एंज़ाइम वहाँ काम नहीं करते।'],
    },
  ],
  'epidemic': [
    {
      set: 'spread=3,days=8,vaccinated=0,day=31',
      ask: ['Nobody is vaccinated, and one ill person infects 3 others. What do you see on day 31?', 'किसी को टीका नहीं लगा, और एक बीमार 3 लोगों को संक्रमित करता है। दिन 31 पर क्या दिखता है?'],
      see: ['Almost a third of all people are ill at the same time. In the end 94% have caught it.', 'लगभग एक तिहाई लोग एक साथ बीमार हैं। अंत में 94% को रोग हो जाता है।'],
    },
    {
      set: 'spread=3,days=8,vaccinated=40,day=60',
      ask: ['Now 40% are vaccinated. How does the red wave change?', 'अब 40% को टीका लगा है। लाल लहर कैसे बदलती है?'],
      see: ['It is lower and comes later. That gives the hospitals time.', 'वह नीची है और देर से आती है। इससे अस्पतालों को समय मिलता है।'],
    },
    {
      set: 'spread=3,days=8,vaccinated=67,day=60',
      ask: ['And with 67%?', 'और 67% पर?'],
      see: ['The disease dies out: every ill person infects less than one other.', 'रोग समाप्त हो जाता है: हर बीमार एक से कम व्यक्ति को संक्रमित करता है।'],
    },
  ],
  'kidneys': [
    {
      set: 'drink=1.5,sweat=0.5,salt=5',
      ask: ['A normal day. How much of the 180 L that are filtered leaves the body?', 'एक सामान्य दिन। छने हुए 180 L में से कितना शरीर से निकलता है?'],
      see: ['Only 1.5 L. The rest, more than 99%, goes back into the blood.', 'केवल 1.5 L। बाकी, 99% से अधिक, रक्त में वापस जाता है।'],
    },
    {
      set: 'drink=5,sweat=0.5,salt=5',
      ask: ['Now you drink 5 L. What do the kidneys do?', 'अब आप 5 L पीते हैं। वृक्क क्या करते हैं?'],
      see: ['They make 5 L of pale urine. The signal ADH gets weak.', 'वे 5 L हल्का मूत्र बनाते हैं। संकेत ADH कमज़ोर हो जाता है।'],
    },
    {
      set: 'drink=1,sweat=3,salt=5',
      ask: ['A hot day: 3 L of sweat, but only 1 L to drink. Can the kidneys help?', 'गर्म दिन: 3 L पसीना, पर पीने को केवल 1 L। क्या वृक्क मदद कर सकते हैं?'],
      see: ['Only a little. They save water as well as they can, but the body still loses 2.14 L.', 'केवल थोड़ी। वे जितना हो सके पानी बचाते हैं, पर शरीर फिर भी 2.14 L खो देता है।'],
    },
  ],
  'circle-theorems': [
    {
      set: 'mode=centre,a=210,b=330,p=80',
      ask: ['Compare the two angles that stand on the same arc AB.', 'एक ही चाप AB पर बने दोनों कोणों की तुलना करें।'],
      see: ['120° at the centre and 60° at P: exactly half.', 'केंद्र पर 120° और P पर 60°: ठीक आधा।'],
    },
    {
      set: 'mode=centre,a=180,b=0,p=60',
      ask: ['AB is a diameter now. Move P. What do you notice?', 'अब AB व्यास है। P को चलाएँ। क्या दिखता है?'],
      see: ['The angle at P is always 90°.', 'P पर कोण हमेशा 90° है।'],
    },
    {
      set: 'mode=similar,ratio=0.5',
      ask: ['A line parallel to the base cuts the triangle. Compare the sides.', 'आधार के समांतर एक रेखा त्रिभुज को काटती है। भुजाओं की तुलना करें।'],
      see: ['All sides of the small triangle are half as long, but its area is only a quarter.', 'छोटे त्रिभुज की सभी भुजाएँ आधी हैं, पर उसका क्षेत्रफल केवल एक चौथाई है।'],
    },
  ],
  'correlation': [
    {
      set: 'data=study,outlier=no,best=show,spread=8,class=1',
      ask: ['Each point is one student. What do the points tell you?', 'हर बिंदु एक विद्यार्थी है। बिंदु क्या बताते हैं?'],
      see: ['Those who study more tend to have better marks: r = 0.93 is a strong correlation.', 'जो अधिक पढ़ते हैं उनके अंक प्रायः बेहतर हैं: r = 0.93 प्रबल सहसंबंध है।'],
    },
    {
      set: 'data=study,outlier=yes,best=show,spread=8,class=1',
      ask: ['One student studied a lot but was ill on the day of the test. What does this red point do?', 'एक विद्यार्थी ने बहुत पढ़ा पर परीक्षा के दिन बीमार था। यह लाल बिंदु क्या करता है?'],
      see: ['It pulls the best line down, and r falls to 0.44.', 'वह सर्वोत्तम रेखा को नीचे खींचता है, और r घटकर 0.44 हो जाता है।'],
    },
    {
      set: 'data=shoes,outlier=no,best=show,spread=12,class=1',
      ask: ['Here are the letters in the name and the marks. Is r = 0.35 a real connection?', 'यहाँ नाम के अक्षर और अंक हैं। क्या r = 0.35 सचमुच का संबंध है?'],
      see: ['No. In a small group chance alone can look like a weak correlation. Try another class.', 'नहीं। छोटे समूह में केवल संयोग भी दुर्बल सहसंबंध जैसा दिख सकता है। दूसरी कक्षा आज़माएँ।'],
    },
  ],
  'optimum-slopes': [
    {
      set: 'mode=box,sheet=30,cut=2',
      ask: ['The corners are small. Is the box as large as it could be?', 'कोने छोटे हैं। क्या डिब्बा जितना बड़ा हो सकता था उतना है?'],
      see: ['No. The tangent still climbs, so a larger cut gives more volume.', 'नहीं। स्पर्श रेखा अब भी चढ़ रही है, इसलिए बड़ी काट से आयतन बढ़ेगा।'],
    },
    {
      set: 'mode=box,sheet=30,cut=5',
      ask: ['Now the cut is 5 cm. What is special about the tangent?', 'अब काट 5 cm है। स्पर्श रेखा में क्या ख़ास है?'],
      see: ['It is level: the derivative is 0. The box holds 2000 cm³, the largest possible volume.', 'वह समतल है: अवकलज 0 है। डिब्बे में 2000 cm³ आता है, सबसे बड़ा संभव आयतन।'],
    },
    {
      set: 'mode=field,law=limited,first=1',
      ask: ['Every short line shows a slope. How does the green curve find its way?', 'हर छोटी रेखा एक ढाल दिखाती है। हरा वक्र अपना रास्ता कैसे पाता है?'],
      see: ['It follows the slopes: slow at first, then steep, and level at 6.', 'वह ढालों का पीछा करता है: पहले धीमा, फिर तेज़, और 6 पर समतल।'],
    },
  ],
  'counting-trees': [
    {
      set: 'mode=tree,red=3,blue=2,back=no',
      ask: ['Two balls are drawn. Follow the way red, then blue. What is its chance?', 'दो गेंदें निकाली जाती हैं। लाल, फिर नीली वाला रास्ता देखें। उसकी प्रायिकता कितनी है?'],
      see: ['3/5 × 2/4 = 6/20, or 30%.', '3/5 × 2/4 = 6/20, यानी 30%।'],
    },
    {
      set: 'mode=choose,n=6,k=2',
      ask: ['In how many ways can 2 of 6 children be chosen? Look at the triangle.', '6 में से 2 बच्चे कितने तरीकों से चुने जा सकते हैं? त्रिभुज देखें।'],
      see: ['15. It is the sum of the two numbers above it, 5 and 10.', '15। वह ऊपर की दो संख्याओं 5 और 10 का योग है।'],
    },
    {
      set: 'mode=binomial,n=10,k=5,p=50',
      ask: ['A coin is tossed 10 times. Do you get exactly 5 heads most of the time?', 'सिक्का 10 बार उछाला जाता है। क्या अधिकतर बार ठीक 5 चित आते हैं?'],
      see: ['5 is the most likely number, but it comes in only 24.6% of all cases.', '5 सबसे संभव संख्या है, पर वह केवल 24.6% मामलों में आती है।'],
    },
  ],
}
