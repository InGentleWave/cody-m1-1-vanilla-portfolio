// 보너스: Hero 인사말 타이핑 효과
(() => {
  const TYPING_DELAY = 90; // 한 글자당 ms

  const title = document.querySelector('#typing-text');
  const fullText = title.dataset.text;
  let index = 0;

  const typeNext = () => {
    index += 1;
    title.textContent = fullText.slice(0, index);
    if (index < fullText.length) {
      setTimeout(typeNext, TYPING_DELAY);
    } else {
      title.classList.remove('typing');
    }
  };

  title.textContent = '';
  title.classList.add('typing');
  setTimeout(typeNext, TYPING_DELAY);
})();
