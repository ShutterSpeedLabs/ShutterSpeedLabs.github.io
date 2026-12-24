import{n as e,r as t,u as n}from"./header-GXahb0Fw.js";/* empty css               */import{a as r,c as i,d as a,f as o,i as s,n as c,r as l,t as u,u as d}from"./cards-Nc-Rh_lR.js";import{i as f}from"./i18n-BG6ZtjsQ.js";var p=u.map(e=>({href:`/class/${e}/`,label:r(e),members:n.filter(t=>o(t,e))})),m=c.map(e=>({href:`/subject/${e}/`,label:a(e),members:n.filter(t=>t.subject===e)})),h=l.map(e=>({href:`/topic/${e}/`,label:f(`topic.${e}`),members:n.filter(t=>t.topic===e)})),g=(e,t)=>`
  <h2 class="browse-h2">${e}</h2>
  <div class="browse-links">
    ${t.map(e=>`<a href="${e.href}"><span>${e.label}</span><span class="browse-count">${e.members.length}</span></a>`).join(``)}
  </div>`,_=[...p,...m,...h].find(e=>location.pathname.startsWith(e.href)),v=_?_.label:f(`browse.explore`);document.title=`${_?v:f(`browse.title`)} · Kautuhal`,document.querySelector(`#app`).innerHTML=`
  ${t(_?.href===`/subject/engineering/`?`engineering`:`browse`)}
  <main class="home">
    <section class="hero">
      <p class="eyebrow">${f(`browse.title`)}</p>
      <h1>${v}</h1>
    </section>
    ${_?`<p class="results-count">${i(_.members.length)}</p>
           <section class="cards" aria-label="${v}">${_.members.map(s).join(``)}</section>`:g(f(`browse.classes`),p)+g(f(`browse.subjects`),m)+g(f(`browse.topics`),h)}
  </main>
  ${d()}
`,e();