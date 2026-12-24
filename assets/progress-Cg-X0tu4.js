import{n as e,r as t,u as n}from"./header-BiZ7v7xz.js";/* empty css               *//* empty css              */import{d as r,i,l as a,n as o,p as s,u as c}from"./cards-CSiqR1Oc.js";import{t as l}from"./i18n-Df8aBCKo.js";import{a as u,i as d,n as f,t as p}from"./progress-Bjc3sqRd.js";var m=p(),h=n.filter(e=>m[e.id]),g=h.filter(e=>d(e.id)<3),_=h.filter(e=>d(e.id)===3),v=n.reduce((e,t)=>e+d(t.id),0),y=(e,t)=>`
  <a class="tool-row ${e.subject}" href="${e.href}">
    ${s(e)}
    <span><strong>${a(e)}</strong>${t}</span>
    ${u(d(e.id))}
  </a>`,b=(e,t,n)=>t.length?`<h2>${e}</h2><div class="tool-rows">${t.map(e=>y(e,n(e))).join(``)}</div>`:``;document.querySelector(`#app`).innerHTML=`
  ${t(`progress`)}
  <main class="tool">
    <h1>${l(`My progress`,`मेरी प्रगति`)}</h1>
    <p class="lede">${l(`Each simulation has three stars: finish the guide, get 4 of 5 in practice, and beat the challenge.`,`हर सिमुलेशन के तीन तारे हैं: मार्गदर्शन पूरा करें, अभ्यास में 5 में से 4 सही करें, और चुनौती जीतें।`)}</p>
    <div class="totals">
      <p class="total"><strong>${v}</strong> ${l(`stars`,`तारे`)}</p>
      <ul>
        ${o.map(e=>{let t=n.filter(t=>t.subject===e),i=t.reduce((e,t)=>e+d(t.id),0),a=t.length*3;return`<li class="${e}"><span>${r(e)}</span>
            <span class="meter"><i style="width:${i/a*100}%"></i></span><span>${i} / ${a}</span></li>`}).join(``)}
      </ul>
    </div>
    ${b(l(`Keep going`,`जारी रखें`),g,function(e){let{quiz:t,guide:n,challenge:r}=m[e.id],i=[n?``:l(`guide`,`मार्गदर्शन`),(t??0)>=4?``:l(`practice`,`अभ्यास`),r?``:l(`challenge`,`चुनौती`)].filter(Boolean),a=t===void 0?``:` · ${l(`best practice`,`सर्वश्रेष्ठ अभ्यास`)} ${t}/5`;return`${l(`Still to do:`,`बाकी है:`)} ${i.join(`, `)}${a}`})}
    ${b(l(`All three stars`,`तीनों तारे`),_,()=>l(`Finished`,`पूरा हुआ`))}
    ${h.length?`<p class="fine-print">${l(`Your stars are saved only in this browser. Clearing browser data or changing device starts again from zero.`,`आपके तारे केवल इसी ब्राउज़र में सहेजे जाते हैं। ब्राउज़र का डेटा मिटाने या डिवाइस बदलने पर गिनती शून्य से शुरू होगी।`)} <button type="button" id="clear">${l(`Clear my progress`,`मेरी प्रगति मिटाएँ`)}</button></p>`:`<h2>${l(`Start with one of these`,`इनमें से किसी एक से शुरू करें`)}</h2>
           <section class="cards">${n.slice(0,3).map(i).join(``)}</section>`}
  </main>
  ${c()}
`,e(),document.title=`${l(`My progress`,`मेरी प्रगति`)} · Kautuhal`,document.querySelector(`#clear`)?.addEventListener(`click`,()=>{confirm(l(`Delete all your stars and scores on this device?`,`इस डिवाइस पर आपके सभी तारे और स्कोर मिटा दें?`))&&(f(),location.reload())});