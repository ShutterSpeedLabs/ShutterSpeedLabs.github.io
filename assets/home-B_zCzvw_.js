import{i as e,n as t,t as n}from"./i18n-B8ycxGYw.js";/* empty css               */import{n as r,t as i}from"./registry-CkfDlWN5.js";var a=document.querySelector(`#app`),o={query:``,subject:`all`,cls:0,topic:`all`},s=e=>{let[t,n]=e.grades.split(`–`).map(e=>e.trim()===`K`?0:Number(e));return[t,n??t]},c=t=>e(t===`math`?`home.math`:t===`physics`?`home.physics`:t===`chemistry`?`home.chemistry`:t===`biology`?`home.biology`:`home.computerScience`),l=e=>e===`math`?`∫`:e===`physics`?`⚛`:e===`chemistry`?`pH`:e===`biology`?`🧬`:`{}`,u=[...new Set(r.map(e=>e.topic))];function d(t){if(o.subject!==`all`&&t.subject!==o.subject||o.topic!==`all`&&t.topic!==o.topic)return!1;if(o.cls){let[e,n]=s(t);if(o.cls<e||o.cls>n)return!1}return!(o.query&&![t.title,e(`title.${t.id}`),t.description,i[t.id]??``,c(t.subject),e(`topic.${t.topic}`),t.grades].join(` `).toLowerCase().includes(o.query))}function f(n){let r=t()===`hi`?i[n.id]??n.description:n.description;return`
    <a class="card" href="${n.href}">
      <div class="card-thumb ${n.subject}" aria-hidden="true">${l(n.subject)}</div>
      <div class="card-body">
        <div class="chips">
          <span class="chip">${c(n.subject)}</span>
          <span class="chip ghost">${e(`home.grades`)} ${n.grades}</span>
          <span class="chip ghost">${e(`topic.${n.topic}`)}</span>
        </div>
        <h2>${e(`title.${n.id}`)}</h2>
        <p>${r}</p>
      </div>
    </a>`}a.innerHTML=`
  <header class="site-header">
    <a class="brand" href="/">
      <img class="brand-owl" src="/owl.svg" alt="" width="30" height="30" />
      <span>Kautuhal</span>
    </a>
    <nav class="top-nav" aria-label="Browse">
      <a href="/browse/">${e(`browse.title`)}</a>
      <a href="/teachers/">${e(`home.teacherMaterials`)}</a>
    </nav>
  </header>
  <main class="home">
    <section class="hero">
      <p class="eyebrow">${e(`home.eyebrow`)}</p>
      <h1>${e(`home.title`)}</h1>
      <p class="tagline">${e(`home.tagline`)}</p>
      <p class="lede">${e(`home.lede`)}</p>
    </section>
    <div class="filters">
      <input class="search" id="sim-search" type="search" placeholder="${e(`home.searchPlaceholder`)}" aria-label="${e(`home.searchPlaceholder`)}" />
      <button type="button" class="filter-chip active" data-subject="all">${e(`home.allSubjects`)}</button>
      <button type="button" class="filter-chip" data-subject="math">${e(`home.math`)}</button>
      <button type="button" class="filter-chip" data-subject="physics">${e(`home.physics`)}</button>
      <button type="button" class="filter-chip" data-subject="chemistry">${e(`home.chemistry`)}</button>
      <button type="button" class="filter-chip" data-subject="biology">${e(`home.biology`)}</button>
      <button type="button" class="filter-chip" data-subject="computer-science">${e(`home.computerScience`)}</button>
      <select id="class-filter" aria-label="${e(`home.allClasses`)}">
        <option value="0">${e(`home.allClasses`)}</option>
        ${Array.from({length:12},(e,t)=>{let r=t+1;return`<option value="${r}">${n(`Class ${r}`,`कक्षा ${r}`)}</option>`}).join(``)}
      </select>
      <select id="topic-filter" aria-label="${e(`home.allTopics`)}">
        <option value="all">${e(`home.allTopics`)}</option>
        ${u.map(t=>`<option value="${t}">${e(`topic.${t}`)}</option>`).join(``)}
      </select>
    </div>
    <p class="results-count" id="results-count"></p>
    <section class="cards" id="cards-grid" aria-label="${e(`home.simulations`)}"></section>
  </main>
  <footer class="site-footer">${e(`home.tagline`)} · ${e(`home.footer`)} · <a href="/teachers/">${e(`home.teacherMaterials`)}</a></footer>
`;var p=document.querySelector(`#cards-grid`),m=document.querySelector(`#results-count`);function h(){document.querySelector(`.empty-state`)?.remove();let t=r.filter(d);if(m.textContent=`${t.length} ${n(`simulations`,`सिमुलेशन`)}`,p.innerHTML=t.map(f).join(``)+`
      <div class="card card-soon">
        <div class="card-thumb soon" aria-hidden="true">＋</div>
        <div class="card-body">
          <div class="chips"><span class="chip ghost">${e(`home.comingSoon`)}</span></div>
          <h2>${e(`home.more`)}</h2>
          <p>${e(`home.moreText`)}</p>
        </div>
      </div>`,!t.length){let t=document.createElement(`p`);t.className=`empty-state`,t.textContent=e(`home.noResults`),p.after(t)}}document.querySelector(`#sim-search`).addEventListener(`input`,e=>{o.query=e.target.value.trim().toLowerCase(),h()}),document.querySelector(`#class-filter`).addEventListener(`change`,e=>{o.cls=Number(e.target.value),h()}),document.querySelector(`#topic-filter`).addEventListener(`change`,e=>{o.topic=e.target.value,h()});for(let e of document.querySelectorAll(`.filter-chip`))e.addEventListener(`click`,()=>{document.querySelectorAll(`.filter-chip`).forEach(e=>e.classList.remove(`active`)),e.classList.add(`active`),o.subject=e.dataset.subject,h()});h();