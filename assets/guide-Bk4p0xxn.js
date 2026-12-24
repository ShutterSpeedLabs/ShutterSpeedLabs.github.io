import{t as e}from"./guides-_4dXd77i.js";import{t}from"./i18n-CctnVROW.js";function n(n,r,i){let a=e[r];function o(e,r=!0){let{set:c,ask:l,see:u}=a[e],d=e===a.length-1;i.show(c),n.innerHTML=`
      <p class="learn-step">${t(`Step ${e+1} of ${a.length}`,`चरण ${e+1} / ${a.length}`)}</p>
      <h2 tabindex="-1"></h2>
      <p class="feedback" role="status"></p>
      <div class="learn-actions">
        <button type="button" data-do="see">${t(`What should I see?`,`क्या दिखना चाहिए?`)}</button>
        <button type="button" data-do="next" class="primary">${d?t(`Finish`,`पूरा करें`):t(`Next step`,`अगला चरण`)}</button>
      </div>`,n.querySelector(`h2`).textContent=t(...l),n.querySelector(`[data-do=see]`).addEventListener(`click`,e=>{e.currentTarget.hidden=!0,n.querySelector(`.feedback`).textContent=t(...u)}),n.querySelector(`[data-do=next]`).addEventListener(`click`,()=>d?s():o(e+1)),r&&n.querySelector(`h2`).focus({preventScroll:!0})}function s(){n.innerHTML=`
      <p class="learn-step">${t(`Guide finished`,`मार्गदर्शन पूरा हुआ`)}</p>
      <h2 tabindex="-1">${t(`Good work!`,`बहुत अच्छे!`)}</h2>
      <p>${t(`Now try the practice questions, or change the settings yourself.`,`अब अभ्यास के प्रश्न करें, या स्वयं सेटिंग्स बदलकर देखें।`)}</p>
      <div class="learn-actions"><button type="button">${t(`Start the guide again`,`मार्गदर्शन फिर शुरू करें`)}</button></div>`,n.querySelector(`button`).addEventListener(`click`,()=>o(0)),n.querySelector(`h2`).focus({preventScroll:!0}),i.finished()}o(0,!1)}export{n as startGuide};