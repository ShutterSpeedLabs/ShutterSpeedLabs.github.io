import{i as e,n as t,t as n}from"./i18n-CpPTeIMc.js";import{a as r,i}from"./progress-DaHnVoSd.js";import{a,i as o,l as s,u as c}from"./header-BKNtEJD7.js";var l=[`math`,`physics`,`chemistry`,`biology`,`computer-science`,`engineering`],u=[...new Set(c.map(e=>e.topic))],d=Array.from({length:12},(e,t)=>t+1),f={math:`home.math`,physics:`home.physics`,chemistry:`home.chemistry`,biology:`home.biology`,"computer-science":`home.computerScience`,engineering:`home.engineering`},p=t=>e(f[t]),m=e=>n(`Class ${e}`,`कक्षा ${e}`),h=t=>t.subject===`engineering`?n(`Class 12 and college`,`कक्षा 12 और कॉलेज`):`${e(`home.grades`)} ${t.grades}`,g=t=>e(`title.${t.id}`),_=e=>t()===`hi`?s[e.id]??e.description:e.description,v=e=>`${e} ${n(e===1?`simulation`:`simulations`,`सिमुलेशन`)}`,y=t=>[t.title,g(t),t.description,_(t),p(t.subject),e(`topic.${t.topic}`)].join(` `).toLowerCase();function b(e,t){let[n,r]=e.grades.split(`–`).map(e=>e.trim()===`K`?0:Number(e));return t>=n&&t<=(r??n)}var x=e=>`/thumbs/${o()}/${e}.webp`,S=(e,t=!0)=>`<img data-thumb="${e.id}" src="${x(e.id)}" alt="" width="480" height="300" decoding="async"${t?` loading="lazy"`:``} />`;a(()=>{for(let e of document.querySelectorAll(`img[data-thumb]`))e.src=x(e.dataset.thumb)});var C=t=>`
  <a class="card ${t.subject}" href="${t.href}">
    ${i(t.id)?r(i(t.id)):``}
    <div class="card-thumb">${S(t)}</div>
    <div class="card-body">
      <div class="chips">
        <span class="chip">${p(t.subject)}</span>
        <span class="chip ghost">${h(t)}</span>
        <span class="chip ghost">${e(`topic.${t.topic}`)}</span>
      </div>
      <h2>${g(t)}</h2>
      <p>${_(t)}</p>
    </div>
  </a>`,w=()=>`<footer class="site-footer">${e(`home.tagline`)} · ${e(`home.footer`)} · <a href="/teachers/">${e(`home.teacherMaterials`)}</a><br /><span class="offline-state" role="status"></span></footer>`;export{m as a,v as c,p as d,b as f,C as i,g as l,l as n,h as o,S as p,u as r,y as s,d as t,w as u};