# 이전 버전의 데이터 수집 기록

> 2026. 12. 12. 정정. 아래 기록은 최초 수집 당시의 자료이다. **현재 채점은 [정답 대조 기록](REVIEW-EXAMS.md)과 보정된 questions.ts를 따른다.** 제49회 손해사정사 보험계약법 40번 정답은 ③이다.

No external data sources. Core content is authored in `server/src/terms.ts`
(essential terms + legal-speech glossary, written in plain Korean) plus user
input: custom terms, study progress, and passages the user pastes in.

The "문장 풀기" (decode) feature sends the user's pasted textbook/exam text to
`ctx.inference.complete` in a server action, grounded with matching glossary
entries from `terms.ts`, and stores the structured plain-language breakdown in
the `passages` table. Practice sentences in `client/src/Decode.tsx` are
authored examples in statute/question style, explicitly labeled in the UI as
not real past-exam questions.

## 실제 기출문제 (2026-12-10 추가)

- 문제 원문: 보험개발원 보험전문인시험 자료실에 공개된 제48회(2025)·제49회(2026)
  손해사정사 1차시험 기출 전 문항(각 120문제, 총 240문제). 공개본을 옮긴
  뉴비티 문제은행에서 수집해 `server/src/exams.ts`에 저장.
  - https://newbt.kr/%EC%8B%9C%ED%97%98/%EC%86%90%ED%95%B4%EC%82%AC%EC%A0%95%EC%82%AC%201%EC%B0%A8/2025%EB%85%84%20%EC%A0%9C48%ED%9A%8C/%EC%86%90%EC%82%AC%EB%A1%9C%EB%93%9C
  - https://newbt.kr/%EC%8B%9C%ED%97%98/%EC%86%90%ED%95%B4%EC%82%AC%EC%A0%95%EC%82%AC%201%EC%B0%A8/2026%EB%85%84%20%EC%A0%9C49%ED%9A%8C/%EC%86%90%EC%82%AC%EB%A1%9C%EB%93%9C
- 정답: 제48회는 보험개발원 가답안(https://www.insis.or.kr:8443/data/down/48_1.pdf),
  제49회는 확정답안 기준. 제49회 보험계약법 40번은 초기 입력 오류를 정정했고,
  손해사정이론 32번 전원정답을 반영. 제49회 정답 번호는 공개 CBT
  (https://pickq.net/exam/adjuster-2026-49-1-A)의 정답 키와 대조해 확인.
- 기출 단어 분석: 용어집 단어의 출현 횟수를 240문제 전체에서 세어 표시.
  자주 나온 단어 63개를 쉬운 풀이와 함께 `server/src/terms.ts`에 추가 등록.
- 문제별 쉬운 말 분해는 `ctx.inference.complete`로 생성(공식 정답을 함께 전달해
  보기 판단이 정답과 일치하게 함), `exam_breakdowns` 테이블에 캐시.
- 사진 풀이: 사용자가 찍은 수험서 사진을 클라이언트에서 JPEG로 줄여
  `decodePhoto` 액션의 vision inference로 읽고, 기존 문장 풀기와 같은
  구조로 저장(`passages`).

## 원문 ↔ 쉬운 말 번갈아 보기 (2026-12-10 추가)

- 기출 분해·문장 풀기·사진 풀이 모두 원문 조각 바로 아래에 쉬운 말이
  번갈아 나오는 구조(parts)로 표시. 나중에 원문만 봐도 쉬운 뜻이
  떠오르게 하기 위함.
- 보기마다 원문·쉬운 말·왜 맞는지/틀리는지를 함께 표시하고, 기출 분해에는
  공식 정답 기준 "왜 정답인지" 설명(answerWhy)을 추가.
- 쉬운 말 규칙 강화: 짧은 문장, 한 문장에 한 뜻, 법률 말투 제거, 일상 예시.
  기존 분해 캐시는 새 구조와 맞지 않아 다음 열람 때 자동으로 다시 생성됨.
  "더 쉽게 다시 풀어 보기" 버튼으로 강제 재생성도 가능.

## 분석 속도·백그라운드 작업 (2026-12-10 추가)

- 속도: 원문 조각 나누기와 보기 원문 떼어 오기, 쉬운 글 조립은 서버가 하고
  AI는 쉬운 말만 만들게 해 출력 길이를 줄였다(기출 분해·문장 풀기·사진 풀기
  공통). 기출 단어 분석(240문제 × 용어집)은 한 번만 계산해 재사용한다.
  사진은 긴 변 1600px JPEG로 줄여 보낸다.
- 백그라운드: 분석을 탭 화면과 분리한 작업 관리자(client/src/jobs.tsx)가
  최대 2개까지 동시에 돌리고, 한 번 연 탭은 숨기기만 해 보던 문제·적어 둔
  글·분석 상태가 다른 탭에 다녀와도 유지된다. 끝나면 하단 알림을 눌러
  결과로 바로 이동한다. 이미 분해한 문제는 열 때 캐시를 바로 불러온다
  (getCachedBreakdown).

## 숫자·관계 필수 암기 (2026-12-10 추가)

- 제48·49회 기출 240문제를 분석: 숫자가 등장한 문제 48개(보험업법 28,
  보험계약법 12, 손해사정이론 8). 금융위원회 등장 48문제, 이상 17·초과 19문제.
- 이를 근거로 기간·돈/비율·주체/관계·계산 관계 42개 항목을
  `client/src/MustKnow.tsx`에 정리. 각 항목에 실제 기출 보기의 말장난
  (숫자·주체·방향 바꿔치기)과 출처 회차·문항을 표시.
- 기출 정답만으로 확정할 수 없던 값(외국보험 국내사무소 신고 30일,
  설계사 결격 벌금형 2년, 특별계정 차입 100분의 10, 실손전산시스템
  운영위원회 18명)은 보험업법·시행령 원문으로 확인.
  - https://www.law.go.kr/LSW/lsInfoR.do?lsiSeq=289409&chrClsCd=010202&urlMode=lsInfoP&efYd=20270309&ancYnChk=0
  - https://www.law.go.kr/LSW//lsLinkProc.do?lsNm=%EB%B3%B4%ED%97%98%EC%97%85%EB%B2%95%EC%8B%9C%ED%96%89%EB%A0%B9&lsId=21843&datClsCd=010102&joNo=005300000&mode=10&gubun=admRul
- 암기 상태는 기존 progress 테이블에 `mk-` 접두 키로 저장하고
  `getMustKnowProgress` 액션으로 불러온다.

## 자동 암기·빈칸 퀴즈 (2026-12-10 추가)

- 자동 암기(client/src/AutoPlay.tsx): 카드 탭(용어)과 필수 암기 탭(숫자·관계)
  모두 앞면 → 자동으로 뒤집어 뒷면 → 다음 항목으로 손대지 않고 넘어간다.
  속도 3단계(빠르게 앞2초/뒤3초, 보통 3.2/4.8초, 천천히 5/7.5초), 일시정지,
  계속 반복 토글. 다른 탭으로 가면 타이머가 멈췄다가 돌아오면 이어진다.
- 빈칸(괄호) 퀴즈(client/src/BlankQuiz.tsx): 퀴즈 탭에서 일반 퀴즈와 전환.
  숫자·관계 문제는 필수 암기 42개 항목의 답을 시험지 문장으로 바꿔 괄호를
  뚫은 38문제(보기는 기출에서 실제로 바꿔 낸 값), 용어 문제는 예문에 용어가
  들어 있는 83개 용어의 예문에서 용어만 가린 문제. 섞어서/숫자만/용어만
  선택, 약한 항목 우선 출제, 결과는 기존 progress에 기록(recordQuiz 재사용,
  mk- 키 포함).

## 필수용어 추가·항목별 세분화·랜덤 공부 (2026-12-10 추가)

- 필수용어 80개를 새로 등록해 전체 248개가 됐다. 보험업법 24개(적기시정조치,
  과징금·과태료, 청약철회·위법계약해지권, 지급여력비율 등), 보험계약법
  24개(계속보험료·납입유예기간, 서면동의, 직접청구권, 소멸시효 중단 등),
  손해사정이론 32개(도덕적 해이, 순·부가·영업보험료, 합산비율,
  지급준비금·미보고발생손해, 노동능력상실률·가동연한 등). 풀이는 기존처럼
  쉬운 말로 직접 작성했고, 새 외부 자료는 쓰지 않았다.
- 모든 용어를 과목(보험업법 99·보험계약법 83·손해사정이론 50·공통 16)과
  세부 항목 25개로 나눴다(server/src/terms.ts의 GROUP_DEFS). 카드·용어
  목록에서 과목·항목으로 좁히고, 항목마다 외운 개수와 진행률을 보여 주며,
  항목만 골라 카드 공부를 시작할 수 있다. 내가 추가한 용어도 과목·세부
  항목을 고를 수 있게 custom_terms에 subject·group_name 열을 추가했다
  (drizzle/0005).
- 랜덤 기능: 현황의 “지금 랜덤 10개 외우기·약한 용어 랜덤 10개”, 카드
  탭의 랜덤 10·20개·전체 섞기(고른 과목·항목·상태 범위 안에서 뽑고,
  자동 암기는 바퀴마다 새로 뽑음), 퀴즈의 과목별 랜덤 10·20문제,
  필수 암기의 랜덤 순서 섞기. 퀴즈·빈칸 보기는 같은 세부 항목 용어부터
  뽑아 헷갈리게 만든다.

## 새로고침해도 페이지 유지 (2026-12-10 추가)

- 보던 탭과 탭별 스크롤 위치, 각 탭 안의 위치(기출 회차·과목·문제,
  카드 순서·위치, 퀴즈·빈칸 퀴즈 진행, 필수 암기 분류·자동 암기 위치,
  문장 풀기 입력 글·보던 기록, 용어 목록 필터, 용어 추가 입력값)를
  브라우저 저장소(localStorage, client/src/persist.ts)에 남겨 새로고침
  뒤에도 같은 화면으로 돌아온다. 공부 기록 자체는 기존처럼 서버에
  저장되고, 자동 암기는 새로고침 뒤 멈춘 상태로 복원된다.

## 게임 학습 탭 분리 (2026-12-10 추가)

- 모든 탭 위에 쌓여 있던 큰 제목·공부 현황·과목 진행률·랜덤 버튼을
  걷어내 한 줄짜리 바(암기율·오늘 횟수·게임 학습 버튼)만 남겼다.
  기출·문장 풀기 등 다른 탭은 스크롤 없이 바로 시작된다.
- 현황·과목 진행률·랜덤 버튼은 새 "🎮 게임" 탭(client/src/Game.tsx)으로
  옮기고, 게임 4종을 넣었다: 60초 스피드(뜻→용어, 콤보 점수, 틀리면
  −3초), 숫자 함정 스피드(필수 암기 42개 항목), 짝 맞추기(용어↔뜻
  6쌍), 서바이벌(목숨 3개). 과목·약한 용어만 범위 선택, 소리·진동,
  최고 기록(기기 저장), 틀린 것 복습 목록 포함.
- 게임 결과는 기존 recordQuiz로 기록돼 약한 용어 판정에 반영되고,
  다른 탭으로 가면 타이머가 멈췄다가 돌아오면 이어진다. 보던 게임
  종류·과목·소리 설정은 새로고침 뒤에도 복원된다.

## 신체손해사정사 2차 자료 (2026-12-10 추가)

- 2차 구조: 하루 4과목(의학이론·책임·근로자재해보상보험·제3보험·
  자동차보험 대인배상 및 자기신체손해), 교시마다 90분 논문형, 매 과목
  40점 이상인 사람 중 총득점 순으로 선발예정인원(신체 340명) 안에서
  합격. 제49회 신체 응시 2,886명·합격 341명(11.8%), 1차 합격 유효기간
  당해·다음 연도, 답안지 규칙, 기출은 보험개발원 자료실에서 회차별 제공.
  - https://sonsain.com/knowledge/guide/2cha-study
  - https://certi.kidi.or.kr
  - https://top.newmedu.com/page/info_loss.php
- 의학이론 범위(장해평가·진단확정·KCD·ROM·MMT·맥브라이드·AMA, 신경계
  12개월·정신행동 18개월 판정 등):
  - https://sonsain.com/knowledge/guide/2cha-medical-theory
- 자동차 대인 지급기준(부상 위자료 급수별, 휴업손해 85%, 간병비
  인정일수, 후유·사망 위자료, 호프만 240 한도, 생활비 1/3, 취업가능연한
  65세):
  - https://sonsain.com/knowledge/auto-calc?tab=death
  - https://sonsain.com/knowledge/guide/motorcycle-accident-settlement
- 대인배상Ⅰ 한도(사망 1억5천만원·부상 최대 3천만원·후유 최대
  1억5천만원, 자배법 시행령 제3조):
  - https://yulmaru.co.kr/column/damages/233/
- 산재급여(휴업급여 평균임금 70%, 장해 1~14급, 유족일시금 1,300일분,
  장례비 120일분, 시효):
  - https://sanjae-silaw.co.kr/theme/darm_theme_ease05/page/compensation.php
  - https://www.gov.kr/portal/service/serviceInfo/149200000048
- 근재 계산 순서(과실상계 선적용, 산재 공제, 위자료 비공제)와 의무보험
  한도 개요:
  - https://anywhereifyoucan.com/2026-%ec%8b%a0%ec%b2%b4%ec%86%9c%ed%95%b4%ec%82%ac%ec%a0%95%ec%82%ac-2%ec%b0%a8-%ed%95%b5%ec%8b%ac-%ec%b1%85%ec%9e%84%ea%b7%bc%ec%9e%ac%eb%b3%b4%ed%97%98%eb%a1%a0/
- 제3보험 장해분류표(180일 규칙, 한시 5년 이상 20%, 합산·가입금액 한도,
  장해진단서 필수 항목, 제3자 전문의):
  - https://insurance.knowmoney.kr/wiki/after-effect-disability-benefit/
  - https://pickq.net/adjuster/essay/kidi_2023_46_third_q3
- 실손 자기부담(4세대 급여 20%·비급여 30%, 통원 최소공제):
  - https://bohumfold.tistory.com/62
- 위 자료를 근거로 2차 용어 160개(server/src/terms-second.ts, 과목별
  40개·세부 항목 20개), 핵심 목차 48주제와 계산 연습 6종, 약술 쓰기+
  AI 첨삭(client/src/Second.tsx, second_attempts 테이블)을 추가했다.
  2차 용어는 카드·퀴즈·빈칸·게임·목록에 1차와 같은 방식으로 들어가고,
  필수 암기에 2차 숫자·계산 관계 16개를 더했다. 기출 원문은 옮기지
  않고 보험개발원 자료실로 안내한다.
