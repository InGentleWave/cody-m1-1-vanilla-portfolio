// 네비게이션: 햄버거 메뉴, 부드러운 스크롤, 스크롤 시 배경 변경
(() => {
  const NAV_SCROLL_THRESHOLD = 60; // px, README에 명시

  const header = document.querySelector('#site-header');
  const hamburger = document.querySelector('#hamburger');
  const navMenu = document.querySelector('#nav-menu');
  const anchorLinks = document.querySelectorAll('a[href^="#"]');

  const state = {
    isMenuOpen: false,
    isScrolled: false,
  };

  const render = () => {
    navMenu.classList.toggle('active', state.isMenuOpen);
    hamburger.classList.toggle('active', state.isMenuOpen);
    hamburger.setAttribute('aria-expanded', String(state.isMenuOpen));
    hamburger.setAttribute('aria-label', state.isMenuOpen ? '메뉴 닫기' : '메뉴 열기');
    header.classList.toggle('scrolled', state.isScrolled);
  };

  const setState = (changes) => {
    Object.assign(state, changes);
    render();
  };

  // 햄버거 클릭 → 메뉴 열림 상태 뒤집기
  hamburger.addEventListener('click', () => {
    setState({ isMenuOpen: !state.isMenuOpen });
  });

  // 메뉴(앵커) 클릭 → 기본 이동을 막고 부드럽게 스크롤 (ADR-003)
  anchorLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) {
        return;
      }
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
      // 모바일에서 열린 메뉴는 닫는다
      setState({ isMenuOpen: false });
    });
  });

  // 스크롤 60px 이상이면 배경 표시
  const handleScroll = () => {
    const isScrolled = window.scrollY >= NAV_SCROLL_THRESHOLD;
    if (isScrolled !== state.isScrolled) {
      setState({ isScrolled });
    }
  };

  window.addEventListener('scroll', handleScroll);

  handleScroll();
  render();
})();
