import './style.css';

const STORAGE_KEY = 'carbonSeriesF1News';
const DEFAULT_IMAGE =
  'https://images.unsplash.com/photo-1504707748692-419802cf939d?auto=format&fit=crop&w=1200&q=80';

const seedNews = [
  {
    id: crypto.randomUUID(),
    title: 'CarbonSeriesF1 Launches Editorial Desk',
    category: 'Paddock',
    author: 'You',
    sourceUrl: 'https://www.formula1.com/',
    imageUrl: DEFAULT_IMAGE,
    body:
      'Welcome to your editable Formula 1 news wall. Use the editor to add race updates, driver quotes, strategy notes, and weekend previews. Every entry is saved in your browser automatically.',
    createdAt: new Date().toISOString()
  }
];

const app = document.querySelector('#app');
app.innerHTML = `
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
`;

const newsView = document.getElementById('newsView');
const gameView = document.getElementById('gameView');
const showNewsBtn = document.getElementById('showNewsBtn');
const showGameBtn = document.getElementById('showGameBtn');

showNewsBtn.addEventListener('click', () => {
  newsView.classList.remove('hidden');
  gameView.classList.add('hidden');
  showNewsBtn.classList.remove('alt');
  showGameBtn.classList.add('alt');
});

showGameBtn.addEventListener('click', () => {
  gameView.classList.remove('hidden');
  newsView.classList.add('hidden');
  showGameBtn.classList.remove('alt');
  showNewsBtn.classList.add('alt');
});

const newsForm = document.getElementById('newsForm');
const formHeading = document.getElementById('formHeading');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const newsFeed = document.getElementById('newsFeed');
const fields = {
  title: document.getElementById('title'),
  category: document.getElementById('category'),
  author: document.getElementById('author'),
  sourceUrl: document.getElementById('sourceUrl'),
  imageUrl: document.getElementById('imageUrl'),
  body: document.getElementById('body')
};

let editingId = null;
let newsItems = loadNews();
renderNews();

newsForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const payload = {
    id: editingId ?? crypto.randomUUID(),
    title: fields.title.value.trim(),
    category: fields.category.value,
    author: fields.author.value.trim() || 'CarbonSeriesF1 Desk',
    sourceUrl: fields.sourceUrl.value.trim(),
    imageUrl: fields.imageUrl.value.trim() || DEFAULT_IMAGE,
    body: fields.body.value.trim(),
    createdAt: editingId
      ? newsItems.find((item) => item.id === editingId)?.createdAt ?? new Date().toISOString()
      : new Date().toISOString()
  };

  if (!payload.title || !payload.body) {
    return;
  }

  if (editingId) {
    newsItems = newsItems.map((item) => (item.id === editingId ? payload : item));
  } else {
    newsItems.unshift(payload);
  }

  persistNews();
  resetForm();
  renderNews();
});

cancelEditBtn.addEventListener('click', () => resetForm());

clearAllBtn.addEventListener('click', () => {
  if (!confirm('Delete all saved news entries?')) {
    return;
  }
  newsItems = [];
  persistNews();
  renderNews();
  resetForm();
});

function loadNews() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedNews;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : seedNews;
  } catch {
    return seedNews;
  }
}

function persistNews() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newsItems));
}

function resetForm() {
  editingId = null;
  formHeading.textContent = 'Create News Entry';
  cancelEditBtn.classList.add('hidden');
  newsForm.reset();
}

function renderNews() {
  if (!newsItems.length) {
    newsFeed.innerHTML = `<p class="tagline">No news yet. Add your first Formula 1 story from the editor.</p>`;
    return;
  }

  newsFeed.innerHTML = newsItems
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((item) => {
      const sourceLink = item.sourceUrl
        ? `<a href="${escapeAttr(item.sourceUrl)}" target="_blank" rel="noreferrer">Source</a>`
        : '';
      return `
      <article class="article">
        <img src="${escapeAttr(item.imageUrl || DEFAULT_IMAGE)}" alt="${escapeAttr(item.title)}" />
        <div class="article-body">
          <div class="meta">
            <span class="pill">${escapeHtml(item.category)}</span>
            <span>${new Date(item.createdAt).toLocaleString()}</span>
            <span>By ${escapeHtml(item.author)}</span>
            ${sourceLink}
          </div>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.body)}</p>
          <div class="article-actions">
            <button class="btn alt" data-edit="${item.id}">Edit</button>
            <button class="btn alt" data-delete="${item.id}">Delete</button>
          </div>
        </div>
      </article>`;
    })
    .join('');
}

newsFeed.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;

  const editId = target.dataset.edit;
  const deleteId = target.dataset.delete;

  if (editId) {
    const item = newsItems.find((entry) => entry.id === editId);
    if (!item) return;

    editingId = item.id;
    formHeading.textContent = 'Edit News Entry';
    cancelEditBtn.classList.remove('hidden');
    fields.title.value = item.title;
    fields.category.value = item.category;
    fields.author.value = item.author;
    fields.sourceUrl.value = item.sourceUrl;
    fields.imageUrl.value = item.imageUrl;
    fields.body.value = item.body;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (deleteId) {
    newsItems = newsItems.filter((entry) => entry.id !== deleteId);
    persistNews();
    renderNews();
  }
});

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeAttr(value) {
  return escapeHtml(value);
}

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const startGameBtn = document.getElementById('startGameBtn');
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
  player.lane = 1;
  enemies.length = 0;
  score = 0;
  spawnTimer = 0;
  speed = 4.8;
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
restartGameBtn.addEventListener('click', () => {
  stopGame();
  resetGame();
  startGame();
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') {
    player.lane = Math.max(0, player.lane - 1);
  }
  if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') {
    player.lane = Math.min(lanes.length - 1, player.lane + 1);
  }
});

function gameLoop() {
  if (!running) return;

  spawnTimer += 1;
  if (spawnTimer > 38) {
    spawnEnemy();
    spawnTimer = 0;
  }

  for (const enemy of enemies) {
    enemy.y += enemy.speed;
  }

  while (enemies.length && enemies[0].y > canvas.height + 130) {
    enemies.shift();
    score += 10;
    speed += 0.045;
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
  const lane = Math.floor(Math.random() * lanes.length);
  const color = ['#00c2ff', '#f8f404', '#fff', '#ff2d55'][Math.floor(Math.random() * 4)];
  enemies.push({
    lane,
    y: -120,
    width: 60,
    height: 105,
    speed: speed + Math.random() * 1.2,
    color
  });
}

function detectCollision() {
  const px = lanes[player.lane] - player.width / 2;
  const py = player.y;

  return enemies.some((enemy) => {
    const ex = lanes[enemy.lane] - enemy.width / 2;
    const ey = enemy.y;
    return px < ex + enemy.width && px + player.width > ex && py < ey + enemy.height && py + player.height > ey;
  });
}

function drawRoad() {
  ctx.fillStyle = '#1a1f2d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#303a50';
  ctx.lineWidth = 8;
  ctx.strokeRect(32, 0, canvas.width - 64, canvas.height);

  ctx.strokeStyle = '#d7dde8';
  ctx.lineWidth = 4;
  ctx.setLineDash([20, 18]);
  ctx.beginPath();
  ctx.moveTo(canvas.width / 3, 0);
  ctx.lineTo(canvas.width / 3, canvas.height);
  ctx.moveTo((canvas.width / 3) * 2, 0);
  ctx.lineTo((canvas.width / 3) * 2, canvas.height);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawCar(x, y, width, height, color, accent = '#131313') {
  ctx.fillStyle = color;
  ctx.fillRect(x, y + 26, width, height - 30);

  ctx.fillStyle = accent;
  ctx.fillRect(x + width * 0.18, y, width * 0.64, 24);

  ctx.fillStyle = '#06080d';
  ctx.fillRect(x + 3, y + 32, 10, 16);
  ctx.fillRect(x + width - 13, y + 32, 10, 16);
  ctx.fillRect(x + 3, y + height - 20, 10, 16);
  ctx.fillRect(x + width - 13, y + height - 20, 10, 16);

  ctx.fillStyle = '#d6dde8';
  ctx.fillRect(x + width * 0.42, y + 10, width * 0.16, 12);
}

function drawGame(message = '') {
  drawRoad();

  for (const enemy of enemies) {
    drawCar(lanes[enemy.lane] - enemy.width / 2, enemy.y, enemy.width, enemy.height, enemy.color);
  }

  drawCar(lanes[player.lane] - player.width / 2, player.y, player.width, player.height, '#ed1b24', '#f7f7f7');

  if (message) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(45, canvas.height / 2 - 38, canvas.width - 90, 76);
    ctx.fillStyle = '#fff';
    ctx.font = '600 24px Oswald';
    ctx.textAlign = 'center';
    ctx.fillText(message, canvas.width / 2, canvas.height / 2 + 8);
  }
}

resetGame();
