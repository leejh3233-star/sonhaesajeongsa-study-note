import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import { useJobs } from "./jobs";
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
  });

  const record = useMutation({
    mutationFn: (args: { questionId: string; picked: number }) =>
      api.recordExamAnswer(args),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: () => onNotice("풀이 기록을 저장하지 못했어요."),
  });

  // 분해는 백그라운드 작업으로 건다. 다른 문제·다른 탭으로 넘어가도
  // 계속 분석되고, 끝나면 아래 알림으로 알려 준다.
  const startBreakdown = (q: Question, refresh = false) => {
    if (pendingIds.has(q.id)) return;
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

  const pickedOf = (q: Question) => pickedMap[q.id] ?? q.picked;
  const correctOf = (q: Question) => {
    const p = pickedOf(q);
    return p === null ? null : q.answers.includes(p);
  };

  const filtered = useMemo(
    () =>
      questions.filter((q) => {
        if (q.round !== round || q.subject !== subject) return false;
        if (keyword && !q.termKeys.includes(keyword)) return false;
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

  // 분석 완료 알림을 눌렀을 때 그 문제로 바로 이동한다
  const focusHandledRef = useRef(0);
  useEffect(() => {
    const focus = jobs.focus;
    if (!focus || focus.tab !== "exam" || !focus.questionId) return;
    if (focusHandledRef.current === focus.nonce) return;
    const q = questions.find((x) => x.id === focus.questionId);
    if (!q) return;
    focusHandledRef.current = focus.nonce;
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
    if (!currentIdForCache || !currentHasBreakdown) return;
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
  }, [currentIdForCache, currentHasBreakdown, breakdowns]);

  const solved = questions.filter((q) => pickedOf(q) !== null);
  const correctCount = solved.filter((q) => correctOf(q)).length;

  const choose = (q: Question, picked: number) => {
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

  if (exam.isPending) {
    return (
      <p className="py-16 text-center text-[var(--dim)]">
        실제 기출문제를 불러오는 중이에요…
      </p>
    );
  }
  if (exam.error || !exam.data) {
    return (
      <div className="py-16 text-center">
        <p className="mb-4">기출문제를 불러오지 못했어요.</p>
        <button
          type="button"
          onClick={() => exam.refetch()}
          className="rounded-full bg-[var(--accent)] px-5 py-2 font-bold text-[var(--on-accent)]"
        >
          다시 불러오기
        </button>
      </div>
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
  const currentBreakdown = current ? breakdowns[current.id] : undefined;

  return (
    <section aria-label="기출 분해" className="mt-6">
      <h2 className="text-xl font-black">실제 기출, 하나씩 풀며 분해해요</h2>
      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
        보험개발원이 공개한 제48회(2025)·제49회(2026) 1차 전 문항 240문제예요.
        보기를 고르면 바로 채점되고, 어려운 단어에는 형광펜과 쉬운 뜻이 붙어요.
        “쉬운 말로 분해하기”를 누르면 원문 한 조각 바로 아래에 쉬운 말이
        번갈아 나오고, 왜 그 보기가 정답인지까지 쉽게 풀어 드려요. 분해는
        백그라운드에서 돌아가니, 분석 중에도 다음 문제나 다른 탭에서 계속
        공부하세요. 여러 문제를 한꺼번에 걸어 둘 수도 있어요.
      </p>

      <div className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
        <p className="font-black">
          지금까지 {solved.length} / {questions.length}문제 풀었어요
          {solved.length > 0 &&
            ` · 정답률 ${Math.round((correctCount / solved.length) * 100)}%`}
        </p>
        <div className="mt-3 grid gap-2">
          {SUBJECTS.map((s) => {
            const qs = questions.filter((q) => q.subject === s);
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
              240문제 전체에서 자주 나온 단어예요. 단어를 누르면 그 단어가 나온
              문제만 골라 볼 수 있어요. 이 단어들은 모두 용어집에 등록돼 있어
              카드·퀴즈로도 외울 수 있어요.
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {exam.data.termStats.slice(0, 40).map((s) => (
                <button
                  key={s.key}
                  type="button"
                  aria-pressed={keyword === s.key}
                  onClick={() =>
                    setKeyword(keyword === s.key ? null : s.key)
                  }
                  className={`rounded-full px-3 py-1.5 text-sm font-bold ${
                    keyword === s.key
                      ? "bg-[var(--accent)] text-[var(--on-accent)]"
                      : "bg-[var(--surface2)] text-[var(--dim)]"
                  }`}
                >
                  {s.term.split(" (")[0]} · {s.count}번
                </button>
              ))}
            </div>
            {keyword && (
              <p className="mt-2 text-sm font-bold text-[var(--accent)]">
                “{termByKey.get(keyword)?.term}”이(가) 나온 문제만 보는 중이에요.
                다시 누르면 풀려요.
              </p>
            )}
          </div>
        )}
      </div>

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
          {status === "wrong"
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
              {current.attempts > 0 && ` · ${current.attempts}번 풀어 봄`}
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
            <p className="text-lg font-black leading-[1.8]">
              {highlight(current.stem, highlightWords)}
            </p>
            {current.passage && (
              <p className="mt-3 whitespace-pre-wrap rounded-2xl bg-[var(--surface2)] px-4 py-3 leading-[1.9]">
                {highlight(current.passage, highlightWords)}
              </p>
            )}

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
                    <p className="mt-1 leading-relaxed">
                      {termByKey.get(openTermKey)?.easy}
                    </p>
                    {termByKey.get(openTermKey)?.example && (
                      <p className="mt-1 leading-relaxed text-[var(--dim)]">
                        예) {termByKey.get(openTermKey)?.example}
                      </p>
                    )}
                    {termByKey.get(openTermKey)?.memory && (
                      <p className="mt-1 font-black text-[var(--accent)]">
                        한 줄 암기 · {termByKey.get(openTermKey)?.memory}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="mt-4 grid gap-2">
              {current.choices.map((choice, i) => {
                const n = i + 1;
                const isAnswer = current.answers.includes(n);
                const isPicked = currentPicked === n;
                const answered = currentPicked !== null;
                let cls = "bg-[var(--surface2)]";
                if (answered && isAnswer)
                  cls = "bg-[var(--mint)] text-white";
                else if (answered && isPicked)
                  cls = "bg-[var(--coral)] text-white";
                else if (answered) cls = "bg-[var(--surface2)] opacity-60";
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

            {currentPicked !== null && (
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
                  aria-label={`${q.no}번 문제로 가기${pendingIds.has(q.id) ? " (분해 분석 중)" : c === true ? " (맞힘)" : c === false ? " (틀림)" : ""}`}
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
        출처: 보험개발원 보험전문인시험 자료실에 공개된 제48회(2025)·제49회(2026)
        손해사정사 1차 기출문제. 정답은 제48회 가답안, 제49회 확정답안
        기준이에요.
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
            확정답안에서 복수·전원 정답 처리된 문제예요.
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
