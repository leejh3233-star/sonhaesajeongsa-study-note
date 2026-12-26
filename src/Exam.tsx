import {NextReview} from './learn/NextReview'
import {ArchiveEntry} from './learn/FirstArchive'
import './components/quietExam.css'
import {useExamPath} from './learn/nav'
import {recordPick} from './learn/attempts'
import {AnswerText} from "./components/AnswerText"
import {answerLabel, choiceGuide, ChoiceGuide, TrapNotes} from "./components/ChoiceGuide"
import {markedLabel,pickLabel,statementLabel} from './learn/ChoiceReview'
import {FirstLesson} from "./components/BasicLesson"
import {PlainMeaning} from "./components/PlainMeaning"
import {RuleNote} from "./components/RuleNote"
import {ruleFor} from "./lib/verifiedRules"
import { ConceptNote, correctionNotes } from "./components/FirstAnswer";
import { FirstSession } from "./components/FirstSession";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import { useJobs } from "./jobs";
import { isAllAccepted, isConceptPractice, questionTables } from "./lib/questions";
import firstIndex from "./firstIndex.json";
import {
  isBoolean,
  isFiniteNumber,
  isNullableString,
  isOneOf,
  usePersistentState,
} from "./persist";

type ExamData = ApiResponse<typeof api, "getExam">;
type Question = ExamData["questions"][number];
type Breakdown = ApiResponse<typeof api, "breakdownQuestion">["breakdown"];
export interface ExamTerm {
  key: string;
  term: string;
  easy: string;
  example: string;
  memory: string;
}

const SUBJECTS = ["보험업법", "보험계약법", "손해사정이론"] as const;
const LABELS = ["①", "②", "③", "④"];
const paperYears = [...new Set(firstIndex.map(p => p.year))].sort((a, b) => b - a);

function FirstPapers() {
  return (
    <details className="mt-3 rounded-[var(--radius)] bg-[var(--surface)] px-4 py-3 shadow-sm">
      <summary className="cursor-pointer font-black text-[var(--accent)]">
        1차 시험지 PDF · {paperYears.at(-1)}~{paperYears[0]}년
      </summary>
      <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
        과목을 누르면 새 창에서 시험지가 열려요. 정답은{" "}
        <a className="underline" href="https://certi.kidi.or.kr/" target="_blank" rel="noopener noreferrer">보험개발원</a>
        의 회차별 확정답안에서 확인하세요.
      </p>
      {paperYears.map(year => (
        <div className="mt-3" key={year}>
          <p className="text-sm font-bold">{year}년 · 제{firstIndex.find(p => p.year === year)?.round}회</p>
          <div className="mt-1 grid grid-cols-3 gap-1.5">
            {firstIndex.filter(p => p.year === year).map(p => (
              <a key={p.subject} href={p.url} target="_blank" rel="noopener noreferrer"
                aria-label={year + "년 " + p.subject + " 시험지 PDF 새 창에서 열기"}
                className="flex min-h-11 items-center justify-center rounded-xl bg-[var(--surface2)] px-1 text-center text-sm font-bold text-[var(--accent)]">
                {p.subject}
              </a>
            ))}
          </div>
        </div>
      ))}
      <a href="https://www.claimadjuster.kr/objective" target="_blank" rel="noopener noreferrer"
        className="mt-3 inline-block text-sm font-bold text-[var(--dim)] underline">
        시험지 출처 · 손해사정사 기출 아카이브
      </a>
    </details>
  );
}

function Passage({ q, words }: { q: Question; words: string[] }) {
  const table = questionTables[q.id];
  return (
    <div className="mt-3 rounded-2xl bg-[var(--surface2)] px-3 py-3 leading-[1.8]">
      {table ? (
        <>
          {table.before && <p className="mb-2 whitespace-pre-wrap">{highlight(table.before, words)}</p>}
          <table className="w-full text-center text-sm tabular-nums" aria-label={q.no + "번 자료"}>
            <thead>
              <tr>{table.head.map(h => <th scope="col" key={h} className="p-1">{highlight(h, words)}</th>)}</tr>
            </thead>
            <tbody>
              {table.rows.map(([label, ...values]) => (
                <tr key={label} className="border-t border-[var(--border)]">
                  <th scope="row" className="p-1.5">{highlight(label, words)}</th>
                  {values.map((v, i) => <td key={i} className="p-1">{v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          {table.after && <p className="mt-2">{highlight(table.after, words)}</p>}
        </>
      ) : <p className="whitespace-pre-wrap">{highlight(q.passage, words)}</p>}
    </div>
  );
}

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function highlight(text: string, words: string[]): ReactNode {
  const usable = [...new Set(words.filter((w) => w && text.includes(w)))].sort(
    (a, b) => b.length - a.length,
  );
  if (!usable.length) return text;
  const re = new RegExp(`(${usable.map(escapeRegExp).join("|")})`, "g");
  return text.split(re).map((chunk, i) =>
    usable.includes(chunk) ? (
      <mark
        key={i}
        className="rounded text-inherit"
        style={{
          background: "color-mix(in srgb, var(--amber) 45%, transparent)",
        }}
      >
        {chunk}
      </mark>
    ) : (
      <span key={i}>{chunk}</span>
    ),
  );
}

type StatusFilter = "all" | "unsolved" | "wrong" | "correct";

function ungradedLabel(id: string) {
  if (isConceptPractice(id)) return "개념 연습 · 비채점";
  if (isAllAccepted(id)) return "전항 인정 · 채점 제외";
}

function matchesStatus(status: StatusFilter, correct: boolean | null) {
  return status === "all" || status === (correct === null ? "unsolved" : correct ? "correct" : "wrong");
}

export function Exam({
  terms,
  onNotice,
}: {
  terms: ExamTerm[];
  onNotice: (msg: string) => void;
}) {
  const queryClient = useQueryClient();
  const jobs = useJobs();
  const [testing, setTesting] = usePersistentState("first:open", false, isBoolean);
  const [round, setRound] = usePersistentState<number>(
    "exam:round",
    49,
    isFiniteNumber,
  );
  const [subject, setSubject] = usePersistentState<string>(
    "exam:subject",
    "보험업법",
    isOneOf<string>("보험업법", "보험계약법", "손해사정이론"),
  );
  const [status, setStatus] = usePersistentState<StatusFilter>(
    "exam:status",
    "all",
    isOneOf<StatusFilter>("all", "unsolved", "wrong", "correct"),
  );
  const [keyword, setKeyword] = usePersistentState<string | null>(
    "exam:keyword",
    null,
    isNullableString,
  );
  const [currentId, setCurrentId] = usePersistentState<string | null>(
    "exam:current",
    null,
    isNullableString,
  );
  const questionTop=useRef<HTMLDivElement>(null)
  const [quiet,setQuiet]=usePersistentState("exam:quiet",false,isBoolean)
  const [spot,setSpot]=useState<{id:string;term:string}>()
  const [showAI,setShowAI]=useState(false)
  const [shown,reveal]=usePersistentState<string|null>("exam:shown",null,isNullableString)
  const path=useExamPath(screen=>{
    setTesting(screen==='sheet')
    setQuiet(screen==='reading')
    setSpot(undefined)
    setShowAI(false)
  })
  const [pickedMap, setPickedMap] = useState<Record<string, number>>({});
  const [breakdowns, setBreakdowns] = useState<Record<string, Breakdown>>({});
  // 분해 중인 문제들. 문제마다 따로 표시해서, 한 문제가 분석 중이어도
  // 다음 문제로 넘어가 또 분해를 걸어 둘 수 있다.
  const [pendingIds, setPendingIds] = useState<ReadonlySet<string>>(
    () => new Set<string>(),
  );
  const cacheTriedRef = useRef<Set<string>>(new Set());
  const [openTermKey, setOpenTermKey] = usePersistentState<string | null>(
    "exam:open-term",
    null,
    isNullableString,
  );
  const [showAnalysis, setShowAnalysis] = usePersistentState(
    "exam:analysis",
    false,
    isBoolean,
  );
  const [confirmReset, setConfirmReset] = useState(false);

  const exam = useQuery({
    queryKey: ["exam"],
    queryFn: () => api.getExam({}),
    staleTime: 30_000,
    enabled: !testing || jobs.focus?.tab === "exam",
  });

  const record = useMutation({
    mutationFn: (args: { questionId: string; picked: number }) =>
      api.recordExamAnswer(args),
    onSuccess: ({ correct }, { questionId, picked }) => {
      if(!recordPick(questionId,picked,'quiz'))onNotice("반복 횟수를 기록하지 못했어요. 저장 공간을 확인해 주세요.");
      queryClient.setQueryData<ExamData>(["exam"], old => old && ({
        ...old,
        questions: old.questions.map(q => q.id === questionId
          ? { ...q, picked, correct, attempts: q.attempts + 1 }
          : q),
      }));
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (_, { questionId }) => {
      setPickedMap(prev => {
        const next = { ...prev };
        delete next[questionId];
        return next;
      });
      onNotice("풀이 기록을 저장하지 못했어요.");
    },
  });

  // 분해는 백그라운드 작업으로 건다. 다른 문제·다른 탭으로 넘어가도
  // 계속 분석되고, 끝나면 아래 알림으로 알려 준다.
  const startBreakdown = (q: Question, refresh = false) => {
    if (ungradedLabel(q.id) || pendingIds.has(q.id)) return;
    setPendingIds((prev) => new Set(prev).add(q.id));
    jobs
      .start(
        {
          kind: "breakdown",
          label: `제${q.round}회 ${q.subject} ${q.no}번 분해`,
          tab: "exam",
          questionId: q.id,
        },
        () =>
          api.breakdownQuestion({ questionId: q.id, refresh }),
      )
      .then((data) => {
        setBreakdowns((prev) => ({ ...prev, [q.id]: data.breakdown }));
        queryClient.setQueryData<ExamData>(["exam"], (old) =>
          old
            ? {
                ...old,
                questions: old.questions.map((x) =>
                  x.id === q.id ? { ...x, hasBreakdown: true } : x,
                ),
              }
            : old,
        );
        queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      })
      .catch((e: unknown) =>
        onNotice(
          e instanceof Error && e.message
            ? `제${q.round}회 ${q.subject} ${q.no}번을 분해하지 못했어요. ${e.message}`
            : `제${q.round}회 ${q.subject} ${q.no}번을 분해하지 못했어요. 다시 눌러 주세요.`,
        ),
      )
      .finally(() => {
        setPendingIds((prev) => {
          const next = new Set(prev);
          next.delete(q.id);
          return next;
        });
      });
  };

  const reset = useMutation({
    mutationFn: () => api.resetExam({}),
    onSuccess: () => {
      setPickedMap({});
      setCurrentId(null);
      setOpenTermKey(null);
      onNotice("기출 풀이 기록을 초기화했어요.");
      queryClient.invalidateQueries({ queryKey: ["exam"] });
    },
    onError: () => onNotice("초기화하지 못했어요."),
  });

  const questions = useMemo(() => exam.data?.questions ?? [], [exam.data]);
  const termByKey = useMemo(
    () => new Map(terms.map((t) => [t.key, t])),
    [terms],
  );
  const statByKey = useMemo(
    () => new Map((exam.data?.termStats ?? []).map((s) => [s.key, s])),
    [exam.data],
  );

  const pickedOf = (q: Question) => ungradedLabel(q.id) ? null : pickedMap[q.id] ?? q.picked;
  const correctOf = (q: Question) => {
    const p = pickedOf(q);
    return p === null ? null : q.answers.includes(p);
  };

  const filtered = useMemo(
    () =>
      questions.filter((q) => {
        if (q.round !== round || q.subject !== subject) return false;
        if (keyword && !q.termKeys.includes(keyword)) return false;
        if (ungradedLabel(q.id)) return status === "all";
        // 답을 고른 직후에는 결과가 필터와 달라져도 현재 문항과 해설을 유지한다.
        return q.id === currentId || matchesStatus(status, correctOf(q));
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [questions, round, subject, status, keyword, pickedMap, currentId],
  );

  const current =
    filtered.find((q) => q.id === currentId) ?? filtered[0] ?? null;
  const currentIndex = current
    ? filtered.findIndex((q) => q.id === current.id)
    : -1;

  function selectKeyword(key: string) {
    if (keyword === key) {
      setKeyword(null);
      return;
    }
    const matches = questions.filter(q => q.termKeys.includes(key));
    const first = matches.find(q => q.round === round && q.subject === subject)
      ?? matches.find(q => q.subject === subject)
      ?? matches.find(q => q.round === round)
      ?? matches[0];
    if (!first) return;
    setKeyword(key);
    setRound(first.round);
    setSubject(first.subject);
    setStatus("all");
    setCurrentId(first.id);
    setOpenTermKey(null);
  }

  // 분석 완료 알림을 눌렀을 때 그 문제로 바로 이동한다
  const focusHandledRef = useRef(0);
  useEffect(() => {
    const focus = jobs.focus;
    if (!focus || focus.tab !== "exam" || !focus.questionId) return;
    if (focusHandledRef.current === focus.nonce) return;
    const q = questions.find((x) => x.id === focus.questionId);
    if (!q) return;
    focusHandledRef.current = focus.nonce;
    setTesting(false);
    setRound(q.round);
    setSubject(q.subject);
    setStatus("all");
    setKeyword(null);
    setCurrentId(q.id);
    setOpenTermKey(null);
  }, [jobs.focus, questions]);

  // 이미 분해해 둔 문제는 열자마자 바로 보여 준다 (다시 누를 필요 없이)
  const currentIdForCache = current?.id;
  const currentHasBreakdown = current?.hasBreakdown ?? false;
  useEffect(() => {
    if (testing) return;
    if (!currentIdForCache || ungradedLabel(currentIdForCache) || !currentHasBreakdown) return;
    if (breakdowns[currentIdForCache]) return;
    if (cacheTriedRef.current.has(currentIdForCache)) return;
    cacheTriedRef.current.add(currentIdForCache);
    api
      .getCachedBreakdown({ questionId: currentIdForCache })
      .then((data) => {
        if (data.breakdown) {
          const loaded = data.breakdown;
          setBreakdowns((prev) =>
            prev[currentIdForCache]
              ? prev
              : { ...prev, [currentIdForCache]: loaded },
          );
        }
      })
      .catch(() => {});
  }, [testing, currentIdForCache, currentHasBreakdown, breakdowns]);

  const gradable = questions.filter((q) => !ungradedLabel(q.id));
  const solved = gradable.filter((q) => pickedOf(q) !== null);
  const correctCount = solved.filter((q) => correctOf(q)).length;

  const choose = (q: Question, picked: number) => {
    if (ungradedLabel(q.id)||(pickedOf(q)===picked&&(!quiet||shown===q.id))) return;
    if(quiet)reveal(q.id)
    setSpot(undefined)
    setCurrentId(q.id);
    setPickedMap((prev) => ({ ...prev, [q.id]: picked }));
    record.mutate({ questionId: q.id, picked });
  };

  function focusQuestion(){
    requestAnimationFrame(()=>{
      questionTop.current?.scrollIntoView({block:"start",behavior:"instant"})
      questionTop.current?.focus({preventScroll:true})
    })
  }
  function toggleQuiet(next:boolean){
    if(!next&&path.close())return
    if(next){path.open('reading');reveal(null);setShowAI(false)}
    setQuiet(next)
    setSpot(undefined)
    if(next)focusQuestion()
    else requestAnimationFrame(()=>document.querySelector('.first-picker')?.scrollIntoView({block:'start'}))
  }
  useEffect(()=>{setSpot(undefined);setShowAI(false)},[current?.id])
  const move = (dir: 1 | -1) => {
    if (!filtered.length) return;
    reveal(null)
    if(filtered.length===1){
      if(quiet&&path.close())return
      setCurrentId(null)
      setQuiet(false)
      requestAnimationFrame(()=>document.querySelector('.first-picker [aria-label="풀이 상태 고르기"]')?.scrollIntoView({block:'start'}))
      return
    }
    const next =
      filtered[(currentIndex + dir + filtered.length) % filtered.length];
    if (next) {
      setCurrentId(next.id);
      setOpenTermKey(null);
      focusQuestion();
    }
  };

  function openPaper(next:boolean){
    if(!next&&path.close())return
    if(next)path.open('sheet')
    setTesting(next)
    if(!next)requestAnimationFrame(()=>document.querySelector('[aria-label="1차 시험 선택"]')?.scrollIntoView({block:'start'}))
  }
  if (testing) return <FirstSession running onRun={openPaper} />;
  const start = (
    <>
      <h2 className="text-xl font-black">공통 1차 기출</h2>
      {current&&<div className="qe-quick">
        <span>제{current.round}회 {current.subject} · {current.no}번</span>
        <button type="button" onClick={()=>toggleQuiet(true)}>바로 풀기 ›</button>
      </div>}
      <ArchiveEntry/>
      <FirstSession running={false} onRun={openPaper} />
      <FirstPapers />
      <div className="qe-recent">
        <h3 className="text-lg font-black">한 문제씩 정답 확인</h3>

      </div>
    </>
  );
  if (exam.isPending) {
    return (
      <section className="mt-6">
        {start}
        <p className="py-16 text-center text-[var(--dim)]">연습 문제를 불러오는 중이에요…</p>
      </section>
    );
  }
  if (exam.error || !exam.data) {
    return (
      <section className="mt-6">
        {start}
        <div className="py-16 text-center">
          <p className="mb-4">연습 문제를 불러오지 못했어요.</p>
          <button
            type="button"
            onClick={() => exam.refetch()}
            className="rounded-full bg-[var(--accent)] px-5 py-2 font-bold text-[var(--on-accent)]"
          >
            다시 불러오기
          </button>
        </div>
      </section>
    );
  }

  const currentTerms = current
    ? current.termKeys
        .map((k) => termByKey.get(k))
        .filter((t): t is ExamTerm => Boolean(t))
    : [];
  // 문제를 처음 읽을 때는 표시하지 않는다. 한 단어를 직접 지정했을 때만 해당 문항에 표시한다.
  const term=currentTerms.find(t=>t.key===openTermKey)
  const termName=term?.term.split(" (")[0]
  const canFind=termName&&current&&[current.stem,current.passage,...current.choices].some(t=>t?.includes(termName))
  const highlightWords=termName&&spot&&current?.id===spot.id&&spot.term===termName?[termName]:[]
  const focused=!!current&&quiet
  const masked=focused&&current?.id!==shown
  const saved=current?pickedOf(current):null
  const currentPicked=masked?null:saved;
  const currentCorrect = current ? correctOf(current) : null;
  const ungraded = current && ungradedLabel(current.id);
  const storedBreakdown=current&&!ungraded?breakdowns[current.id]:undefined
  const currentBreakdown = !focused||showAI?storedBreakdown:undefined;
  const review = current && ruleFor({stage:1,year:current.round+1977,subject:current.subject,number:current.no});

  return (
    <section aria-label="기출 분해" className="mt-6">
      {!focused&&<div className="first-picker">
      {start}
      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
        제48·49회 {questions.length}문항 · 아래에서 바로 풀고 해설을 확인해요. 시험 답안과 따로 저장돼요.
      </p>

      <div className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
        <p className="font-black">
          풀이 {solved.length} / {gradable.length}문항
          {solved.length > 0 &&
            ` · 정답률 ${Math.round((correctCount / solved.length) * 100)}%`}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
          계산 방법만 연습하는 문제와 모든 답을 인정한 문제는 모두 {questions.length - gradable.length}개예요. 점수에 넣지 않아요. ‘전체’에서 해설을 볼 수 있어요.
        </p>
        <div className="mt-3 grid gap-2">
          {SUBJECTS.map((s) => {
            const qs = gradable.filter((q) => q.subject === s);
            const done = qs.filter((q) => pickedOf(q) !== null);
            const right = done.filter((q) => correctOf(q)).length;
            return (
              <div key={s} className="flex items-center gap-3 text-sm">
                <span className="w-20 shrink-0 font-black">{s}</span>
                <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--border)]">
                  <span
                    className="block h-full rounded-full bg-[var(--accent)]"
                    style={{ width: `${(done.length / qs.length) * 100}%` }}
                  />
                </span>
                <span className="shrink-0 font-bold text-[var(--dim)]">
                  {done.length}/{qs.length}
                  {done.length > 0 && ` · ${right}개 맞힘`}
                </span>
              </div>
            );
          })}
        </div>
        <button
          type="button"
          aria-expanded={showAnalysis}
          onClick={() => setShowAnalysis(!showAnalysis)}
          className="mt-3 rounded-full bg-[var(--surface2)] px-4 py-1.5 text-sm font-black text-[var(--accent)]"
        >
          {showAnalysis ? "기출 단어 분석 닫기" : "기출 단어 분석 보기"}
        </button>
        {showAnalysis && (
          <div className="mt-3">
            <p className="text-sm leading-relaxed text-[var(--dim)]">
              제48·49회에서 자주 나온 단어예요. 단어를 누르면 그 단어가 있는 회차와
              과목으로 이동해요. 같은 문제에 여러 번 나온 단어도 문제 수는 한 번만 세요.
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {exam.data.termStats.slice(0, 40).map((s) => (
                <button
                  key={s.key}
                  type="button"
                  aria-pressed={keyword === s.key}
                  onClick={() => selectKeyword(s.key)}
                  className={`rounded-full px-3 py-1.5 text-sm font-bold ${
                    keyword === s.key
                      ? "bg-[var(--accent)] text-[var(--on-accent)]"
                      : "bg-[var(--surface2)] text-[var(--dim)]"
                  }`}
                >
                  {s.term.split(" (")[0]} · {s.questionCount}문항
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {keyword && (
        <button
          type="button"
          className="mt-3 rounded-full bg-[var(--surface)] px-3 text-sm font-bold text-[var(--accent)]"
          onClick={() => setKeyword(null)}
        >
          {termByKey.get(keyword)?.term ?? "단어"} · 필터 해제 ×
        </button>
      )}
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="회차 고르기">
        {[49, 48].map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={round === r}
            onClick={() => {
              setRound(r);
              setCurrentId(null);
            }}
            className={`rounded-full px-4 py-2 font-black shadow-sm ${
              round === r
                ? "bg-[var(--accent)] text-[var(--on-accent)]"
                : "bg-[var(--surface)] text-[var(--dim)]"
            }`}
          >
            제{r}회 ({r === 49 ? 2026 : 2025})
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="과목 고르기">
        {SUBJECTS.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={subject === s}
            onClick={() => {
              setSubject(s);
              setCurrentId(null);
            }}
            className={`rounded-full px-4 py-2 font-black shadow-sm ${
              subject === s
                ? "bg-[var(--accent)] text-[var(--on-accent)]"
                : "bg-[var(--surface)] text-[var(--dim)]"
            }`}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="풀이 상태 고르기">
        {(
          [
            ["all", "전체"],
            ["unsolved", "안 푼 문제"],
            ["wrong", "틀린 문제"],
            ["correct", "맞힌 문제"],
          ] as [StatusFilter, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={status === id}
            onClick={() => {
              setStatus(id);
              setCurrentId(null);
            }}
            className={`rounded-full px-3.5 py-1.5 text-sm font-bold shadow-sm ${
              status === id
                ? "bg-[var(--accent)] text-[var(--on-accent)]"
                : "bg-[var(--surface)] text-[var(--dim)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      </div>}
      {!current ? (
        <p className="mt-6 rounded-[var(--radius)] bg-[var(--surface)] p-8 text-center text-[var(--dim)] shadow-sm">
          {keyword
            ? "이 조건에 맞는 문제가 없어요. 단어 필터를 풀거나 과목·회차를 바꿔 보세요."
            : status === "wrong"
            ? "틀린 문제가 없어요. 잘하고 있어요!"
            : status === "unsolved"
              ? "이 과목은 다 풀었어요!"
              : "조건에 맞는 문제가 없어요. 회차·과목을 바꿔 보세요."}
        </p>
      ) : (
        <>
          <div className="qe-top" tabIndex={-1} ref={questionTop}>
            <span>제{current.round}회 {current.subject} <b>{current.no}번</b></span>
            {highlightWords.length>0&&<button type="button" onClick={()=>setSpot(undefined)}>표시 끄기</button>}
            <button type="button" onClick={()=>toggleQuiet(!focused)} aria-pressed={focused}>
              {focused?'‹ 문제 목록':'문제만 보기'}
            </button>
          </div>
          <div className="qe-line" role="progressbar" aria-label="문제 순서" aria-valuemin={1} aria-valuemax={filtered.length} aria-valuenow={currentIndex+1}>
            <i style={{width:(currentIndex+1)/filtered.length*100+'%'}}/>
          </div>
          <article className="qe-paper" data-exam-question={current.id}>
            {ungraded && <p className="mb-2 text-sm font-black text-[var(--accent)]">{ungraded}</p>}
            <p className="qe-stem">
              {highlight(current.stem, highlightWords)}
            </p>
            {isAllAccepted(current.id) && <p className="mt-2">이 문제는 어떤 번호를 골라도 정답으로 인정됐어요. 아래에서 계산 방법을 살펴보세요.</p>}
            {isConceptPractice(current.id) && <p className="mt-2">정답표에는 ①로 적혀 있어요. 표의 확률을 모두 더하면 1.1이라서 점수에 넣지 않고 계산 방법만 연습해요.</p>}
            {current.passage && <Passage q={current} words={highlightWords} />}

            <div className="qe-choices">
              {current.choices.map((choice, i) => {
                const n = i + 1;
                if (ungraded) {
                  return (
                    <div key={n} className="qe-option">
                      <span className="mr-2 font-black">{LABELS[i]}</span>
                      {highlight(choice, highlightWords)}
                    </div>
                  );
                }
                const isAnswer = current.answers.includes(n);
                const isPicked = currentPicked === n;
                const answered = currentPicked !== null;
                return (
                  <button
                    key={n}
                    type="button"
                    aria-label={`보기 ${n}번 고르기`}
                    aria-describedby={`qe-description-${n}`}
                    aria-pressed={isPicked}
                    onClick={() => choose(current, n)}
                    data-result={answered&&isAnswer?'right':answered&&isPicked?'wrong':undefined}
                    className="qe-option"
                  >
                    <span className="mr-2 font-black">{LABELS[i]}</span>
                    <span id={`qe-description-${n}`}>{highlight(choice, highlightWords)}
                    {answered && isAnswer && <b className="mt-2 block text-[var(--accent)]">{isPicked && "내 답 · "}{markedLabel(current.id,answerLabel(current.stem))}</b>}
                    {answered && isPicked && !isAnswer && <b className="mt-2 block">내 답 · {pickLabel(current.id,currentPicked)}</b>}</span>
                  </button>
                );
              })}
            </div>

            <div className="qe-nav">
              <button type="button" onClick={()=>move(-1)}>← 이전 문제</button>
              <button type="button" onClick={()=>move(1)}>다음 문제 →</button>
            </div>
            {masked&&saved!==null&&<button className="qe-more" type="button" onClick={()=>reveal(current.id)}>지난 답과 해설 보기</button>}
            {(currentTerms.length>0||(!ungraded&&choiceGuide(current.stem)))&&<details
              key={(focused?'reading-terms:':'terms:')+current.id} className="qe-help" onToggle={e=>{if(!e.currentTarget.open)setSpot(undefined)}}>
              <summary>{currentTerms.length?'용어 뜻':''}{!ungraded&&choiceGuide(current.stem)?(currentTerms.length?' · ':'')+'풀이 힌트':''}</summary>
              {!!currentTerms.length&&<div>
                <label>궁금한 용어
                  <select value={term?.key||''} onChange={e=>{setSpot(undefined);setOpenTermKey(e.currentTarget.value||null)}}>
                    <option value="">선택해 주세요</option>
                    {currentTerms.map(t=><option key={t.key} value={t.key}>{t.term}</option>)}
                  </select>
                </label>
                {term&&<>
                  <b>{term.term}</b>
                  <PlainMeaning term={term}/>
                  {canFind&&<button type="button" aria-pressed={!!highlightWords.length} onClick={()=>{
                    if(highlightWords.length){setSpot(undefined);return}
                    setSpot({id:current.id,term:termName})
                    focusQuestion()
                  }}>{highlightWords.length?'단어 표시 끄기':'이 단어만 문제에 표시'}</button>}
                  {statByKey.get(term.key)&&<p className="sn-small">최근 {questions.length}문제에서 {statByKey.get(term.key)?.count}번 나왔어요.</p>}
                </>}
              </div>}
              {!ungraded&&<ChoiceGuide stem={current.stem}/>}
            </details>}
            {(isConceptPractice(current.id) || (currentPicked !== null && current.id==="49-보험계약법-40")) && <ConceptNote id={current.id} />}
            {currentPicked !== null && correctionNotes[current.id] && <div className="mt-4 rounded-2xl bg-[var(--surface2)] p-4 leading-relaxed">
              <b>확정답안 대조 · 학습 메모</b><p>{correctionNotes[current.id][0]}</p>
              <a className="underline" href={correctionNotes[current.id][1]} target="_blank" rel="noopener noreferrer">근거 확인 ↗</a>
            </div>}
            {currentPicked !== null && (
              <p
                role="status"
                className="mt-4 rounded-xl bg-[var(--surface2)] p-3 font-black"
              >
                <span className="block">{currentCorrect ? "맞혔어요!" : pickLabel(current.id,currentPicked)}</span>
                내 답 {LABELS[currentPicked - 1]} · 정답 {current.answers.map(a => LABELS[a - 1]).join("·")}{statementLabel(current.id)}
                {current.answers.length > 1 &&
                  <span className="block">정답 중 하나만 골라도 맞아요.</span>}
              </p>
            )}

            {currentPicked !== null && !matchesStatus(status, currentCorrect) && (
              <p className="mt-2 text-sm text-[var(--dim)]">방금 푼 문제의 해설이에요. 다른 문제로 이동하면 이 문항은 목록에서 빠져요.</p>
            )}
            {currentPicked!==null&&<NextReview key={'review:'+current.id} id={current.id}/>}
            {(ungraded || currentPicked!==null || currentBreakdown) && <FirstLesson id={current.id} picked={currentPicked??undefined} />}
            {review && (currentBreakdown || currentPicked!==null) && <RuleNote note={review}/>}
            {!ungraded&&focused&&!pendingIds.has(current.id)&&<button className="qe-more" type="button" aria-expanded={showAI} onClick={()=>setShowAI(!showAI)}>{showAI?'추가 풀이 접기':storedBreakdown?'저장된 AI 풀이 보기':'AI 추가 풀이 열기'}</button>}
            {!ungraded && (!focused||showAI||currentBreakdown||pendingIds.has(current.id)) && <section aria-label="문항별 AI 분해" className="aiExtra">
              <h3 className="aiTitle">AI 추가 풀이 · 쉬운 말로 분해</h3>
              <p className="aiCaption">
                {currentPicked === null && !currentBreakdown && "보기를 고르면 기본 해설이 표시돼요. "}
                새 풀이 글은 학습 기록과 백업에 남고 계정 연동 시 동기화돼요. 새로 생성할 때는 문제·보기와 기본 풀이, 관련 기준을 선택한 AI에 보내요. API 키가 필요하며 사용료가 발생할 수 있어요.
              </p>
              <button
                type="button"
                disabled={pendingIds.has(current.id)}
                onClick={() => startBreakdown(current)}
                className="mt-4 w-full rounded-2xl bg-[var(--accent)] py-3.5 text-lg font-black text-[var(--on-accent)] disabled:opacity-50"
              >
                {pendingIds.has(current.id)
                  ? "쉬운 말로 분해하는 중이에요 · 다른 문제·탭으로 가도 계속돼요"
                  : currentBreakdown
                    ? "쉬운 말 분해 보기 (아래에 있어요)"
                    : current.hasBreakdown
                      ? "쉬운 말 분해 다시 보기"
                      : "쉬운 말로 완전히 분해하기"}
              </button>
              {pendingIds.size > 0 && !pendingIds.has(current.id) && (
                <p role="status" className="mt-2 text-sm font-bold text-[var(--accent)]">
                  다른 문제 {pendingIds.size}개를 분석 중이에요. 이 문제도 눌러서
                  같이 걸어 둘 수 있어요.
                </p>
              )}

              {currentBreakdown && (
                <BreakdownView
                  question={current}
                  breakdown={currentBreakdown}
                  highlightWords={highlightWords}
                  refreshing={pendingIds.has(current.id)}
                  onRefresh={() => startBreakdown(current, true)}
                />
              )}
            </section>}
          </article>

          <div className="qe-end">
            <span>{currentIndex+1} / {filtered.length}문제{!ungraded&&current.attempts>0?' · '+current.attempts+'번 풀어 봄':''}</span>
            <button type="button" onClick={()=>move(1)}>다음으로 ›</button>
          </div>
          {!focused&&<div
            className="mt-4 flex flex-wrap gap-1.5"
            aria-label="문제 번호로 바로 가기"
          >
            {filtered.map((q) => {
              const c = correctOf(q);
              return (
                <button
                  key={q.id}
                  type="button"
                  aria-label={`${q.no}번 문제로 가기${ungradedLabel(q.id) ? " (" + ungradedLabel(q.id) + ")" : pendingIds.has(q.id) ? " (분해 분석 중)" : c === true ? " (맞힘)" : c === false ? " (틀림)" : ""}`}
                  aria-current={q.id === current.id ? "true" : undefined}
                  onClick={() => {
                    setCurrentId(q.id);
                    setOpenTermKey(null);
                    focusQuestion();
                  }}
                  className="relative grid h-11 w-11 place-items-center rounded-full text-sm font-black shadow-sm"
                  style={{
                    background:
                      q.id === current.id
                        ? "var(--accent)"
                        : c === true
                          ? "var(--mint)"
                          : c === false
                            ? "var(--coral)"
                            : "var(--surface)",
                    color:
                      q.id === current.id || c !== null
                        ? "var(--on-accent)"
                        : "var(--dim)",
                  }}
                >
                  {q.no}
                  {ungradedLabel(q.id) && (
                    <span aria-hidden className="absolute -bottom-0.5 rounded-full bg-[var(--surface2)] px-1 text-[9px] text-[var(--dim)]">{isAllAccepted(q.id) ? "전항" : "개념"}</span>
                  )}
                  {pendingIds.has(q.id) && (
                    <span
                      aria-hidden
                      className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 animate-pulse rounded-full bg-[var(--coral)] ring-2 ring-[var(--bg)]"
                    />
                  )}
                </button>
              );
            })}
          </div>}
        </>
      )}

      {!focused&&<><p className="mt-6 text-xs leading-relaxed text-[var(--dim)]">
        제48·49회 연습 결과예요.
      </p>
      <div className="mt-3">
        {confirmReset ? (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                reset.mutate();
                setConfirmReset(false);
              }}
              className="rounded-xl py-3 font-black text-white"
              style={{ background: "var(--coral)", color: "var(--on-accent)" }}
            >
              정말 초기화하기
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-xl bg-[var(--surface)] py-3 font-black shadow-sm"
            >
              취소
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="rounded-xl bg-[var(--surface)] px-5 py-3 font-black text-[var(--coral)] shadow-sm"
          >
            기출 풀이 기록 초기화하기
          </button>
        )}
      </div></>}
    </section>
  );
}

// 원문 한 조각 바로 아래에 쉬운 말이 번갈아 나오는 분해 화면.
// 나중에 원문만 봐도 쉬운 뜻이 바로 떠오르게 하는 게 목적이다.
function BreakdownView({
  question,
  breakdown,
  highlightWords,
  refreshing,
  onRefresh,
}: {
  question: Question;
  breakdown: Breakdown;
  highlightWords: string[];
  refreshing: boolean;
  onRefresh: () => void;
}) {
  const answerLabels = question.answers
    .map((a) => LABELS[a - 1] ?? `${a}`)
    .join(", ");
  return (
    <div className="mt-4 rounded-2xl bg-[var(--surface2)] p-4">
      <p className="text-sm font-black text-[var(--accent)]">
        이 문제가 묻는 것
      </p>
      <div className="mt-1 font-black"><AnswerText text={breakdown.askEasy}/></div>

      <h3 className="mt-6 font-black">원문 ↔ 쉬운 말, 번갈아 보기</h3>
      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
        원문 한 조각을 읽고, 바로 아래 쉬운 말을 보세요. 이렇게 붙여서 보면
        나중에 원문만 봐도 쉬운 뜻이 바로 떠올라요.
      </p>
      <ol className="mt-3 grid gap-2.5">
        {breakdown.parts.map((part, i) => (
          <li
            key={i}
            className="overflow-hidden rounded-2xl bg-[var(--surface)]"
          >
            <div className="px-4 py-3">
              <span className="rounded-full bg-[var(--surface2)] px-2 py-0.5 text-xs font-black text-[var(--dim)]">
                원문
              </span>
              <p className="mt-1.5 leading-[1.85] text-[var(--dim)]">
                {highlight(part.original, highlightWords)}
              </p>
            </div>
            <div
              className="px-4 py-3"
              style={{
                background:
                  "color-mix(in srgb, var(--accent) 10%, var(--surface))",
              }}
            >
              <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-xs font-black text-[var(--on-accent)]">
                쉬운 말
              </span>
              <div className="mt-1.5 font-bold"><AnswerText text={part.easy}/></div>
            </div>
          </li>
        ))}
      </ol>

      <details className="mt-3 rounded-2xl bg-[var(--surface)] px-4 py-3">
        <summary className="cursor-pointer font-black text-[var(--accent)]">
          쉬운 말만 쭉 이어서 읽어 보기
        </summary>
        <div className="mt-2 font-bold"><AnswerText text={breakdown.stemEasy}/></div>
      </details>

      <h3 className="mt-6 font-black">보기마다 뜻과 고르는 이유 확인하기</h3>
      <ChoiceGuide stem={question.stem}/>
      <ol className="mt-3 grid gap-2.5">
        {breakdown.choices.map((c, i) => {
          const isAnswer = question.answers.includes(i + 1);
          return (
            <li
              key={c.label}
              className="overflow-hidden rounded-2xl bg-[var(--surface)]"
              style={
                isAnswer
                  ? { outline: "2px solid var(--mint)", outlineOffset: "-2px" }
                  : undefined
              }
            >
              <div className="px-4 py-3">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-black text-[var(--accent)]">
                    {c.label}
                  </span>
                  <span className="rounded-full bg-[var(--surface2)] px-2 py-0.5 text-xs font-black text-[var(--dim)]">
                    원문
                  </span>
                  {isAnswer ? (
                    <span
                      className="rounded-xl bg-[var(--tint)] px-2 py-0.5 text-sm font-black text-[var(--accent)]"
                    >
                      {markedLabel(question.id,answerLabel(question.stem))}
                    </span>
                  ) : (
                    <span className="rounded-full bg-[var(--surface2)] px-2 py-0.5 text-xs font-black text-[var(--dim)]">
                      고르지 않을 보기
                    </span>
                  )}
                </p>
                <p className="mt-1.5 leading-[1.85] text-[var(--dim)]">
                  {highlight(
                    c.original || question.choices[i] || "",
                    highlightWords,
                  )}
                </p>
              </div>
              <div
                className="px-4 py-3"
                style={{
                  background:
                    "color-mix(in srgb, var(--accent) 10%, var(--surface))",
                }}
              >
                <span className="rounded-full bg-[var(--accent)] px-2 py-0.5 text-xs font-black text-[var(--on-accent)]">
                  보기의 뜻
                </span>
                <AnswerText text={c.easy}/>
                <div className="mt-2 leading-[1.85]">
                  <span
                    className="mr-1.5 font-black"
                    style={{color: "var(--accent)"}}
                  >
                    {isAnswer ? "이 보기를 고르는 이유" : "이 보기를 고르지 않는 이유"}
                  </span>
                  <AnswerText text={c.verdict}/>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <div
        className="mt-5 rounded-2xl px-4 py-4"
        style={{
          background: "color-mix(in srgb, var(--mint) 14%, var(--surface))",
        }}
      >
        <h3 className="font-black">
          시험 정답 {answerLabels}{statementLabel(question.id)} · 고른 이유
        </h3>
        <AnswerText text={breakdown.answerWhy}/>
        {question.answers.length > 1 && (
          <p className="mt-2 text-sm font-bold text-[var(--dim)]">
            이 중 하나만 골라도 맞아요.
          </p>
        )}
      </div>

      <TrapNotes items={breakdown.traps}/>
      <h3 className="mt-5 font-black text-[var(--accent)]">외워 둘 핵심</h3>
      <AnswerText text={breakdown.memoryPoint}/>

      <button
        type="button"
        disabled={refreshing}
        onClick={onRefresh}
        className="mt-4 w-full rounded-2xl bg-[var(--surface)] py-3 font-black text-[var(--accent)] shadow-sm disabled:opacity-50"
      >
        {refreshing
          ? "더 쉽게 다시 푸는 중이에요…"
          : "아직 어려워요 · 더 쉽게 다시 풀어 보기"}
      </button>
      <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
        분해는 이해를 돕기 위한 거예요. 숫자·기간·예외처럼 답이 갈리는 부분은
        책의 조문으로 한 번 더 확인하세요.
      </p>
    </div>
  );
}
