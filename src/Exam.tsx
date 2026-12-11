import {PlainMeaning} from "./components/PlainMeaning"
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
  scrollPageToTop,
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

const correctionNotes:Record<string,[string,string]>={
 "49-보험업법-14":["제85조의4에 따르면 고충처리위원을 둔 경우 고객응대직원을 위한 전담 고충처리위원을 선임하거나 위촉해야 해요. 별도 기구까지 항상 둬야 한다는 표현을 확인하세요.","https://www.law.go.kr/LSW/lsSideInfoP.do?docCls=jo&joBrNo=04&joNo=0085&lsiSeq=265389&urlMode=lsScJoRltInfoR"],
 "49-보험업법-27":["제118조에서 매월의 업무보고서를 받는 곳은 금융위원회예요. 제출 기한은 다음 달 말일이에요.","https://www.law.go.kr/lsLawLinkInfo.do?chrClsCd=010202&lsJoLnkSeq=1000735046"],
 "49-보험업법-32":["제128조에서 금융감독원의 확인과 보험요율 산출기관 또는 독립계리업자의 검증확인서를 구분하세요.","https://law.go.kr/LSW/lsSideInfoP.do?docCls=jo&joBrNo=00&joNo=0128&lsiSeq=265389&urlMode=lsScJoRltInfoR"],
 "49-손해사정이론-35":["확정표 손해사정이론 열에서 ③을 확인했어요. 잔존물 관련 실무와 보험자가 대위로 취득하는 권리를 구분하세요. 공식 해설은 확인하지 못했어요.","https://certi.kidi.or.kr/"],
 "49-손해사정이론-37":["확정표 손해사정이론 열의 답은 ③이에요. 사고가 한 번 일어난 뒤에도 보장이 계속되는 계약을 떠올려 보세요(상법 제649조 제2항). 공식 해설은 확인하지 못했어요.","https://certi.kidi.or.kr/"]
}
function ConceptNote({ id }: { id: string }) {
  return (
    <details className="mt-4 rounded-2xl bg-[var(--surface2)] p-4">
      <summary className="cursor-pointer font-black text-[var(--accent)]">쉬운 말로 개념 보기</summary>
      {id === "49-보험계약법-40" ? (
        <div className="mt-2 space-y-2 leading-relaxed">
          <p>소멸시효를 볼 땐 ‘몇 년인가’와 ‘언제부터 세는가’를 따로 생각해요.</p>
          <p>보험금청구권의 시효는 3년이에요. 책임보험에서는 특별한 사정이 없다면 내가 남에게 물어줄 책임이 확정돼 보험금을 청구할 수 있게 된 때부터 세요.</p>
          <p>예를 들어 사고는 3월에 났지만 배상책임이 6월 화해로 처음 확정됐다면, 이 사례에서는 6월부터 세는 거예요.</p>
          <p className="flex flex-wrap gap-3 text-sm font-bold text-[var(--accent)]">
            <a href="https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1017094811" target="_blank" rel="noopener noreferrer" className="underline">상법 제662조</a>
            <a href="https://www.law.go.kr/precInfoP.do?precSeq=160791" target="_blank" rel="noopener noreferrer" className="underline">대법원 2002다30206 · 기산점</a>
          </p>
        </div>
      ) : (
        <p className="mt-2 leading-relaxed">
          시험지 사본의 확률 합이 1.1이라 비채점으로 두었어요. 확정표는 ①이지만 이 표를 정상적인 확률분포로 외우지 마세요. 정액공제는 약속한 금액만큼 내가 먼저 부담하는 방식이에요.
          400만 원을 공제한다면 손해가 100만 원일 때는 보험금이 없고, 500만 원이면 100만 원, 800만 원이면 400만 원이 남아요.
          이처럼 경우마다 지급액을 먼저 구한 뒤 각각의 확률을 곱해 더해요.
        </p>
      )}
    </details>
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
        className="rounded px-0.5 font-bold text-inherit"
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
    if (isConceptPractice(q.id) || pendingIds.has(q.id)) return;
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

  const pickedOf = (q: Question) => isConceptPractice(q.id) ? null : pickedMap[q.id] ?? q.picked;
  const correctOf = (q: Question) => {
    const p = pickedOf(q);
    return p === null ? null : q.answers.includes(p);
  };

  const filtered = useMemo(
    () =>
      questions.filter((q) => {
        if (q.round !== round || q.subject !== subject) return false;
        if (keyword && !q.termKeys.includes(keyword)) return false;
        if (isConceptPractice(q.id)) return status === "all";
        const c = correctOf(q);
        if (status === "unsolved" && c !== null) return false;
        if (status === "wrong" && c !== false) return false;
        if (status === "correct" && c !== true) return false;
        return true;
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [questions, round, subject, status, keyword, pickedMap],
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
    if (!currentIdForCache || isConceptPractice(currentIdForCache) || !currentHasBreakdown) return;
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

  const gradable = questions.filter((q) => !isConceptPractice(q.id));
  const solved = gradable.filter((q) => pickedOf(q) !== null);
  const scored = solved.filter((q) => !isAllAccepted(q.id));
  const correctCount = scored.filter((q) => correctOf(q)).length;

  const choose = (q: Question, picked: number) => {
    if (isConceptPractice(q.id)) return;
    setPickedMap((prev) => ({ ...prev, [q.id]: picked }));
    record.mutate({ questionId: q.id, picked });
  };

  const move = (dir: 1 | -1) => {
    if (!filtered.length) return;
    const next =
      filtered[(currentIndex + dir + filtered.length) % filtered.length];
    if (next) {
      setCurrentId(next.id);
      setOpenTermKey(null);
      scrollPageToTop();
    }
  };

  if (testing) return <FirstSession running onRun={setTesting} />;
  const start = (
    <>
      <h2 className="text-xl font-black">공통 1차 기출</h2>
      <FirstSession running={false} onRun={setTesting} />
      <FirstPapers />
      <h3 className="mt-6 text-lg font-black">한 문제씩 정답 확인</h3>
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
  const highlightWords = currentTerms.map(
    (t) => t.term.split(" (")[0] ?? t.term,
  );
  const currentPicked = current ? pickedOf(current) : null;
  const currentCorrect = current ? correctOf(current) : null;
  const practice = current ? isConceptPractice(current.id) : false;
  const currentBreakdown = current && !practice ? breakdowns[current.id] : undefined;

  return (
    <section aria-label="기출 분해" className="mt-6">
      {start}
      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
        제48·49회 {questions.length}문항을 연습해요. 표시된 단어를 누르면 쉬운 뜻을 볼 수 있어요. 시험 답안은 별도로 저장돼요.
      </p>

      <div className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
        <p className="font-black">
          풀이 {solved.length} / {gradable.length}문항
          {scored.length > 0 &&
            ` · 정답률 ${Math.round((correctCount / scored.length) * 100)}%`}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
          개념 연습 {questions.length - gradable.length}문항은 별도예요. 전항 정답 문제는 정답률에서 빼요.
        </p>
        <div className="mt-3 grid gap-2">
          {SUBJECTS.map((s) => {
            const qs = gradable.filter((q) => q.subject === s);
            const done = qs.filter((q) => pickedOf(q) !== null);
            const right = done.filter((q) => !isAllAccepted(q.id) && correctOf(q)).length;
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
          <div className="mt-4 flex items-center justify-between text-sm font-bold text-[var(--dim)]">
            <span>
              {currentIndex + 1} / {filtered.length}문제
            </span>
            <span>
              제{current.round}회 {current.subject} {current.no}번
              {!practice && current.attempts > 0 && ` · ${current.attempts}번 풀어 봄`}
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--border)]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all"
              style={{
                width: `${((currentIndex + 1) / filtered.length) * 100}%`,
              }}
            />
          </div>

          <article className="mt-3 rounded-[20px] bg-[var(--surface)] p-5 shadow-md">
            {practice && <p className="mb-2 text-sm font-black text-[var(--accent)]">개념 연습 · 비채점</p>}
            <p className="text-lg font-black leading-[1.8]">
              {highlight(current.stem, highlightWords)}
            </p>
            {current.passage && <Passage q={current} words={highlightWords} />}

            {currentTerms.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-black text-[var(--dim)]">
                  이 문제의 단어 필기 (눌러서 쉬운 뜻 보기)
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {currentTerms.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      aria-pressed={openTermKey === t.key}
                      onClick={() =>
                        setOpenTermKey(openTermKey === t.key ? null : t.key)
                      }
                      className={`rounded-full px-3 py-1.5 text-sm font-black ${
                        openTermKey === t.key
                          ? "bg-[var(--accent)] text-[var(--on-accent)]"
                          : "text-[var(--text)]"
                      }`}
                      style={
                        openTermKey === t.key
                          ? undefined
                          : {
                              background:
                                "color-mix(in srgb, var(--amber) 40%, transparent)",
                            }
                      }
                    >
                      {t.term.split(" (")[0]}
                    </button>
                  ))}
                </div>
                {openTermKey && termByKey.get(openTermKey) && (
                  <div className="mt-2 rounded-2xl bg-[var(--surface2)] px-4 py-3">
                    <p className="font-black">
                      {termByKey.get(openTermKey)?.term}
                      {statByKey.get(openTermKey) && (
                        <span className="ml-2 text-sm font-bold text-[var(--dim)]">
                          기출 240문제에 {statByKey.get(openTermKey)?.count}번
                          나왔어요
                        </span>
                      )}
                    </p>
                    <PlainMeaning term={termByKey.get(openTermKey)!}/>
                  </div>
                )}
              </div>
            )}

            <div className="mt-4 grid gap-2">
              {current.choices.map((choice, i) => {
                const n = i + 1;
                if (practice) {
                  return (
                    <div key={n} className="rounded-2xl bg-[var(--surface2)] px-4 py-3.5 font-bold leading-[1.8]">
                      <span className="mr-2 font-black">{LABELS[i]}</span>
                      {highlight(choice, highlightWords)}
                    </div>
                  );
                }
                const isAnswer = current.answers.includes(n);
                const isPicked = currentPicked === n;
                const answered = currentPicked !== null;
                let cls = "bg-[var(--surface2)]";
                if (answered && isAnswer)
                  cls = "bg-[var(--mint)] text-white";
                else if (answered && isPicked)
                  cls = "bg-[var(--coral)] text-white";
                else if (answered) cls = "bg-[var(--surface2)]";
                return (
                  <button
                    key={n}
                    type="button"
                    aria-label={`보기 ${n}번 고르기`}
                    onClick={() => choose(current, n)}
                    className={`rounded-2xl px-4 py-3.5 text-left font-bold leading-[1.8] ${cls}`}
                  >
                    <span className="mr-2 font-black">{LABELS[i]}</span>
                    {highlight(choice, highlightWords)}
                    {answered && isAnswer && " ✓ 정답"}
                    {answered && isPicked && !isAnswer && " ✕ 내가 고른 답"}
                  </button>
                );
              })}
            </div>

            {(practice || (currentPicked !== null && current.id==="49-보험계약법-40")) && <ConceptNote id={current.id} />}
            {currentPicked !== null && correctionNotes[current.id] && <div className="mt-4 rounded-2xl bg-[var(--surface2)] p-4 leading-relaxed">
              <b>확정답안 대조 · 학습 메모</b><p>{correctionNotes[current.id][0]}</p>
              <a className="underline" href={correctionNotes[current.id][1]} target="_blank" rel="noopener noreferrer">근거 확인 ↗</a>
            </div>}
            {currentPicked !== null && isAllAccepted(current.id) && (
              <div role="status" className="mt-4 rounded-2xl bg-[var(--surface2)] p-4 leading-relaxed">
                <p className="font-black">모든 보기가 정답으로 인정된 문항이에요.</p>
                <p className="mt-1">소득을 만 원 단위로 놓고 계산해 볼까요? 가입 전에는 0.4 × √100 + 0.6 × √900 = 22예요. 가입 후에는 사고가 나든 안 나든 소득이 400만 원이므로 효용은 √400 = 20이에요.</p>
              </div>
            )}
            {currentPicked !== null && !isAllAccepted(current.id) && (
              <p
                role="status"
                className="mt-4 text-lg font-black"
                style={{
                  color: currentCorrect ? "var(--mint)" : "var(--coral)",
                }}
              >
                {currentCorrect
                  ? "맞혔어요!"
                  : `아쉬워요. 정답은 ${current.answers
                      .map((a) => LABELS[a - 1])
                      .join(", ")}번이에요.`}
                {current.answers.length > 1 &&
                  " (확정답안에서 복수·전원 정답 처리된 문제예요)"}
              </p>
            )}

            {!practice && <button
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
            </button>}
            {!practice && pendingIds.size > 0 && !pendingIds.has(current.id) && (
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
          </article>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => move(-1)}
              className="rounded-2xl bg-[var(--surface)] py-3 font-bold shadow-sm"
            >
              ← 이전 문제
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              className="rounded-2xl bg-[var(--surface)] py-3 font-bold shadow-sm"
            >
              다음 문제 →
            </button>
          </div>

          <div
            className="mt-4 flex flex-wrap gap-1.5"
            aria-label="문제 번호로 바로 가기"
          >
            {filtered.map((q) => {
              const c = correctOf(q);
              return (
                <button
                  key={q.id}
                  type="button"
                  aria-label={`${q.no}번 문제로 가기${isConceptPractice(q.id) ? " (개념 연습)" : pendingIds.has(q.id) ? " (분해 분석 중)" : c === true ? " (맞힘)" : c === false ? " (틀림)" : ""}`}
                  aria-current={q.id === current.id ? "true" : undefined}
                  onClick={() => {
                    setCurrentId(q.id);
                    setOpenTermKey(null);
                    scrollPageToTop();
                  }}
                  className="relative grid h-10 w-10 place-items-center rounded-full text-sm font-black shadow-sm"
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
                        ? "#fff"
                        : "var(--dim)",
                  }}
                >
                  {q.no}
                  {isConceptPractice(q.id) && (
                    <span aria-hidden className="absolute -bottom-0.5 rounded-full bg-[var(--surface2)] px-1 text-[9px] text-[var(--dim)]">개념</span>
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
          </div>
        </>
      )}

      <p className="mt-6 text-xs leading-relaxed text-[var(--dim)]">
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
              style={{ background: "var(--coral)" }}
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
      </div>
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
      <p className="mt-1 text-lg font-black leading-relaxed">
        {breakdown.askEasy}
      </p>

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
              <p className="mt-1.5 text-[17px] font-bold leading-[1.85]">
                {part.easy}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <details className="mt-3 rounded-2xl bg-[var(--surface)] px-4 py-3">
        <summary className="cursor-pointer font-black text-[var(--accent)]">
          쉬운 말만 쭉 이어서 읽어 보기
        </summary>
        <p className="mt-2 whitespace-pre-wrap font-bold leading-[1.9]">
          {breakdown.stemEasy}
        </p>
      </details>

      <h3 className="mt-6 font-black">보기 원문 ↔ 쉬운 말</h3>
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
                      className="rounded-full px-2 py-0.5 text-xs font-black text-white"
                      style={{ background: "var(--mint)" }}
                    >
                      ✓ 정답
                    </span>
                  ) : (
                    <span className="rounded-full bg-[var(--surface2)] px-2 py-0.5 text-xs font-black text-[var(--dim)]">
                      정답 아님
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
                  쉬운 말
                </span>
                <p className="mt-1.5 text-[17px] font-bold leading-[1.85]">
                  {c.easy}
                </p>
                <p className="mt-2 leading-[1.85]">
                  <span
                    className="mr-1.5 font-black"
                    style={{
                      color: isAnswer ? "var(--mint)" : "var(--coral)",
                    }}
                  >
                    {isAnswer ? "왜 정답일까요?" : "왜 정답이 아닐까요?"}
                  </span>
                  {c.verdict}
                </p>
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
          그래서, 왜 {answerLabels}번이 정답일까요?
        </h3>
        <p className="mt-2 whitespace-pre-wrap text-[17px] font-bold leading-[1.9]">
          {breakdown.answerWhy}
        </p>
        {question.answers.length > 1 && (
          <p className="mt-2 text-sm font-bold text-[var(--dim)]">
            여러 보기를 정답으로 인정하는 문제예요.
          </p>
        )}
      </div>

      {breakdown.traps.length > 0 && (
        <>
          <h3 className="mt-5 font-black text-[var(--coral)]">
            여기서 헷갈리기 쉬워요
          </h3>
          <ul className="mt-1 grid gap-1 leading-relaxed">
            {breakdown.traps.map((t, i) => (
              <li key={i}>· {t}</li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-5 font-black text-[var(--accent)]">
        외워 둘 핵심 · {breakdown.memoryPoint}
      </p>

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
