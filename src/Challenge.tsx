import {WordContrast} from "./learn/TermBridge"
import {wordPairOK,matchFor,quizMeaning,wordHint,repairOptions} from "./lib/wordSteps"
import {PlainMeaning} from "./components/PlainMeaning"
import { useMemo } from "react";
import type { Term } from "./lib/schemas";
import { usePersistentState } from "./persist";

type Props = { terms: Term[]; onAnswer: (key: string, correct: boolean) => void };
type Mode = "pair" | "recall";
type Round = { target: string; options: string[] };
type Session = {
  rounds: Round[];
  index: number;
  clue: number;
  picked: string | null;
  corrected: number;
};
const FIVE = 5;
const names = { pair: "둘 중 어느 쪽?", recall: "단서 하나씩" };
const box = "rounded-[20px] bg-[var(--surface)] p-4 shadow-sm";
const muted = "text-sm leading-relaxed text-[var(--dim)]";
const primary = "min-h-14 w-full rounded-2xl bg-[var(--accent)] px-3 py-3 text-lg font-black text-[var(--on-accent)] active:scale-[.98]";
const soft = "min-h-12 rounded-2xl bg-[var(--surface2)] px-3 py-2 text-sm font-black text-[var(--accent)] active:scale-[.98]";
const weight = { unknown: 0, learning: 1, unstudied: 2, know: 3 };

function validSession(value: unknown): value is Session | null {
  if (value === null) return true;
  const s = value as Session;
  return !!s && Array.isArray(s.rounds) && s.rounds.length >= FIVE && s.rounds.length <= 2 * FIVE
    && s.rounds.every(q => q && typeof q.target === "string" && Array.isArray(q.options)
      && q.options.length >= 2 && q.options.length <= 3 && q.options.includes(q.target)
      && q.options.every(k => typeof k === "string"))
    && Number.isInteger(s.index) && s.index >= 0 && s.index <= s.rounds.length
    && [0, 1, 2, 3].includes(s.clue)
    && Number.isInteger(s.corrected) && s.corrected >= 0 && s.corrected <= FIVE
    && (s.picked === null || !!s.rounds[s.index]?.options.includes(s.picked));
}

function shuffled<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
const label = (t: Term) => t.term.split(/\s*[(（]/)[0].trim() || t.term.trim();
const normal = (s: string) => s.replace(/[\s·,./]+/g, "").toLowerCase();

// 같은 뜻이거나 같은 표기의 커스텀 카드가 양쪽에 나오는 일을 피한다.
function comparable(a: Term, b: Term) {
  return a.key !== b.key && a.subject === b.subject &&
    wordPairOK(a,b);
}

function buildPool(terms: Term[], mode: Mode) {
  const subjects = new Map<string, Term[]>();
  for (const t of terms) {
    if (!t.term.trim() || !t.easy.trim()) continue;
    const group = subjects.get(t.subject) ?? [];
    group.push(t);
    subjects.set(t.subject, group);
  }
  return [...subjects.values()].flatMap(group => group
    .map(t => ({ t, choices: group.filter(u =>
      (mode === "recall" || u.group === t.group || matchFor(t.key)===u.key) && comparable(t, u)) }))
    .filter(item => item.choices.length));
}

// 겹치는 두 글자와 분류를 이용해 같은 단원에서 헷갈리는 상대를 우선한다.
function closeness(a: Term, b: Term) {
  const x = normal(label(a)), y = normal(label(b));
  if(matchFor(a.key)===b.key)return 1000;
  let score = (a.group === b.group ? 100 : 0) + (a.category === b.category ? 2 : 0);
  for (let i = 1; i < x.length; i++) if (y.includes(x.slice(i - 1, i + 1))) score++;
  return score;
}
function makeSession(pool: ReturnType<typeof buildPool>, mode: Mode): Session {
  const targets = shuffled(pool).sort((a, b) => weight[a.t.status] - weight[b.t.status]);
  const rounds: Round[] = [];
  for (let i = 0; i < FIVE; i++) {
    const { t, choices } = targets[i % targets.length];
    const options = [t];
    const contenders = shuffled(choices).map(u => ({ u, score: closeness(t, u) }))
      .sort((a,b) => b.score - a.score);
    for (const { u } of contenders) {
      if (options.every(other => comparable(u, other))) options.push(u);
      if (options.length >= (mode === "pair" ? 2 : 3)) break;
    }
    rounds.push({ target: t.key, options: shuffled(options.map(u => u.key)) });
  }
  return { rounds, index: 0, picked: null, clue: 0, corrected: 0 };
}

// 정답을 직접 말하는 예문도 가림 처리한다.
function mask(text: string, t: Term) {
  const words = [t.term, label(t)].filter(Boolean);
  let result = text;
  for (const word of words) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    result = result.replace(new RegExp(escaped, "gi"), "◯◯");
  }
  return result;
}

function initials(t: Term) {
  const letters = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  return [...label(t)].map((ch, i) => {
    const n = ch.charCodeAt(0) - 0xac00;
    return n >= 0 && n < 11172 ? letters[Math.floor(n / 588)] : i && /[a-z0-9]/i.test(ch) ? "•" : ch;
  }).join("");
}

export function Challenge(props: Props) {
  // 과목 구성이 다른 시험 사이에서 진행 중인 문제나 오답이 섞이지 않도록 분리한다.
  const scope = [...new Set(props.terms.filter(t => !t.custom).map(t => t.subject))].sort().join("|");
  return <MiniGames key={scope} {...props} scope={scope} />;
}

function MiniGames({ terms, onAnswer, scope }: Props & { scope: string }) {
  const base = "mini:v1:" + scope + ":";
  const [mode, setMode] = usePersistentState<Mode | null>(base + "mode", null,
    (v): v is Mode | null => v === "pair" || v === "recall" || v === null);
  const [pair, setPair] = usePersistentState<Session | null>(base + "pair", null, validSession);
  const [recall, setRecall] = usePersistentState<Session | null>(base + "recall", null, validSession);
  const [subject, setSubject] = usePersistentState<string>(base + "subject", "", (v): v is string => typeof v === "string");
  const subjects = [...new Set(terms.map(t => String(t.subject)))];
  const activeSubject = subjects.includes(subject) ? subject : "";
  const byKey = useMemo(() => new Map(terms.map(t => [t.key, t])), [terms]);
  const pools = useMemo(() => {
    const scoped = terms.filter(t => !activeSubject || t.subject === activeSubject);
    return { pair: buildPool(scoped, "pair"), recall: buildPool(scoped, "recall") };
  }, [terms, activeSubject]);
  const sessions = { pair, recall };
  const save = { pair: setPair, recall: setRecall };
  const session = mode && sessions[mode];
  const exists = (s: Session) => s.rounds.every(q => q.options.every(k => byKey.has(k)));
  const play = (m: Mode) => {
    if (!pools[m].length) return;
    save[m](makeSession(pools[m], m));
    setMode(m);
  };

  if (!mode || !session || !exists(session)) {
    return (
      <section aria-label="짧은 암기 게임" className="mt-4 grid gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-black">다섯 문제만 가볍게</h2>
          {subjects.length > 1 && (
            <select aria-label="새 게임 과목" value={activeSubject} onChange={e => setSubject(e.target.value)}
              className="min-h-11 max-w-full rounded-xl bg-[var(--surface)] px-3 text-sm font-bold">
              <option value="">전체 과목</option>
              {subjects.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          )}
        </div>
        {(["pair", "recall"] as const).map(m => {
          const s = sessions[m];
          const ongoing = s && exists(s) && s.index < s.rounds.length ? s : null;
          const hue = m === "pair" ? "var(--accent)" : "var(--mint)";
          return (
            <article className={box} key={m}>
              <div className="flex items-center gap-3">
                <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl"
                  style={{background: "color-mix(in srgb, " + hue + " 12%, transparent)"}}>
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke={hue}
                    strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                    {m === "pair" ? <><rect x="2" y="5" width="10" height="18" rx="3"/><rect x="16" y="5" width="10" height="18" rx="3"/><path d="M5 14l1.5 1.5L9 12m10 0 4 4m0-4-4 4"/></>
                      : <><path d="M10 19c0-4-4-4-4-9a8 8 0 1 1 16 0c0 5-4 5-4 9zM11 23h6m-4 3h2M14 19v-6m-3-2 3 2 3-2"/></>}
                  </svg>
                </span>
                <div>
                  <h3 className="text-lg font-black">{names[m]}</h3>
                  <p className={muted}>{m === "pair" ? "뜻을 보고 비슷한 용어 두 개를 구별해요." : "먼저 답을 떠올리고 필요한 단서만 열어요."}</p>
                </div>
              </div>
              <button type="button" className={primary + " mt-4 disabled:opacity-50"}
                disabled={!ongoing && !pools[m].length} onClick={() => ongoing ? setMode(m) : play(m)}>
                {ongoing ? (ongoing.index < FIVE ? (ongoing.index + 1) + "번째 문제 이어하기" : "오답 이어하기")
                  : pools[m].length ? names[m] + " 시작" : "다른 과목을 골라 주세요"}
              </button>
              {ongoing && <p className={muted + " mt-2 text-center"}>{byKey.get(ongoing.rounds[ongoing.index].target)?.subject} · 진행 중인 게임</p>}
            </article>
          );
        })}
        <p className={muted + " text-center"}>헷갈리는 단어를 먼저 내고, 틀린 단어는 마지막에 한 번 더 물어봐요.</p>
      </section>
    );
  }

  const s = session;
  const update = save[mode];
  const misses = s.rounds.length - FIVE;
  const retry = s.index >= FIVE;
  const q = s.rounds[s.index];
  if (!q) {
    return (
      <section aria-label="암기 게임 결과" className={box + " mt-4"}>
        <p className={muted + " text-center"}>{names[mode]} · 한 판 완료</p>
        <h2 className="my-3 text-center text-2xl font-black">
          첫 도전에서 <span className="text-[var(--accent)]">{FIVE - misses}개</span> 맞혔어요
        </h2>
        {misses > 0 ? <>
          <p className="mb-3 text-center font-bold">다시 푼 {misses}개 중 {s.corrected}개를 맞혔어요.</p>
          {s.rounds.slice(FIVE).map((r, i) => {
            const term = byKey.get(r.target)!;
            return <details key={i} className="mb-2 rounded-xl bg-[var(--surface2)] px-3 py-2">
              <summary className="cursor-pointer font-black">{term.term}</summary>
              <PlainMeaning term={term}/>
            </details>;
          })}
        </> : <p className="text-center font-bold">다섯 문제 모두 한 번에 풀었어요!</p>}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" className={soft} onClick={() => setMode(null)}>게임 고르기</button>
          <button type="button" className={primary} onClick={() => play(mode)} disabled={!pools[mode].length}>한 판 더</button>
        </div>
      </section>
    );
  }
  const term = byKey.get(q.target)!;
  const listed=q.options.map(k => byKey.get(k)!);
  const answered = s.picked !== null;
  const options=answered?listed:repairOptions(term,listed,terms.filter(t=>t.subject===term.subject));
  const correct = s.picked === q.target;
  const choose = (key: string) => {
    if (answered) return;
    const right = key === q.target;
    const safe=options.map(t=>t.key);
    const updated=s.rounds.map((r,i)=>i===s.index?{...q,options:safe}:r)
    const order = shuffled(safe);
    const rounds = !right && !retry ? [...updated, { ...q, options: order }] : updated;
    update({ ...s, picked: key, rounds, corrected: s.corrected + Number(retry && right) });
    onAnswer(q.target, right);
  };
  const prompt = mode==="recall" ? wordHint(term.key)||term.example.trim()||quizMeaning(term) : quizMeaning(term);
  const max = retry ? misses : FIVE;
  const position = retry ? s.index - FIVE : s.index;
  const feedback = correct ? "맞혔어요!" : "✓ 정답　" + term.term;
  return (
    <section aria-label={names[mode]} className={box + " mt-4 [overflow-wrap:anywhere]"}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-black">{names[mode]}</h2>
        <button type="button" className={soft} onClick={() => setMode(null)}>잠깐 쉬기</button>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 text-sm font-bold text-[var(--dim)]">
        <span>{term.subject}</span>
        <span>{retry ? "오답 다시 풀기" : "첫 도전"} {position + 1} / {max}</span>
      </div>
      <div className="mt-2 flex gap-1.5" aria-hidden>
        {Array.from({length: max}, (_, i) =>
          <span key={i} className="h-1.5 flex-1 rounded-full"
            style={{ background: i < position || (i === position && answered) ? "var(--mint)" : i === position ? "var(--accent)" : "var(--border)" }} />)}
      </div>
      <div className="mt-4 rounded-2xl bg-[var(--surface2)] p-4">
        <p className="text-sm font-bold text-[var(--accent)]">
          {mode === "pair" ? "어떤 용어의 뜻일까요?" : "보기 없이 먼저 말해 보세요"}
        </p>
        <p className="mt-2 text-lg font-bold leading-relaxed">{mask(prompt, term)}</p>
        {mode === "recall" && !answered && (s.clue === 1 || s.clue === 2) && (
          <div className="mt-3 space-y-2 border-t border-[var(--border)] pt-3" aria-live="polite">
            <p className="font-black tracking-wider text-[var(--accent)]">초성 · {initials(term)}</p>
            {s.clue === 2 && <p className="leading-relaxed">{mask(prompt === quizMeaning(term) ? term.memory || term.easy : quizMeaning(term), term)}</p>}
          </div>
        )}
      </div>
      <div className="mt-4">
        {answered ? (
          <div role="status" className="space-y-3">
            <p className="text-lg font-black" style={{color:correct ? "var(--mint)" : "var(--text)"}}>
              {correct ? "✓ " : ""}{feedback}
            </p>
            <WordContrast id={term.key} picked={s.picked}/>
            {(mode === "pair" ? options : [term,...options.filter(t=>t.key===s.picked&&t.key!==term.key)]).map(t =>
              <div key={t.key} className="border-l-4 pl-3" style={{borderColor:t.key === term.key ? "var(--mint)" : "var(--border)"}}>
                <p className="font-black">{t.term}
                  {t.key === term.key ? " · 정답" : t.key === s.picked ? " · 내가 고른 오답" : ""}
                </p>
                <PlainMeaning term={t} picked={t.key===term.key?s.picked:term.key}/>
              </div>
            )}
            <button type="button" className={primary} onClick={() => update({ ...s, index: s.index + 1, picked: null, clue: 0 })}>
              {s.index + 1 === s.rounds.length ? "결과 보기" : s.index + 1 === FIVE ? "오답 다시 풀기" : "다음 문제"}
            </button>
          </div>
        ) : mode === "recall" && s.clue < 2 ? (
          <div className="grid gap-2">
            <button type="button" className={primary} onClick={() => update({ ...s, clue: s.clue + 1 })}>
              {s.clue === 0 ? "첫 단서 · 초성 열기" : "두 번째 단서 열기"}
            </button>
            <button type="button" className={soft} onClick={() => update({ ...s, clue: 3 })}>바로 보기에서 고르기</button>
          </div>
        ) : (
          <div className={mode === "pair" ? "grid grid-cols-2 gap-2" : "grid gap-2"}>
            {options.map(t => (
              <button key={t.key} type="button" onClick={() => choose(t.key)}
                className={"min-w-0 rounded-2xl border-2 border-[var(--accent)] bg-[var(--surface)] px-2 py-3 text-[17px] font-black leading-snug text-[var(--accent)] active:scale-[.98] active:bg-[var(--surface2)] " +
                  (mode === "pair" ? "min-h-24" : "min-h-14")}>
                {t.term}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
