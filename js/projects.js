// Projects: GitHub API 호출 → 로딩/성공/에러/빈 상태 변경 → 섹션 렌더링 변경
(() => {
  const API_URL = 'https://api.github.com/users/InGentleWave/repos?sort=updated';//+'&per_page=6';
  // const CACHE_KEY = 'github-repos';
  const ALL = '전체';
  const NO_LANGUAGE = '기타';

  const loadingBox = document.querySelector('#project-loading');
  const errorBox = document.querySelector('#project-error');
  const emptyBox = document.querySelector('#project-empty');
  const listBox = document.querySelector('#project-list');
  const filterBox = document.querySelector('#project-filters');
  const retryButton = document.querySelector('#project-retry');

  const state = {
    status: 'loading', // loading | success | error | empty
    repos: [],
    filter: ALL,
  };

  // innerHTML에 넣기 전에 특수문자를 바꿔 HTML로 해석되지 않게 한다
  const escapeHTML = (text) =>
    String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const getLanguage = (repo) => repo.language || NO_LANGUAGE;

  const createCard = ({ name, description, html_url: url, stargazers_count: stars, language }) => `
    <article class="project-card">
      <h3 class="project-card-title">
        <a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(name)}</a>
      </h3>
      <p class="project-card-desc">${escapeHTML(description || '설명이 없습니다.')}</p>
      <p class="project-card-meta">
        <span>💻 ${escapeHTML(language || NO_LANGUAGE)}</span>
        <span>⭐ ${stars}</span>
      </p>
    </article>
  `;

  const renderFilters = () => {
    const languages = [ALL, ...new Set(state.repos.map(getLanguage))];
    filterBox.innerHTML = languages
      .map((language) => {
        const isActive = language === state.filter;
        return `<button class="filter-button${isActive ? ' active' : ''}" type="button" data-language="${escapeHTML(language)}" aria-pressed="${isActive}">${escapeHTML(language)}</button>`;
      })
      .join('');
  };

  const renderList = () => {
    const visibleRepos =
      state.filter === ALL ? state.repos : state.repos.filter((repo) => getLanguage(repo) === state.filter);
    listBox.innerHTML = visibleRepos.map(createCard).join('');
  };

  // status에 맞는 영역 하나만 보이게 한다
  const render = () => {
    loadingBox.classList.toggle('hidden', state.status !== 'loading');
    errorBox.classList.toggle('hidden', state.status !== 'error');
    emptyBox.classList.toggle('hidden', state.status !== 'empty');
    listBox.classList.toggle('hidden', state.status !== 'success');
    filterBox.classList.toggle('hidden', state.status !== 'success');

    if (state.status === 'success') {
      renderFilters();
      renderList();
    }
  };

  const setState = (changes) => {
    Object.assign(state, changes);
    render();
  };

  // const readCache = () => {
  //   try {
  //     const cached = sessionStorage.getItem(CACHE_KEY);
  //     return cached ? JSON.parse(cached) : null;
  //   } catch (error) {
  //     return null;
  //   }
  // };

  const applyRepos = (repos) => {
    // 포크한 저장소는 뺀다 (ADR-008)
    const ownRepos = repos.filter((repo) => !repo.fork);
    if (ownRepos.length === 0) {
      setState({ status: 'empty', repos: [], filter: ALL });
    } else {
      setState({ status: 'success', repos: ownRepos, filter: ALL });
    }
  };

  // useCache가 true면 sessionStorage 저장값을 먼저 쓴다 (레이트 리밋 대비)
  const loadRepos = async () => {
  // const loadRepos = async ({ useCache }) => {
    // const cached = useCache ? readCache() : null;
    // if (cached) {
    //   applyRepos(cached);
    //   return;
    // }

    setState({ status: 'loading' });

    try {
      const response = await fetch(API_URL);
      // 403(레이트 리밋) 등 실패 응답도 에러로 처리한다
      if (!response.ok) {
        throw new Error(`GitHub API 응답 오류: ${response.status}`);
      }
      const repos = await response.json();
      // sessionStorage.setItem(CACHE_KEY, JSON.stringify(repos));
      applyRepos(repos);
    } catch (error) {
      console.error(error);
      setState({ status: 'error' });
    }
  };

  // 재시도는 저장값을 무시하고 새로 호출한다
  retryButton.addEventListener('click', () => {
    loadRepos();
    // loadRepos({ useCache: false });
  });

  // 보너스: 언어 필터 클릭 → 필터 상태 변경 → 목록 변경
  filterBox.addEventListener('click', (event) => {
    const button = event.target.closest('.filter-button');
    if (!button) {
      return;
    }
    setState({ filter: button.dataset.language });
  });

  loadRepos();
  // loadRepos({ useCache: true });
})();
