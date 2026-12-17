// 스크롤 탑 버튼과 스크롤 애니메이션
(() => {
  const SCROLL_TOP_THRESHOLD = 300; // px, README에 명시
  const REVEAL_THRESHOLD = 0.2; // IntersectionObserver 임계값, README에 명시

  const scrollTopButton = document.querySelector('#scroll-top');
  const revealTargets = document.querySelectorAll('.reveal');

  const state = {
    isScrollTopVisible: false,
  };

  const render = () => {
    scrollTopButton.classList.toggle('show', state.isScrollTopVisible);
  };

  const setState = (changes) => {
    Object.assign(state, changes);
    render();
  };

  // 300px 이상 스크롤하면 버튼 보이기
  const handleScroll = () => {
    const isVisible = window.scrollY >= SCROLL_TOP_THRESHOLD;
    if (isVisible !== state.isScrollTopVisible) {
      setState({ isScrollTopVisible: isVisible });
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
