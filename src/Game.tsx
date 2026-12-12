import { choices as SUBJECTS, SUBJECTS as available, TRACK, label } from "./course";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { MUST_KNOW_ITEMS } from "./MustKnow";
import { ExamCaution } from "./components/ExamCaution";
import extraFacts from "./extraFacts.json";
import { book } from "./lib/review";
import { getMustKnowProgress } from "./lib/store";
import {
  isBoolean,
  isFiniteNumber,
  isOneOf,
  readStored,
  scrollPageToTop,
  usePersistentState,
  writeStored,
} from "./persist";
import type { StudyTab } from "./jobs";

// 게임 학습 — 예전에는 모든 탭 위에 공부 현황·과목 진행률·랜덤 버튼이
// 쌓여 있어, 기출이나 문장 풀이를 하려면 한참 스크롤해야 했다. 그
// 암기 블록을 이 탭으로 통째로 옮기고, 게임처럼 외울 수 있게 만들었다.
//  · 60초 스피드: 뜻을 보고 용어를 빠르게 고른다. 콤보가 쌓일수록 점수 UP
//  · 숫자 함정 스피드: 필수 암기 숫자·관계를 같은 방식으로
//  · 짝 맞추기: 용어 카드와 뜻 카드의 짝을 맞춘다
//  · 서바이벌: 목숨 3개, 몇 문제 연속으로 맞히나 도전
// 게임 결과는 기존 퀴즈 기록(recordQuiz)에 그대로 쌓여 약한 용어
// 판정에도 반영된다. 최고 기록은 이 기기에 남는다.

export interface GameTerm {
  key: string;
  term: string;
  subject: string;
  group: string;
  easy: string;
  status: "know" | "learning" | "unknown" | "unstudied";
}

export interface GameStats {
  total: number;
  know: number;
  learning: number;
  unknown: number;
  unstudied: number;
  quizCorrect: number;
  quizWrong: number;
  todayReviewed: number;
  last7: { day: string; reviewed: number }[];
}

type Mode = "hub" | "speed" | "number" | "match" | "survival" | "review";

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

// 약한 용어(몰라요·헷갈려요)가 먼저 나오게 가중치를 준 순서.
const RANK: Record<GameTerm["status"], number> = {
  unknown: 0,
  learning: 1,
  unstudied: 2,
  know: 3,
};
function weakFirst(terms: GameTerm[]): GameTerm[] {
  return shuffle(terms).sort((a, b) => RANK[a.status] - RANK[b.status]);
}

// 같은 이름이나 같은 뜻을 지닌 두 카드가 한 화면에 나오지 않도록 한다.
function distinct(terms: GameTerm[]) {
  const names = new Set<string>();
  const meanings = new Set<string>();
  return terms.filter((t) => {
    const name = t.term.trim();
    const meaning = t.easy.trim();
    if (!name || !meaning || names.has(name) || meanings.has(meaning)) return false;
    names.add(name);
    meanings.add(meaning);
    return true;
  });
}

/* ── 소리·진동 (사용자가 누른 뒤에만 울린다) ── */
let audioCtx: AudioContext | null = null;
function beep(freq: number, ms: number, delay = 0) {
  try {
    audioCtx ??= new AudioContext();
    const t0 = audioCtx.currentTime + delay / 1000;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.value = freq;
    osc.type = "sine";
    gain.gain.setValueAtTime(0.12, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + ms / 1000);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + ms / 1000);
  } catch {
    // 소리가 안 나도 게임은 계속된다.
  }
}
function feedbackFx(correct: boolean, soundOn: boolean) {
  if (soundOn) {
    if (correct) {
      beep(880, 120);
      beep(1318, 160, 70);
    } else {
      beep(220, 220);
    }
  }
  try {
    navigator.vibrate?.(correct ? 25 : [40, 40, 40]);
  } catch {
    // 진동 미지원 기기
  }
}

/* ── 문제 만들기 ── */
interface Question {
  key: string;
  label: string;
  prompt: string;
  options: string[];
  answerIdx: number;
  title: string; // 틀렸을 때 복습 목록에 보여 줄 이름
  easy: string;
  note: string; // 정답을 이해하는 데 필요한 쉬운 설명
  tip?: string;
}

function termQuestion(pool: GameTerm[], all: GameTerm[], used: Set<string>): Question {
  let candidates = weakFirst(pool).filter((t) => !used.has(t.key));
  if (candidates.length === 0) {
    used.clear();
    candidates = weakFirst(pool);
  }
  const term = candidates[0] as GameTerm;
  used.add(term.key);
  const sameGroup = shuffle(
    all.filter((t) => t.key !== term.key && t.subject === term.subject && t.group === term.group),
  );
  const sameSubject = shuffle(
    all.filter((t) => t.key !== term.key && t.subject === term.subject && t.group !== term.group),
  );
  const others = shuffle(all.filter((t) => t.key !== term.key && t.subject !== term.subject));
  const distractors = distinct([term, ...sameGroup, ...sameSubject, ...others]).slice(1, 4);
  const reverse = Math.random() < 0.3;
  const optionTerms = shuffle([term, ...distractors]);
  return {
    key: term.key,
    label: reverse ? "이 용어의 뜻은?" : "이 뜻의 용어는?",
    prompt: reverse ? term.term : term.easy,
    options: optionTerms.map((t) => (reverse ? t.easy : t.term)),
    answerIdx: optionTerms.findIndex((t) => t.key === term.key),
    title: term.term,
    easy: term.easy,
    note: "",
  };
}

type Fact = (typeof MUST_KNOW_ITEMS)[number];
const factOptions = new Map(extraFacts
  .filter((f) => f.options.length === 4 && new Set(f.options).size === 4 && f.options.includes(f.answer))
  .map((f) => [f.key, f.options]));
const facts = MUST_KNOW_ITEMS.filter((f) =>
  TRACK === "차량" || TRACK === "재물" ? factOptions.get(f.key)?.includes(f.answer) : true,
);

function numberOptions(item: Fact) {
  const options = factOptions.get(item.key);
  if (options) return shuffle(options);
  // 기존 1차·신체 자료는 같은 과목, 같은 유형의 보기부터 사용한다.
  const rank = (other: Fact) => Number(other.subject !== item.subject) * 2 + Number(other.kind !== item.kind);
  const others = shuffle(facts).sort((a, b) => rank(a) - rank(b));
  return shuffle([...new Set([item.answer, ...others.map((f) => f.answer)])].slice(0, 4));
}

function makeNumber(item: Fact): Question {
  const options = numberOptions(item);
  return {
    key: item.key,
    label: label(item.subject),
    prompt: item.title,
    options,
    answerIdx: options.indexOf(item.answer),
    title: item.title,
    easy: item.answer,
    note: item.easy,
    tip: item.trap,
  };
}

function numberQuestion(pool: Fact[], used: Set<string>) {
  const remaining = pool.filter((f) => !used.has(f.key));
  if (remaining.length === 0) used.clear();
  const memory = book();
  const missed = (f: Fact) => Number(memory[f.key]?.step === 0 && memory[f.key]?.lapses > 0);
  const item = shuffle(remaining.length ? remaining : pool).sort((a, b) => missed(b) - missed(a))[0]!;
  used.add(item.key);
  return makeNumber(item);
}

/* ── 공용 조각 ── */
function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        left: (i * 37) % 100,
        delay: (i % 7) * 0.12,
        color: ["#2f4bff", "#ffb020", "#0ca678", "#ff6b5e", "#7c3aed"][i % 5],
        round: i % 3 === 0,
      })),
    [],
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            background: p.color,
            borderRadius: p.round ? "50%" : "2px",
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

function ResultCard({
  emoji,
  headline,
  lines,
  isRecord,
  wrongs,
  onReview,
  onRetry,
  onHub,
}: {
  emoji: string;
  headline: string;
  lines: string[];
  isRecord: boolean;
  wrongs: Question[];
  onReview?: () => void;
  onRetry: () => void;
  onHub: () => void;
}) {
  return (
    <div className="relative mt-4 overflow-hidden rounded-[var(--radius)] bg-[var(--surface)] p-5 text-center shadow-sm">
      {isRecord && <Confetti />}
      <p className="text-5xl" aria-hidden>
        {emoji}
      </p>
      <h3 className="mt-2 text-2xl font-black">{headline}</h3>
      {isRecord && (
        <p className="mt-1 font-black text-[var(--accent)]">🏆 최고 기록을 새로 세웠어요!</p>
      )}
      <div className="mt-3 space-y-1 text-[var(--dim)]">
        {lines.map((l) => (
          <p key={l} className="font-bold">
            {l}
          </p>
        ))}
      </div>
      {onReview && (
        <button type="button" onClick={onReview}
          className="mt-4 w-full rounded-2xl bg-[var(--accent)] py-3.5 font-black text-[var(--on-accent)]">
          숫자 오답 다시 풀기
        </button>
      )}
      {wrongs.length > 0 && (
        <div className="mt-4 rounded-2xl bg-[var(--surface2)] p-3.5 text-left">
          <p className="font-black">틀린 것 복습하기</p>
          <ul className="mt-2 space-y-2.5">
            {wrongs.map((q) => (
              <li key={q.key} className="text-sm leading-relaxed">
                <span className="font-black">{q.title}</span>
                <span className="correctText block"><strong>{q.tip ? "✓ 정답" : "뜻"}</strong>　{q.easy}</span>
                {q.note && <span className="block">{q.note}</span>}
                {q.tip && <ExamCaution itemKey={q.key} tip={q.tip} collapsible/>}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onRetry}
          className="rounded-2xl bg-[var(--accent)] py-3.5 font-black text-[var(--on-accent)]"
        >
          한 번 더 하기
        </button>
        <button
          type="button"
          onClick={onHub}
          className="rounded-2xl bg-[var(--surface2)] py-3.5 font-black"
        >
          게임 목록으로
        </button>
      </div>
    </div>
  );
}

// 채점 즉시 일정이 바뀌므로, 복습을 시작할 때 이번 판의 문항만 고정한다.
function NumberReview({ items, onAnswer, onHub }: {
  items: Fact[];
  onAnswer: (termKey: string, correct: boolean) => void;
  onHub: () => void;
}) {
  const [questions] = useState(() => shuffle(items).map(makeNumber));
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [wins, setWins] = useState(0);
  const q = questions[at];
  if (!q) return (
    <section className="round">
      <div className="flipNote" role="status">
        <h2>숫자 오답 복습 완료</h2>
        {questions.length > 0 && <p>{questions.length}개 중 {wins}개를 맞혔어요.</p>}
        {wins < questions.length && <p>남은 {questions.length - wins}개는 게임 목록에서 다시 풀 수 있어요.</p>}
      </div>
      <button className="launch" type="button" onClick={onHub}>게임 목록으로</button>
    </section>
  );
  return (
    <section className="round">
      <div className="row">
        <b>숫자 오답　{at + 1} / {questions.length}</b>
        <button type="button" onClick={onHub}>게임 목록</button>
      </div>
      <div className="rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
        <p className="text-sm font-black text-[var(--accent)]">{q.label}</p>
        <h3 className="mt-2 text-lg font-black">{q.prompt}</h3>
        <div className="mt-4 grid gap-2">
          {q.options.map((option, i) => (
            <button key={option} type="button" disabled={picked !== null}
              onClick={() => {
                if (picked !== null) return;
                const correct = i === q.answerIdx;
                setPicked(i);
                if (correct) setWins((n) => n + 1);
                onAnswer(q.key, correct);
              }}
              className={`rounded-2xl px-4 py-3.5 text-left font-bold leading-snug ${
                picked !== null && i === q.answerIdx ? "answerChip"
                  : i === picked ? "mistakeChip" : "bg-[var(--surface2)]"
              }`}>
              {option}{picked !== null && i === q.answerIdx ? " ✓" : i === picked ? " ✕" : ""}
            </button>
          ))}
        </div>
        {picked !== null && <div role="status" className="mt-4 text-sm leading-relaxed">
          {picked !== q.answerIdx && <p className="pickedWrong"><strong>✕ 내가 고른 오답</strong>　{q.options[picked]}</p>}
          <p className="correctText"><strong>{picked===q.answerIdx?"✓ 맞혔어요!":"✓ 정답"}</strong>　{q.easy}</p>
          <p><strong>쉽게 말하면</strong>　{q.note}</p>
          <ExamCaution itemKey={q.key} tip={q.tip}/>
        </div>}
      </div>
      {picked !== null && <button type="button" className="launch" onClick={() => {
        setAt((n) => n + 1);
        setPicked(null);
        scrollPageToTop();
      }}>{at + 1 < questions.length ? "다음 문제" : "결과 보기"}</button>}
    </section>
  );
}

/* ── 스피드·서바이벌 공용 엔진 ── */
function ChoiceGame({
  kind,
  pool,
  all,
  numberPool,
  onReview,
  active,
  soundOn,
  onAnswer,
  onHub,
}: {
  kind: "speed" | "number" | "survival";
  pool: GameTerm[];
  all: GameTerm[];
  numberPool: Fact[];
  onReview?: () => void;
  active: boolean;
  soundOn: boolean;
  onAnswer: (termKey: string, correct: boolean) => void;
  onHub: () => void;
}) {
  const timed = kind !== "survival";
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<"playing" | "done">("playing");
  const [paused, setPaused] = useState(false);
  const [question, setQuestion] = useState<Question | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [asked, setAsked] = useState(0);
  const [lives, setLives] = useState(3);
  const [remaining, setRemaining] = useState(60);
  const [gain, setGain] = useState<number | null>(null);
  const [wrongs, setWrongs] = useState<Question[]>([]);
  const [isRecord, setIsRecord] = useState(false);
  const usedRef = useRef<Set<string>>(new Set());
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const stateRef = useRef({ phase, paused, active });
  stateRef.current = { phase, paused, active };

  const nextQuestion = useCallback(() => {
    setPicked(null);
    setGain(null);
    setQuestion(
      kind === "number"
        ? numberQuestion(numberPool, usedRef.current)
        : termQuestion(pool, all, usedRef.current),
    );
  }, [kind, pool, all, numberPool]);

  const start = useCallback(() => {
    clearTimeout(timerRef.current);
    usedRef.current = new Set();
    setPhase("playing");
    setPaused(false);
    setScore(0);
    setCombo(0);
    setBestCombo(0);
    setCorrectCount(0);
    setAsked(0);
    setLives(3);
    setRemaining(60);
    setWrongs([]);
    setIsRecord(false);
    setRound((r) => r + 1);
  }, []);

  useEffect(() => {
    start();
    // 마운트·다시 시작 때만 새 판을 연다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase === "playing" && question === null) nextQuestion();
  }, [phase, question, round, nextQuestion]);

  const finish = useCallback(
    (finalScore: number, finalCorrect: number) => {
      setPhase("done");
      const bestKey = `game:best-${kind}`;
      const prev = readStored<number>(bestKey, 0, isFiniteNumber);
      const value = kind === "survival" ? finalCorrect : finalScore;
      if (value > prev) {
        writeStored(bestKey, value);
        setIsRecord(true);
        if (soundOn) {
          beep(784, 140);
          beep(988, 140, 120);
          beep(1318, 260, 240);
        }
      }
    },
    [kind, soundOn],
  );

  // 60초 타이머 — 다른 탭으로 가거나 일시정지하면 멈춘다.
  useEffect(() => {
    if (!timed || phase !== "playing" || paused || !active) return;
    const id = setInterval(() => {
      setRemaining((r) => {
        const next = Math.max(0, r - 0.1);
        if (next <= 0) {
          clearInterval(id);
          setScore((s) => {
            setCorrectCount((c) => {
              finish(s, c);
              return c;
            });
            return s;
          });
        }
        return next;
      });
    }, 100);
    return () => clearInterval(id);
  }, [timed, phase, paused, active, finish]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const pick = (idx: number) => {
    if (!question || picked !== null || phase !== "playing" || paused) return;
    const correct = idx === question.answerIdx;
    setPicked(idx);
    setAsked((a) => a + 1);
    onAnswer(question.key, correct);
    feedbackFx(correct, soundOn);
    let nextLives = lives;
    if (correct) {
      const gained = 100 + combo * 10;
      setGain(gained);
      setScore((s) => s + gained);
      setCombo((c) => {
        setBestCombo((b) => Math.max(b, c + 1));
        return c + 1;
      });
      setCorrectCount((c) => c + 1);
    } else {
      setCombo(0);
      setWrongs((w) =>
        w.some((q) => q.key === question.key) ? w : [...w, question],
      );
      if (timed) setRemaining((r) => Math.max(0, r - 3));
      else {
        nextLives = lives - 1;
        setLives(nextLives);
      }
    }
    timerRef.current = setTimeout(
      () => {
        if (stateRef.current.phase !== "playing") return;
        if (!timed && nextLives <= 0) {
          setScore((s) => {
            setCorrectCount((c) => {
              finish(s, c);
              return c;
            });
            return s;
          });
          return;
        }
        nextQuestion();
      },
      correct ? 420 : 1300,
    );
  };

  if (phase === "done") {
    const headline =
      kind === "survival"
        ? `${correctCount}문제 연속 도전 끝!`
        : `${score.toLocaleString()}점`;
    return (
      <ResultCard
        emoji={kind === "survival" ? "❤️" : kind === "number" ? "🔢" : "⚡"}
        headline={headline}
        isRecord={isRecord}
        lines={[
          `${asked}문제 중 ${correctCount}개 맞혔어요`,
          `최고 콤보 ${bestCombo}연속`,
          ...(timed ? [] : [`점수 ${score.toLocaleString()}점`]),
        ]}
        wrongs={wrongs}
        onReview={kind === "number" && wrongs.length ? onReview : undefined}
        onRetry={() => {
          setQuestion(null);
          start();
        }}
        onHub={onHub}
      />
    );
  }

  const timePct = Math.max(0, Math.min(100, (remaining / 60) * 100));
  return (
    <div className="mt-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onHub}
          className="rounded-full bg-[var(--surface)] px-3.5 py-2 text-sm font-black shadow-sm"
        >
          ← 게임 목록
        </button>
        <div className="flex-1" />
        {timed ? (
          <span
            aria-label={`남은 시간 ${Math.ceil(remaining)}초`}
            className={`rounded-full px-3.5 py-2 font-black shadow-sm ${
              remaining <= 10
                ? "bg-[var(--coral)] text-white"
                : "bg-[var(--surface)]"
            }`}
          >
            ⏱ {Math.ceil(remaining)}초
          </span>
        ) : (
          <span
            aria-label={`남은 목숨 ${lives}개`}
            className="rounded-full bg-[var(--surface)] px-3.5 py-2 font-black shadow-sm"
          >
            {"❤️".repeat(lives)}
            {"🖤".repeat(3 - lives)}
          </span>
        )}
        <span className="rounded-full bg-[var(--surface)] px-3.5 py-2 font-black shadow-sm">
          {score.toLocaleString()}점
        </span>
        {timed && (
          <button
            type="button"
            aria-label={paused ? "게임 계속하기" : "게임 일시정지"}
            onClick={() => setPaused((p) => !p)}
            className="rounded-full bg-[var(--surface)] px-3.5 py-2 font-black shadow-sm"
          >
            {paused ? "▶" : "⏸"}
          </button>
        )}
      </div>

      {timed && (
        <div
          className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-[var(--border)]"
          aria-hidden
        >
          <div
            className="h-full rounded-full transition-[width] duration-100"
            style={{
              width: `${timePct}%`,
              background: remaining <= 10 ? "var(--coral)" : "var(--accent)",
            }}
          />
        </div>
      )}

      <div className="relative mt-3 rounded-[var(--radius)] bg-[var(--surface)] p-5 shadow-sm">
        {combo >= 2 && (
          <p className="game-pop absolute right-4 top-4 rounded-full bg-[var(--amber)] px-3 py-1 font-black text-[#5c3d00]">
            🔥 {combo}콤보
          </p>
        )}
        {gain !== null && picked !== null && (
          <p className="game-pop absolute left-4 top-4 font-black text-[var(--mint)]">
            +{gain}
          </p>
        )}
        {paused ? (
          <div className="py-10 text-center">
            <p className="text-4xl" aria-hidden>
              ⏸
            </p>
            <p className="mt-2 font-black">잠깐 쉬는 중이에요</p>
            <button
              type="button"
              onClick={() => setPaused(false)}
              className="mt-4 rounded-2xl bg-[var(--accent)] px-6 py-3 font-black text-[var(--on-accent)]"
            >
              계속하기
            </button>
          </div>
        ) : question ? (
          <>
            <p className="text-sm font-black text-[var(--accent)]">
              {question.label}
              {kind === "number" && " · 틀리면 −3초"}
              {kind === "speed" && " · 틀리면 −3초"}
            </p>
            <p className="mt-2 min-h-16 text-xl font-black leading-snug">
              {question.prompt}
            </p>
            <div className="mt-4 grid gap-2">
              {question.options.map((opt, i) => {
                const isAnswer = i === question.answerIdx;
                const isPicked = i === picked;
                let cls = "bg-[var(--surface2)]";
                if (picked !== null && isAnswer)
                  cls = "answerChip";
                else if (picked !== null && isPicked)
                  cls = "game-shake mistakeChip";
                return (
                  <button
                    key={`${question.key}-${i}`}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => pick(i)}
                    className={`rounded-2xl px-4 py-3.5 text-left font-bold leading-snug ${cls}`}
                  >
                    {opt}
                    {picked !== null && isAnswer && " ✓"}
                    {picked !== null && isPicked && !isAnswer && " ✕"}
                  </button>
                );
              })}
            </div>
            {picked !== null && picked !== question.answerIdx && (
              <p role="status" className="mt-3 text-sm font-bold leading-relaxed">
                <span className="correctText">✓ 정답　{question.options[question.answerIdx]}</span>
                <span className="block text-[var(--dim)]">게임이 끝나면 틀린 문제를 다시 볼 수 있어요.</span>
              </p>
            )}
          </>
        ) : (
          <p className="py-10 text-center text-[var(--dim)]">문제를 준비하고 있어요…</p>
        )}
      </div>
      <p className="mt-2 text-center text-sm text-[var(--dim)]">
        {correctCount}개 맞힘 · {asked}문제 풀었어요
        {!active && " · 다른 탭에서는 시간이 멈춰요"}
      </p>
    </div>
  );
}

/* ── 짝 맞추기 ── */
const maxPairs = 6;
const matchKey = (pairs: number) => pairs === maxPairs ? "game:best-match" : `game:best-match-${pairs}`;

interface Tile {
  id: string;
  termKey: string;
  kind: "term" | "easy";
  text: string;
}

function MatchGame({
  pool,
  active,
  soundOn,
  onAnswer,
  onHub,
}: {
  pool: GameTerm[];
  active: boolean;
  soundOn: boolean;
  onAnswer: (termKey: string, correct: boolean) => void;
  onHub: () => void;
}) {
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [picked, setPicked] = useState<Tile | null>(null);
  const [matched, setMatched] = useState<ReadonlySet<string>>(new Set());
  const [wrongPair, setWrongPair] = useState<ReadonlySet<string>>(new Set());
  const [mistakes, setMistakes] = useState<ReadonlySet<string>>(new Set());
  const [attempts, setAttempts] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [done, setDone] = useState(false);
  const [isRecord, setIsRecord] = useState(false);
  const [pairTerms, setPairTerms] = useState<GameTerm[]>([]);
  const pairCount = pairTerms.length;
  const lockRef = useRef(false);

  const start = useCallback(() => {
    const pickedTerms = weakFirst(pool).slice(0, maxPairs);
    setPairTerms(pickedTerms);
    setTiles(
      shuffle([
        ...pickedTerms.map((t) => ({
          id: `${t.key}-term`,
          termKey: t.key,
          kind: "term" as const,
          text: t.term,
        })),
        ...pickedTerms.map((t) => ({
          id: `${t.key}-easy`,
          termKey: t.key,
          kind: "easy" as const,
          text: t.easy,
        })),
      ]),
    );
    setPicked(null);
    setMatched(new Set());
    setWrongPair(new Set());
    setMistakes(new Set());
    setAttempts(0);
    setSeconds(0);
    setDone(false);
    setIsRecord(false);
    lockRef.current = false;
  }, [pool]);

  useEffect(() => {
    start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (done || !active) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [done, active]);

  const tap = (tile: Tile) => {
    if (lockRef.current || matched.has(tile.termKey)) return;
    if (!picked) {
      setPicked(tile);
      return;
    }
    if (picked.id === tile.id) {
      setPicked(null);
      return;
    }
    if (picked.kind === tile.kind) {
      setPicked(tile);
      return;
    }
    setAttempts((a) => a + 1);
    if (picked.termKey === tile.termKey) {
      feedbackFx(true, soundOn);
      onAnswer(tile.termKey, !mistakes.has(tile.termKey));
      const next = new Set(matched);
      next.add(tile.termKey);
      setMatched(next);
      setPicked(null);
      if (next.size === pairCount) {
        setDone(true);
        const prev = readStored<number>(matchKey(pairCount), 0, isFiniteNumber);
        const time = Math.max(1, seconds);
        if (prev === 0 || time < prev) {
          writeStored(matchKey(pairCount), time);
          setIsRecord(prev !== 0);
          if (soundOn) {
            beep(784, 140);
            beep(988, 140, 120);
            beep(1318, 260, 240);
          }
        }
      }
    } else {
      feedbackFx(false, soundOn);
      setMistakes((m) => new Set(m).add(picked.termKey).add(tile.termKey));
      setWrongPair(new Set([picked.id, tile.id]));
      lockRef.current = true;
      setTimeout(() => {
        setWrongPair(new Set());
        setPicked(null);
        lockRef.current = false;
      }, 650);
    }
  };

  if (done) {
    return (
      <ResultCard
        emoji="🧩"
        headline={`${Math.max(1, seconds)}초 만에 다 맞췄어요!`}
        isRecord={isRecord}
        lines={[
          `${pairCount}쌍을 ${attempts}번 만에 맞췄어요`,
          mistakes.size === 0
            ? "한 번도 안 틀렸어요. 완벽해요!"
            : `헷갈렸던 용어 ${mistakes.size}개는 복습 목록에 넣었어요`,
        ]}
        wrongs={pairTerms
          .filter((t) => mistakes.has(t.key))
          .map((t) => ({
            key: t.key,
            label: "",
            prompt: "",
            options: [],
            answerIdx: 0,
            title: t.term,
            easy: t.easy,
            note: "",
          }))}
        onRetry={start}
        onHub={onHub}
      />
    );
  }

  return (
    <div className="mt-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onHub}
          className="rounded-full bg-[var(--surface)] px-3.5 py-2 text-sm font-black shadow-sm"
        >
          ← 게임 목록
        </button>
        <div className="flex-1" />
        <span className="rounded-full bg-[var(--surface)] px-3.5 py-2 font-black shadow-sm">
          ⏱ {seconds}초
        </span>
        <span className="rounded-full bg-[var(--surface)] px-3.5 py-2 font-black shadow-sm">
          {matched.size}/{pairCount}쌍
        </span>
      </div>
      <p className="mt-3 text-sm font-bold text-[var(--dim)]">
        용어 카드 하나와 그 뜻 카드 하나를 차례로 눌러 짝을 맞추세요.
      </p>
      <div className={`mt-2 grid gap-2 ${pairCount === maxPairs ? "grid-cols-3" : "grid-cols-2"}`}>
        {tiles.map((tile) => {
          const isMatched = matched.has(tile.termKey);
          const isPicked = picked?.id === tile.id;
          const isWrong = wrongPair.has(tile.id);
          let cls = "bg-[var(--surface)]";
          if (isMatched) cls = "bg-[var(--mint)] text-white opacity-45";
          else if (isWrong) cls = "game-shake mistakeChip";
          else if (isPicked) cls = "bg-[var(--accent)] text-[var(--on-accent)]";
          return (
            <button
              key={tile.id}
              type="button"
              disabled={isMatched}
              aria-label={`${tile.kind === "term" ? "용어" : "뜻"} 카드: ${tile.text}`}
              onClick={() => tap(tile)}
              className={`min-h-24 min-w-0 rounded-2xl px-2.5 py-3 shadow-sm [overflow-wrap:anywhere] ${cls} ${
                tile.kind === "term"
                  ? "text-base font-black"
                  : "text-[13px] font-bold leading-snug"
              }`}
            >
              {isMatched ? "✓ " : ""}
              {tile.text}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-center text-sm text-[var(--dim)]">
        {attempts}번 시도했어요
      </p>
    </div>
  );
}

/* ── 게임 학습 탭 (현황 + 게임 목록) ── */
export function Game({
  terms,
  stats,
  groupCount,
  active,
  onAnswer,
  onRandomCards,
  onSubjectCards,
  onGoTab,
}: {
  terms: GameTerm[];
  stats: GameStats;
  groupCount: number;
  active: boolean;
  onAnswer: (termKey: string, correct: boolean) => void;
  onRandomCards: (weakOnly: boolean) => void;
  onSubjectCards: (subject: string) => void;
  onGoTab: (tab: StudyTab) => void;
}) {
  const [mode, setMode] = usePersistentState<Mode>(
    "game:mode",
    "hub",
    isOneOf<Mode>("hub", "speed", "number", "match", "survival", "review"),
  );
  const [subject, setSubject] = usePersistentState<string>(
    "game:subject",
    "all",
    isOneOf<string>("all", ...available),
  );
  const [weakOnly, setWeakOnly] = usePersistentState<boolean>(
    "game:weak",
    false,
    isBoolean,
  );
  const [soundOn, setSoundOn] = usePersistentState<boolean>(
    "game:sound",
    false,
    isBoolean,
  );

  const queryClient = useQueryClient();
  const { scope, pool } = useMemo(() => {
    const scope = terms.filter((t) => subject === "all" || t.subject === subject);
    const pool = distinct(scope.filter((t) => !weakOnly || t.status !== "know"));
    return { scope: distinct(scope), pool };
  }, [terms, subject, weakOnly]);
  const status = new Map(getMustKnowProgress().items.map((row) => [row.key, row.status]));
  const numberPool = facts.filter((f) =>
    (subject === "all" || f.subject === subject) && (!weakOnly || status.get(f.key) !== "know"),
  );
  const memory = book();
  const missed = numberPool.filter((f) => memory[f.key]?.step === 0 && memory[f.key]?.lapses > 0);
  const pairs = Math.min(pool.length, maxPairs);
  const canPlay = (id: Mode) => {
    if (id === "number") return numberPool.length > 0;
    if (id === "match") return pairs >= 2;
    if (id === "speed" || id === "survival") return pool.length > 0 && scope.length >= 2;
    return true;
  };
  const availableMode = canPlay(mode);
  useEffect(() => {
    if (!availableMode) setMode("hub");
  }, [availableMode, setMode]);

  const open = (id: Mode) => {
    setMode(id);
    scrollPageToTop();
  };
  const goHub = () => open("hub");
  const recordNumber = (key: string, correct: boolean) => {
    onAnswer(key, correct);
    // 상위 recordQuiz가 저장한 뒤 필수 암기 및 빈칸 퀴즈의 진행 상태도 갱신한다.
    setTimeout(() => void queryClient.invalidateQueries({ queryKey: ["mustknow"] }), 0);
  };

  if (mode === "review") {
    return <NumberReview items={missed} onAnswer={recordNumber} onHub={goHub} />;
  }
  if (availableMode && (mode === "speed" || mode === "number" || mode === "survival")) {
    return (
      <ChoiceGame
        key={`${mode}-${subject}-${weakOnly}`}
        kind={mode}
        pool={pool}
        all={scope}
        numberPool={numberPool}
        onReview={missed.length ? () => open("review") : undefined}
        active={active}
        soundOn={soundOn}
        onAnswer={mode === "number" ? recordNumber : onAnswer}
        onHub={goHub}
      />
    );
  }
  if (mode === "match" && availableMode) {
    return (
      <MatchGame
        key={`match-${subject}-${weakOnly}`}
        pool={pool}
        active={active}
        soundOn={soundOn}
        onAnswer={onAnswer}
        onHub={goHub}
      />
    );
  }

  const bestSpeed = readStored<number>("game:best-speed", 0, isFiniteNumber);
  const bestNumber = readStored<number>("game:best-number", 0, isFiniteNumber);
  const bestMatch = readStored<number>(matchKey(pairs), 0, isFiniteNumber);
  const bestSurvival = readStored<number>("game:best-survival", 0, isFiniteNumber);
  const pct = stats.total ? Math.round((stats.know / stats.total) * 100) : 0;

  const games: {
    id: Mode;
    emoji: string;
    title: string;
    desc: string;
    best: string;
    bg: string;
  }[] = [
    {
      id: "speed",
      emoji: "⚡",
      title: "60초 스피드",
      desc: "용어와 뜻 맞히기 · 오답은 −3초",
      best: bestSpeed > 0 ? `최고 ${bestSpeed.toLocaleString()}점` : "아직 기록이 없어요",
      bg: "linear-gradient(135deg,#2f4bff,#7c3aed)",
    },
    {
      id: "number",
      emoji: "🔢",
      title: "숫자 함정 스피드",
      desc: `60초 동안 숫자와 조건 구별하기 · ${numberPool.length}개`,
      best: bestNumber > 0 ? `최고 ${bestNumber.toLocaleString()}점` : "아직 기록이 없어요",
      bg: "linear-gradient(135deg,#e8590c,#ffb020)",
    },
    {
      id: "match",
      emoji: "🧩",
      title: "짝 맞추기",
      desc: `용어와 뜻 ${pairs}쌍 연결하기`,
      best: bestMatch > 0 ? `최고 ${bestMatch}초` : "아직 기록이 없어요",
      bg: "linear-gradient(135deg,#0ca678,#0b7285)",
    },
    {
      id: "survival",
      emoji: "❤️",
      title: "서바이벌",
      desc: "세 번 틀릴 때까지 용어 맞히기",
      best: bestSurvival > 0 ? `최고 ${bestSurvival}문제` : "아직 기록이 없어요",
      bg: "linear-gradient(135deg,#e03131,#ff6b5e)",
    },
  ];

  return (
    <div className="mt-3">
      <div className="gameLinks"><button type="button" onClick={()=>onGoTab("duel")} className="quickDuel"><b>비교 · 단서</b><span>5문제 →</span></button>
      {TRACK!=="공통"&&<button type="button" className="quickDuel" onClick={()=>onGoTab("outline")}><b>목차 게임</b><span>3문제 →</span></button>}</div>
      {/* 게임 범위 고르기 */}
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-black">🎮 게임으로 외우기</h2>
        <div className="flex-1" />
        <button
          type="button"
          aria-label={soundOn ? "게임 소리 끄기" : "게임 소리 켜기"}
          onClick={() => setSoundOn((s) => !s)}
          className="rounded-full bg-[var(--surface)] px-3 py-1.5 text-sm font-black shadow-sm"
        >
          {soundOn ? "🔊 소리 켜짐" : "🔇 소리 꺼짐"}
        </button>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="게임 과목 고르기">
        {[{ id: "all", label: "전체 과목" }, ...SUBJECTS].map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={subject === s.id}
            onClick={() => setSubject(s.id)}
            className={`rounded-full px-3.5 py-2 text-sm font-black shadow-sm ${
              subject === s.id
                ? "bg-[var(--accent)] text-[var(--on-accent)]"
                : "bg-[var(--surface)] text-[var(--dim)]"
            }`}
          >
            {s.label}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={weakOnly}
          onClick={() => setWeakOnly((w) => !w)}
          className={`rounded-full px-3.5 py-2 text-sm font-black shadow-sm ${
            weakOnly
              ? "bg-[var(--amber)] text-[#5c3d00]"
              : "bg-[var(--surface)] text-[var(--dim)]"
          }`}
        >
          약한 용어만
        </button>
      </div>

      {missed.length > 0 && (
        <button type="button" onClick={() => open("review")}
          className="mt-3 flex w-full justify-between gap-2 rounded-2xl bg-[var(--surface)] p-4 font-black text-[var(--accent)] shadow-sm">
          <span>숫자 오답 다시 풀기</span><span>{missed.length}개 →</span>
        </button>
      )}
      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        {games.map((g) => (
          <button
            key={g.id}
            type="button"
            disabled={!canPlay(g.id)}
            onClick={() => open(g.id)}
            className="rounded-[var(--radius)] p-4 text-left text-white shadow-sm disabled:bg-[var(--surface)] disabled:text-[var(--dim)]"
            style={{ background: canPlay(g.id) ? g.bg : undefined }}
          >
            <span className="flex items-center justify-between gap-2">
              <span className="text-3xl" aria-hidden>
                {g.emoji}
              </span>
              <span className="rounded-full bg-white/25 px-2.5 py-1 text-xs font-black">
                {canPlay(g.id) ? g.best : "범위 변경"}
              </span>
            </span>
            <span className="mt-2 block text-xl font-black">{g.title}</span>
            <span className="mt-1 block text-sm font-bold leading-snug">
              {canPlay(g.id) ? g.desc : g.id === "match" ? "용어가 두 개 이상 필요해요." :
                g.id === "number" ? "선택한 범위에 숫자 문제가 없어요." : "선택한 범위에 풀 문제가 없어요."}
            </span>
          </button>
        ))}
      </div>

      {/* 공부 현황 — 예전에는 모든 탭 위에 있어서 스크롤을 많이 해야 했다.
          이제 이 게임 학습 탭 안에만 있다. */}
      <section
        aria-label="공부 현황"
        className="mt-5 rounded-[var(--radius)] bg-[var(--surface)] p-3.5 shadow-sm"
      >
        <div className="flex items-center gap-4">
          <div
            aria-label={`암기율 ${pct}퍼센트`}
            className="grid h-16 w-16 shrink-0 place-items-center rounded-full sm:h-20 sm:w-20"
            style={{
              background: `conic-gradient(var(--mint) ${(stats.total ? stats.know / stats.total : 0) * 360}deg, var(--border) 0deg)`,
            }}
          >
            <div className="grid h-11 w-11 place-items-center rounded-full bg-[var(--surface)] text-sm font-black sm:h-14 sm:w-14 sm:text-base">
              {pct}%
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-black">
              전체 {stats.total}개 중 {stats.know}개 외웠어요
            </p>
            <p className="mt-1 text-sm text-[var(--dim)]">
              헷갈려요 {stats.learning} · 몰라요 {stats.unknown} · 아직 안 봄{" "}
              {stats.unstudied}
            </p>
            <p className="mt-1 text-sm text-[var(--dim)]">
              오늘 {stats.todayReviewed}번 공부했어요
              {stats.quizCorrect + stats.quizWrong > 0 &&
                ` · 퀴즈 정답률 ${Math.round((stats.quizCorrect / (stats.quizCorrect + stats.quizWrong)) * 100)}%`}
            </p>
          </div>
        </div>
        <div className="mt-3 flex items-end gap-2" aria-label="최근 7일 공부 기록">
          {stats.last7.map((d) => {
            const max = Math.max(10, ...stats.last7.map((x) => x.reviewed));
            const label = `${Number(d.day.slice(5, 7))}/${Number(d.day.slice(8, 10))}`;
            return (
              <div key={d.day} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-xs font-bold text-[var(--dim)]">
                  {d.reviewed > 0 ? d.reviewed : ""}
                </span>
                <div
                  className="w-full rounded-t-md bg-[var(--accent)]"
                  style={{
                    height: `${5 + (d.reviewed / max) * 24}px`,
                    opacity: d.reviewed > 0 ? 1 : 0.18,
                  }}
                />
                <span className="text-xs text-[var(--dim)]">{label}</span>
              </div>
            );
          })}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {SUBJECTS.map((s) => {
            const inSubject = terms.filter((t) => t.subject === s.id);
            const know = inSubject.filter((t) => t.status === "know").length;
            return (
              <button
                key={s.id}
                type="button"
                aria-label={`${s.label} 용어 카드로 공부하기`}
                onClick={() => onSubjectCards(s.id)}
                className="rounded-xl bg-[var(--surface2)] px-3 py-2.5 text-left"
              >
                <span className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-black" style={{ color: s.color }}>
                    {s.label}
                  </span>
                  <span className="text-xs font-bold text-[var(--dim)]">
                    {know}/{inSubject.length}개
                  </span>
                </span>
                <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-[var(--border)]">
                  <span
                    className="block h-full rounded-full transition-all"
                    style={{
                      width: `${inSubject.length ? (know / inSubject.length) * 100 : 0}%`,
                      background: s.color,
                    }}
                  />
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-sm text-[var(--dim)]">
          과목을 누르면 용어 카드를 볼 수 있어요.
        </p>
      </section>

      {/* 카드·퀴즈 바로가기 (예전 위쪽 블록에 있던 랜덤 버튼 포함) */}
      <h2 className="mt-5 text-lg font-black">바로 공부하기</h2>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onRandomCards(false)}
          className="rounded-2xl bg-[var(--accent)] py-3.5 font-black text-[var(--on-accent)] shadow-sm"
        >
          🎲 랜덤 10개 카드
        </button>
        <button
          type="button"
          onClick={() => onRandomCards(true)}
          className="rounded-2xl py-3.5 font-black text-[#5c3d00] shadow-sm"
          style={{ background: "var(--amber)" }}
        >
          약한 용어 랜덤 10개
        </button>
        {(
          [
            ["card", "🃏 카드 공부"],
            ["quiz", "✏️ 퀴즈·빈칸"],
            ["must", "🔢 필수 암기"],
            ["exam", TRACK==="공통"?"📝 기출 분해":"📝 기출 연습"],
            TRACK==="공통"?["list","용어 목록"]:["second", "🎓 2차 공부"],
          ] as [StudyTab, string][]
        ).map(([tab, label]) => (
          <button
            key={tab}
            type="button"
            onClick={() => onGoTab(tab)}
            className="rounded-2xl bg-[var(--surface)] py-3.5 font-black shadow-sm"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
