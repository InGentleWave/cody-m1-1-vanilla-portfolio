# cody-m1-1-vanilla-portfolio

외부 라이브러리 없이 HTML, CSS, JavaScript만으로 만든 자기소개 웹페이지입니다. (코디세이 M1-1 미션)

- 배포 URL: https://ingentlewave.github.io/cody-m1-1-vanilla-portfolio/
- 저장소: https://github.com/InGentleWave/cody-m1-1-vanilla-portfolio

## 스크린샷

| 데스크톱 | 모바일 | 다크 모드 |
| --- | --- | --- |
| <img src="images/screenshot-desktop.png" alt="데스크톱 화면" width="400"> | <img src="images/screenshot-mobile.png" alt="모바일 화면" width="160"> | <img src="images/screenshot-dark.png" alt="다크 모드 화면" width="400"> |

## 사용 기술

- HTML5 시맨틱 태그 (`header`, `nav`, `main`, `section`, `article`, `footer`)
- CSS3: CSS 변수(`:root`, `[data-theme="dark"]`), Flexbox, Grid(`auto-fit` + `minmax`), 미디어 쿼리(768px, 1024px), 모바일 퍼스트
- JavaScript(ES6+): `fetch` + `async/await`, `IntersectionObserver`, `localStorage`, 템플릿 리터럴, 구조분해 할당, `map`/`filter`/`forEach`
- 개발 도구: VS Code + Live Server, Git/GitHub, GitHub Pages
- 외부 라이브러리 없음

## 폴더 구조

```text
cody-m1-1-vanilla-portfolio/
├── index.html
├── README.md
├── .gitignore
├── css/
│   └── style.css
├── js/
│   ├── theme.js                # 다크 모드
│   ├── nav.js                  # 햄버거 메뉴, 부드러운 스크롤, 네비 배경
│   ├── scroll.js               # 스크롤 탑 버튼, 스크롤 애니메이션
│   ├── projects.js             # GitHub API 연동, 언어 필터, 나눠 보기(PC 번호 / 모바일 더 보기)
│   ├── form.js                 # 폼 유효성 검사, EmailJS 전송
│   └── typing.js               # Hero 타이핑 효과
└── images/
    ├── profile.svg             # 프로필 이미지
    ├── screenshot-desktop.png  # README 스크린샷
    ├── screenshot-mobile.png
    └── screenshot-dark.png
```

## 상태 → 렌더링 흐름

모든 JS 파일은 같은 틀을 씁니다: `state` 객체 + `setState(바꿀 값)` + `render()`.
이벤트 처리 함수는 `setState()`만 부르고, `setState()`가 상태를 바꾼 뒤 `render()`를 불러 화면을 고칩니다.

| 흐름 | 이벤트 | 상태 | 화면 |
| --- | --- | --- | --- |
| 다크 모드 | 토글 버튼 click | `theme` | `html[data-theme]`, 버튼 아이콘 |
| Projects | 페이지 로드, 재시도 click | `status`(loading/success/error/empty), `repos` | 로딩·카드·에러·빈 상태 중 하나 |
| 폼 | submit, 이메일 blur, input | `errors`, `sendStatus` | 칸별 에러 메시지, 성공/실패 메시지 |
| 언어 필터(보너스) | 필터 버튼 click | `filter` | 카드 목록 |

## 기준값

| 항목 | 값 | 위치 |
| --- | --- | --- |
| 네비게이션 배경 변경 | 스크롤 60px 이상 | `js/nav.js` `NAV_SCROLL_THRESHOLD` |
| 스크롤 탑 버튼 표시 | 스크롤 300px 이상 | `js/scroll.js` `SCROLL_TOP_THRESHOLD` |
| 연락 버튼 표시 | 스크롤 탑 버튼과 함께 표시, Contact가 화면 절반까지 올라오거나 페이지 맨 아래면 숨김 | `js/scroll.js` `isAtContact` |
| 스크롤 애니메이션 임계값 | `threshold: 0.2` | `js/scroll.js` `REVEAL_THRESHOLD` |

스크롤 애니메이션은 섹션이 화면에 **들어올 때마다 반복**됩니다. 화면에서 나가면 처음 상태로 돌아갑니다.

## 구현 메모

- 부드러운 스크롤: 메뉴 클릭 시 `preventDefault()` 후 `scrollIntoView({ behavior: 'smooth' })`. 고정 헤더에 제목이 가려지지 않게 `section`에 `scroll-margin-top`을 줬습니다. 주소창의 `#hash`는 바뀌지 않습니다.
- 다크 모드: 처음에는 시스템 설정(`prefers-color-scheme`)을 따르고, 토글로 바꾸면 `localStorage`에 저장해 새로고침 후에도 유지됩니다.
- GitHub API: `?sort=updated&per_page=100`으로 저장소를 최근 수정한 순서대로 한 번에 불러오고(최대 100개) 포크 저장소는 뺍니다. 결과를 저장하지 않으므로 새로고침할 때마다 다시 호출합니다. 받아 온 목록은 화면에서 나눠 보여 주므로(PC 768px 이상: 9개씩 번호 페이지, 모바일: 화면 높이만큼씩 "더 보기") 페이지를 넘겨도 API를 다시 부르지 않습니다. 인증 없는 호출은 시간당 60회로 제한되니 짧은 시간에 반복해서 새로고침하지 않는 것이 좋습니다. 403을 포함한 실패 응답은 에러 상태로 보여 주고, "다시 시도"를 누르면 새로 호출합니다.
- 폼 검사: 제출 시 전체 검사, 이메일은 칸을 벗어날 때도 검사, 에러가 표시된 칸은 입력할 때마다 다시 검사합니다. 이메일은 `type="email"`의 `validity` 검사에 더해 도메인에 점이 있는지 한 번 더 확인합니다(`a@b`는 통과하지 않음).

## 보너스 과제

4종을 모두 구현했습니다. 코드 링크는 커밋 `6899d80` 기준입니다.

### 1. 시스템 다크 모드 감지

저장해 둔 테마가 없으면 시스템 설정(`prefers-color-scheme`)을 따릅니다. 토글로 직접 고른 값만 `localStorage`에 저장합니다. 페이지를 연 뒤에 바뀐 시스템 설정은 따라가지 않습니다.

코드:

- 처음 테마 정하기: [`js/theme.js` 8~16행](https://github.com/InGentleWave/cody-m1-1-vanilla-portfolio/blob/6899d804f8fa01abef98ab6861e7b2337dc42b19/js/theme.js#L8-L16)
- 토글 클릭과 저장: [`js/theme.js` 35~40행](https://github.com/InGentleWave/cody-m1-1-vanilla-portfolio/blob/6899d804f8fa01abef98ab6861e7b2337dc42b19/js/theme.js#L35-L40)
- 다크 모드 CSS 변수: [`css/style.css` 49~67행](https://github.com/InGentleWave/cody-m1-1-vanilla-portfolio/blob/6899d804f8fa01abef98ab6861e7b2337dc42b19/css/style.css#L49-L67)

### 2. 프로젝트 언어별 필터링

불러온 저장소의 언어로 필터 버튼을 만들고, 버튼을 누르면 `array.filter()`로 목록을 거릅니다. 언어가 없는 저장소는 "기타"로 묶고, 필터를 바꾸면 처음 목록부터 보여 줍니다.

코드:

- 필터 버튼 만들기: [`js/projects.js` 54~62행](https://github.com/InGentleWave/cody-m1-1-vanilla-portfolio/blob/6899d804f8fa01abef98ab6861e7b2337dc42b19/js/projects.js#L54-L62)
- 목록 거르기: [`js/projects.js` 64~66행](https://github.com/InGentleWave/cody-m1-1-vanilla-portfolio/blob/6899d804f8fa01abef98ab6861e7b2337dc42b19/js/projects.js#L64-L66)
- 버튼 클릭 처리: [`js/projects.js` 184~191행](https://github.com/InGentleWave/cody-m1-1-vanilla-portfolio/blob/6899d804f8fa01abef98ab6861e7b2337dc42b19/js/projects.js#L184-L191)
- 필터 영역: [`index.html` 82행](https://github.com/InGentleWave/cody-m1-1-vanilla-portfolio/blob/6899d804f8fa01abef98ab6861e7b2337dc42b19/index.html#L82)
- 필터 버튼 스타일: [`css/style.css` 418~449행](https://github.com/InGentleWave/cody-m1-1-vanilla-portfolio/blob/6899d804f8fa01abef98ab6861e7b2337dc42b19/css/style.css#L418-L449)

### 3. Hero 타이핑 효과

두벌식 키보드로 치는 것처럼 자모 단위로 보입니다(ㅇ → 아 → 안 → 안ㄴ → 안녀 → 안녕). 다 친 뒤에도 커서가 계속 깜박입니다. 문구는 `index.html`의 `#typing-text` 글자만 바꾸면 됩니다.

코드:

- 타이핑 단계 만들기: [`js/typing.js` 66~124행](https://github.com/InGentleWave/cody-m1-1-vanilla-portfolio/blob/6899d804f8fa01abef98ab6861e7b2337dc42b19/js/typing.js#L66-L124)
- 렌더링과 타이머: [`js/typing.js` 132~180행](https://github.com/InGentleWave/cody-m1-1-vanilla-portfolio/blob/6899d804f8fa01abef98ab6861e7b2337dc42b19/js/typing.js#L132-L180)
- 타이핑할 문구: [`index.html` 44~45행](https://github.com/InGentleWave/cody-m1-1-vanilla-portfolio/blob/6899d804f8fa01abef98ab6861e7b2337dc42b19/index.html#L44-L45)
- 커서와 줄바꿈 스타일: [`css/style.css` 335~356행](https://github.com/InGentleWave/cody-m1-1-vanilla-portfolio/blob/6899d804f8fa01abef98ab6861e7b2337dc42b19/css/style.css#L335-L356)

### 4. 폼 실제 전송

EmailJS REST API를 `fetch`로 호출하며 SDK 스크립트는 쓰지 않습니다. 전송 중에는 버튼을 비활성화하고, 결과에 따라 성공 또는 실패 메시지를 보여 줍니다.

코드:

- EmailJS 설정값: [`js/form.js` 6~11행](https://github.com/InGentleWave/cody-m1-1-vanilla-portfolio/blob/6899d804f8fa01abef98ab6861e7b2337dc42b19/js/form.js#L6-L11)
- 전송 요청: [`js/form.js` 92~110행](https://github.com/InGentleWave/cody-m1-1-vanilla-portfolio/blob/6899d804f8fa01abef98ab6861e7b2337dc42b19/js/form.js#L92-L110)
- 제출 처리: [`js/form.js` 113~144행](https://github.com/InGentleWave/cody-m1-1-vanilla-portfolio/blob/6899d804f8fa01abef98ab6861e7b2337dc42b19/js/form.js#L113-L144)

#### EmailJS 설정 방법

1. EmailJS에서 이메일 서비스와 템플릿을 만듭니다. 템플릿 변수는 `{{name}}`, `{{email}}`, `{{message}}`를 씁니다.
2. `js/form.js`의 `EMAILJS_CONFIG`에 서비스 ID, 템플릿 ID, Public Key를 넣습니다.
3. Private Key(accessToken)는 코드에 넣지 않습니다.

세 값이 비어 있으면 실제 전송 없이 성공 메시지만 표시합니다.
