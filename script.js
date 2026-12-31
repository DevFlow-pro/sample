// Game Hub logic: data, search, filters, sort, theme, modal
const GAMES = [
  { title: 'Новогодний гей', genre: 'Экшен / Паркур', rating: 4.5, tags: ['аркада', 'головоломка'], desc: 'Заборка по новогодней', url: 'https://www.example.com', grad: 'linear-gradient(135deg,#a1c4fd,#c2e9fb)' },
  { title: 'Ночной олимпиад', genre: 'Экшен / Паркур', rating: 4.2, tags: ['спорт'], desc: 'Спортивный аркадный батл', url: 'https://www.example.com', grad: 'linear-gradient(135deg,#84fab0,#8fd3f4)' },
  { title: 'Легенды серебряного куба', genre: 'Стратегия', rating: 4.8, tags: ['стратегия','пошаг'], desc: 'Торговая стратегия в синих', url: 'https://www.example.com', grad: 'linear-gradient(135deg,#fbc2eb,#a6c1ee)' },
  { title: 'Складки', genre: 'Головоломки', rating: 4.9, tags: ['логика'], desc: 'Пазл на складках', url: 'https://www.example.com', grad: 'linear-gradient(135deg,#ffecd2,#fcb69f)' },
  { title: 'Революция блоков', genre: 'Головоломки', rating: 4.4, tags: ['структуры'], desc: 'Сборка блоков в логике', url: 'https://www.example.com', grad: 'linear-gradient(135deg,#d4fc79,#96e6a1)' },
  { title: 'Охота по дому', genre: 'Аркады', rating: 3.9, tags: ['охота'], desc: 'Жёсткая аркада', url: 'https://www.example.com', grad: 'linear-gradient(135deg,#ff9a9e,#fecfef)' },
  { title: 'Три в ряд', genre: 'Головоломки', rating: 4.1, tags: ['порядок'], desc: 'Классика из трёх', url: 'https://www.example.com', grad: 'linear-gradient(135deg,#a1c4fd,#c2e9fb)' },
  { title: 'Космос-удар', genre: 'Экшен / Паркур', rating: 4.6, tags: ['шутеры'], desc: 'Бег и стрельба в космосе', url: 'https://www.example.com', grad: 'linear-gradient(135deg,#667eea,#764ba2)' },
  { title: 'Мини-спорт', genre: 'Аркады', rating: 4.0, tags: ['футбол'], desc: 'Короткие матчи в браузере', url: 'https://www.example.com', grad: 'linear-gradient(135deg,#ffecd2,#fcb69f)' },
  { title: 'Проблема 42', genre: 'Игры на умах', rating: 4.7, tags: ['головоломка'], desc: 'Найди ответ на вопрос', url: 'https://www.example.com', grad: 'linear-gradient(135deg,#fa709a,#fee140)' },
];

const GENRES = ['Все', ...[...new Set(GAMES.map(g => g.genre))]];

// ---- State
let query = '';
let genre = 'Все';
let sort = 'popular';

// ---- DOM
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

// ---- Theme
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

// ---- Filters UI
function buildFilters() {
  filtersWrapper.innerHTML = '';
  GENRES.forEach(g => {
    const btn = document.createElement('button');
    btn.className = 'filter-btn' + (genre === g ? ' active' : '');
    btn.textContent = g;
    btn.addEventListener('click', () => {
      genre = g;
      setActiveFilters();
      render();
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

// ---- Render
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
    return b.rating - a.rating; // popular ≈ rating
  });
}

function tagHtml(tag) {
  const s = escapeHtml(tag);
  const span = document.createElement('span');
  span.className = 'tag';
  span.textContent = '#' + s;
  return span;
}

function buildCard(game) {
  const card = document.createElement('div');
  card.className = 'grid-card';

  const imgWrap = document.createElement('div');
  imgWrap.className = 'card-img-wrap';

  const img = document.createElement('div');
  img.className = 'card-img';
  img.style.background = game.grad;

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

// ---- Modal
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

// start
render();
