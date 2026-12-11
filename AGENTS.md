# AGENTS.md — sonhaesajeongsa-study-note 포팅 노트

이 디렉터리는 Muse 스페이스(`~/workspace/ts-spaces/sonhaesajeongsa-yongeo-gongbu-daesibodeu/`,
원본)를 GitHub + Vercel용 독립 웹앱으로 포팅한 결과물이다. **원본 스페이스는
읽기만 하고 절대 수정하지 않는다.** 이 디렉터리에서만 작업한다.

## 아키텍처 (원본과 달라진 점)

- `@hatch/space-sdk` 제거. `createActionClient`, `actionFields` 매크로,
  `SafeAreaTopScrim`, `spaceQueryClient`를 쓰지 않는다.
- 원본 서버 액션 → `src/api.ts` 로컬 api 객체. 같은 이름·인자·반환 모양이라
  화면 코드는 거의 그대로다.
- `ctx.db` (Drizzle + SQLite app.db) → `src/lib/store.ts` (localStorage).
  Vercel에서는 서버 파일이 유지되지 않기 때문이다. 기록은 브라우저에만 남는다.
- `ctx.inference.complete` (Muse 플랫폼 AI) → BYOK 프록시 `api/ai.ts`.
  사용자가 설정 화면에서 자기 API 키를 등록한다. 키는 localStorage에만
  저장되고 프록시는 전달만 한다(저장·로그 없음).
- 원본 용어 408개와 기출 240문항은 `src/data/`에서 읽는다. 추가·정정 사항은 `src/lib/catalog.ts`와 `src/lib/questions.ts`에서 결합한다.

## 집 규칙

- 기능을 임의로 빼지 않는다. AI 키가 없어도 AI 기능 화면은 안내만 띄우고
  앱은 계속 동작하게 한다.
- AI 프롬프트·스키마를 바꿀 때는 `src/lib/aiTasks.ts`와 `api/schemas.ts`,
  `src/lib/schemas.ts` 세 곳의 모양이 어긋나지 않게 함께 고친다.
- `api/ai.ts`는 키를 절대 로그·응답에 넣지 않는다. 에러 메시지에 키가
  섞이지 않게 조심한다.
- 비용 안내 숫자는 근거 있는 범위만 적는다. 단가는 제공사 안내를 확인한다. 확정적으로 적지 않는다.
- `src/data/` 파일은 원본 콘텐츠 그대로 둔다. 용어·기출을 고칠 때는 원본
  스페이스의 해당 파일과 같은 내용을 유지한다.
- 빌드: `bun run build` (tsc + vite build). 타입 에러가 나면 빌드가 멈춘다.
- 공개 범위와 Git 연결을 임의로 변경하지 않는다. GitHub와 Vercel은 각각 상태를 확인한다. 사용자 요청이 있을 때 검사를 마친 소스만 반영한다.

## 다음 버전에서도 지킬 기준

1. 변경 전에 이 문서와 README, docs/PROJECT-GUIDE, docs/REVIEW-* 및 비공개 Google Drive·Notion의 ‘손해사정사 1·2차 통합 앱’ 개발 기록을 확인한다. 비공개 문서와 학습자 답안은 저장소에 넣지 않는다.
2. 같은 화면의 쉬운 말·시험 표현·생활 예시·양방향 회상, 2차 따라 쓰기·첫 단어·백지, 글자·줄 간격 설정을 유지한다. 기본 학습과 사진 글자 인식은 외부 키 없이 작동한다. 외부 전송이 필요한 추가 기능은 분리한다.
3. 법령·판례·약관은 발행기관, 원문, 사건번호, 시행일·적용 대상과 예외를 확인한다. 확정 전 정답과 불확실한 내용은 채점에서 제외한다. 새 자료가 들어오면 용어·암기·빈칸·사례·계산·답안의 연관 문구도 함께 대조한다. 과거 시험의 정답은 당시 기준을 보존하고 후속 변경을 별도로 표시한다.
4. bun run build와 scripts/qa의 브라우저 검사를 다시 실행한다. 가로 320px부터 최대 글자·줄 간격에서 잘림, 한글 입력 위치, 저장 복원과 오프라인 재실행을 확인한다. 시험 데이터 키를 유지하고 정정한 답은 이전 선택지에서 재산정한다.
5. 배포가 요청되면 GitHub 커밋과 Vercel 운영 주소·배포 ID·실제 버전·오프라인 캐시 갱신을 각각 검증한다. 작업별 변경 사항과 근거, 검증 범위, 미확인 항목과 배포 결과를 같은 Drive 문서와 Notion 이력에 덧붙이고 다시 읽어 확인한다. 서비스 사용자에게 자동 동기화나 실시간 법령 갱신을 약속하지 않는다.
