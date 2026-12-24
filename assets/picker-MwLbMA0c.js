import{c as e,d as t,l as n,o as r,p as i}from"./cards-p5cNA42H.js";import{t as a}from"./i18n-CctnVROW.js";import{u as o}from"./header-DMJ-FZkr.js";import{n as s,t as c}from"./sim-filter-C4GTxTeO.js";var l=()=>`
  ${s()}
  <p class="picker-bar">
    <span id="picked" role="status"></span>
    <button type="button" id="pick-shown">${a(`Tick all shown`,`दिख रहे सभी चुनें`)}</button>
    <button type="button" id="pick-none">${a(`Clear`,`हटाएँ`)}</button>
  </p>
  <div class="picker" tabindex="0" role="group" aria-label="${a(`Simulations`,`सिमुलेशन`)}">
    ${o.map(e=>`
      <label class="tool-row ${e.subject}">
        <input type="checkbox" value="${e.id}" />
        ${i(e)}
        <span><strong>${n(e)}</strong>${t(e.subject)} · ${r(e)}</span>
      </label>`).join(``)}
  </div>`;function u(t,n){let r=[...document.querySelectorAll(`.picker .tool-row`)],i=r.map(e=>e.querySelector(`input`));for(let e of i)e.checked=t.some(t=>t.id===e.value);let s=()=>{let t=o.filter((e,t)=>i[t].checked);document.querySelector(`#picked`).textContent=`${a(`Chosen:`,`चुने गए:`)} ${e(t.length)}`,n(t)};for(let e of i)e.addEventListener(`change`,s);let l=document.querySelector(`#pick-shown`);l.addEventListener(`click`,()=>{r.forEach((e,t)=>i[t].checked||=!e.hidden),s()}),document.querySelector(`#pick-none`).addEventListener(`click`,()=>{for(let e of i)e.checked=!1;s()}),c(r,e=>l.disabled=e===0),s()}export{l as n,u as t};