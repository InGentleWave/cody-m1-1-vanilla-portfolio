// 다크 모드: 토글 클릭 → 테마 상태 변경 → 전체 화면 스타일 변경
(() => {
  const STORAGE_KEY = 'theme';
  const root = document.documentElement;
  const toggleButton = document.querySelector('#theme-toggle');
  const toggleIcon = toggleButton.querySelector('.theme-toggle-icon');

  // 처음 테마: 저장값이 있으면 저장값, 없으면 시스템 설정 (ADR-004)
  const getInitialTheme = () => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  };

  const state = {
    theme: getInitialTheme(),
  };

  // state를 보고 화면을 바꾼다
  const render = () => {
    const isDark = state.theme === 'dark';
    root.dataset.theme = state.theme;
    toggleIcon.textContent = isDark ? '☀️' : '🌙';
    toggleButton.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');
  };

  const setState = (changes) => {
    Object.assign(state, changes);
    render();
  };

  toggleButton.addEventListener('click', () => {
    const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
    // 사용자가 직접 고른 값만 저장한다
    localStorage.setItem(STORAGE_KEY, nextTheme);
    setState({ theme: nextTheme });
  });

  render();
})();
