# 신체손해사정사 2차 약술·계산 검토 기록

2026년 12월 12일 기준. 검토 범위는 `src/Second.tsx`의 신체 4과목 약술 목차 48개와 계산 연습 6종이다. 과목·제목으로 `src/writing.json`과 연결해 목차, 연습 문제 및 답안 문장이 같은 자료에서 나오도록 했다. 기존 문제 식별자는 유지했다. 답안은 학습 예시이며 공식 채점 기준은 확인하지 않았다.

## 핵심 근거와 반영 범위

- **의학이론** — [도수근력검사표](https://www.ncbi.nlm.nih.gov/books/NBK585737/table/ch9.Tab2/)에서 0등급과 1등급의 차이를 확인했다. [척수손상 국제분류 자료](https://asia-spinalinjury.org/wp-content/uploads/2022/04/2022.04.02_International-SCI-Core-Data-Set-Syllabus-Version-3-0_for-review.pdf#page=19)에서 천수 분절의 기능 보존 여부를 대조했다. [미국심장협회](https://www.heart.org/en/health-topics/heart-attack/warning-signs-of-a-heart-attack)와 [미국 국립심장폐혈액연구소](https://www.nhlbi.nih.gov/health/angina/types) 자료에 따라 흉통 지속 시간만으로 질환을 구분하는 설명을 피했다. [대법원 복합부위통증증후군 관련 판결 안내](https://www.scourt.go.kr/portal/news/NewsViewAction.work?gubun=4&searchOption=&searchWord=&seqnum=3689)를 함께 참고했다.
- **배상책임·근재보험** — [민법 제756조](https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1025094507), [산업재해보상보험법](https://www.law.go.kr/LSW/lsInfoP.do?ancYnChk=0&chrClsCd=010202&efYd=20260701&lsiSeq=283459) 제37·40·52·57·87조, [대법원 2023다297141](https://www.scourt.go.kr/sjudge/1751862576450_132936.pdf), [2022다214040 전원합의체](https://www.scourt.go.kr/sjudge/1769065922266_161202.pdf)를 참고했다. 계산은 산재보험 가입 사업주와 재해근로자 사이의 단순 사례다. 성질과 대상 기간이 같은 손해에서 해당 급여를 먼저 공제하고 과실을 반영한다. 위자료는 별도다. 제3자가 함께 책임지는 경우나 보험자 대위액 산정에 그대로 적용할 수 없다.
- **제3보험** — [표준약관 장해분류표](https://www.law.go.kr/LSW/flDownload.do?flSeq=167076957#page=26), [암 진단확정 관련 판결](https://www.law.go.kr/precInfoP.do?precSeq=204878), [금융위원회 실손보험 세대별 비교](https://www.fsc.go.kr/no010101/86831)를 대조했다. 장해 계산은 문제에서 지급률과 담보 요건을 정한 사례다. 실손 계산은 4세대 일반 급여·비급여의 자기부담률 20%·30%와 통원 최소공제액을 구분한다. 별도 특약, 상급병실료 차액, 연간 한도와 횟수, 중복계약 비례보상은 개별 확인 대상이다.
- **자동차보험** — [보험업감독업무시행세칙 별표 15 자동차보험 표준약관](https://www.law.go.kr/LSW/flDownload.do?flSeq=168885301#page=121) 121쪽 및 125~134쪽의 부상 위자료 등급표, 휴업손해 85%, 실제 통원일당 8,000원, 후유장애 위자료와 사망보험금 지급기준을 대조했다. 상실수익액 계산에서 지급일까지 경과월수와 지급일 이후 호프만계수를 구분하고 합계에 240 상한을 적용했다. 예를 들어 경과 6개월과 장래 계수 100이면 106, 경과 6개월과 장래 계수 238이면 240이다. 사망 시 생활비는 소득의 3분의 1을 공제한다.

## 적용할 때 확인할 사항

자동차 부상 계산은 간병비·향후치료비 및 치료관계비 등 보상 특례를 반영하기 전 단계다. 후유장애와 사망 계산에는 과실·보상한도를 별도로 적용해야 한다. 취업가능기간과 장래 계수는 문제 조건에서 구한다. [시행세칙 및 개정 부칙](https://www.law.go.kr/LSW/admRulLsInfoP.do?admRulId=2041116&efYd=0)의 적용례는 개정 항목별로 사고일과 책임개시일을 나누어 확인한다.

약관 개정 전 계약, 개별 회사 특약, 과목별 모든 예외와 실제 분쟁의 최종 지급액은 확인 범위 밖이다. 시험 공고의 적용 기준일과 문제에 주어진 조건을 우선 확인한다.
