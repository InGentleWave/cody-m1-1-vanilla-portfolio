// 보너스: Hero 인사말 타이핑 효과
// 두벌식 키보드로 실제로 치는 것처럼 자모 단위로 보여 준다.
// 예: ㅇ → 아 → 안 → 안ㄴ → 안녀 → 안녕 → 안녕ㅎ → 안녕하 → 안녕핫 → 안녕하세 …
(() => {
  const KEY_DELAY_MIN = 60; // 키 한 번 사이 최소 ms
  const KEY_DELAY_MAX = 100; // 키 한 번 사이 최대 ms
  const PAUSE_AFTER_BREAK = 250; // 공백·문장부호 뒤에 쉬는 ms
  const PAUSE_BEFORE_NEWLINE = 800; // 줄이 바뀌기 직전 커서만 깜박이며 쉬는 ms
  const PAUSE_AFTER_NEWLINE = 800; // 줄이 바뀐 뒤 커서만 깜박이며 쉬는 ms
  const BREAK_CHARS = [' ', ',', '.', '!', '?'];

  // ---------- 한글 음절 분해·조합 ----------
  // 한글 음절은 유니코드에서 '가'(0xAC00)부터 초성 × 588 + 중성 × 28 + 종성 순서로 놓여 있다.
  const SYLLABLE_START = 0xac00;
  const SYLLABLE_END = 0xd7a3;

  // 초성 19자를 화면에 보일 자모로
  const CHO_JAMO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

  // 초성 번호 → 같은 자음의 종성 번호 (0이면 받침이 될 수 없음: ㄸ ㅃ ㅉ)
  const CHO_TO_JONG = [1, 2, 4, 7, 0, 8, 16, 17, 0, 19, 20, 21, 22, 0, 23, 24, 25, 26, 27];

  // 겹모음 번호 → 먼저 치는 모음 번호 (ㅘㅙㅚ ← ㅗ, ㅝㅞㅟ ← ㅜ, ㅢ ← ㅡ)
  const COMPOUND_JUNG = { 9: 8, 10: 8, 11: 8, 14: 13, 15: 13, 16: 13, 19: 18 };

  // 겹받침: [겹받침 번호, 먼저 치는 받침 번호, 뒤에 치는 받침 번호]
  const COMPOUND_JONG = [
    [3, 1, 19], // ㄳ = ㄱ + ㅅ
    [5, 4, 22], // ㄵ = ㄴ + ㅈ
    [6, 4, 27], // ㄶ = ㄴ + ㅎ
    [9, 8, 1], // ㄺ = ㄹ + ㄱ
    [10, 8, 16], // ㄻ = ㄹ + ㅁ
    [11, 8, 17], // ㄼ = ㄹ + ㅂ
    [12, 8, 19], // ㄽ = ㄹ + ㅅ
    [13, 8, 25], // ㄾ = ㄹ + ㅌ
    [14, 8, 26], // ㄿ = ㄹ + ㅍ
    [15, 8, 27], // ㅀ = ㄹ + ㅎ
    [18, 17, 19], // ㅄ = ㅂ + ㅅ
  ];

  const decompose = (char) => {
    const code = char.charCodeAt(0);
    if (char.length !== 1 || code < SYLLABLE_START || code > SYLLABLE_END) {
      return null;
    }
    const offset = code - SYLLABLE_START;
    return {
      cho: Math.floor(offset / 588),
      jung: Math.floor((offset % 588) / 28),
      jong: offset % 28,
    };
  };

  const compose = ({ cho, jung, jong }) => String.fromCharCode(SYLLABLE_START + cho * 588 + jung * 28 + jong);

  const findCompoundJong = (first, second) => {
    const found = COMPOUND_JONG.find(([, a, b]) => a === first && b === second);
    return found ? found[0] : 0;
  };

  const getFirstJong = (jong) => {
    const found = COMPOUND_JONG.find(([compound]) => compound === jong);
    return found ? found[1] : 0;
  };

  // ---------- 화면에 보일 단계 만들기 ----------
  // 다음 글자의 초성을 쳤을 때 직전 글자가 어떻게 보이는지 (실제 키보드의 받침 이동)
  const getChoStep = (prevChar, cho) => {
    const prev = prevChar ? decompose(prevChar) : null;
    if (!prev) {
      return CHO_JAMO[cho];
    }
    if (prev.jong === 0 && CHO_TO_JONG[cho] !== 0) {
      return compose({ ...prev, jong: CHO_TO_JONG[cho] }); // 하 + ㅅ → 핫
    }
    const compoundJong = findCompoundJong(prev.jong, CHO_TO_JONG[cho]);
    if (prev.jong !== 0 && compoundJong !== 0) {
      return compose({ ...prev, jong: compoundJong }); // 갑 + ㅅ → 값
    }
    return prevChar + CHO_JAMO[cho]; // 안 + ㄴ → 안ㄴ
  };

  const buildSteps = (text) => {
    const steps = [];
    let done = '';

    Array.from(text).forEach((char) => {
      const syllable = decompose(char);

      if (!syllable) {
        done += char;
        steps.push(done);
        return;
      }

      const { cho, jung, jong } = syllable;
      // 직전 글자가 한글이면 초성을 칠 때 그 글자 모양이 바뀔 수 있다
      const lastChar = Array.from(done).pop();
      const prevHangul = lastChar && decompose(lastChar) ? lastChar : null;
      const base = prevHangul ? done.slice(0, -1) : done;

      // 1) 초성
      steps.push(base + getChoStep(prevHangul, cho));

      // 2) 모음 (겹모음이면 첫 모음부터)
      if (COMPOUND_JUNG[jung] !== undefined) {
        steps.push(done + compose({ cho, jung: COMPOUND_JUNG[jung], jong: 0 }));
      }
      steps.push(done + compose({ cho, jung, jong: 0 }));

      // 3) 받침 (겹받침이면 첫 받침부터)
      if (jong !== 0) {
        const firstJong = getFirstJong(jong);
        if (firstJong !== 0) {
          steps.push(done + compose({ cho, jung, jong: firstJong }));
        }
        steps.push(done + char);
      }

      done += char;
    });

    return steps;
  };

  // ---------- 상태 → 렌더링 ----------
  const title = document.querySelector('#typing-text');
  // 줄바꿈 앞뒤의 소스 들여쓰기 공백은 타이핑 단계에 섞이지 않게 뺀다
  const fullText = title.textContent.trim().replace(/[ \t]*\n[ \t]*/g, '\n');
  const steps = buildSteps(fullText);

  const state = {
    step: -1, // -1: 아직 아무것도 치지 않음
  };

  const render = () => {
    const text = state.step < 0 ? '' : steps[state.step];
    title.textContent = text;
    // 줄바꿈이 쳐지는 순간 1줄 → 2줄로 높이가 늘어난다 (CSS transition)
    title.classList.toggle('two-lines', text.includes('\n'));
  };

  const setState = (changes) => {
    Object.assign(state, changes);
    render();
  };

  const getDelay = () => {
    const lastChar = state.step < 0 ? '' : steps[state.step].slice(-1);
    // 다음에 칠 글자가 줄바꿈이면 바뀌기 전에 먼저 쉰다
    if (steps[state.step + 1]?.endsWith('\n') && lastChar !== '\n') {
      return PAUSE_BEFORE_NEWLINE;
    }
    if (lastChar === '\n') {
      return PAUSE_AFTER_NEWLINE;
    }
    if (BREAK_CHARS.includes(lastChar)) {
      return PAUSE_AFTER_BREAK;
    }
    return KEY_DELAY_MIN + Math.random() * (KEY_DELAY_MAX - KEY_DELAY_MIN);
  };

  const typeNext = () => {
    setState({ step: state.step + 1 });
    if (state.step < steps.length - 1) {
      setTimeout(typeNext, getDelay());
    }
  };

  if (steps.length === 0) {
    return;
  }

  // 타이핑 중 화면 낭독기가 조각난 글자를 읽지 않도록 완성 문구를 알려 준다
  title.setAttribute('aria-label', fullText.replace(/\n/g, ' '));
  title.setAttribute('data-full', fullText); // CSS가 폭을 미리 잡는 데 쓴다
  title.classList.add('typing'); // 커서 표시. 다 친 뒤에도 계속 깜박이도록 떼지 않는다
  render();
  setTimeout(typeNext, getDelay());
})();
