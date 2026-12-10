# AGENTS.md — sonhaesajeongsa-study-note 포팅 노트

이 디렉터리는 Muse 스페이스(`~/workspace/ts-spaces/sonhaesajeongsa-yongeo-gongbu-daesibodeu/`,
원본)를 GitHub + Vercel용 독립 웹앱으로 포팅한 결과물이다. **원본 스페이스는
읽기만 하고 절대 수정하지 않는다.** 이 디렉터리에서만 작업한다.

## 아키텍처 (원본과 달라진 점)

- `@hatch/space-sdk` 제거. `createActionClient`, `actionFields` 매크로,
  `SafeAreaTopScrim`, `spaceQueryClient`를 쓰지 않는다.
- 서버 액션 19개 → `src/api.ts` 로컬 api 객체. 같은 이름·인자·반환 모양이라
  화면 코드는 거의 그대로다.
- `ctx.db` (Drizzle + SQLite app.db) → `src/lib/store.ts` (localStorage).
  Vercel에서는 서버 파일이 유지되지 않기 때문이다. 기록은 브라우저에만 남는다.
- `ctx.inference.complete` (Muse 플랫폼 AI) → BYOK 프록시 `api/ai.ts`.
  사용자가 설정 화면에서 자기 API 키를 등록한다. 키는 localStorage에만
  저장되고 프록시는 전달만 한다(저장·로그 없음).
- 콘텐츠(용어 416개, 기출 240문제)는 `src/data/` 번들 데이터에서 읽는다.

## 집 규칙

- 기능을 임의로 빼지 않는다. AI 키가 없어도 AI 기능 화면은 안내만 띄우고
  앱은 계속 동작하게 한다.
- AI 프롬프트·스키마를 바꿀 때는 `src/lib/aiTasks.ts`와 `api/schemas.ts`,
  `src/lib/schemas.ts` 세 곳의 모양이 어긋나지 않게 함께 고친다.
- `api/ai.ts`는 키를 절대 로그·응답에 넣지 않는다. 에러 메시지에 키가
  섞이지 않게 조심한다.
- 비용 안내 숫자는 근거 있는 범위만 적는다. 단가 출처는 README에 적힌
  2026-12 확인값이다. 확정적으로 적지 않는다.
- `src/data/` 파일은 원본 콘텐츠 그대로 둔다. 용어·기출을 고칠 때는 원본
  스페이스의 해당 파일과 같은 내용을 유지한다.
- 빌드: `bun run build` (tsc + vite build). 타입 에러가 나면 빌드가 멈춘다.
- GitHub push와 Vercel 배포는 이 작업에서 하지 않는다. 저장소는 비공개
  `sonhaesajeongsa-study-note`로 정해졌다.
