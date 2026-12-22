import{i as e,n as t,t as n}from"./i18n-B8ycxGYw.js";/* empty css               */import{n as r,t as i}from"./registry-CkfDlWN5.js";var a=document.querySelector(`#app`),o=location.pathname,s=e=>{let[t,n]=e.grades.split(`–`).map(e=>e.trim()===`K`?0:Number(e));return[t,n??t]},c=t=>e(t===`math`?`home.math`:t===`physics`?`home.physics`:t===`chemistry`?`home.chemistry`:t===`biology`?`home.biology`:`home.computerScience`),l=e=>e===`math`?`∫`:e===`physics`?`⚛`:e===`chemistry`?`pH`:e===`biology`?`🧬`:`{}`;function u(e){return`<div class="browse-links">${e.map(e=>`<a href="${e.href}"><span>${e.label}</span><span class="browse-count">${e.count}</span></a>`).join(``)}</div>`}var d=Array.from({length:12},(e,t)=>{let i=t+1;return{href:`/class/${i}/`,label:n(`Class ${i}`,`कक्षा ${i}`),count:r.filter(e=>{let[t,n]=s(e);return i>=t&&i<=n}).length}}),f=[`math`,`physics`,`chemistry`,`biology`,`computer-science`].map(e=>({href:`/subject/${e}/`,label:c(e),count:r.filter(t=>t.subject===e).length})),p=[...new Set(r.map(e=>e.topic))].map(t=>({href:`/topic/${t}/`,label:e(`topic.${t}`),count:r.filter(e=>e.topic===t).length})),m=e(`browse.explore`),h=r,g=``,_=o.match(/^\/class\/(\d+)\//),v=o.match(/^\/subject\/(math|physics|chemistry|biology|computer-science)\//),y=o.match(/^\/topic\/([\w-]+)\//);if(_){let e=Number(_[1]);m=n(`Class ${e}`,`कक्षा ${e}`),h=r.filter(t=>{let[n,r]=s(t);return e>=n&&e<=r})}else v?(m=c(v[1]),h=r.filter(e=>e.subject===v[1])):y?(m=e(`topic.${y[1]}`),h=r.filter(e=>e.topic===y[1])):g=`
    <h2 class="browse-h2">${e(`browse.classes`)}</h2>
    ${u(d)}
    <h2 class="browse-h2">${e(`browse.subjects`)}</h2>
    ${u(f)}
    <h2 class="browse-h2">${e(`browse.topics`)}</h2>
    ${u(p)}`;a.innerHTML=`
  <header class="site-header">
    <a class="brand" href="/">
      <img class="brand-owl" src="/owl.svg" alt="" width="30" height="30" />
      <span>Kautuhal</span>
    </a>
    <nav class="top-nav" aria-label="Browse">
      <a href="/">${e(`home.simulations`)}</a>
      <a href="/teachers/">${e(`home.teacherMaterials`)}</a>
    </nav>
  </header>
  <main class="home">
    <section class="hero">
      <p class="eyebrow">${e(`browse.title`)}</p>
      <h1>${m}</h1>
    </section>
    ${g||`<p class="results-count">${h.length} ${n(`simulations`,`सिमुलेशन`)}</p>
       <section class="cards" aria-label="${m}">${h.map(function(n){let r=t()===`hi`?i[n.id]??n.description:n.description;return`
    <a class="card" href="${n.href}">
      <div class="card-thumb ${n.subject}" aria-hidden="true">${l(n.subject)}</div>
      <div class="card-body">
        <div class="chips">
          <span class="chip">${c(n.subject)}</span>
          <span class="chip ghost">${e(`home.grades`)} ${n.grades}</span>
        </div>
        <h2>${e(`title.${n.id}`)}</h2>
        <p>${r}</p>
      </div>
    </a>`}).join(``)}</section>`}
  </main>
  <footer class="site-footer">${e(`home.tagline`)} · ${e(`home.footer`)} · <a href="/teachers/">${e(`home.teacherMaterials`)}</a></footer>
`;