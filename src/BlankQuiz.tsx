import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { eligible, TRACK } from "./course";
import extraFacts from "./extraFacts.json";
import { MUST_KNOW_ITEMS } from "./MustKnow";
import { ExamCaution } from "./components/ExamCaution";
import { plainMeaning } from "./lib/plain";
import {
  isFiniteNumber,
  isNullableString,
  isOneOf,
  usePersistentState,
} from "./persist";

export interface BlankTerm {
  key: string;
  term: string;
  category: string;
  subject: string;
  group: string;
  easy: string;
  example: string;
  memory: string;
  status: "know" | "learning" | "unknown" | "unstudied";
}

interface BlankQuestion {
  id: string;
  kindLabel: string;
  before: string;
  after: string;
  answer: string;
  options: string[];
  recordKey: string;
  explainTitle: string;
  explainBody: string;
  source?: string;
}

// 풀던 빈칸 퀴즈를 새로고침 뒤에도 이어 풀 수 있게 문제 묶음을 복원한다.
const isNullableBlankQuestions = (
  v: unknown,
): v is BlankQuestion[] | null =>
  v === null ||
  (Array.isArray(v) &&
    v.length > 0 &&
    v.every((q) => {
      if (typeof q !== "object" || q === null) return false;
      const item = q as Record<string, unknown>;
      return (
        typeof item.id === "string" &&
        typeof item.kindLabel === "string" &&
        typeof item.before === "string" &&
        typeof item.after === "string" &&
        typeof item.answer === "string" &&
        Array.isArray(item.options) &&
        item.options.length > 0 &&
        item.options.every((o) => typeof o === "string") &&
        typeof item.recordKey === "string" &&
        typeof item.explainTitle === "string" &&
        typeof item.explainBody === "string"
      );
    }));

// 숫자·관계 빈칸 — 문장은 필수 암기 항목의 답을 시험지 문장으로 바꾼 것.
// 저장한 문항도 현재 카드의 해설과 출처를 보여 준다.
const baseBlanks: {
  itemKey: string;
  sentence: string;
  answer: string;
  options: string[];
}[] = [
  { itemKey: "mk-capital", sentence: "보험업법 제9조 제1항 본문상 보험업을 시작할 때 납입할 자본금 또는 기금은 (___) 이상이다.", answer: "300억원", options: ["100억원", "200억원", "300억원", "500억원"] },
  { itemKey: "mk-plan3", sentence: "보험업 허가 신청 시 제출하는 사업계획서에는 업무 시작 후 (___)간의 계획과 추정재무제표가 포함된다.", answer: "3년", options: ["1년", "2년", "3년", "5년"] },
  { itemKey: "mk-sidebiz7", sentence: "보험업법상 사전 신고 대상인 겸영·부수업무는 시작하려는 날의 (___) 전까지 금융위원회에 신고한다.", answer: "7일", options: ["3일", "7일", "14일", "30일"] },
  { itemKey: "mk-foreign30", sentence: "외국보험회사 국내사무소는 설치한 날부터 (___) 이내에 금융위원회에 신고한다.", answer: "30일", options: ["7일", "15일", "30일", "60일"] },
  { itemKey: "mk-notice2w", sentence: "보험회사인 주식회사가 자본감소나 조직변경을 결의하면 결의일부터 (___) 이내에 공고한다.", answer: "2주", options: ["1주", "2주", "3주", "4주"] },
  { itemKey: "mk-objection1m", sentence: "주식회사의 조직변경이나 보험계약 이전 시 보험계약자의 이의 제기 기간은 (___) 이상으로 정한다.", answer: "1개월", options: ["15일", "1개월", "2개월", "3개월"] },
  { itemKey: "mk-mutual100", sentence: "상호회사는 사원 (___) 이상으로 만든다.", answer: "100명", options: ["30명", "50명", "100명", "200명"] },
  { itemKey: "mk-designer-ban", sentence: "보험업법에 따라 벌금형을 선고받은 경우 그 집행이 끝나거나 면제된 날부터 (___)이 지나야 해당 설계사 등록 결격사유가 해소된다.", answer: "2년", options: ["1년", "2년", "3년", "5년"] },
  { itemKey: "mk-designer-edu", sentence: "보험설계사 정기교육은 유효한 최초 등록일 기준 매 (___)이 된 날부터 6개월 이내에 실시한다.", answer: "2년", options: ["1년", "2년", "3년", "5년"] },
  { itemKey: "mk-suspension6", sentence: "보험업법상 모집 규정을 위반한 보험설계사에게 금융위원회는 (___) 이내의 업무정지를 명할 수 있다.", answer: "6개월", options: ["3개월", "6개월", "9개월", "12개월"] },
  { itemKey: "mk-articles7", sentence: "정관을 바꾸면 변경한 날부터 (___) 이내에 금융위원회에 알린다.", answer: "7일", options: ["5일", "7일", "10일", "15일"] },
  { itemKey: "mk-report5", sentence: "보험회사는 최대주주 변경일부터 (___) 이내에 금융위원회에 보고한다.", answer: "5일", options: ["3일", "5일", "7일", "10일"] },
  { itemKey: "mk-books", sentence: "보험업법상 보험회사는 장부 폐쇄일부터 (___) 이내에 금융위원회에 재무제표와 사업보고서를 제출한다.", answer: "3개월", options: ["1개월", "2개월", "3개월", "6개월"] },
  { itemKey: "mk-adjuster", sentence: "보험업법 제186조에 따르면 손해사정사 시험은 (___)이 실시한다.", answer: "금융감독원장", options: ["금융위원회", "금융감독원장", "보험개발원장", "보험협회장"] },
  { itemKey: "mk-adjuster", sentence: "수습 면제 대상이 아닌 손해사정사 시험 합격자는 해당 분야에서 (___) 동안 실무수습을 마친 후 금융위원회에 등록한다.", answer: "6개월", options: ["3개월", "6개월", "9개월", "12개월"] },
  { itemKey: "mk-terms-cancel", sentence: "보험자가 약관 교부 또는 중요 내용 설명 의무를 위반하면 보험계약자는 계약 성립일부터 (___) 이내에 계약을 취소할 수 있다.", answer: "3개월", options: ["1개월", "2개월", "3개월", "6개월"] },
  { itemKey: "mk-policy-objection", sentence: "보험증권 내용에 대한 이의 제기 기간을 약정할 때는 증권 교부일부터 최소 (___)을 보장해야 한다.", answer: "1개월", options: ["10일", "1개월", "2개월", "3개월"] },
  { itemKey: "mk-premium2m", sentence: "자기를 위한 보험에서 다른 약정 없이 첫 보험료를 내지 않고 계약 성립 후 (___)이 지나면 해제된 것으로 본다.", answer: "2개월", options: ["1개월", "2개월", "3개월", "6개월"] },
  { itemKey: "mk-premium2m", sentence: "자기를 위한 보험에서 다른 약정이 없고 계약 성립 후 두 달간 첫 보험료를 내지 않으면 계약은 (___)된 것으로 본다.", answer: "해제", options: ["해지", "해제", "취소", "무효"] },
  { itemKey: "mk-payout10", sentence: "상법상 지급 기간 약정이 없으면 보험자는 보험금액을 정한 날부터 (___) 이내에 지급한다.", answer: "10일", options: ["5일", "7일", "10일", "14일"] },
  { itemKey: "mk-limitation", sentence: "보험금청구권의 소멸시효는 (___)이다.", answer: "3년", options: ["1년", "2년", "3년", "5년"] },
  { itemKey: "mk-limitation", sentence: "보험료청구권의 소멸시효는 (___)이다.", answer: "2년", options: ["1년", "2년", "3년", "5년"] },
  { itemKey: "mk-disclosure", sentence: "고지의무 위반에 따른 해지권은 계약 체결일부터 3년 이내이면서 위반을 안 날부터 (___) 이내에 행사한다.", answer: "1개월", options: ["1개월", "3개월", "1년", "3년"] },
  { itemKey: "mk-subrogation-who", sentence: "계약자나 피보험자와 생계를 같이하는 가족의 (___)로 손해가 발생하면 상법상 가족 대위 제한의 예외가 된다.", answer: "고의", options: ["고의", "중대한 과실", "가벼운 과실", "단순 실수"] },
  { itemKey: "mk-car-transfer", sentence: "상법상 보험자가 자동차 양수인에게서 양수 사실을 통지받은 날부터 (___) 이내에 승낙·거절을 알리지 않으면 승낙한 것으로 본다.", answer: "10일", options: ["3일", "5일", "10일", "30일"] },
  { itemKey: "mk-special-benefit", sentence: "보장 위험을 줄이는 물품을 제외한 일반 금품의 예외 한도는 최초 1년간 보험료의 100분의 (___)과 3만원 중 적은 금액이다.", answer: "10", options: ["3", "5", "10", "20"] },
  { itemKey: "mk-subsidiary", sentence: "보험업법상 자회사 기준은 다른 회사의 의결권 있는 발행주식 총수의 100분의 (___) 초과 소유이다.", answer: "15", options: ["10", "15", "30", "50"] },
  { itemKey: "mk-asset1t", sentence: "책임준비금 적정성 검증 대상 중 자산 규모 요건은 직전 사업연도 말 재무상태표상 자산총액 (___) 이상이다.", answer: "1조원", options: ["1,000억원", "5,000억원", "1조원", "5조원"] },
  { itemKey: "mk-special-account", sentence: "보험업법 제108조 제1항 제2호의 퇴직보험 등 특별계정에서 은행 당좌차월 등 허용된 차입 한도는 각 특별계정 자산의 100분의 (___)이다.", answer: "10", options: ["5", "10", "20", "30"] },
  { itemKey: "mk-silso-committee", sentence: "실손전산시스템운영위원회 위원은 위원장 포함 (___)이다.", answer: "18명", options: ["10명", "15명", "18명", "20명"] },
  { itemKey: "mk-vote-ratios", sentence: "주식회사의 상호회사 전환에 필요한 주주총회 찬성은 출석 주주 의결권의 (___) 이상이면서 발행주식총수의 3분의 1 이상이다.", answer: "3분의 2", options: ["2분의 1", "3분의 2", "4분의 3", "5분의 4"] },
  { itemKey: "mk-vote-ratios", sentence: "상호회사 창립총회의 결의에는 사원 과반수의 출석과 그 의결권의 (___) 이상 찬성이 필요하다.", answer: "4분의 3", options: ["2분의 1", "3분의 2", "4분의 3", "5분의 4"] },
  { itemKey: "mk-one-vote", sentence: "정관에 특별한 규정이 없으면 상호회사 사원총회에서 각 사원이 갖는 의결권은 (___)이다.", answer: "1의결권", options: ["1의결권", "2의결권", "낸 보험료에 비례", "주식 수만큼"] },
  { itemKey: "mk-approval-types", sentence: "보험업을 시작하려면 금융위원회의 (___)를 받아야 한다.", answer: "허가", options: ["허가", "인가", "신고", "등록"] },
  { itemKey: "mk-approval-types", sentence: "보험회사의 해산 결의·합병·보험계약 이전은 금융위원회의 (___)를 받아야 한다.", answer: "인가", options: ["허가", "인가", "신고", "등록"] },
  { itemKey: "mk-approval-types", sentence: "보험회사 등이 소속 보험설계사가 되려는 사람에 대하여 금융위원회에 해야 하는 절차는 (___)이다.", answer: "등록", options: ["허가", "인가", "신고", "등록"] },
  { itemKey: "mk-major-disaster", sentence: "중대산업재해의 사망자 수 기준은 (___) 이상이다.", answer: "1명", options: ["1명", "2명", "3명", "5명"] },
  { itemKey: "mk-withdrawal90", sentence: "생명보험 표준약관에서 짧은 보험기간을 이유로 청약 철회가 제한되는 기준은 보험기간 (___) 이내이다.", answer: "90일", options: ["30일", "60일", "90일", "180일"] },
  { itemKey: "mk-who-does-what", sentence: "보험업법 제118조 제2항에 명시된 매월 업무보고서 제출처는 (___)이다.", answer: "금융위원회", options: ["금융위원회", "금융감독원", "보험개발원", "보험협회"] },
  { itemKey: "mk-s2-exam", sentence: "제49회 신체 2차는 하루에 (___)과목을 교시마다 90분씩 치렀다.", answer: "4", options: ["2", "3", "4", "5"] },
  { itemKey: "mk-s2-daein1", sentence: "대인배상Ⅰ 사망 한도는 피해자 1인당 (___)이다.", answer: "1억5천만원", options: ["1억원", "1억5천만원", "2억원", "3억원"] },
  { itemKey: "mk-s2-daein1", sentence: "대인배상Ⅰ 부상 한도는 최대 (___)이다.", answer: "3천만원", options: ["1천만원", "2천만원", "3천만원", "5천만원"] },
  { itemKey: "mk-s2-hyueop85", sentence: "자동차보험 약관상 휴업손해는 증명된 수입감소액의 (___)를 보상한다.", answer: "85%", options: ["70%", "80%", "85%", "100%"] },
  { itemKey: "mk-s2-busang-wijaryo", sentence: "상해 12~14급 부상 위자료는 (___)이다.", answer: "15만원", options: ["15만원", "20만원", "25만원", "40만원"] },
  { itemKey: "mk-s2-ganbyeong", sentence: "자동차보험 상해 1~2급의 간병비는 실제 입원기간 중 최대 (___)까지 인정한다.", answer: "60일", options: ["15일", "30일", "60일", "90일"] },
  { itemKey: "mk-s2-samang", sentence: "자동차보험 약관상 사망 위자료는 65세 미만 (___)이다.", answer: "8,000만원", options: ["5,000만원", "8,000만원", "1억원", "1억5천만원"] },
  { itemKey: "mk-s2-hoffman240", sentence: "자동차보험 약관상 월 호프만계수 합계는 (___)이 한도이다.", answer: "240", options: ["120", "180", "240", "300"] },
  { itemKey: "mk-s2-sanjae-hyueop", sentence: "산재 휴업급여는 원칙적으로 하루 평균임금의 (___)이다.", answer: "70%", options: ["60%", "70%", "85%", "100%"] },
  { itemKey: "mk-s2-yujok", sentence: "유족이 장례를 지낸 경우 산재 장례비의 원칙적인 기준은 평균임금의 (___)분이다.", answer: "120일", options: ["90일", "120일", "180일", "365일"] },
  { itemKey: "mk-s2-geunjae-order", sentence: "제3자 개입 없이 산재 가입 사업주와 근로자 과실이 겹치면 사업주에게 청구할 금액은 같은 손해에 대응하는 산재급여를 먼저 뺀 뒤 (___)를 한다.", answer: "과실상계", options: ["손익상계", "과실상계", "위자료", "생활비 공제"] },
  { itemKey: "mk-s2-janghae180", sentence: "별도 판정 시기가 없고 장해지급률이 미확정이면 원칙적으로 (___)이 되는 날의 의사 진단으로 고정될 상태를 추정한다.", answer: "180일", options: ["90일", "120일", "180일", "365일"] },
  { itemKey: "mk-s2-silson", sentence: "4세대 실손 일반 비급여의 정률 자기부담은 (___)이다.", answer: "30%", options: ["10%", "20%", "30%", "50%"] },
  { itemKey: "mk-s2-cheokchu", sentence: "척추에 약간의 운동장해가 남으면 지급률은 (___)이다.", answer: "10%", options: ["5%", "10%", "15%", "30%"] },
  { itemKey: "mk-s2-mmt", sentence: "도수근력검사(MMT)는 (___)등급으로 나눈다.", answer: "0~5", options: ["0~3", "0~5", "1~10", "1~14"] },
];

const factKeys = new Set(MUST_KNOW_ITEMS.map((i) => i.key));
export const NUMBER_BLANKS = [
  ...baseBlanks,
  ...extraFacts.map((i) => ({ ...i, itemKey: i.key })),
].filter((b) => factKeys.has(b.itemKey));

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = a[i] as T;
    a[i] = a[j] as T;
    a[j] = tmp;
  }
  return a;
}

type Source = "mix" | "number" | "term";

function buildQuestions(
  allTerms: BlankTerm[],
  source: Source,
  mkStatus: Map<string, string>,
): BlankQuestion[] {
  const rank: Record<BlankTerm["status"], number> = {
    unknown: 0,
    learning: 1,
    unstudied: 2,
    know: 3,
  };

  const terms = allTerms.filter((t) => eligible(t.subject) && t.term.trim() && (t.easy || t.example));
  const termPool: BlankQuestion[] = shuffle(terms)
    .sort((a, b) => rank[a.status] - rank[b.status])
    .map((t) => {
      // 보기는 같은 세부 항목 → 같은 과목 → 나머지 순으로 뽑는다.
      const sameGroup = shuffle(
        terms.filter(
          (x) =>
            x.key !== t.key && x.subject === t.subject && x.group === t.group,
        ),
      );
      const sameSubject = shuffle(
        terms.filter(
          (x) =>
            x.key !== t.key &&
            x.subject === t.subject &&
            x.group !== t.group,
        ),
      );
      const others = shuffle(
        terms.filter((x) => x.key !== t.key && x.subject !== t.subject),
      );
      const distractors = [...new Set(
        [...sameGroup, ...sameSubject, ...others]
          .map((x) => x.term)
          .filter((term) => term !== t.term),
      )].slice(0, 3);
      const quoted = t.example.includes(t.term);
      const [first = "", ...rest] = t.example.split(t.term);
      const hint = (t.easy || t.example).split(t.term).join("○○");
      const before = quoted ? first : hint + " 이 설명에 맞는 용어는 ";
      const after = quoted ? rest.join("○○") : "입니다.";
      return {
        id: `term-${t.key}`,
        kindLabel: `${t.subject} · ${t.group} 빈칸`,
        before,
        after,
        answer: t.term,
        options: shuffle([t.term, ...distractors]),
        recordKey: t.key,
        explainTitle: t.term,
        explainBody: t.memory ? `${t.easy} (${t.memory})` : t.easy,
      };
    });

  const byKey = new Map(MUST_KNOW_ITEMS.map((i) => [i.key, i]));
  const numberPool: BlankQuestion[] = shuffle(NUMBER_BLANKS)
    .sort((a, b) => {
      const ra = mkStatus.get(a.itemKey) === "know" ? 1 : 0;
      const rb = mkStatus.get(b.itemKey) === "know" ? 1 : 0;
      return ra - rb;
    })
    .flatMap((b, idx) => {
      const item = byKey.get(b.itemKey);
      if (!item) return [];
      const [rawBefore = "", rawAfter = ""] = b.sentence.split("___");
      return [
        {
          id: `num-${b.itemKey}-${idx}`,
          kindLabel: `${item.subject} · 숫자·관계 빈칸`,
          // 문장의 (___) 괄호는 빈칸 상자가 대신 보여 주므로 떼어 낸다.
          before: rawBefore.endsWith("(")
            ? rawBefore.slice(0, -1)
            : rawBefore,
          after: rawAfter.startsWith(")") ? rawAfter.slice(1) : rawAfter,
          answer: b.answer,
          options: shuffle(b.options),
          recordKey: b.itemKey,
          explainTitle: item.title,
          explainBody: `${item.answer} — ${item.easy}`,
          source: item.source,
        },
      ];
    });

  if (source === "term") return termPool.slice(0, 10);
  if (source === "number") return numberPool.slice(0, 10);
  const n = Math.max(5, 10 - termPool.length);
  return shuffle([
    ...numberPool.slice(0, n),
    ...termPool.slice(0, Math.max(5, 10 - numberPool.length)),
  ]);
}

export function BlankQuiz({
  terms,
  onAnswer,
}: {
  terms: BlankTerm[];
  onAnswer: (recordKey: string, correct: boolean) => void;
}) {
  const [source, setSource] = usePersistentState<Source>(
    "blank:source",
    "mix",
    isOneOf<Source>("mix", "number", "term"),
  );
  const [questions, setQuestions] =
    usePersistentState<BlankQuestion[] | null>(
      TRACK === "공통" ? "blank:v3:questions" : "blank:v2:questions",
      null,
      isNullableBlankQuestions,
    );
  const [qi, setQi] = usePersistentState("blank:index", 0, isFiniteNumber);
  const [picked, setPicked] = usePersistentState<string | null>(
    "blank:picked",
    null,
    isNullableString,
  );
  const [score, setScore] = usePersistentState(
    "blank:score",
    0,
    isFiniteNumber,
  );

  const progress = useQuery({
    queryKey: ["mustknow"],
    queryFn: () => api.getMustKnowProgress({}),
    staleTime: 30_000,
  });

  const start = () => {
    const mkStatus = new Map(
      (progress.data?.items ?? []).map((r) => [r.key, r.status]),
    );
    const items = buildQuestions(terms, source, mkStatus);
    setQuestions(items.length ? items : null);
    setQi(0);
    setPicked(null);
    setScore(0);
  };

  if (!questions) {
    return (
      <section
        aria-label="빈칸 퀴즈"
        className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-6 shadow-sm"
      >
        <h2 className="text-2xl font-black">빈칸 퀴즈 · 최대 10문제</h2>
        <p className="mt-2 leading-relaxed text-[var(--dim)]">
          빈칸에 들어갈 숫자나 용어를 보기에서 골라요.
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {(
            [
              ["mix", "섞어서"],
              ["number", "숫자·관계만"],
              ["term", "용어만"],
            ] as [Source, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={source === id}
              onClick={() => setSource(id)}
              className={`rounded-2xl py-3 font-black ${
                source === id
                  ? "bg-[var(--accent)] text-[var(--on-accent)]"
                  : "bg-[var(--surface2)] text-[var(--dim)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={start}
          className="mt-4 w-full rounded-2xl bg-[var(--accent)] py-3.5 text-lg font-black text-[var(--on-accent)]"
        >
          빈칸 퀴즈 시작하기
        </button>
      </section>
    );
  }

  if (qi >= questions.length) {
    return (
      <section
        aria-label="빈칸 퀴즈 결과"
        className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-8 text-center shadow-sm"
      >
        <p className="text-sm font-bold text-[var(--dim)]">빈칸 퀴즈 결과</p>
        <p className="mt-2 text-5xl font-black">
          {score} / {questions.length}
        </p>
        <p className="mt-3 text-[var(--dim)]">
          {score === questions.length
            ? "전부 맞혔어요!"
            : score >= questions.length / 2
              ? "틀린 문제의 풀이를 다시 읽어 보세요."
              : "헷갈린 개념부터 다시 익혀 보세요."}
        </p>
        <button
          type="button"
          onClick={start}
          className="mt-5 rounded-full bg-[var(--accent)] px-8 py-3 text-lg font-black text-[var(--on-accent)]"
        >
          새 빈칸 퀴즈 풀기
        </button>
      </section>
    );
  }

  const q = questions[qi] as BlankQuestion;
  // 저장된 퀴즈의 순서와 선택은 유지한다. 이전 버전의 모호한 해설을 다시 표시하지 않는다.
  const fact = q.id.startsWith("num-") ? MUST_KNOW_ITEMS.find(f=>f.key===q.recordKey) : undefined;
  const term = !fact ? terms.find(t=>t.key===q.recordKey) : undefined;
  const wrongTerm = term && picked!==q.answer ? terms.find(t=>t.term===picked&&t.subject===term.subject) : undefined;
  const answered = picked !== null;
  const wasCorrect = picked === q.answer;

  const choose = (opt: string) => {
    if (answered) return;
    setPicked(opt);
    const correct = opt === q.answer;
    if (correct) setScore((s) => s + 1);
    onAnswer(q.recordKey, correct);
  };

  return (
    <section aria-label="빈칸 퀴즈" className="mt-4">
      <div className="flex items-center justify-between text-sm font-bold text-[var(--dim)]">
        <span>
          {qi + 1} / {questions.length}문제
        </span>
        <span>맞힌 문제 {score}개</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--border)]">
        <div
          className="h-full rounded-full bg-[var(--amber)] transition-all"
          style={{ width: `${(qi / questions.length) * 100}%` }}
        />
      </div>

      <div className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-6 shadow-sm">
        <span className="inline-block rounded-full bg-[var(--surface2)] px-3 py-1 text-xs font-black text-[var(--accent)]">
          {q.kindLabel}
        </span>
        <p className="mt-4 text-xl font-bold leading-loose">
          {q.before}
          <span
            className="mx-1 inline-block max-w-full min-w-[5.5rem] rounded-lg px-2 py-0.5 text-center font-black [overflow-wrap:anywhere]"
            style={
              answered
                ? {
                    background: "#087957",
                    color: "#fff",
                  }
                : {
                    background:
                      "color-mix(in srgb, var(--amber) 25%, transparent)",
                    color: "var(--text)",
                  }
            }
          >
            {answered ? q.answer : "(     )"}
          </span>
          {q.after}
        </p>
        <p className="mt-2 text-sm font-bold text-[var(--dim)]">
          {answered ? "위 문장은 빈칸에 정답을 넣은 모습이에요." : "빈칸에 들어갈 답을 하나 고르세요."}
        </p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {q.options.map((opt) => {
          const isAnswer = opt === q.answer;
          const isPicked = picked === opt;
          let cls = "bg-[var(--surface)] shadow-sm";
          if (answered && isAnswer) cls = "answerChip shadow-sm";
          else if (answered && isPicked) cls = "mistakeChip shadow-sm";
          else if (answered) cls = "bg-[var(--surface)] opacity-50 shadow-sm";
          return (
            <button
              key={opt}
              type="button"
              disabled={answered}
              onClick={() => choose(opt)}
              className={`rounded-2xl px-4 py-4 text-center text-lg font-black leading-snug ${cls}`}
            >
              {opt}
              {answered && isAnswer && <span className="block text-sm">{isPicked?"✓ 내가 고른 정답":"✓ 정답"}</span>}
              {answered && isPicked && !isAnswer && <span className="block text-sm">✕ 내가 고른 오답</span>}
            </button>
          );
        })}
      </div>

      {answered && (
        <div
          role="status"
          className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-5 shadow-sm"
        >
          <div className="answerReview">
            {wasCorrect ? <strong>맞혔어요!</strong> :
              <p className="pickedWrong"><strong>✕ 내가 고른 오답</strong>　{picked}</p>}
            <p className="correctText"><strong>✓ 빈칸 정답</strong>　{q.answer}</p>
            {fact ? <>
              {fact.key==="mk-asset1t"&&<p><strong>왜 1조 원일까요?</strong> 이 문제는 자산이 얼마부터 검증 대상이 되는지 물어요. 1조 원은 10,000억 원이에요. {picked==="1,000억원"?"1,000억 원은 그 10분의 1이에요. ":picked==="5,000억원"?"5,000억 원은 그 절반이에요. ":picked==="5조원"?"5조 원인 회사도 대상이지만, 기준은 그보다 낮아요. ":""}‘이상’이므로 딱 1조 원인 회사도 포함돼요.</p>}
              <p><strong className="answerLabel">쉽게 말하면</strong>{fact.easy}</p>
              {fact.key!=="mk-asset1t"&&fact.answer!==q.answer&&<p><strong className="answerLabel">시험에서 쓰는 표현</strong>{fact.answer}</p>}
              <ExamCaution itemKey={fact.key} answer={q.answer} tip={fact.trap}/>
            </> : <>
              {wrongTerm&&<p><strong>내가 고른 말의 뜻</strong>　{wrongTerm.term} · {plainMeaning(wrongTerm)}</p>}
              <p><strong className="answerLabel">정답의 뜻</strong>{term?plainMeaning(term):q.explainBody}</p>
              {term?.example&&<p><strong className="answerLabel">예를 들어 볼게요</strong>{term.example}</p>}
              {term?.memory&&<p><strong className="answerLabel">기억할 점</strong>{term.memory}</p>}
            </>}
          </div>
          {(fact?.source||q.source)&&<p className="mt-2 text-sm text-[var(--dim)]"><strong>출처</strong>　{fact?.source||q.source}</p>}
          <button
            type="button"
            onClick={() => {
              setPicked(null);
              setQi((i) => i + 1);
            }}
            className="mt-4 w-full rounded-2xl bg-[var(--accent)] py-3.5 font-black text-[var(--on-accent)]"
          >
            {qi + 1 >= questions.length ? "결과 보기" : "다음 문제"}
          </button>
        </div>
      )}
    </section>
  );
}
