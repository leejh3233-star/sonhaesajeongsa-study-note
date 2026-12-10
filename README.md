# 2027 신체손해사정사 공부노트

2027년 신체손해사정사 1·2차 시험 공부용 웹앱이다. Muse 스페이스에서 떼어내
GitHub + Vercel에 배포할 수 있는 독립 앱으로 포팅했다. 기능은 원본과
똑같다. 아무것도 빼지 않았다.

## 기능

- **용어 카드**: 1차 필수 용어 248개 + 2차 용어 160개(총 416개). 쉬운 풀이·
  일상 예시·한 줄 암기, 카드 뒤집기, 알아요·헷갈려요·몰라요 기록, 과목·세부
  항목별 세분화, 랜덤 10개·약한 용어 랜덤·과목별 랜덤, 직접 용어 추가
- **기출 분해**: 보험개발원 공개 기출 제48회(2025)·제49회(2026) 1차 전 문항
  240문제. 회차·과목별로 하나씩 풀고 공식 정답으로 채점, 원문 조각 바로
  아래 쉬운 말이 번갈아 나오는 분해, 왜 정답인지 쉬운 설명, 함정 지적,
  기출 단어 출현 횟수와 단어별 문제만 골라 풀기
- **문장·사진 풀기**: 수험서 문장이나 기출 지문을 붙여넣거나 사진을 찍어
  올리면 어려운 단어를 필기하듯이 풀어 준다. 백그라운드에서 분석되고,
  다른 탭에 다녀와도 이어진다
- **필수 암기**: 기출에서 숫자를 바꾼 함정 42개(1차) + 16개(2차). 답 가리고
  맞히기, 아직 못 외운 것만 보기, 자동 암기(앞면·뒷면 자동 넘김)
- **퀴즈**: 약한 용어부터 나오는 10문제 퀴즈, 문장 중간 빈칸에 들어갈
  숫자·주체·용어를 고르는 빈칸 퀴즈
- **게임 학습**: 60초 스피드, 숫자 함정 스피드, 용어↔뜻 짝 맞추기, 목숨 3개
  서바이벌. 과목·약한 용어 범위 선택, 소리·진동, 최고 기록, 틀린 것 복습
- **2차 탭**: 하루 4과목 90분 논문형 구조와 과락·선발 기준, 과목별 핵심
  목차 48주제, 계산 연습 6종, 타이머, 약술 작성 후 AI 첨삭(추정 점수·빠진
  쟁점·모범 목차·모범 답안)
- **새로고침 복원**: 보던 탭·스크롤·문제·카드·퀴즈 진행이 새로고침해도
  그대로 남는다

## 로컬 실행

```bash
bun install
bun run dev      # 개발 서버 (http://localhost:5173)
bun run build    # 프로덕션 빌드 (dist/)
bun run preview  # 빌드 결과 미리보기
```

npm을 써도 된다(`npm install`, `npm run dev`).

## 배포 (Vercel)

1. 이 저장소를 GitHub **비공개(private)** 저장소 `sonhaesajeongsa-study-note`
   로 push한다.
2. Vercel에서 `Import Project` → 해당 저장소를 고른다. Framework는 Vite로
   자동 인식되고, `vercel.json`에 빌드 명령(`bun run build`)이 들어 있다.
3. 배포가 끝나면 주소가 나온다. 끝. 환경변수는 필요 없다. API 키는
   서버에 두지 않고 사용자가 앱 설정 화면에서 직접 등록한다.

## AI 기능과 API 키 (BYOK)

문장 풀기·사진 풀이·기출 분해·약술 첨삭은 AI를 쓴다. 이 앱에는 AI 키가
들어 있지 않다. **사용자가 직접 자기 API 키를 등록해서 쓰는 방식(BYOK)**
이다. 앱 오른쪽 위 **⚙️ 설정**에서 provider를 고르고 키를 붙여넣으면 된다.

- **키 저장 위치**: 브라우저 localStorage에만 저장된다. 서버에는 저장되지
  않고, 프록시는 요청 때마다 헤더로 받은 키를 provider로 전달만 한다.
  키를 지우면 브라우저에서도 사라진다.
- **키가 없을 때**: AI 기능은 “설정에서 API 키를 등록하세요”라는 안내만
  띄우고 앱은 계속 동작한다. 카드·퀴즈·게임·필수 암기는 키 없이도 된다.
- **구독형 AI 주의**: ChatGPT Plus·Claude Pro 같은 구독형 AI는 API를
  제공하지 않아 연결할 수 없다. API는 구독과 별도로 종량제 과금이다.
- **Gemini 무료**: Google Gemini API는 무료 사용량이 있어 공부용으로는
  무료로 쓸 수 있는 경우가 많다. 무료 한도는 Google이 정하는 것이고 바뀔
  수 있다. (2026-12 기준, Google 정책에 따라 달라질 수 있음)

### 키 받는 방법

| Provider | 키 만드는 페이지 | 순서 |
| --- | --- | --- |
| OpenAI (GPT-4o mini) | https://platform.openai.com/api-keys | 가입·로그인 → API keys 메뉴 → Create new secret key → 복사 → 앱 설정에 붙여넣기 |
| Anthropic (Claude Sonnet 4) | https://console.anthropic.com/settings/keys | 가입·로그인 → Settings → API Keys → Create Key → 복사 → 앱 설정에 붙여넣기 |
| Google Gemini (Gemini 2.5 Flash) | https://aistudio.google.com/apikey | Google 로그인 → Get API key → Create API key → 복사 → 앱 설정에 붙여넣기 (무료로 시작 가능) |

키를 붙여넣으면 설정 화면의 **🔌 연결 테스트** 버튼으로 짧은 요청 한 번
보내 바로 확인할 수 있다. 실패하면 원인을 쉽게 알려준다(키가 틀림 /
잔액·한도 문제 / 네트워크 문제).

### 기능별 예상 비용

2026-12에 확인한 공식 단가로 계산한 추정치다. 토큰 단가를 그대로 적지
않고 실제 감각으로 적었다. 비용은 provider와 모델, 글 길이에 따라
달라지니 범위로 봐야 한다. 정확한 단가는 각 provider 요금 페이지를
확인하세요.

| 기능 | 예상 비용 | 비고 |
| --- | --- | --- |
| 문장 풀기 1회 | 약 2~10원 | Claude Sonnet은 약 40~50원 |
| 사진 풀이 1회 | 약 2~10원 | Claude Sonnet은 약 40~50원 |
| 기출 분해 1문제 | 약 2~10원 | Claude Sonnet은 약 40~50원 |
| 약술 첨삭 1회 | 약 3~10원 | Claude Sonnet은 약 60~70원 |
| 게임·퀴즈·카드 암기 | 0원 | AI를 쓰지 않아요 |

단가 근거(2026-12 확인, 100만 토큰당, 1달러 ≈ 1,400원 가정):
GPT-4o mini 입력 $0.15 / 출력 $0.60, Gemini 2.5 Flash 입력 $0.30 /
출력 $2.50, Claude Sonnet 4 입력 $3 / 출력 $15. Gemini는 무료 한도
안에서는 0원이다.

## 데이터 저장

- **공부 기록**(암기 상태, 퀴즈 기록, 풀이 기록, 기출 분해 캐시, 약술
  기록)은 이 기기 브라우저의 localStorage에만 저장된다. 서버 DB가 없다.
  브라우저 데이터를 지우면 기록도 지워진다. 다른 기기와 공유되지 않는다.
- **콘텐츠**(용어 416개, 기출 240문제, 필수 암기 항목)는 앱에 들어 있는
  데이터 파일(`src/data/`)에서 읽는다.

## 구조

```
sonhaesajeongsa-app/
├── index.html            # 진입점 (#root)
├── vite.config.ts        # Vite + React + Tailwind
├── vercel.json           # Vercel 빌드 설정 (bun run build → dist/)
├── api/
│   ├── ai.ts             # 서버리스 프록시: 키를 provider로 전달만 함 (저장·로그 없음)
│   └── schemas.ts        # AI 작업별 JSON 스키마 (OpenAI/Anthropic/Gemini 공용)
├── src/
│   ├── main.tsx          # 진입점 (QueryClient, 루트 div)
│   ├── App.tsx           # 탭·헤더·설정 버튼
│   ├── Decode.tsx        # 문장·사진 풀기
│   ├── Exam.tsx          # 기출 분해
│   ├── MustKnow.tsx      # 필수 암기
│   ├── BlankQuiz.tsx     # 빈칸 퀴즈
│   ├── Game.tsx          # 게임 4종
│   ├── Second.tsx        # 2차 탭 (계산 연습, 약술 첨삭)
│   ├── AutoPlay.tsx      # 자동 암기
│   ├── jobs.tsx          # 백그라운드 분석 작업 관리자
│   ├── persist.ts        # 새로고침 복원 (localStorage)
│   ├── api.ts            # 로컬 API 19개 (원본 서버 액션과 같은 모양)
│   ├── fields.ts         # 폼 필드 name 대체
│   ├── components/
│   │   └── SettingsModal.tsx  # ⚙️ 설정 화면 (BYOK 키 등록·테스트·비용 안내)
│   ├── lib/
│   │   ├── schemas.ts    # zod 스키마 (AI 응답 검증·기록 검증)
│   │   ├── text.ts       # 원문 나누기·쉬운 말 조립 (서버 순수 함수 이식)
│   │   ├── examStatic.ts # 기출 단어 출현 분석
│   │   ├── store.ts      # 공부 기록 저장소 (localStorage)
│   │   ├── ai.ts         # BYOK 설정·프록시 호출·연결 테스트·비용 안내
│   │   └── aiTasks.ts    # AI 작업 실행 (문장·사진·기출·약술 프롬프트)
│   └── data/
│       ├── terms.ts          # 1차 용어 248개 + 2차 용어 합본
│       ├── terms-second.ts   # 2차 용어 160개
│       └── exams.ts          # 제48·49회 기출 240문제
└── docs/
    └── DATA-PLAN.md      # 원본 데이터 계획 문서
```

## 원본과의 차이

- `@hatch/space-sdk`와 Bun 전용 서버 액션을 전부 뗐다. `ctx.db`(SQLite)와
  `ctx.inference.complete`(Muse 플랫폼 AI) 대신 localStorage + BYOK 프록시를
  쓴다.
- 화면 코드(App/Decode/Exam/MustKnow/BlankQuiz/Game/Second/AutoPlay/jobs/
  persist)는 거의 그대로다. 바뀐 것은 SDK import, API 호출부, 에러 메시지
  노출뿐이다.
- 로컬 미리보기(`bun run preview`, `vite preview`)에서는 `/api/ai`가 없어
  AI 기능이 동작하지 않는다. “Vercel에 배포한 뒤 이용해 주세요”라는 안내가
  뜬다. `vercel dev`로 실행하면 로컬에서도 프록시가 동작한다.
