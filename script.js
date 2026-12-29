// Game Hub logic: data, search, filters, sort, theme, modal
// Per-card color accents, 3D tilt, filter glow, staggered entrance

const GAMES = [
  { title: 'Новогодний гей', genre: 'Экшен / Паркур', rating: 4.5, tags: ['аркада', 'головоломка'], desc: 'Заборка по новогодней', url: 'https://www.example.com', accent: '1' },
  { title: 'Ночной олимпиад', genre: 'Экшен / Паркур', rating: 4.2, tags: ['спорт'], desc: 'Спортивный аркадный батл', url: 'https://www.example.com', accent: '2' },
  { title: 'Легенды серебряного куба', genre: 'Стратегия', rating: 4.8, tags: ['стратегия','пошаг'], desc: 'Торговая стратегия в синих', url: 'https://www.example.com', accent: '3' },
  { title: 'Складки', genre: 'Головоломки', rating: 4.9, tags: ['логика'], desc: 'Пазл на складках', url: 'https://www.example.com', accent: '4' },
  { title: 'Революция блоков', genre: 'Головоломки', rating: 4.4, tags: ['структуры'], desc: 'Сборка блоков в логике', url: 'https://www.example.com', accent: '5' },
  { title: 'Охота по дому', genre: 'Аркады', rating: 3.9, tags: ['охота'], desc: 'Жёсткая аркада', url: 'https://www.example.com', accent: '6' },
  { title: 'Три в ряд', genre: 'Головоломки', rating: 4.1, tags: ['порядок'], desc: 'Классика из трёх', url: 'https://www.example.com', accent: '7' },
  { title: 'Космос-удар', genre: 'Экшен / Паркур', rating: 4.6, tags: ['шутеры'], desc: 'Бег и стрельба в космосе', url: 'https://www.example.com', accent: '8' },
  { title: 'Мини-спорт', genre: 'Аркады', rating: 4.0, tags: ['футбол'], desc: 'Короткие матчи в браузере', url: 'https://www.example.com', accent: '1' },
  { title: 'Проблема 42', genre: 'Игры на умах', rating: 4.7, tags: ['головоломка'], desc: 'Найди ответ на вопрос', url: 'https://www.example.com', accent: '2' },
];

// Accent palette mapped 1-8
const ACCENT_PALETTE = {
  1: { color: '#ff6b6b', soft: 'rgba(255,107,107,.08)' },
  2: { color: '#ff8c42', soft: 'rgba(255,140,66,.08)' },
  3: { color: '#4ecdc4', soft: 'rgba(78,205,196,.08)' },
  4: { color: '#ffe66d', soft: 'rgba(255,230,109,.08)' },
  5: { color: '#a855f7', soft: 'rgba(168,85,247,.08)' },
  6: { color: '#276eff', soft: 'rgba(39,110,255,.08)' },
  7: { color: '#7878d3', soft: 'rgba(120,120,211,.08)' },
  8: { color: '#ff6ec7', soft: 'rgba(255,110,199,.08)' },
};

// --- State
let query = '';
let genre = 'Все';
let sort = 'popular';

// --- DOM
const grid = document.getElementById('gamesGrid');
const searchInput = document.getElementById('searchInput');
const filtersWrapper = document.getElementById('filtersWrapper');
const sortSelect = document.getElementById('sortSelect');
const themeToggle = document.getElementById('themeToggle');
const modal = document.getElementById('gameModal');
const gameIframe = document.getElementById('gameIframe');
const modalTitle = document.getElementById('modalTitle');
const modalDesc = document.getElementById('modalDesc');
const backBtn = document.getElementById('backBtn');
const closeBtn = modal.querySelector('.close-btn');

// --- Theme
function applyTheme() {
  const saved = localStorage.getItem('gamenhub-theme');
  if (saved === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    themeToggle.innerHTML = '<span class="sun">☀</span><span class="moon">🌙</span>';
  } else {
    themeToggle.textContent = '🌙';
  }
}
function toggleTheme() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const next = isDark ? 'light' : 'dark';
  if (next === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    themeToggle.innerHTML = '<span class="sun">☀</span><span class="moon">🌙</span>';
  } else {
    document.documentElement.setAttribute('data-theme', 'light');
    themeToggle.textContent = '🌙';
  }
  localStorage.setItem('gamenhub-theme', next);
}
applyTheme();
themeToggle.addEventListener('click', toggleTheme);

// --- Per-card accent CSS injection
function injectAccentStyles() {
  const style = document.createElement('style');
  let css = '';
  for (let i = 1; i <= 8; i++) {
    const p = ACCENT_PALETTE[i];
    css += `
      .grid-card.accent-${i} .card-img-wrap { background: ${p.color}; }
      .grid-card.accent-${i} .card-img-wrap::after { background: radial-gradient(circle at 30% 30%, ${p.soft}, transparent 60%); }
      .grid-card.accent-${i} .play-btn { background: ${p.color}; }
      .grid-card.accent-${i} .tag { color: ${p.color}; background: ${p.soft}; }
      .grid-card.accent-${i} .card-overlay { background: linear-gradient(to top, rgba(0,0,0,.55), transparent 55%); }
    `;
  }
  style.textContent = css;
  document.head.append(style);
}
injectAccentStyles();

// --- Accent color for filter pill
const ACCENT_COLORS = ['#ff6b6b','#ff8c42','#4ecdc4','#ffe66d','#a855f7','#276eff','#7878d3','#ff6ec7'];
let currentAccentIndex = 0;
function setAccentColor() {
  currentAccentIndex = (currentAccentIndex + 1) % ACCENT_COLORS.length;
  const c = ACCENT_COLORS[currentAccentIndex];
  document.documentElement.style.setProperty('--accent', c);
  document.documentElement.style.setProperty('--accent-soft', `rgba(${[...c.match(/\d+/g)].map(Number).slice(0,3).join(',')},.08)`);
}
// Initial + change on filter interaction
setAccentColor();

// --- Filters UI
function buildFilters() {
  filtersWrapper.innerHTML = '';
  const uniqueGenres = [...new Set(GAMES.map(g => g.genre))];
  const allBtn = document.createElement('button');
  allBtn.className = 'filter-btn' + (genre === 'Все' ? ' active' : '');
  allBtn.textContent = 'Все';
  allBtn.addEventListener('click', () => {
    genre = 'Все';
    setActiveFilters();
    render();
    setAccentColor(); // shift accent on filter change
  });
  filtersWrapper.appendChild(allBtn);

  uniqueGenres.forEach(g => {
    const btn = document.createElement('button');
    btn.className = 'filter-btn' + (genre === g ? ' active' : '');
    btn.textContent = g;
    btn.addEventListener('click', () => {
      genre = g;
      setActiveFilters();
      render();
      setAccentColor();
    });
    filtersWrapper.appendChild(btn);
  });
}
function setActiveFilters() {
  filtersWrapper.querySelectorAll('.filter-btn').forEach(b => {
    b.classList.toggle('active', b.textContent === genre);
  });
}
buildFilters();

sortSelect.addEventListener('change', () => { sort = sortSelect.value; render(); });
searchInput.addEventListener('input', () => { query = searchInput.value.trim().toLowerCase(); render(); });

// --- Tag HTML
function tagHtml(tag) {
  const s = escapeHtml(tag);
  const span = document.createElement('span');
  span.className = 'tag';
  span.textContent = '#' + s;
  return span;
}

// --- Build card with per-card accent
function buildCard(game) {
  const card = document.createElement('div');
  card.className = 'grid-card accent-' + game.accent;

  // 3D tilt lerp data attributes
  card.dataset.tiltAngle = '0';

  const imgWrap = document.createElement('div');
  imgWrap.className = 'card-img-wrap';

  const img = document.createElement('div');
  img.className = 'card-img';
  img.style.background = ACCENT_PALETTE[game.accent].color;

  const overlay = document.createElement('div');
  overlay.className = 'card-overlay';

  const info = document.createElement('div');
  info.className = 'card-info';

  const titleEl = document.createElement('div');
  titleEl.className = 'title';
  titleEl.textContent = game.title;

  const genreEl = document.createElement('div');
  genreEl.className = 'genre';
  genreEl.textContent = game.genre;

  const rating = document.createElement('div');
  rating.className = 'rating';
  const star = document.createElement('span');
  star.className = 'star';
  star.textContent = '★';
  rating.appendChild(star);
  const ratingVal = document.createTextNode(game.rating.toFixed(1));
  rating.appendChild(ratingVal);

  info.appendChild(titleEl);
  info.appendChild(genreEl);
  overlay.appendChild(info);
  overlay.appendChild(rating);

  const detail = document.createElement('div');
  detail.className = 'card-detail';
  const p = document.createElement('p');
  p.textContent = game.desc;
  detail.appendChild(p);
  const tagsWrap = document.createElement('div');
  game.tags.forEach(t => tagsWrap.appendChild(tagHtml(t)));
  detail.appendChild(tagsWrap);

  const playBtn = document.createElement('button');
  playBtn.className = 'play-btn';
  playBtn.textContent = 'Играть';
  playBtn.addEventListener('click', () => openGame(game));

  card.appendChild(imgWrap);
  card.appendChild(detail);
  card.appendChild(playBtn);
  imgWrap.appendChild(img);
  imgWrap.appendChild(overlay);

  return card;
}

// --- Render
function filteredGames() {
  return GAMES.filter(g => {
    if (genre !== 'Все' && g.genre !== genre) return false;
    if (query) {
      const hay = (g.title + ' ' + g.desc + ' ' + g.tags.join(' ')).toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  }).sort((a, b) => {
    if (sort === 'title') return a.title.localeCompare(b.title);
    if (sort === 'rating') return b.rating - a.rating;
    return b.rating - a.rating;
  });
}

function render() {
  const games = filteredGames();
  grid.textContent = '';
  if (!games.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = 'Ничего не найдено';
    grid.appendChild(empty);
    return;
  }
  games.forEach(g => grid.appendChild(buildCard(g)));
}

// --- Modal
function openGame(game) {
  modalTitle.textContent = game.title;
  modalDesc.textContent = game.desc;
  gameIframe.src = game.url;
  modal.setAttribute('aria-hidden', 'false');
}
function closeModal() {
  modal.setAttribute('aria-hidden', 'true');
}
backBtn.addEventListener('click', closeModal);
closeBtn.addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') closeModal(); });

// --- 3D Tilt on hover (mouse) + tap response
function initTilt() {
  const cards = document.querySelectorAll('.grid-card');
  if (cards.length === 0) return;

  let mouseX = 0, mouseY = 0;
  let lerpX = 0, lerpY = 0;

  function updateTilt() {
    cards.forEach(card => {
      const angleX = lerpY * 0.3;
      const angleY = lerpX * 0.3;
      card.style.setProperty('--tilt-angle', `${angleX + angleY}deg`);
    });
    requestAnimationFrame(updateTilt);
  }
  updateTilt();

  document.addEventListener('mousemove', e => {
    const w = document.documentElement.clientWidth;
    const h = document.documentElement.clientHeight;
    mouseX = e.clientX / w * 2 - 1;
    mouseY = e.clientY / h * 2 - 1;
    lerpX += (mouseX - lerpX) * 0.1;
    lerpY += (mouseY - lerpY) * 0.1;
  });

  // Tap / touch response - subtle scale bounce
  cards.forEach(card => {
    let startY = 0;
    card.addEventListener('touchstart', e => { startY = e.touch0?.clientY || e.clientY; });
    card.addEventListener('touchend', e => {
      const diff = (e.touch0?.clientY || e.clientY) - startY;
      if (Math.abs(diff) > 30) {
        card.style.transform = diff > 0 ? 'scale(.96) translateY(4px)' : 'scale(1.04) translateY(-4px)';
        setTimeout(() => card.style.transform = '', 180);
      }
    });
  });
}
initTilt();

// --- Staggered entrance
function initStagger() {
  const cards = document.querySelectorAll('.grid-card');
  cards.forEach((card, i) => {
    card.style.animationDelay = `${i * 70}ms`;
  });
}
initStagger();

// --- Start
render();
