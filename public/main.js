// ── Constants ─────────────────────────────────────────────────────────────────
const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1504707748692-419802cf939d?auto=format&fit=crop&w=1200&q=80';

// ── App Shell ─────────────────────────────────────────────────────────────────
document.querySelector('#app').innerHTML = `
<div id="toast"></div>

<!-- Admin login overlay -->
<div class="login-overlay hidden" id="loginOverlay">
  <div class="login-box">
    <h2>Admin Login</h2>
    <label>Password
      <input type="password" id="loginPassword" placeholder="Enter admin password" autocomplete="current-password" />
    </label>
    <div class="form-actions" style="margin-top:1rem">
      <button class="btn" id="loginSubmit">Log In</button>
      <button class="btn alt" id="loginCancel">Cancel</button>
    </div>
    <p class="login-error hidden" id="loginError">Wrong password. Try again.</p>
  </div>
</div>

<main>
  <header>
    <div>
      <h1>CarbonSeriesF1</h1>
      <p class="tagline">Formula 1 News &amp; F1 Traffic Game</p>
    </div>
    <nav class="nav">
      <button class="btn" id="showNewsBtn">News</button>
      <button class="btn alt" id="showGameBtn">Play F1 Traffic</button>
      <button class="btn alt admin-btn" id="adminToggle">Admin</button>
    </nav>
  </header>

  <!-- ── PUBLIC NEWS VIEW ── -->
  <section id="newsView">
    <article class="hero">
      <h2>Latest Formula 1 News</h2>
      <p>Live Formula 1 coverage, race reports, and paddock updates from the CarbonSeriesF1 desk.</p>
    </article>
    <div id="publicFeed" class="news-feed"><div class="spinner"></div></div>
  </section>

  <!-- ── ADMIN NEWS EDITOR ── -->
  <section id="adminView" class="hidden">
    <article class="hero">
      <h2>Admin — News Editor</h2>
      <p>Logged in as admin. Posts you publish here are instantly visible to all visitors.</p>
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
          <input id="imageUrl" placeholder="https://... (leave blank for default)" />
        </label>
        <label>News Body
          <textarea id="body" required placeholder="Write the full update here..."></textarea>
        </label>
        <div class="form-actions">
          <button class="btn" type="submit" id="saveBtn">Publish Entry</button>
          <button class="btn alt hidden" type="button" id="cancelEditBtn">Cancel Edit</button>
          <button class="btn alt" type="button" id="clearAllBtn">Clear All Posts</button>
          <button class="btn alt" type="button" id="logoutBtn">Log Out</button>
        </div>
        <p class="footer-note">Posts are saved to the database and visible to everyone.</p>
      </form>

      <section class="card">
        <h3>Published Posts</h3>
        <div id="adminFeed" class="news-feed"><div class="spinner"></div></div>
      </section>
    </div>
  </section>

  <!-- ── GAME VIEW ── -->
  <section id="gameView" class="hidden">
    <article class="hero">
      <h2>F1 Traffic Game</h2>
      <p>Dodge incoming F1 cars. Use <kbd>←</kbd> <kbd>→</kbd> or <kbd>A</kbd> <kbd>D</kbd> to change lanes.</p>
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
`;

// ── Toast ─────────────────────────────────────────────────────────────────────
const toastEl = document.getElementById('toast');
let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
}

// ── Session ───────────────────────────────────────────────────────────────────
let adminToken = sessionStorage.getItem('csf1_admin') || null;

// ── Nav ───────────────────────────────────────────────────────────────────────
const newsView   = document.getElementById('newsView');
const adminView  = document.getElementById('adminView');
const gameView   = document.getElementById('gameView');
const showNewsBtn  = document.getElementById('showNewsBtn');
const showGameBtn  = document.getElementById('showGameBtn');
const adminToggle  = document.getElementById('adminToggle');

function showSection(active) {
  [newsView, adminView, gameView].forEach(s => s.classList.add('hidden'));
  [showNewsBtn, showGameBtn, adminToggle].forEach(b => b.classList.add('alt'));
  active.section.classList.remove('hidden');
  active.btn.classList.remove('alt');
}

showNewsBtn.addEventListener('click', () => {
  showSection({ section: newsView, btn: showNewsBtn });
  loadPublicFeed();
});

showGameBtn.addEventListener('click', () => showSection({ section: gameView, btn: showGameBtn }));

adminToggle.addEventListener('click', () => {
  if (adminToken) {
    showSection({ section: adminView, btn: adminToggle });
    loadAdminFeed();
  } else {
    openLoginOverlay();
  }
});

// ── Login overlay ─────────────────────────────────────────────────────────────
const loginOverlay   = document.getElementById('loginOverlay');
const loginPassword  = document.getElementById('loginPassword');
const loginSubmit    = document.getElementById('loginSubmit');
const loginCancel    = document.getElementById('loginCancel');
const loginError     = document.getElementById('loginError');

function openLoginOverlay() {
  loginOverlay.classList.remove('hidden');
  loginPassword.value = '';
  loginError.classList.add('hidden');
  setTimeout(() => loginPassword.focus(), 50);
}

function closeLoginOverlay() {
  loginOverlay.classList.add('hidden');
}

loginCancel.addEventListener('click', closeLoginOverlay);

loginSubmit.addEventListener('click', attemptLogin);
loginPassword.addEventListener('keydown', e => { if (e.key === 'Enter') attemptLogin(); });

async function attemptLogin() {
  const pw = loginPassword.value.trim();
  if (!pw) return;
  // Test the password against the server
  const res = await fetch('/api/posts', { headers: { 'x-admin-token': pw } });
  // We verify by trying a write with HEAD trick — simpler: just post a test call
  const testRes = await fetch('/api/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-admin-token': pw },
    body: JSON.stringify({ __test: true })
  });
  if (testRes.status !== 400 && testRes.status !== 200) {
    // 401 means wrong password
    loginError.classList.remove('hidden');
    return;
  }
  // 400 = missing fields (correct password, rejected body) → password is right
  // 200 = shouldn't happen with dummy body but still fine
  adminToken = pw;
  sessionStorage.setItem('csf1_admin', pw);
  closeLoginOverlay();
  showSection({ section: adminView, btn: adminToggle });
  loadAdminFeed();
  showToast('Logged in as admin');
}

// ── API helpers ───────────────────────────────────────────────────────────────
async function apiGet(path) {
  const res = await fetch(path);
  return res.json();
}

async function apiPost(path, body) {
  return fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-admin-token': adminToken },
    body: JSON.stringify(body)
  });
}

async function apiPut(path, body) {
  return fetch(path, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'x-admin-token': adminToken },
    body: JSON.stringify(body)
  });
}

async function apiDelete(path) {
  return fetch(path, {
    method: 'DELETE',
    headers: { 'x-admin-token': adminToken }
  });
}

// ── Render helpers ────────────────────────────────────────────────────────────
function escapeHtml(v) {
  return String(v ?? '')
    .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
    .replaceAll('"','&quot;').replaceAll("'","&#39;");
}

function renderArticle(item, showActions = false) {
  const sourceLink = item.sourceUrl
    ? `<a href="${escapeHtml(item.sourceUrl)}" target="_blank" rel="noreferrer">Source ↗</a>` : '';
  const actions = showActions
    ? `<div class="article-actions">
         <button class="btn alt" data-edit="${item.id}">Edit</button>
         <button class="btn alt" data-delete="${item.id}">Delete</button>
       </div>` : '';
  return `
    <article class="article">
      <img src="${escapeHtml(item.imageUrl || DEFAULT_IMAGE)}" alt="${escapeHtml(item.title)}" loading="lazy" />
      <div class="article-body">
        <div class="meta">
          <span class="pill">${escapeHtml(item.category)}</span>
          <span>${new Date(item.createdAt).toLocaleString()}</span>
          <span>By ${escapeHtml(item.author)}</span>
          ${sourceLink}
        </div>
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.body)}</p>
        ${actions}
      </div>
    </article>`;
}

// ── Public feed ───────────────────────────────────────────────────────────────
const publicFeed = document.getElementById('publicFeed');

async function loadPublicFeed() {
  publicFeed.innerHTML = '<div class="spinner"></div>';
  const posts = await apiGet('/api/posts');
  if (!posts.length) {
    publicFeed.innerHTML = '<p class="tagline">No news yet. Check back soon.</p>';
    return;
  }
  publicFeed.innerHTML = posts.map(p => renderArticle(p, false)).join('');
}

// ── Admin feed ────────────────────────────────────────────────────────────────
const adminFeed = document.getElementById('adminFeed');

async function loadAdminFeed() {
  adminFeed.innerHTML = '<div class="spinner"></div>';
  const posts = await apiGet('/api/posts');
  if (!posts.length) {
    adminFeed.innerHTML = '<p class="tagline">No posts yet. Create your first entry.</p>';
    return;
  }
  adminFeed.innerHTML = posts.map(p => renderArticle(p, true)).join('');
}

// ── News form ─────────────────────────────────────────────────────────────────
const newsForm     = document.getElementById('newsForm');
const formHeading  = document.getElementById('formHeading');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const clearAllBtn  = document.getElementById('clearAllBtn');
const logoutBtn    = document.getElementById('logoutBtn');
const fields = {
  title:     document.getElementById('title'),
  category:  document.getElementById('category'),
  author:    document.getElementById('author'),
  sourceUrl: document.getElementById('sourceUrl'),
  imageUrl:  document.getElementById('imageUrl'),
  body:      document.getElementById('body')
};

let editingId = null;

newsForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    title:     fields.title.value.trim(),
    category:  fields.category.value,
    author:    fields.author.value.trim() || 'CarbonSeriesF1 Desk',
    sourceUrl: fields.sourceUrl.value.trim(),
    imageUrl:  fields.imageUrl.value.trim(),
    body:      fields.body.value.trim()
  };
  if (!payload.title || !payload.body) return;

  let res;
  if (editingId) {
    res = await apiPut(`/api/posts/${editingId}`, payload);
  } else {
    res = await apiPost('/api/posts', {
      id: crypto.randomUUID(),
      ...payload,
      createdAt: new Date().toISOString()
    });
  }

  if (res.ok) {
    showToast(editingId ? 'Post updated!' : 'Post published!');
    resetForm();
    loadAdminFeed();
    loadPublicFeed();
  } else {
    showToast('Error saving post.');
  }
});

cancelEditBtn.addEventListener('click', resetForm);

clearAllBtn.addEventListener('click', async () => {
  if (!confirm('Delete ALL posts? This cannot be undone.')) return;
  const res = await apiDelete('/api/posts');
  if (res.ok) {
    showToast('All posts deleted.');
    loadAdminFeed();
  }
});

logoutBtn.addEventListener('click', () => {
  adminToken = null;
  sessionStorage.removeItem('csf1_admin');
  showSection({ section: newsView, btn: showNewsBtn });
  loadPublicFeed();
  showToast('Logged out.');
});

adminFeed.addEventListener('click', async (e) => {
  const el = e.target;
  if (!(el instanceof HTMLElement)) return;

  const deleteId = el.dataset.delete;
  const editId   = el.dataset.edit;

  if (deleteId) {
    if (!confirm('Delete this post?')) return;
    const res = await apiDelete(`/api/posts/${deleteId}`);
    if (res.ok) { showToast('Post deleted.'); loadAdminFeed(); }
  }

  if (editId) {
    const posts = await apiGet('/api/posts');
    const item = posts.find(p => p.id === editId);
    if (!item) return;
    editingId = item.id;
    formHeading.textContent = 'Edit News Entry';
    cancelEditBtn.classList.remove('hidden');
    fields.title.value     = item.title;
    fields.category.value  = item.category;
    fields.author.value    = item.author;
    fields.sourceUrl.value = item.sourceUrl;
    fields.imageUrl.value  = item.imageUrl;
    fields.body.value      = item.body;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});

function resetForm() {
  editingId = null;
  formHeading.textContent = 'Create News Entry';
  cancelEditBtn.classList.add('hidden');
  newsForm.reset();
}

// Load public feed on boot
loadPublicFeed();

// ── F1 TRAFFIC GAME ───────────────────────────────────────────────────────────
const canvas   = document.getElementById('game');
const ctx      = canvas.getContext('2d');
const scoreEl  = document.getElementById('score');
const bestEl   = document.getElementById('best');
const startGameBtn   = document.getElementById('startGameBtn');
const restartGameBtn = document.getElementById('restartGameBtn');

const lanes = [85, 225, 365];
const player = { lane: 1, y: 555, width: 60, height: 105 };
const enemies = [];
let score = 0;
let best = Number(localStorage.getItem('carbonSeriesF1Best') || 0);
let running = false;
let loopId = null;
let spawnTimer = 0;
let speed = 4.8;
bestEl.textContent = String(best);

function resetGame() {
  player.lane = 1; enemies.length = 0;
  score = 0; spawnTimer = 0; speed = 4.8;
  scoreEl.textContent = '0';
  drawGame();
}

function startGame() {
  if (running) return;
  running = true;
  gameLoop();
}

function stopGame() {
  running = false;
  if (loopId) cancelAnimationFrame(loopId);
}

startGameBtn.addEventListener('click', startGame);
restartGameBtn.addEventListener('click', () => { stopGame(); resetGame(); startGame(); });

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft'  || e.key.toLowerCase() === 'a')
    player.lane = Math.max(0, player.lane - 1);
  if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd')
    player.lane = Math.min(lanes.length - 1, player.lane + 1);
});

// Touch/swipe support for mobile
let touchStartX = 0;
canvas.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
canvas.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (dx < -30) player.lane = Math.max(0, player.lane - 1);
  if (dx >  30) player.lane = Math.min(lanes.length - 1, player.lane + 1);
}, { passive: true });

function gameLoop() {
  if (!running) return;
  spawnTimer += 1;
  if (spawnTimer > 38) { spawnEnemy(); spawnTimer = 0; }

  for (const e of enemies) e.y += e.speed;
  while (enemies.length && enemies[0].y > canvas.height + 130) {
    enemies.shift(); score += 10; speed += 0.045;
    scoreEl.textContent = String(score);
  }

  if (detectCollision()) {
    stopGame();
    if (score > best) {
      best = score;
      localStorage.setItem('carbonSeriesF1Best', String(best));
      bestEl.textContent = String(best);
    }
    drawGame('Crashed! Press Restart');
    return;
  }

  drawGame();
  loopId = requestAnimationFrame(gameLoop);
}

function spawnEnemy() {
  const lane  = Math.floor(Math.random() * lanes.length);
  const color = ['#00c2ff','#f8f404','#fff','#ff2d55'][Math.floor(Math.random() * 4)];
  enemies.push({ lane, y: -120, width: 60, height: 105, speed: speed + Math.random() * 1.2, color });
}

function detectCollision() {
  const px = lanes[player.lane] - player.width / 2;
  const py = player.y;
  return enemies.some(en => {
    const ex = lanes[en.lane] - en.width / 2;
    return px < ex + en.width && px + player.width > ex && py < en.y + en.height && py + player.height > en.y;
  });
}

function drawRoad() {
  ctx.fillStyle = '#1a1f2d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#303a50'; ctx.lineWidth = 8;
  ctx.strokeRect(32, 0, canvas.width - 64, canvas.height);
  ctx.strokeStyle = '#d7dde8'; ctx.lineWidth = 4; ctx.setLineDash([20, 18]);
  ctx.beginPath();
  ctx.moveTo(canvas.width / 3, 0);      ctx.lineTo(canvas.width / 3, canvas.height);
  ctx.moveTo((canvas.width/3)*2, 0);    ctx.lineTo((canvas.width/3)*2, canvas.height);
  ctx.stroke(); ctx.setLineDash([]);
}

function drawCar(x, y, w, h, color, accent = '#131313') {
  ctx.fillStyle = color;        ctx.fillRect(x, y + 26, w, h - 30);
  ctx.fillStyle = accent;       ctx.fillRect(x + w * 0.18, y, w * 0.64, 24);
  ctx.fillStyle = '#06080d';
  ctx.fillRect(x+3,       y+32,    10, 16);
  ctx.fillRect(x+w-13,    y+32,    10, 16);
  ctx.fillRect(x+3,       y+h-20,  10, 16);
  ctx.fillRect(x+w-13,    y+h-20,  10, 16);
  ctx.fillStyle = '#d6dde8'; ctx.fillRect(x + w*0.42, y+10, w*0.16, 12);
}

function drawGame(msg = '') {
  drawRoad();
  for (const en of enemies) drawCar(lanes[en.lane]-en.width/2, en.y, en.width, en.height, en.color);
  drawCar(lanes[player.lane]-player.width/2, player.y, player.width, player.height, '#ed1b24','#f7f7f7');
  if (msg) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(45, canvas.height/2-38, canvas.width-90, 76);
    ctx.fillStyle = '#fff'; ctx.font = '600 24px Oswald';
    ctx.textAlign = 'center'; ctx.fillText(msg, canvas.width/2, canvas.height/2+8);
  }
}

resetGame();
