const tools = [
  { name: 'NovaWrite', category: 'Writing', useCase: 'Blogs, briefs, marketing copy', trend: 'Hot', rating: '4.9' },
  { name: 'PixelPilot', category: 'Design', useCase: 'Mockups, visuals, brand kits', trend: 'Trending', rating: '4.8' },
  { name: 'CodeWhiz', category: 'Coding', useCase: 'Refactors, tests, snippets', trend: 'Hot', rating: '4.9' },
  { name: 'InsightIQ', category: 'Research', useCase: 'Summaries, reports, analysis', trend: 'Trending', rating: '4.7' },
  { name: 'FlowPilot', category: 'Productivity', useCase: 'Tasks, planning, automate work', trend: 'New', rating: '4.6' },
  { name: 'VoiceCraft', category: 'Audio', useCase: 'Voiceovers, podcasts, narration', trend: 'Trending', rating: '4.8' },
];

const categories = ['All', ...new Set(tools.map((tool) => tool.category))];

const state = {
  query: '',
  category: 'All',
  favorites: JSON.parse(localStorage.getItem('ai-tools-favorites') || '[]'),
};

const searchInput = document.getElementById('searchInput');
const categoryChips = document.getElementById('categoryChips');
const toolGrid = document.getElementById('toolGrid');
const resultsHeading = document.getElementById('resultsHeading');
const resultsMeta = document.getElementById('resultsMeta');
const favoritesList = document.getElementById('favoritesList');
const favoritesSummary = document.getElementById('favoritesSummary');
const trendingList = document.getElementById('trendingList');
const clearFilters = document.getElementById('clearFilters');

function saveFavorites() {
  localStorage.setItem('ai-tools-favorites', JSON.stringify(state.favorites));
}

function getFilteredTools() {
  const query = state.query.trim().toLowerCase();

  return tools.filter((tool) => {
    const matchesCategory = state.category === 'All' || tool.category === state.category;
    const haystack = `${tool.name} ${tool.category} ${tool.useCase}`.toLowerCase();
    const matchesQuery = !query || haystack.includes(query);
    return matchesCategory && matchesQuery;
  });
}

function renderCategories() {
  categoryChips.innerHTML = '';
  categories.forEach((category) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `chip ${state.category === category ? 'active' : ''}`;
    button.textContent = category;
    button.addEventListener('click', () => {
      state.category = category;
      render();
    });
    categoryChips.appendChild(button);
  });
}

function renderFavorites() {
  if (state.favorites.length === 0) {
    favoritesSummary.textContent = 'No favorites saved yet. Tap the heart on any card to save it here.';
    favoritesList.innerHTML = '<li>No saved tools</li>';
    return;
  }

  favoritesSummary.textContent = `${state.favorites.length} saved tools ready to revisit.`;
  favoritesList.innerHTML = state.favorites
    .map((name) => `<li><span>${name}</span><strong>★</strong></li>`)
    .join('');
}

function renderTrending() {
  const top = [...tools].sort((a, b) => b.rating.localeCompare(a.rating)).slice(0, 4);
  trendingList.innerHTML = top
    .map((tool) => `<li><span>${tool.name}</span><span class="trend-pill">${tool.trend}</span></li>`)
    .join('');
}

function renderTools() {
  const filtered = getFilteredTools();
  resultsHeading.textContent = state.category === 'All' ? 'All tools' : `${state.category} tools`;
  resultsMeta.textContent = `${filtered.length} result${filtered.length === 1 ? '' : 's'} found`;

  if (filtered.length === 0) {
    toolGrid.innerHTML = '<article class="card"><h3>No tools match your search</h3><p>Try another keyword or category.</p></article>';
    return;
  }

  toolGrid.innerHTML = filtered
    .map((tool) => {
      const isFavorite = state.favorites.includes(tool.name);
      return `
        <article class="tool-card">
          <div class="tool-card-header">
            <div>
              <p class="card-kicker">${tool.category}</p>
              <h3>${tool.name}</h3>
            </div>
            <button class="favorite-btn ${isFavorite ? 'active' : ''}" data-name="${tool.name}" aria-label="Toggle favorite for ${tool.name}" type="button">♡</button>
          </div>
          <p>${tool.useCase}</p>
          <div class="tool-meta">
            <span class="tool-tag">⭐ ${tool.rating}</span>
            <span class="tool-tag">${tool.trend}</span>
          </div>
          <div class="tool-actions">
            <span class="muted">Fast loading • Responsive</span>
            <button class="ghost-button" type="button">View details</button>
          </div>
        </article>
      `;
    })
    .join('');
}

function render() {
  renderCategories();
  renderFavorites();
  renderTrending();
  renderTools();
}

searchInput.addEventListener('input', (event) => {
  state.query = event.target.value;
  renderTools();
});

clearFilters.addEventListener('click', () => {
  state.query = '';
  state.category = 'All';
  searchInput.value = '';
  render();
});

toolGrid.addEventListener('click', (event) => {
  const button = event.target.closest('[data-name]');
  if (!button) return;

  const name = button.getAttribute('data-name');
  if (state.favorites.includes(name)) {
    state.favorites = state.favorites.filter((item) => item !== name);
  } else {
    state.favorites = [...state.favorites, name];
  }

  saveFavorites();
  render();
});

render();
