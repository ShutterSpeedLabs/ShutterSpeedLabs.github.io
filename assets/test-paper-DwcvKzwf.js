import{n as e,r as t,u as n}from"./header-GXahb0Fw.js";/* empty css              */import"./sim-filter-C-mHAF1X.js";import{l as r,u as i}from"./cards-Nc-Rh_lR.js";import"./homework-hh9G1cK9.js";import{t as a}from"./html-ByqgOM_N.js";import{n as o,t as s}from"./i18n-BG6ZtjsQ.js";import{n as c,r as l,t as u}from"./paper-BO-MeW_0.js";import{n as d,t as f}from"./picker-BiX6Dzd2.js";import{n as p,t as m}from"./worksheet-data-D4g9FddP.js";var h=[`mix`,`choose`,`write`],g=[5,10,15,20,25,30,40],_={"function-transformer":[0,1,3,4],"projectile-motion":[2],"force-ramp":[0,4],"balance-equations":[4],"coordinate-plane":[4],"circle-pi":[3],"derivative-visualizer":[4],"probability-lab":[3,7],"optics-bench":[0],"energy-skate-park":[2,3,4],"collisions-lab":[1],"titration-lab":[4],"electrolysis-water":[2,4],"fourier-series":[0,1,4],"cell-explorer":[9],"solar-system":[8,9],"dna-genetics":[0],"sorting-visualizer":[2],ecosystem:[8],"electromagnetic-induction":[6],photosynthesis:[2,4,8],"photoelectric-effect":[1],osmosis:[2,9],"normal-distribution":[7],"number-line":[1,2,6],shapes:[2],"water-cycle":[5],magnets:[6],"pid-control":[3]};function v(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}function y(e,t){let n=[...e];for(let e=n.length-1;e>0;e--){let r=Math.floor(t()*(e+1));[n[e],n[r]]=[n[r],n[e]]}return n}function b(e,t){let n=[];for(let r=0;n.length<t&&e.some(e=>e.length>r);r++)for(let i of e)i.length>r&&n.length<t&&n.push(i[r]);return n}function x(e,t,n,r,i,a){let o=v(r),s=(e,t)=>!_[e.id]?.includes(t),c=y(e,o),l=t=>t.sort((t,n)=>e.indexOf(t.sim)-e.indexOf(n.sim)||t.q-n.q),u=n===`write`?0:n===`choose`?t:Math.ceil(t/2),d=b(c.map(e=>y(p[e.id].filter(({q:t})=>s(e,t)).map(t=>({sim:e,...t})),o)),u),f=new Set(d.map(({sim:e,q:t})=>`${e.id} ${t}`)),m=n===`choose`?[]:b(c.map(e=>y(i[e.id].questions.map((t,n)=>({sim:e,q:n})).filter(({q:t})=>s(e,t)&&!f.has(`${e.id} ${t}`)),o)),t-d.length);return{choose:l(d).map(({sim:e,q:t,en:n,hi:r})=>{let s=a&&r||n,c=y(s,o);return{sim:e,question:i[e.id].questions[t][0],options:c,right:c.indexOf(s[0])}}),write:l(m).map(({sim:e,q:t})=>{let[n,r]=i[e.id].questions[t];return{sim:e,question:n,answer:r}})}}var S=await m(),C={mix:s(`Half and half`,`आधे-आधे`),choose:s(`Choose the right answer`,`सही उत्तर चुनें`),write:s(`Write the answer`,`उत्तर लिखें`)},w=new URLSearchParams(location.hash.slice(1)),T={sims:(w.get(`s`)??``).split(`.`).map(e=>n.find(t=>t.id===e)).filter(e=>!!e),count:g.includes(Number(w.get(`n`)))?Number(w.get(`n`)):20,kind:h.includes(w.get(`k`))?w.get(`k`):`mix`,seed:Number(w.get(`v`))||1,title:(w.get(`t`)??``).slice(0,80),answers:w.has(`answers`)};document.querySelector(`#app`).innerHTML=`
  ${t(`teachers`)}
  <main class="tool">
    <div class="no-print">
      <a class="crumb" href="/teachers/">← ${s(`Teacher materials`,`शिक्षक सामग्री`)}</a>
      <h1>${s(`Make a test paper`,`प्रश्नपत्र बनाएँ`)}</h1>
      <p class="lede">${s(`Choose topics and get a printable test with its own answer key, from ${n.length*10} questions.`,`विषय चुनें और उत्तर कुंजी सहित छपने योग्य प्रश्नपत्र पाएँ, ${n.length*10} प्रश्नों में से।`)}</p>
      <h2>1. ${s(`Choose the topics`,`विषय चुनें`)}</h2>
      ${d()}
      <h2>2. ${s(`Choose the test`,`प्रश्नपत्र चुनें`)}</h2>
      <div class="fields">
        <label class="field">${s(`Title`,`शीर्षक`)}
          <input id="title" type="text" maxlength="80" value="${a(T.title)}" placeholder="${s(`For example: Unit test 1`,`जैसे: इकाई परीक्षा 1`)}" /></label>
        <label class="field">${s(`Questions`,`प्रश्न`)}
          <select id="count">${g.map(e=>`<option${e===T.count?` selected`:``}>${e}</option>`).join(``)}</select></label>
        <label class="field">${s(`Type`,`प्रकार`)}
          <select id="kind">${h.map(e=>`<option value="${e}"${e===T.kind?` selected`:``}>${C[e]}</option>`).join(``)}</select></label>
      </div>
      <h2>3. ${s(`Check and print`,`जाँचें और प्रिंट करें`)}</h2>
    </div>
    <div id="paper"></div>
  </main>
  ${i()}
`,e();var E=e=>document.querySelector(e),D=e=>`(${`abcd`[e]})`;function O(){let{count:e,kind:t,seed:n,answers:i}=T,d=T.title||s(`Test`,`परीक्षा`);if(!T.sims.length){E(`#paper`).innerHTML=`<p class="empty-state">${s(`Tick at least one topic in step 1.`,`चरण 1 में कम से कम एक विषय चुनें।`)}</p>`,history.replaceState(null,``,location.pathname+location.search);return}let f=new URLSearchParams({s:T.sims.map(e=>e.id).join(`.`),n:String(e),k:t,v:String(n),t:T.title});history.replaceState(null,``,`${location.search}#${f}${i?`&answers`:``}`),document.title=`${d}${i?` – ${s(`answers`,`उत्तर`)}`:``} · Kautuhal`;let{choose:p,write:m}=x(T.sims,e,t,n,S,o()===`hi`),h=p.length+m.length,g=p.length+m.reduce((e,{answer:t})=>e+u(t),0),_=e=>`<span class="mark">[${e}]</span>`,v=(e,t,n,r)=>n.length?`<h2>${p.length&&m.length?`${s(`Section`,`खंड`)} ${e}: `:``}${t}</h2><ol class="questions" start="${r}">${n.join(``)}</ol>`:``;E(`#paper`).innerHTML=`
    <div class="sheet-bar">
      <button type="button" id="again">${s(`Other questions`,`दूसरे प्रश्न`)}</button>
      <div class="copies">
        <button type="button" data-copy="" aria-pressed="${!i}">${s(`Student copy`,`विद्यार्थी प्रति`)}</button>
        <button type="button" data-copy="answers" aria-pressed="${i}">${s(`Answer key`,`उत्तर कुंजी`)}</button>
      </div>
      <button type="button" class="primary" id="print">${s(`Print`,`प्रिंट करें`)}</button>
    </div>
    ${h<e?`<p class="no-print notice">${s(`These topics have only ${h} questions of this type. Tick more topics for a longer test.`,`इन विषयों में इस प्रकार के केवल ${h} प्रश्न हैं। बड़े प्रश्नपत्र के लिए और विषय चुनें।`)}</p>`:``}
    <article class="ws ${i?`with-answers`:``}">
      <header>
        <p class="ws-brand"><img src="/owl.svg" alt="" width="22" height="22" /> Kautuhal <span class="total-marks">${s(`Total marks`,`कुल अंक`)}: ${g}</span></p>
        <h1>${a(d)}</h1>
        ${i?`<p class="ws-key">${s(`Answer key`,`उत्तर कुंजी`)}</p>`:l()}
      </header>
      ${v(s(`A`,`क`),s(`Choose the right answer.`,`सही उत्तर चुनें।`),p.map(({question:e,options:t,right:n})=>i?`<li>${e}${_(1)}<p class="answer">${D(n)} ${t[n]}</p></li>`:`<li>${e}${_(1)}<ul class="paper-options">${t.map((e,t)=>`<li>${D(t)} ${e}</li>`).join(``)}</ul></li>`),1)}
      ${v(s(`B`,`ख`),s(`Write the answer.`,`उत्तर लिखें।`),m.map(({question:e,answer:t})=>`<li>${e}${_(u(t))}${i?`<p class="answer">${t}</p>`:c(u(t))}</li>`),p.length+1)}
      ${i?`<p class="fine-print">${s(`Topics:`,`विषय:`)} ${T.sims.map(r).join(`, `)}</p>`:``}
    </article>`}f(T.sims,e=>{T.sims=e,O()}),E(`#title`).addEventListener(`input`,()=>{T.title=E(`#title`).value.trim(),O()}),E(`#count`).addEventListener(`change`,()=>{T.count=Number(E(`#count`).value),O()}),E(`#kind`).addEventListener(`change`,()=>{T.kind=E(`#kind`).value,O()}),E(`#paper`).addEventListener(`click`,e=>{let t=e.target.closest(`button`);t?.id===`print`?print():t?.id===`again`?(T.seed=1+Math.floor(Math.random()*99999),O()):t?.dataset.copy!==void 0&&(T.answers=t.dataset.copy===`answers`,O())}),T.sims.length||(document.title=`${s(`Make a test paper`,`प्रश्नपत्र बनाएँ`)} · Kautuhal`);