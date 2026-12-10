import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { MUST_KNOW_ITEMS } from "./MustKnow";
import {
  isFiniteNumber,
  isNullableString,
  isOneOf,
  usePersistentState,
} from "./persist";

// 빈칸(괄호) 퀴즈 — 시험지처럼 문장 중간에 ( )를 뚫어 놓고,
// 그 안에 들어갈 숫자·주체·용어를 보기에서 고르는 문제다.
// 숫자 문제는 필수 암기 항목에서 실제로 바꿔 내는 값을 보기로 만들었고,
// 용어 문제는 예문에서 용어만 가렸다.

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
  trap?: string;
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
// itemKey로 쉬운 풀이·함정·출처를 그대로 가져온다.
const NUMBER_BLANKS: {
  itemKey: string;
  sentence: string;
  answer: string;
  options: string[];
}[] = [
  { itemKey: "mk-capital", sentence: "보험회사의 자본금·기금은 (___) 이상이어야 한다.", answer: "300억원", options: ["100억원", "200억원", "300억원", "500억원"] },
  { itemKey: "mk-plan3", sentence: "허가 신청 때 내는 사업계획서·추정재무제표는 업무 시작 후 (___)간 분이다.", answer: "3년", options: ["1년", "2년", "3년", "5년"] },
  { itemKey: "mk-sidebiz7", sentence: "겸영·부수업무는 시작하려는 날의 (___) 전까지 금융위원회에 신고한다.", answer: "7일", options: ["3일", "7일", "14일", "30일"] },
  { itemKey: "mk-foreign30", sentence: "외국보험회사 국내사무소는 설치한 날부터 (___) 이내에 금융위원회에 신고한다.", answer: "30일", options: ["7일", "15일", "30일", "60일"] },
  { itemKey: "mk-notice2w", sentence: "자본감소·조직변경 결의는 결의한 날부터 (___) 이내에 공고한다.", answer: "2주", options: ["1주", "2주", "3주", "4주"] },
  { itemKey: "mk-objection1m", sentence: "조직변경·계약 이전에 이의를 말할 수 있는 기간은 (___) 이상의 기간으로 정한다.", answer: "1개월", options: ["15일", "1개월", "2개월", "3개월"] },
  { itemKey: "mk-mutual100", sentence: "상호회사는 사원 (___) 이상으로 만든다.", answer: "100명", options: ["30명", "50명", "100명", "200명"] },
  { itemKey: "mk-designer-ban", sentence: "벌금형을 받으면 보험설계사가 될 수 없는 기간은 (___)이다.", answer: "2년", options: ["1년", "2년", "3년", "5년"] },
  { itemKey: "mk-designer-edu", sentence: "보험설계사 보수교육은 등록일 기준 매 (___)이 된 날부터 6개월 이내에 받는다.", answer: "2년", options: ["1년", "2년", "3년", "5년"] },
  { itemKey: "mk-suspension6", sentence: "보험설계사 업무정지는 (___) 이내의 기간을 정해 한다.", answer: "6개월", options: ["3개월", "6개월", "9개월", "12개월"] },
  { itemKey: "mk-articles7", sentence: "정관을 바꾸면 변경한 날부터 (___) 이내에 금융위원회에 알린다.", answer: "7일", options: ["5일", "7일", "10일", "15일"] },
  { itemKey: "mk-report5", sentence: "최대주주가 바뀌면 사유가 생긴 날부터 (___) 이내에 보고한다.", answer: "5일", options: ["3일", "5일", "7일", "10일"] },
  { itemKey: "mk-books", sentence: "재무제표는 장부 폐쇄부터 (___) 이내에 금융위원회에 제출한다.", answer: "3개월", options: ["1개월", "2개월", "3개월", "6개월"] },
  { itemKey: "mk-adjuster", sentence: "손해사정사 시험은 (___)이 실시한다.", answer: "금융감독원장", options: ["금융위원회", "금융감독원장", "보험개발원장", "보험협회장"] },
  { itemKey: "mk-adjuster", sentence: "손해사정사는 시험 합격 후 (___) 실무수습을 마치고 금융위원회에 등록한다.", answer: "6개월", options: ["3개월", "6개월", "9개월", "12개월"] },
  { itemKey: "mk-terms-cancel", sentence: "약관을 주지 않고 설명도 안 했으면 계약이 성립한 날부터 (___) 이내에 취소할 수 있다.", answer: "3개월", options: ["1개월", "2개월", "3개월", "6개월"] },
  { itemKey: "mk-policy-objection", sentence: "보험증권 내용에 이의를 말할 수 있는 기간은 증권 교부일부터 (___)을 내리지 못한다.", answer: "1월", options: ["10일", "1월", "2월", "3월"] },
  { itemKey: "mk-premium2m", sentence: "첫 보험료를 안 낸 채 계약 성립 후 (___)이 지나면 해제된 것으로 본다.", answer: "2월", options: ["1월", "2월", "3월", "6월"] },
  { itemKey: "mk-premium2m", sentence: "첫 보험료를 안 내면 계약은 (___)된 것으로 본다.", answer: "해제", options: ["해지", "해제", "취소", "무효"] },
  { itemKey: "mk-payout10", sentence: "약정이 없으면 보험금은 금액을 정한 날부터 (___) 이내에 지급한다.", answer: "10일", options: ["5일", "7일", "10일", "14일"] },
  { itemKey: "mk-limitation", sentence: "보험금청구권의 소멸시효는 (___)이다.", answer: "3년", options: ["1년", "2년", "3년", "5년"] },
  { itemKey: "mk-limitation", sentence: "보험료청구권의 소멸시효는 (___)이다.", answer: "2년", options: ["1년", "2년", "3년", "5년"] },
  { itemKey: "mk-disclosure", sentence: "고지의무를 어긴 것을 안 날부터 (___) 이내에 계약을 해지할 수 있다.", answer: "1개월", options: ["1개월", "3개월", "1년", "3년"] },
  { itemKey: "mk-car-transfer", sentence: "자동차 양도 통지를 받고 (___) 안에 답이 없으면 승낙한 것으로 본다.", answer: "10일", options: ["3일", "5일", "10일", "30일"] },
  { itemKey: "mk-special-benefit", sentence: "특별이익 제공 금지의 예외는 최초 1년간 보험료의 100분의 (___)과 3만원 중 적은 금액이다.", answer: "10", options: ["3", "5", "10", "20"] },
  { itemKey: "mk-subsidiary", sentence: "자회사는 의결권 있는 주식 총수의 100분의 (___)을 초과해 소유한 회사다.", answer: "50", options: ["10", "30", "50", "70"] },
  { itemKey: "mk-asset1t", sentence: "책임준비금 검증을 받아야 하는 회사는 직전 사업연도 말 자산총액 (___) 이상이다.", answer: "1조원", options: ["1,000억원", "5,000억원", "1조원", "5조원"] },
  { itemKey: "mk-special-account", sentence: "특별계정 차입은 각 특별계정 자산의 100분의 (___) 범위에서 가능하다.", answer: "10", options: ["5", "10", "20", "30"] },
  { itemKey: "mk-silso-committee", sentence: "실손전산시스템운영위원회 위원은 위원장 포함 (___)이다.", answer: "18명", options: ["10명", "15명", "18명", "20명"] },
  { itemKey: "mk-vote-ratios", sentence: "조직변경 결의는 출석한 의결권의 (___) 찬성이 필요하다.", answer: "3분의 2", options: ["2분의 1", "3분의 2", "4분의 3", "5분의 4"] },
  { itemKey: "mk-vote-ratios", sentence: "상호회사 창립총회 결의는 의결권의 (___) 찬성이 필요하다.", answer: "4분의 3", options: ["2분의 1", "3분의 2", "4분의 3", "5분의 4"] },
  { itemKey: "mk-one-vote", sentence: "상호회사 사원의 의결권은 1인이 (___)이다.", answer: "1의결권", options: ["1의결권", "2의결권", "낸 보험료에 비례", "주식 수만큼"] },
  { itemKey: "mk-approval-types", sentence: "보험업을 시작하려면 금융위원회의 (___)를 받아야 한다.", answer: "허가", options: ["허가", "인가", "신고", "등록"] },
  { itemKey: "mk-approval-types", sentence: "해산·합병·계약 이전은 금융위원회의 (___)를 받아야 한다.", answer: "인가", options: ["허가", "인가", "신고", "등록"] },
  { itemKey: "mk-approval-types", sentence: "보험설계사와 손해사정사는 금융위원회에 (___)한다.", answer: "등록", options: ["허가", "인가", "신고", "등록"] },
  { itemKey: "mk-major-disaster", sentence: "중대산업재해는 사망 (___) 이상인 재해를 말한다.", answer: "1명", options: ["1명", "2명", "3명", "5명"] },
  { itemKey: "mk-withdrawal90", sentence: "보험기간 (___) 이하인 계약은 청약 철회가 제한된다.", answer: "90일", options: ["30일", "60일", "90일", "180일"] },
  { itemKey: "mk-who-does-what", sentence: "보험료 계산 자료를 만드는 요율산출기관은 (___)이다.", answer: "보험개발원", options: ["금융위원회", "금융감독원", "보험개발원", "보험협회"] },
  { itemKey: "mk-s2-exam", sentence: "신체 2차는 하루에 (___)과목을 교시마다 90분씩 논문형으로 본다.", answer: "4", options: ["2", "3", "4", "5"] },
  { itemKey: "mk-s2-daein1", sentence: "대인배상Ⅰ 사망 한도는 피해자 1인당 (___)이다.", answer: "1억5천만원", options: ["1억원", "1억5천만원", "2억원", "3억원"] },
  { itemKey: "mk-s2-daein1", sentence: "대인배상Ⅰ 부상 한도는 최대 (___)이다.", answer: "3천만원", options: ["1천만원", "2천만원", "3천만원", "5천만원"] },
  { itemKey: "mk-s2-hyueop85", sentence: "자동차 휴업손해는 수입감소액의 (___)를 보상한다.", answer: "85%", options: ["70%", "80%", "85%", "100%"] },
  { itemKey: "mk-s2-busang-wijaryo", sentence: "상해 12~14급 부상 위자료는 (___)이다.", answer: "15만원", options: ["15만원", "20만원", "25만원", "40만원"] },
  { itemKey: "mk-s2-ganbyeong", sentence: "간병비는 상해 1~2급 (___) 한도로 인정된다.", answer: "60일", options: ["15일", "30일", "60일", "90일"] },
  { itemKey: "mk-s2-samang", sentence: "사망 위자료는 65세 미만 (___)이다.", answer: "8,000만원", options: ["5,000만원", "8,000만원", "1억원", "1억5천만원"] },
  { itemKey: "mk-s2-hoffman240", sentence: "호프만계수 합계는 (___)이 한도이다.", answer: "240", options: ["120", "180", "240", "300"] },
  { itemKey: "mk-s2-sanjae-hyueop", sentence: "산재 휴업급여는 평균임금의 (___)이다.", answer: "70%", options: ["60%", "70%", "85%", "100%"] },
  { itemKey: "mk-s2-yujok", sentence: "산재 장례비는 평균임금의 (___)분이다.", answer: "120일", options: ["90일", "120일", "180일", "365일"] },
  { itemKey: "mk-s2-geunjae-order", sentence: "근재 계산에서는 (___)를 먼저 적용하고 산재급여를 나중에 공제한다.", answer: "과실상계", options: ["손익상계", "과실상계", "위자료", "생활비 공제"] },
  { itemKey: "mk-s2-janghae180", sentence: "후유장해 지급률이 확정되지 않으면 (___)이 되는 날의 진단으로 판정한다.", answer: "180일", options: ["90일", "120일", "180일", "365일"] },
  { itemKey: "mk-s2-silson", sentence: "4세대 실손 비급여 자기부담률은 (___)이다.", answer: "30%", options: ["10%", "20%", "30%", "50%"] },
  { itemKey: "mk-s2-cheokchu", sentence: "척추에 약간의 운동장해가 남으면 지급률은 (___)이다.", answer: "10%", options: ["5%", "10%", "15%", "30%"] },
  { itemKey: "mk-s2-mmt", sentence: "도수근력검사(MMT)는 (___)등급으로 나눈다.", answer: "0~5", options: ["0~3", "0~5", "1~10", "1~14"] },
];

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
  terms: BlankTerm[],
  source: Source,
  mkStatus: Map<string, string>,
): BlankQuestion[] {
  const rank: Record<BlankTerm["status"], number> = {
    unknown: 0,
    learning: 1,
    unstudied: 2,
    know: 3,
  };

  const termPool: BlankQuestion[] = shuffle(
    terms.filter((t) => t.example.includes(t.term)),
  )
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
      const distractors = [...sameGroup, ...sameSubject, ...others]
        .slice(0, 3)
        .map((x) => x.term);
      const [before = ""] = t.example.split(t.term);
      return {
        id: `term-${t.key}`,
        kindLabel: `${t.subject} · ${t.group} 빈칸`,
        before,
        after: t.example.split(t.term).slice(1).join("○○"),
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
          trap: item.trap,
          source: item.source,
        },
      ];
    });

  if (source === "term") return termPool.slice(0, 10);
  if (source === "number") return numberPool.slice(0, 10);
  return shuffle([
    ...numberPool.slice(0, 5),
    ...termPool.slice(0, 5),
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
      "blank:questions",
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
    setQuestions(buildQuestions(terms, source, mkStatus));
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
        <h2 className="text-2xl font-black">빈칸(괄호) 퀴즈 10문제</h2>
        <p className="mt-2 leading-relaxed text-[var(--dim)]">
          시험지처럼 문장 중간에 ( )를 뚫어 놓았어요. 괄호 안에 들어갈
          숫자·주체·용어를 보기에서 골라요. 숫자 보기는 기출에서 실제로
          바꿔 낸 값들로 만들었어요.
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
            ? "전부 맞혔어요. 숫자 말장난이 이제 보여요."
            : score >= questions.length / 2
              ? "잘하고 있어요. 틀린 숫자는 필수 암기에서 자동으로 다시 봐요."
              : "괜찮아요. 틀린 항목부터 필수 암기 탭에서 외워 봐요."}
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
            className="mx-1 inline-block min-w-[5.5rem] rounded-lg px-2 py-0.5 text-center font-black"
            style={
              answered
                ? {
                    background: wasCorrect ? "var(--mint)" : "var(--coral)",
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
          괄호 안에 들어갈 말을 골라 보세요.
        </p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {q.options.map((opt) => {
          const isAnswer = opt === q.answer;
          const isPicked = picked === opt;
          let cls = "bg-[var(--surface)] shadow-sm";
          if (answered && isAnswer) cls = "bg-[var(--mint)] text-white shadow-sm";
          else if (answered && isPicked) cls = "bg-[var(--coral)] text-white shadow-sm";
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
              {answered && isAnswer && " ✓"}
              {answered && isPicked && !isAnswer && " ✕"}
            </button>
          );
        })}
      </div>

      {answered && (
        <div
          role="status"
          className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-5 shadow-sm"
        >
          <p className="text-lg font-black">
            {wasCorrect
              ? "맞혔어요!"
              : `아쉬워요. 괄호에는 ${q.answer}이(가) 들어가요.`}
          </p>
          <p className="mt-2 font-black text-[var(--accent)]">
            {q.explainTitle}
          </p>
          <p className="mt-1 leading-relaxed">{q.explainBody}</p>
          {q.trap && (
            <p
              className="mt-3 rounded-xl px-4 py-3 leading-relaxed"
              style={{
                background:
                  "color-mix(in srgb, var(--coral) 12%, transparent)",
              }}
            >
              <span className="font-black" style={{ color: "var(--coral)" }}>
                이렇게 바꿔 내요 ·{" "}
              </span>
              {q.trap}
            </p>
          )}
          {q.source && (
            <p className="mt-2 text-sm font-bold text-[var(--dim)]">
              출처: {q.source}
            </p>
          )}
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
