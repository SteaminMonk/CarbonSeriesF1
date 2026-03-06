(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))i(a);new MutationObserver(a=>{for(const l of a)if(l.type==="childList")for(const v of l.addedNodes)v.tagName==="LINK"&&v.rel==="modulepreload"&&i(v)}).observe(document,{childList:!0,subtree:!0});function o(a){const l={};return a.integrity&&(l.integrity=a.integrity),a.referrerPolicy&&(l.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?l.credentials="include":a.crossOrigin==="anonymous"?l.credentials="omit":l.credentials="same-origin",l}function i(a){if(a.ep)return;a.ep=!0;const l=o(a);fetch(a.href,l)}})();const D="carbonSeriesF1News",U="https://images.unsplash.com/photo-1504707748692-419802cf939d?auto=format&fit=crop&w=1200&q=80",E=[{id:crypto.randomUUID(),title:"CarbonSeriesF1 Launches Editorial Desk",category:"Paddock",author:"You",sourceUrl:"https://www.formula1.com/",imageUrl:U,body:"Welcome to your editable Formula 1 news wall. Use the editor to add race updates, driver quotes, strategy notes, and weekend previews. Every entry is saved in your browser automatically.",createdAt:new Date().toISOString()}],Y=document.querySelector("#app");Y.innerHTML=`
  <main>
    <header>
      <div>
        <h1>CarbonSeriesF1</h1>
        <p class="tagline">Custom Formula 1 Newsroom + F1 Traffic Game</p>
      </div>
      <nav class="nav">
        <button class="btn" id="showNewsBtn">News Interface</button>
        <button class="btn alt" id="showGameBtn">Play F1 Traffic</button>
      </nav>
    </header>

    <section id="newsView">
      <article class="hero">
        <h2>Editable Dynamic News Page</h2>
        <p>Create and edit your own Formula 1 news page. Add posts, update them anytime, and keep your own running feed.</p>
      </article>

      <div class="grid news-layout">
        <form class="card" id="newsForm">
          <h3 id="formHeading">Create News Entry</h3>
          <label>Headline
            <input id="title" required maxlength="110" placeholder="e.g. Bahrain GP strategy breakdown" />
          </label>
          <label>Category
            <select id="category">
              <option>Race Week</option>
              <option>Qualifying</option>
              <option>Paddock</option>
              <option>Technical</option>
              <option>Transfer News</option>
            </select>
          </label>
          <label>Author
            <input id="author" placeholder="Your name or desk" />
          </label>
          <label>Source URL
            <input id="sourceUrl" placeholder="https://..." />
          </label>
          <label>Image URL
            <input id="imageUrl" placeholder="https://..." />
          </label>
          <label>News Body
            <textarea id="body" required placeholder="Write the full update here..."></textarea>
          </label>
          <div class="form-actions">
            <button class="btn" type="submit" id="saveBtn">Publish Entry</button>
            <button class="btn alt hidden" type="button" id="cancelEditBtn">Cancel Edit</button>
            <button class="btn alt" type="button" id="clearAllBtn">Clear All News</button>
          </div>
          <p class="footer-note">Tip: this is dynamic and editable. Everything saves to browser storage.</p>
        </form>

        <section class="card">
          <h3>Published News Page</h3>
          <div id="newsFeed" class="news-feed"></div>
        </section>
      </div>
    </section>

    <section id="gameView" class="hidden">
      <article class="hero">
        <h2>F1 Traffic Game</h2>
        <p>Avoid incoming F1 cars, survive as long as possible, and beat your score.</p>
      </article>
      <div class="card game-wrap">
        <div class="meta">
          <span class="pill">Score: <strong id="score">0</strong></span>
          <span class="pill">Best: <strong id="best">0</strong></span>
          <span class="pill">Controls: <kbd>←</kbd> <kbd>→</kbd> or <kbd>A</kbd> <kbd>D</kbd></span>
        </div>
        <canvas id="game" width="450" height="650" aria-label="F1 traffic game"></canvas>
        <div class="form-actions">
          <button class="btn" id="startGameBtn">Start Game</button>
          <button class="btn alt" id="restartGameBtn">Restart</button>
        </div>
      </div>
    </section>
  </main>
`;const R=document.getElementById("newsView"),P=document.getElementById("gameView"),L=document.getElementById("showNewsBtn"),S=document.getElementById("showGameBtn");L.addEventListener("click",()=>{R.classList.remove("hidden"),P.classList.add("hidden"),L.classList.remove("alt"),S.classList.add("alt")});S.addEventListener("click",()=>{P.classList.remove("hidden"),R.classList.add("hidden"),S.classList.remove("alt"),L.classList.add("alt")});const M=document.getElementById("newsForm"),O=document.getElementById("formHeading"),F=document.getElementById("cancelEditBtn"),_=document.getElementById("clearAllBtn"),I=document.getElementById("newsFeed"),d={title:document.getElementById("title"),category:document.getElementById("category"),author:document.getElementById("author"),sourceUrl:document.getElementById("sourceUrl"),imageUrl:document.getElementById("imageUrl"),body:document.getElementById("body")};let m=null,c=J();b();M.addEventListener("submit",e=>{e.preventDefault();const t={id:m??crypto.randomUUID(),title:d.title.value.trim(),category:d.category.value,author:d.author.value.trim()||"CarbonSeriesF1 Desk",sourceUrl:d.sourceUrl.value.trim(),imageUrl:d.imageUrl.value.trim()||U,body:d.body.value.trim(),createdAt:m?c.find(o=>o.id===m)?.createdAt??new Date().toISOString():new Date().toISOString()};!t.title||!t.body||(m?c=c.map(o=>o.id===m?t:o):c.unshift(t),N(),C(),b())});F.addEventListener("click",()=>C());_.addEventListener("click",()=>{confirm("Delete all saved news entries?")&&(c=[],N(),b(),C())});function J(){try{const e=localStorage.getItem(D);if(!e)return E;const t=JSON.parse(e);return Array.isArray(t)&&t.length?t:E}catch{return E}}function N(){localStorage.setItem(D,JSON.stringify(c))}function C(){m=null,O.textContent="Create News Entry",F.classList.add("hidden"),M.reset()}function b(){if(!c.length){I.innerHTML='<p class="tagline">No news yet. Add your first Formula 1 story from the editor.</p>';return}I.innerHTML=c.sort((e,t)=>new Date(t.createdAt)-new Date(e.createdAt)).map(e=>{const t=e.sourceUrl?`<a href="${B(e.sourceUrl)}" target="_blank" rel="noreferrer">Source</a>`:"";return`
      <article class="article">
        <img src="${B(e.imageUrl||U)}" alt="${B(e.title)}" />
        <div class="article-body">
          <div class="meta">
            <span class="pill">${h(e.category)}</span>
            <span>${new Date(e.createdAt).toLocaleString()}</span>
            <span>By ${h(e.author)}</span>
            ${t}
          </div>
          <h3>${h(e.title)}</h3>
          <p>${h(e.body)}</p>
          <div class="article-actions">
            <button class="btn alt" data-edit="${e.id}">Edit</button>
            <button class="btn alt" data-delete="${e.id}">Delete</button>
          </div>
        </div>
      </article>`}).join("")}I.addEventListener("click",e=>{const t=e.target;if(!(t instanceof HTMLElement))return;const o=t.dataset.edit,i=t.dataset.delete;if(o){const a=c.find(l=>l.id===o);if(!a)return;m=a.id,O.textContent="Edit News Entry",F.classList.remove("hidden"),d.title.value=a.title,d.category.value=a.category,d.author.value=a.author,d.sourceUrl.value=a.sourceUrl,d.imageUrl.value=a.imageUrl,d.body.value=a.body,window.scrollTo({top:0,behavior:"smooth"})}i&&(c=c.filter(a=>a.id!==i),N(),b())});function h(e){return String(e).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function B(e){return h(e)}const r=document.getElementById("game"),n=r.getContext("2d"),x=document.getElementById("score"),$=document.getElementById("best"),K=document.getElementById("startGameBtn"),j=document.getElementById("restartGameBtn"),f=[85,225,365],s={lane:1,y:555,width:60,height:105},u=[];let g=0,p=Number(localStorage.getItem("carbonSeriesF1Best")||0),w=!1,A=null,y=0,G=4.8;$.textContent=String(p);function H(){s.lane=1,u.length=0,g=0,y=0,G=4.8,x.textContent="0",k()}function q(){w||(w=!0,W())}function V(){w=!1,A&&cancelAnimationFrame(A)}K.addEventListener("click",q);j.addEventListener("click",()=>{V(),H(),q()});window.addEventListener("keydown",e=>{(e.key==="ArrowLeft"||e.key.toLowerCase()==="a")&&(s.lane=Math.max(0,s.lane-1)),(e.key==="ArrowRight"||e.key.toLowerCase()==="d")&&(s.lane=Math.min(f.length-1,s.lane+1))});function W(){if(w){y+=1,y>38&&(Q(),y=0);for(const e of u)e.y+=e.speed;for(;u.length&&u[0].y>r.height+130;)u.shift(),g+=10,G+=.045,x.textContent=String(g);if(z()){V(),g>p&&(p=g,localStorage.setItem("carbonSeriesF1Best",String(p)),$.textContent=String(p)),k("Crashed! Press Restart");return}k(),A=requestAnimationFrame(W)}}function Q(){const e=Math.floor(Math.random()*f.length),t=["#00c2ff","#f8f404","#fff","#ff2d55"][Math.floor(Math.random()*4)];u.push({lane:e,y:-120,width:60,height:105,speed:G+Math.random()*1.2,color:t})}function z(){const e=f[s.lane]-s.width/2,t=s.y;return u.some(o=>{const i=f[o.lane]-o.width/2,a=o.y;return e<i+o.width&&e+s.width>i&&t<a+o.height&&t+s.height>a})}function X(){n.fillStyle="#1a1f2d",n.fillRect(0,0,r.width,r.height),n.strokeStyle="#303a50",n.lineWidth=8,n.strokeRect(32,0,r.width-64,r.height),n.strokeStyle="#d7dde8",n.lineWidth=4,n.setLineDash([20,18]),n.beginPath(),n.moveTo(r.width/3,0),n.lineTo(r.width/3,r.height),n.moveTo(r.width/3*2,0),n.lineTo(r.width/3*2,r.height),n.stroke(),n.setLineDash([])}function T(e,t,o,i,a,l="#131313"){n.fillStyle=a,n.fillRect(e,t+26,o,i-30),n.fillStyle=l,n.fillRect(e+o*.18,t,o*.64,24),n.fillStyle="#06080d",n.fillRect(e+3,t+32,10,16),n.fillRect(e+o-13,t+32,10,16),n.fillRect(e+3,t+i-20,10,16),n.fillRect(e+o-13,t+i-20,10,16),n.fillStyle="#d6dde8",n.fillRect(e+o*.42,t+10,o*.16,12)}function k(e=""){X();for(const t of u)T(f[t.lane]-t.width/2,t.y,t.width,t.height,t.color);T(f[s.lane]-s.width/2,s.y,s.width,s.height,"#ed1b24","#f7f7f7"),e&&(n.fillStyle="rgba(0,0,0,0.6)",n.fillRect(45,r.height/2-38,r.width-90,76),n.fillStyle="#fff",n.font="600 24px Oswald",n.textAlign="center",n.fillText(e,r.width/2,r.height/2+8))}H();
