import{n as e,r as t,u as n}from"./header-DMJ-FZkr.js";/* empty css               */import{a as r,c as i,d as a,f as o,i as s,l as c,n as l,p as u,r as d,s as f,t as p,u as m}from"./cards-p5cNA42H.js";import{i as h,n as g,t as _}from"./i18n-CctnVROW.js";var v=[`wave-interference`,`solar-system`,`cell-explorer`,`unit-circle`],y=document.querySelector(`#app`),b=v.map(e=>n.find(t=>t.id===e));y.innerHTML=`
  ${t(`home`)}
  <main class="home">
    <section class="hero home-hero">
      <div>
        <p class="eyebrow">${h(`home.eyebrow`)}</p>
        <h1>${h(`home.title`)}</h1>
        <p class="lede">${h(`home.lede`)}</p>
        <p class="hero-links">
          <a class="cta" href="/learn/">${_(`Find my class`,`मेरी कक्षा खोजें`)}</a>
          <a href="/teachers/">${_(`Tools for teachers`,`शिक्षकों के लिए`)}</a>
        </p>
        <ul class="facts">
          <li><strong>${n.length}</strong> ${_(`simulations`,`सिमुलेशन`)}</li>
          <li><strong>${l.length}</strong> ${_(`subjects`,`विषय`)}</li>
          <li>${_(`English and Hindi`,`अंग्रेज़ी और हिंदी`)}</li>
          <li>${_(`Free, no login`,`मुफ़्त, बिना लॉगिन`)}</li>
        </ul>
      </div>
      <div class="showcase">
        ${b.map(e=>`<a href="${e.href}" class="${e.subject}">${u(e,!1)}<span>${c(e)}</span></a>`).join(``)}
      </div>
    </section>
    <section class="filters" aria-label="${_(`Find a simulation`,`सिमुलेशन खोजें`)}">
      <input class="search" id="sim-search" type="search" placeholder="${h(`home.searchPlaceholder`)}" aria-label="${h(`home.searchPlaceholder`)}" />
      <select id="class-filter" aria-label="${h(`home.allClasses`)}">
        <option value="">${h(`home.allClasses`)}</option>
        ${p.map(e=>`<option value="${e}">${r(e)}</option>`).join(``)}
      </select>
      <select id="topic-filter" aria-label="${h(`home.allTopics`)}">
        <option value="">${h(`home.allTopics`)}</option>
        ${d.map(e=>`<option value="${e}">${h(`topic.${e}`)}</option>`).join(``)}
      </select>
      <div class="subjects">
        ${[``,...l].map(e=>`<button type="button" class="filter-chip ${e}" data-subject="${e}">${e?a(e):h(`home.allSubjects`)} <span></span></button>`).join(``)}
      </div>
    </section>
    <p class="results-count">
      <span id="results-count" role="status"></span>
      <button type="button" id="clear-filters">${_(`Clear filters`,`फ़िल्टर हटाएँ`)}</button>
    </p>
    <section class="cards" id="cards-grid" aria-label="${h(`home.simulations`)}"></section>
    <p class="empty-state" hidden>${h(`home.noResults`)}</p>
  </main>
  ${m()}
`,e(),g()===`hi`&&(document.title=`Kautuhal · ${h(`home.tagline`)}`);var x=document.querySelector(`#sim-search`),S=document.querySelector(`#class-filter`),C=document.querySelector(`#topic-filter`),w=[...document.querySelectorAll(`.filter-chip`)],T=``,E=new URLSearchParams(location.search);x.value=E.get(`q`)??``,S.value=E.get(`class`)??``,C.value=E.get(`topic`)??``,w.some(e=>e.dataset.subject===E.get(`subject`))&&(T=E.get(`subject`));for(let e of[S,C])e.selectedIndex<0&&(e.value=``);function D(){let e=x.value.trim().toLowerCase().split(/\s+/),t=n.filter(t=>(!C.value||t.topic===C.value)&&(!S.value||o(t,Number(S.value)))&&e.every(e=>f(t).includes(e))),r=t.filter(e=>!T||e.subject===T);for(let e of w){let n=e.dataset.subject;e.setAttribute(`aria-pressed`,String(n===T)),e.querySelector(`span`).textContent=String(n?t.filter(e=>e.subject===n).length:t.length)}document.querySelector(`#results-count`).textContent=i(r.length),document.querySelector(`#cards-grid`).innerHTML=r.map(s).join(``),document.querySelector(`.empty-state`).hidden=r.length>0;let a=new URL(location.href),c={q:x.value.trim(),subject:T,class:S.value,topic:C.value};for(let[e,t]of Object.entries(c))t?a.searchParams.set(e,t):a.searchParams.delete(e);document.querySelector(`#clear-filters`).hidden=!Object.values(c).some(Boolean),history.replaceState(null,``,a)}x.addEventListener(`input`,D),S.addEventListener(`change`,D),C.addEventListener(`change`,D);for(let e of w)e.addEventListener(`click`,()=>{T=e.dataset.subject,D()});document.querySelector(`#clear-filters`).addEventListener(`click`,()=>{x.value=S.value=C.value=T=``,D(),x.focus()}),D();