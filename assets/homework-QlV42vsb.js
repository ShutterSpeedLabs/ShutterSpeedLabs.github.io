import{n as e,r as t}from"./header-DMJ-FZkr.js";/* empty css              */import{d as n,l as r,p as i,u as a}from"./cards-p5cNA42H.js";import{c as o,d as s,i as c,l,o as u,r as d,s as f}from"./homework-C29Pjipp.js";import{t as p}from"./html-ByqgOM_N.js";import{n as m,t as h}from"./i18n-CctnVROW.js";import"./progress-DVCTN0jH.js";import{n as g,o as _,r as v,t as y}from"./send-BY-a8JlZ.js";document.querySelector(`#app`).innerHTML=`${t()}<main class="tool" id="homework"></main>${a()}`,e();var b=document.querySelector(`#homework`),x=m()===`hi`?`&lang=hi`:``,S=h(`Homework`,`गृहकार्य`),C=()=>{let e=new Date;return[e.getFullYear(),e.getMonth()+1,e.getDate()].map(e=>String(e).padStart(2,`0`)).join(`-`)},w=(e,t)=>{let n=t===`practice`&&e.best!==void 0?` ${e.best}/5`:``;return`<span class="task${u(e,t)?` done`:``}">${s(t)}${n}</span>`};function T(e){let t=f(e),a=e.sims.map(e=>({sim:e,attempt:t[e.id]??{}})),s=a.length*e.tasks.length,l=a.reduce((t,{attempt:n})=>t+e.tasks.filter(e=>u(n,e)).length,0);b.innerHTML=`
    <h1>${p(e.title||S)}</h1>
    <p class="lede">${h(`Open each simulation and do the parts shown. Then send your result.`,`हर सिमुलेशन खोलें और दिखाए गए भाग करें। फिर अपना परिणाम भेजें।`)}</p>
    <div class="tool-rows">
      ${a.map(({sim:t,attempt:a})=>`
        <a class="tool-row ${t.subject}" href="${t.href}?hw=1${x}">
          ${i(t)}
          <span><strong>${r(t)}</strong>${n(t.subject)}</span>
          <span class="tasks">${e.tasks.map(e=>w(a,e)).join(``)}</span>
        </a>`).join(``)}
    </div>
    <form class="panel" id="send-form">
      <h2>${h(`Send your result`,`अपना परिणाम भेजें`)}</h2>
      <p>${h(`You have finished ${l} of ${s} parts.`,`आपने ${s} में से ${l} भाग पूरे किए हैं।`)}</p>
      <label>${h(`Your name`,`आपका नाम`)}
        <input id="student" type="text" maxlength="60" autocomplete="name" required /></label>
      ${g()}
      <p class="fine-print">${h(`Your name and scores are only inside the link you send. This website does not store them.`,`आपका नाम और अंक केवल आपके भेजे लिंक में हैं। यह वेबसाइट इन्हें नहीं रखती।`)}</p>
    </form>`;let d=b.querySelector(`#send-form`),m=d.querySelector(`#student`);d.addEventListener(`submit`,e=>e.preventDefault()),y(d,()=>{let t=m.value.trim();if(m.value=t,!d.reportValidity())return null;let n=c({title:e.title,name:t,date:C(),tasks:e.tasks,work:a}),{got:r,max:i}=o({tasks:e.tasks,work:a});return{text:`${e.title||S} · ${t} · ${r}/${i}`,url:`${location.origin}/homework/${x.replace(`&`,`?`)}#r=${n}`}})}function E(e,t){let{got:n,max:i}=o(e);b.innerHTML=`
    <p class="eyebrow">${h(`Homework result`,`गृहकार्य का परिणाम`)}</p>
    <h1>${p(e.name)}</h1>
    <p class="lede">${p(e.title||S)} · ${new Date(`${e.date}T12:00`).toLocaleDateString(m()===`hi`?`hi-IN`:`en-GB`,{day:`numeric`,month:`long`,year:`numeric`})}</p>
    <p class="total result-total"><strong>${n} / ${i}</strong> ${h(`points`,`अंक`)}</p>
    <div class="table-wrap"><table class="data">
      <thead><tr><th>${h(`Simulation`,`सिमुलेशन`)}</th>${e.tasks.map(e=>`<th>${s(e)}</th>`).join(``)}</tr></thead>
      <tbody>${e.work.map(({sim:t,attempt:n})=>`<tr><td><a href="${t.href}">${r(t)}</a></td>${e.tasks.map(e=>u(n,e)?e===`practice`?`<td><strong>${n.best}/5</strong> <small>${h(`first try ${n.first}, ${n.tries} ${n.tries===1?`try`:`tries`}`,`पहली बार ${n.first}, कुल ${n.tries} बार`)}</small></td>`:`<td>✓</td>`:`<td class="missing">${h(`not done`,`नहीं किया`)}</td>`).join(``)}</tr>`).join(``)}</tbody>
    </table></div>
    <div class="panel">
      <h2>${h(`For the teacher`,`शिक्षक के लिए`)}</h2>
      <p>${h(`Keep this result in your class list. It is saved in your browser only.`,`इस परिणाम को अपनी कक्षा सूची में रखें। यह केवल आपके ब्राउज़र में रहता है।`)}</p>
      <div class="send">
        <button type="button" class="primary" id="save"></button>
        <a class="button" href="/teachers/homework/#results">${h(`Open class list`,`कक्षा सूची खोलें`)}</a>
      </div>
      <p class="fine-print">${h(`A result link can be edited by someone who knows how, so treat it as homework, not as an exam.`,`जानकार व्यक्ति परिणाम लिंक बदल सकता है, इसलिए इसे गृहकार्य मानें, परीक्षा नहीं।`)}</p>
    </div>`;let a=b.querySelector(`#save`),c=()=>{a.disabled=v(t),a.textContent=a.disabled?h(`Saved to class list`,`कक्षा सूची में सहेजा गया`):h(`Save to class list`,`कक्षा सूची में सहेजें`)};a.addEventListener(`click`,()=>{_(t)||alert(h(`This browser does not allow saving.`,`यह ब्राउज़र सहेजने नहीं देता।`)),c()}),c()}function D(){let e=location.hash.match(/^#r=([\w-]+)$/)?.[1],t=e?d(e):null,n=e?null:l(location.hash);document.title=`${t?h(`Homework result`,`गृहकार्य का परिणाम`):S} · Kautuhal`,t&&e?E(t,e):n?T(n):b.innerHTML=`
      <h1>${S}</h1>
      <p class="lede">${location.hash?h(`This link is not complete. Ask for it again, and open the whole link.`,`यह लिंक अधूरा है। इसे फिर से माँगें और पूरा लिंक खोलें।`):h(`Open the homework link or scan the QR code from your teacher.`,`शिक्षक का दिया गृहकार्य लिंक खोलें या QR कोड स्कैन करें।`)}</p>
      <p><a href="/">${h(`Explore the simulations`,`सिमुलेशन देखें`)}</a> · <a href="/teachers/homework/">${h(`I am a teacher: set homework`,`मैं शिक्षक हूँ: गृहकार्य दें`)}</a></p>`}addEventListener(`hashchange`,D),addEventListener(`pageshow`,e=>{e.persisted&&D()}),D();