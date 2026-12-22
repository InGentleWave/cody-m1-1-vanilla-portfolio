// Projects: GitHub API 호출 → 로딩/성공/에러/빈 상태 변경 → 섹션 렌더링 변경
(() => {
  // per_page 기본값은 30개라서 100(최대)으로 늘린다. 나눠 보기는 받아 온 목록을 화면에서 나눈다
  const API_URL = 'https://api.github.com/users/InGentleWave/repos?sort=updated&per_page=100';
  const PAGE_SIZE = 9; // PC 한 페이지에 보여 줄 카드 수
  // style.css의 @media (min-width: 768px)와 같은 값
  const desktopQuery = window.matchMedia('(min-width: 768px)');
  // const CACHE_KEY = 'github-repos';
  const ALL = '전체';
  const NO_LANGUAGE = '기타';

  const loadingBox = document.querySelector('#project-loading');
  const errorBox = document.querySelector('#project-error');
  const emptyBox = document.querySelector('#project-empty');
  const listBox = document.querySelector('#project-list');
  const filterBox = document.querySelector('#project-filters');
  const pagerBox = document.querySelector('#project-pager');
  const siteHeader = document.querySelector('#site-header');
  const retryButton = document.querySelector('#project-retry');

  const state = {
    status: 'loading', // loading | success | error | empty
    repos: [],
    filter: ALL,
    mode: desktopQuery.matches ? 'pages' : 'more', // pages: PC 번호 페이지 | more: 모바일 더 보기
    page: 1,
    shown: 0, // 모바일에 보이는 카드 수. 0이면 첫 개수를 아직 재지 않은 상태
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

  // 언어 필터를 먼저 적용한 전체 목록
  const getFilteredRepos = () =>
    state.filter === ALL ? state.repos : state.repos.filter((repo) => getLanguage(repo) === state.filter);

  // 화면 높이 ÷ 카드 한 장 높이(간격 포함)를 올림한 값. 그려진 첫 카드로 잰다
  const measureUnit = () => {
    const card = listBox.querySelector('.project-card');
    if (!card) {
      return 1;
    }
    const gap = parseFloat(getComputedStyle(listBox).rowGap) || 0;
    return Math.max(1, Math.ceil(window.innerHeight / (card.offsetHeight + gap)));
  };

  const renderList = () => {
    const repos = getFilteredRepos();
    const visibleRepos =
      state.mode === 'pages'
        ? repos.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE)
        : repos.slice(0, state.shown || 1);
    listBox.innerHTML = visibleRepos.map(createCard).join('');

    // 모바일의 첫 개수는 카드 한 장을 그린 뒤 실제 높이로 잰다
    if (state.mode === 'more' && state.shown === 0) {
      setState({ shown: measureUnit() });
    }
  };

  const renderPager = () => {
    const total = getFilteredRepos().length;
    let html = '';

    if (state.mode === 'pages') {
      const pageCount = Math.ceil(total / PAGE_SIZE);
      if (pageCount > 1) {
        for (let page = 1; page <= pageCount; page += 1) {
          const current = page === state.page ? ' aria-current="page"' : '';
          html += `<button class="pager-button" type="button" data-page="${page}" aria-label="${page}페이지"${current}>${page}</button>`;
        }
      }
    } else if (state.shown < total) {
      html = '<button class="button button-primary" type="button" data-action="more">더 보기</button>';
    }

    pagerBox.innerHTML = html;
    pagerBox.classList.toggle('hidden', state.status !== 'success' || html === '');
  };

  // status에 맞는 영역 하나만 보이게 한다
  const render = () => {
    loadingBox.classList.toggle('hidden', state.status !== 'loading');
    errorBox.classList.toggle('hidden', state.status !== 'error');
    emptyBox.classList.toggle('hidden', state.status !== 'empty');
    listBox.classList.toggle('hidden', state.status !== 'success');
    pagerBox.classList.toggle('hidden', state.status !== 'success');
    filterBox.classList.toggle('hidden', state.status !== 'success');

    if (state.status === 'success') {
      renderFilters();
      renderList();
      renderPager();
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
    // 포크한 저장소는 뺀다 (ADR-011)
    const ownRepos = repos.filter((repo) => !repo.fork);
    if (ownRepos.length === 0) {
      setState({ status: 'empty', repos: [], filter: ALL, page: 1, shown: 0 });
    } else {
      setState({ status: 'success', repos: ownRepos, filter: ALL, page: 1, shown: 0 });
    }
  };

  // 결과를 저장하지 않고 페이지를 열 때마다 호출한다 (ADR-011)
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

  // 재시도 클릭 → API를 새로 호출한다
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
    setState({ filter: button.dataset.language, page: 1, shown: 0 });
  });

  // 번호 / 더 보기 클릭 → 상태 변경 → 목록 변경 (이벤트 위임)
  pagerBox.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) {
      return;
    }

    if (button.dataset.page) {
      const page = Number(button.dataset.page);
      setState({ page });
      // 다시 그려진 버튼으로 포커스를 돌려주고, 목록 위가 가려졌으면 첫 카드로 올린다
      pagerBox.querySelector(`[data-page="${page}"]`)?.focus({ preventScroll: true });
      if (listBox.getBoundingClientRect().top < 0) {
        listBox.firstElementChild?.scrollIntoView({ block: 'start' });
      }
    } else if (button.dataset.action === 'more') {
      // 화면을 돌려 높이가 바뀌었을 수 있어 누를 때마다 다시 잰다 (이미 보인 카드는 그대로)
      const previous = state.shown;
      setState({ shown: previous + measureUnit() });
      // 버튼이 사라져도 포커스가 엉뚱한 곳으로 가지 않게 새로 생긴 첫 카드로 옮긴다
      listBox.children[previous]?.querySelector('a')?.focus({ preventScroll: true });
    }
  });

  // 보이는 첫 카드의 전체 목록 기준 순번 (고정 헤더에 가린 카드는 제외)
  const getFirstVisibleIndex = () => {
    const headerBottom = siteHeader.getBoundingClientRect().bottom;
    const cards = Array.from(listBox.children);
    const index = cards.findIndex((card) => card.getBoundingClientRect().bottom > headerBottom);
    const offset = state.mode === 'pages' ? (state.page - 1) * PAGE_SIZE : 0;
    return offset + Math.max(index, 0);
  };

  // 폭이 바뀌어 방식이 달라져도 보던 카드 위치를 유지한다 (API는 다시 부르지 않는다)
  desktopQuery.addEventListener('change', () => {
    const mode = desktopQuery.matches ? 'pages' : 'more';
    if (mode === state.mode) {
      return;
    }
    if (state.status !== 'success') {
      setState({ mode, page: 1, shown: 0 });
      return;
    }

    const index = getFirstVisibleIndex();
    if (mode === 'more') {
      setState({ mode, shown: 0 }); // 첫 개수를 새 화면 기준으로 잰 뒤
      setState({ shown: Math.max(state.shown, index + 1) }); // 보던 카드까지 보이게 늘린다
      listBox.children[index]?.scrollIntoView({ block: 'start' });
    } else {
      const page = Math.ceil((index + 1) / PAGE_SIZE);
      setState({ mode, page });
      listBox.children[index - (page - 1) * PAGE_SIZE]?.scrollIntoView({ block: 'start' });
    }
  });

  loadRepos();
  // loadRepos({ useCache: true });
})();
