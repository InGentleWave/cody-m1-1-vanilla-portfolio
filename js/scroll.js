// 스크롤 탑 버튼, 연락 버튼, 스크롤 애니메이션
(() => {
  const SCROLL_TOP_THRESHOLD = 300; // px, README에 명시
  const REVEAL_THRESHOLD = 0.2; // IntersectionObserver 임계값, README에 명시

  const scrollTopButton = document.querySelector('#scroll-top');
  const contactShortcut = document.querySelector('#contact-shortcut');
  const contactSection = document.querySelector('#contact');
  const revealTargets = document.querySelectorAll('.reveal');

  const state = {
    isScrollTopVisible: false,
    isContactShortcutVisible: false,
  };

  const render = () => {
    scrollTopButton.classList.toggle('show', state.isScrollTopVisible);
    contactShortcut.classList.toggle('show', state.isContactShortcutVisible);
    // 연락 버튼이 숨은 동안에는 탑 버튼이 그 자리로 내려간다
    scrollTopButton.classList.toggle('lowered', state.isScrollTopVisible && !state.isContactShortcutVisible);
  };

  const setState = (changes) => {
    Object.assign(state, changes);
    render();
  };

  // Contact가 화면 절반까지 올라왔거나 페이지 맨 아래면 Contact에 있다고 본다
  // (세로로 긴 화면에서는 맨 아래에서도 Contact가 절반까지 못 올라올 수 있다)
  const isAtContact = () => {
    const hasReachedContact = contactSection.getBoundingClientRect().top <= window.innerHeight / 2;
    const isPageBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
    return hasReachedContact || isPageBottom;
  };

  // 300px 이상 스크롤하면 버튼 보이기. 연락 버튼은 Contact에 있을 때 숨긴다
  const handleScroll = () => {
    const isScrollTopVisible = window.scrollY >= SCROLL_TOP_THRESHOLD;
    const isContactShortcutVisible = isScrollTopVisible && !isAtContact();
    if (
      isScrollTopVisible !== state.isScrollTopVisible ||
      isContactShortcutVisible !== state.isContactShortcutVisible
    ) {
      setState({ isScrollTopVisible, isContactShortcutVisible });
    }
  };

  window.addEventListener('scroll', handleScroll);

  scrollTopButton.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 화면에 들어오면 보이고, 나가면 다시 숨겨 들어올 때마다 반복한다 (ADR-005)
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-visible', entry.isIntersecting);
      });
    },
    { threshold: REVEAL_THRESHOLD }
  );

  revealTargets.forEach((target) => observer.observe(target));

  handleScroll();
})();
