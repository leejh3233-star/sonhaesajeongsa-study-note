import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { eligible, TRACK } from "./course";
import {allBlanks,findBlank,blankParts,factText} from './lib/factBlanks'
import {rememberVariant} from './lib/factRound'
import {FactBridge,WhyChoice,revealReview} from './learn/FactBridge'
import { MUST_KNOW_ITEMS } from "./MustKnow";
import {moneyText} from "./lib/money"
import { ExamCaution } from "./components/ExamCaution";
import {wordStep,wordHint,distractorsFor,repairOptions} from './lib/wordSteps'
import {WordContrast,TermBridge} from './learn/TermBridge'
import {SymbolArt} from './learn/Picture'
import { plainMeaning } from "./lib/plain";
import {
  isFiniteNumber,
  isNullableString,
  scrollPageToTop,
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
  optionKeys?: string[];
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
        (item.optionKeys===undefined||Array.isArray(item.optionKeys)&&item.optionKeys.length===item.options.length&&item.optionKeys.every(k=>typeof k==='string')) &&
        typeof item.recordKey === "string" &&
        typeof item.explainTitle === "string" &&
        typeof item.explainBody === "string"
      );
    }));

const factKeys = new Set(MUST_KNOW_ITEMS.map((i) => i.key));
export const NUMBER_BLANKS = allBlanks.filter(b=>factKeys.has(b.itemKey));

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
      const words=shuffle([t,...distractorsFor(t,[...sameGroup,...sameSubject,...others])]);
      const quoted = t.example.includes(t.term);
      const [first = "", ...rest] = t.example.split(t.term);
      const hint = (t.easy || t.example).split(t.term).join("○○");
      const before = quoted ? first : hint + " 이 설명에 맞는 용어는 ";
      const after = quoted ? rest.join("○○") : "입니다.";
      return {
        id: `term-${t.key}`,
        kindLabel: `${t.subject} · ${t.group} 빈칸`,
        before: wordHint(t.key)||before,
        after: wordStep(t.key)?'':after,
        answer: t.term,
        options: words.map(o=>o.term),
        optionKeys: words.map(o=>o.key),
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
      return [
        {
          id: `num-${b.itemKey}-${idx}`,
          kindLabel: `${item.subject} · 숫자·관계 빈칸`,
          ...blankParts(b),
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

  const stored = questions[qi] as BlankQuestion;
  let q=stored;
  const sourceTerm=!q.id.startsWith('num-')?terms.find(t=>t.key===q.recordKey):undefined;
  if(sourceTerm&&picked===null){
    const listed=q.options.map((v,i)=>v===q.answer?sourceTerm:terms.find(t=>t.key===q.optionKeys?.[i]&&v===t.term)||
      terms.find(t=>t.term===v&&t.subject===sourceTerm.subject)||terms.find(t=>t.term===v)).filter((t):t is BlankTerm=>!!t)
    const refreshed=repairOptions(sourceTerm,listed,terms,q.options.length)
    if(refreshed!==listed)q={...q,options:refreshed.map(o=>o.term),optionKeys:refreshed.map(o=>o.key)}
  }
  // 저장된 퀴즈의 순서와 선택은 유지한다. 이전 버전의 모호한 해설을 다시 표시하지 않는다.
  const fact = q.id.startsWith("num-") ? MUST_KNOW_ITEMS.find(f=>f.key===q.recordKey) : undefined;
  const current=fact&&findBlank(fact.key,q.answer);
  const parts=current?blankParts(current):q;
  const display=fact?factText:moneyText;
  const term=sourceTerm
  const step=term&&wordStep(term.key)
  const wrongTerm=term&&picked&&picked!==q.answer ?
    terms.find(t=>t.key===q.optionKeys?.[q.options.indexOf(picked)]&&t.term===picked)||
    terms.find(t=>t.term===picked&&t.subject===term.subject)||terms.find(t=>t.term===picked):undefined;
  const answered = picked !== null;
  const wasCorrect = picked === q.answer;

  const choose = (opt: string) => {
    if (answered) return;
    if(q!==stored)setQuestions(questions.map((it,i)=>i===qi?q:it))
    setPicked(opt);
    const correct = opt === q.answer;
    if (correct) setScore((s) => s + 1);
    if(fact&&!correct)rememberVariant(fact.key,q.answer);
    onAnswer(q.recordKey, correct);
  };

  return (
    <section aria-label="빈칸 퀴즈" className={step?"mt-4 sn-terms-blank":"mt-4"}>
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
        {step&&<div className="sn-step-question" data-step-prompt={term?.key} aria-label="용어를 찾는 두 단서">
          {[step[3],step[4]].map((text,i)=><span key={i} data-index={i+1}><SymbolArt name={step[2].split(' ')[i]}/><b>{text}</b></span>)}
        </div>}
        <p className={step?"sn-question-last font-bold":"mt-4 text-xl font-bold leading-loose"}>
          {step?'이 단서에 맞는 용어':parts.before}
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
            {answered ? display(q.answer) : "(     )"}
          </span>
          {!step&&parts.after}
        </p>
        <p className="mt-2 text-sm font-bold text-[var(--dim)]">
          {answered ? step?"위 칸에는 정답이 들어 있어요.":"위 문장은 빈칸에 정답을 넣은 모습이에요." : "빈칸에 들어갈 답을 하나 고르세요."}
        </p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sn-word-options">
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
              onClick={e=>{choose(opt);revealReview(e.currentTarget)}}
              className={`rounded-2xl px-4 py-4 text-center text-lg font-black leading-snug ${cls}`}
            >
              {display(opt)}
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
              <p className="pickedWrong"><strong>✕ 내가 고른 오답</strong>　{display(picked||'')}</p>}
            <p className="correctText"><strong>✓ 빈칸 정답</strong>　{display(q.answer)}</p>
            {fact ? <>
              <WhyChoice itemKey={fact.key} answer={q.answer} picked={picked}/>
              <p><strong className="answerLabel">쉽게 말하면</strong>{factText(fact.easy)}</p>
              {fact.key!=="mk-asset1t"&&factText(fact.answer)!==factText(q.answer)&&<p><strong className="answerLabel">시험에서 쓰는 표현</strong>{factText(fact.answer)}</p>}
              <FactBridge key={q.id} fact={fact} answer={q.answer} picked={picked}/>
              <ExamCaution itemKey={fact.key} answer={q.answer} tip={fact.trap}/>
            </> : <>
              <WordContrast id={q.recordKey} picked={wrongTerm?.key}/>
              {wrongTerm&&(!step||!wordStep(wrongTerm.key))&&<p><strong>내가 고른 말의 뜻</strong>　{wrongTerm.term} · {plainMeaning(wrongTerm)}</p>}
              <p><strong className="answerLabel">정답의 뜻</strong>{term?plainMeaning(term):q.explainBody}</p>
              <TermBridge id={q.recordKey} picked={wrongTerm?.key}/>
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
              scrollPageToTop();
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
