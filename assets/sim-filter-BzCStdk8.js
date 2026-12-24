import{u as e}from"./header-BKNtEJD7.js";import{i as t}from"./i18n-CpPTeIMc.js";import{a as n,d as r,f as i,n as a,s as o,t as s}from"./cards-CYCLvlGw.js";var c=()=>`
  <div class="ws-filters">
    <input id="ws-search" type="search" placeholder="${t(`home.searchPlaceholder`)}" aria-label="${t(`home.searchPlaceholder`)}" />
    <select id="ws-class" aria-label="${t(`home.allClasses`)}">
      <option value="">${t(`home.allClasses`)}</option>
      ${s.map(e=>`<option value="${e}">${n(e)}</option>`).join(``)}
    </select>
    <select id="ws-subject" aria-label="${t(`home.allSubjects`)}">
      <option value="">${t(`home.allSubjects`)}</option>
      ${a.map(e=>`<option value="${e}">${r(e)}</option>`).join(``)}
    </select>
  </div>`;function l(t,n){let r=document.querySelector(`#ws-search`),a=document.querySelector(`#ws-class`),s=document.querySelector(`#ws-subject`),c=()=>{let c=r.value.trim().toLowerCase().split(/\s+/),l=0;e.forEach((e,n)=>{let r=c.every(t=>o(e).includes(t))&&(!a.value||i(e,Number(a.value)))&&(!s.value||e.subject===s.value);t[n].hidden=!r,r&&l++}),n(l)};r.addEventListener(`input`,c),a.addEventListener(`change`,c),s.addEventListener(`change`,c),c()}export{c as n,l as t};