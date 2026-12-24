import{n as e,r as t,u as n}from"./header-BiZ7v7xz.js";/* empty css              */import"./sim-filter-BXtvknYU.js";import{l as r,u as i}from"./cards-CSiqR1Oc.js";import{a,c as o,d as s,o as c,t as l}from"./homework-oQshZBEN.js";import{t as u}from"./html-ByqgOM_N.js";import{n as d,t as f}from"./i18n-Df8aBCKo.js";import{n as p,t as m}from"./picker-CDmkwLLI.js";import"./progress-Bjc3sqRd.js";import{t as h}from"./qr-CKDPJxYf.js";import{a as g,i as _,n as v,s as y,t as b}from"./send-BH5wSoJu.js";var x={guide:f(`3 guided steps`,`3 निर्देशित चरण`),practice:f(`5 questions, marked at once`,`5 प्रश्न, तुरंत जाँच`),challenge:f(`Reach the target in the simulation`,`सिमुलेशन में लक्ष्य पाना`)};document.querySelector(`#app`).innerHTML=`
  ${t(`teachers`)}
  <main class="tool">
    <a class="crumb" href="/teachers/">← ${f(`Teacher materials`,`शिक्षक सामग्री`)}</a>
    <h1>${f(`Set homework`,`गृहकार्य दें`)}</h1>
    <p class="lede">${f(`Choose simulations and share one link or QR code. Students need no account, and they send their result back to you as a link.`,`सिमुलेशन चुनें और एक लिंक या QR कोड साझा करें। विद्यार्थियों को खाता नहीं चाहिए, और वे अपना परिणाम आपको लिंक से भेजते हैं।`)}</p>
    <h2>1. ${f(`Choose the simulations`,`सिमुलेशन चुनें`)}</h2>
    ${p()}
    <h2>2. ${f(`What should students do in each one?`,`हर सिमुलेशन में विद्यार्थी क्या करें?`)}</h2>
    <div class="choices">
      ${l.map(e=>`<label><input type="checkbox" name="task" value="${e}"${e===`practice`?` checked`:``} />
          <span><strong>${s(e)}</strong>${x[e]}</span></label>`).join(``)}
    </div>
    <h2>3. ${f(`Name it and share it`,`नाम दें और साझा करें`)}</h2>
    <label class="field">${f(`Title`,`शीर्षक`)}
      <input id="title" type="text" maxlength="80" placeholder="${f(`For example: Class 8 Science, Friday`,`जैसे: कक्षा 8 विज्ञान, शुक्रवार`)}" /></label>
    <div id="ready" class="panel share-panel">
      <div>
        <p id="summary"></p>
        <p class="link"><a id="link" target="_blank"></a></p>
        ${v()}
      </div>
      <button type="button" id="big-qr" aria-label="${f(`Show the QR code on the whole screen`,`QR कोड पूरी स्क्रीन पर दिखाएँ`)}"></button>
    </div>
    <p id="not-ready" class="empty-state"></p>
    <dialog id="qr-dialog"><h2></h2><div></div><button type="button">${f(`Close`,`बंद करें`)}</button></dialog>
    <section id="results"></section>
  </main>
  ${i()}
`,e(),document.title=`${f(`Set homework`,`गृहकार्य दें`)} · Kautuhal`;var S=e=>document.querySelector(e),C=S(`#title`),w=[...document.querySelectorAll(`[name=task]`)],T={title:``,sims:[],tasks:[]},E=()=>`${location.origin}/homework/${d()===`hi`?`?lang=hi`:``}#${a(T)}`,D=()=>T.title||f(`Homework`,`गृहकार्य`);function O(){T.title=C.value.trim(),T.tasks=l.filter((e,t)=>w[t].checked);let e=T.sims.length>0&&T.tasks.length>0;if(S(`#ready`).hidden=!e,S(`#not-ready`).hidden=e,!e){S(`#not-ready`).textContent=T.sims.length?f(`Tick at least one thing to do in step 2.`,`चरण 2 में कम से कम एक काम चुनें।`):f(`Tick at least one simulation in step 1.`,`चरण 1 में कम से कम एक सिमुलेशन चुनें।`);return}let t=E();S(`#summary`).textContent=T.sims.map(r).join(` · `),S(`#link`).href=t,S(`#link`).textContent=f(`Open it as a student`,`विद्यार्थी की तरह खोलें`),S(`#big-qr`).innerHTML=h(t,f(`QR code for this homework`,`इस गृहकार्य का QR कोड`))}var k=new URLSearchParams(location.hash.slice(1)).get(`s`)?.split(`.`)??[];m(n.filter(e=>k.includes(e.id)),e=>{T.sims=e,O()}),C.addEventListener(`input`,O);for(let e of w)e.addEventListener(`change`,O);b(S(`#ready`),()=>({text:D(),url:E()}));var A=S(`#qr-dialog`);S(`#big-qr`).addEventListener(`click`,()=>{A.querySelector(`h2`).textContent=D(),A.querySelector(`div`).innerHTML=S(`#big-qr`).innerHTML,A.showModal()}),A.querySelector(`button`).addEventListener(`click`,()=>A.close());function j(){let e=y(),t=new Map;for(let n of e)t.set(n.result.title,[...t.get(n.result.title)??[],n]);S(`#results`).innerHTML=`
    <h2>${f(`Class list`,`कक्षा सूची`)}</h2>
    ${e.length?`<p class="picker-bar"><span>${f(`${e.length} saved`,`${e.length} सहेजे गए`)}</span>
             <button type="button" id="csv">${f(`Download for Excel`,`Excel के लिए डाउनलोड`)}</button></p>`:`<p class="empty-state">${f(`When a student sends you a result link, open it and press "Save to class list". It will appear here.`,`जब विद्यार्थी परिणाम का लिंक भेजे, उसे खोलें और "कक्षा सूची में सहेजें" दबाएँ। वह यहाँ दिखेगा।`)}</p>`}
    ${[...t].map(([e,t])=>`
      <h3>${u(e||f(`Homework`,`गृहकार्य`))}</h3>
      <div class="table-wrap"><table class="data">
        <thead><tr><th>${f(`Student`,`विद्यार्थी`)}</th><th>${f(`Points`,`अंक`)}</th><th>${f(`Work`,`कार्य`)}</th><th>${f(`Date`,`दिनांक`)}</th><th></th></tr></thead>
        <tbody>${t.sort((e,t)=>e.result.name.localeCompare(t.result.name)).map(({code:e,result:t})=>{let{got:n,max:i}=o(t);return`<tr><td><a href="/homework/#r=${e}">${u(t.name)}</a></td><td><strong>${n}/${i}</strong></td><td><small>${function(e){return e.work.map(({sim:t,attempt:n})=>{let i=e.tasks.map(e=>c(n,e)?e===`practice`?`${n.best}/5`:`✓ ${s(e)}`:`–`);return`<div>${r(t)}: ${i.join(`, `)}</div>`}).join(``)}(t)}</small></td><td>${t.date}</td>
              <td><button type="button" data-remove="${e}" aria-label="${f(`Remove`,`हटाएँ`)}: ${u(t.name)}">✕</button></td></tr>`}).join(``)}</tbody>
      </table></div>`).join(``)}`}S(`#results`).addEventListener(`click`,e=>{let t=e.target.closest(`button`);if(t?.dataset.remove){if(!confirm(f(`Remove this result from your class list?`,`यह परिणाम अपनी कक्षा सूची से हटाएँ?`)))return;_(t.dataset.remove),j()}else if(t?.id===`csv`){let e=new Map(n.map(e=>[e.id,r(e)])),t=new Blob([`﻿${g(t=>e.get(t)??t)}`],{type:`text/csv`}),i=document.createElement(`a`);i.href=URL.createObjectURL(t),i.download=`kautuhal-results.csv`,i.click(),URL.revokeObjectURL(i.href)}}),addEventListener(`storage`,j),addEventListener(`pageshow`,e=>e.persisted&&j()),j(),location.hash===`#results`&&S(`#results`).scrollIntoView();