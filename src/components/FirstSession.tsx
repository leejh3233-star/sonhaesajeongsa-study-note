import { useRef, useState } from "react";
import firstIndex from "../firstIndex.json";
import { archivedAnswer, archivedSource } from "../lib/answerKeys";
import { EXAM_QUESTIONS, isAllAccepted, isConceptPractice } from "../lib/questions";
import { isBoolean, readStored, scrollPageToTop, usePersistentState } from "../persist";
import { FirstAnswer } from "./FirstAnswer";
import { QuestionView } from "./QuestionView";

type Paper = (typeof firstIndex)[number];
type Answer = { questionId: string; picked: number };
const years = [...new Set(firstIndex.map(p => p.year))].sort((a, b) => b - a);
const subjects = [...new Set(firstIndex.map(p => p.subject))];
const labels = ["①", "②", "③", "④"];
const answersKey = (p: Paper) => `first:answers:${p.year}:${p.subject}`;
const cursorKey = (p: Paper) => `first:cursor:${p.year}:${p.subject}`;
const resultKey = (p: Paper) => `first:result:${p.year}:${p.subject}`;
const validNo = (v: unknown): v is number => Number.isInteger(v) && Number(v) >= 1 && Number(v) <= 40;
function validAnswers(v: unknown): v is Answer[] {
  return Array.isArray(v) && v.length <= 40 && v.every(a => a && typeof a.questionId === "string"
    && validNo(Number(a.questionId)) && String(Number(a.questionId)) === a.questionId
    && Number.isInteger(a.picked) && a.picked >= 1 && a.picked <= 4)
    && new Set(v.map(a => a.questionId)).size === v.length;
}

function hasKey(round:number) {
  return round === 48 || round === 49 || !!archivedSource(round);
}

const box = "mt-3 min-w-0 rounded-[var(--radius)] bg-[var(--surface)] p-3 shadow-sm sm:p-4";
const btn = "min-h-11 rounded-xl px-2 py-2 text-sm font-bold disabled:opacity-40 ";
const primary = btn + "bg-[var(--base)] text-white";
const soft = btn + "bg-[var(--surface2)] text-[var(--text)]";
const link = "inline-flex min-h-11 items-center text-sm font-bold text-[var(--accent)] underline underline-offset-4";
const select = "w-full rounded-xl border border-[var(--border)] bg-[var(--surface2)] p-2 font-bold text-[var(--text)]";
const caption = "text-sm text-[var(--dim)]";

export function FirstSession({ running, onRun }: { running: boolean; onRun: (running: boolean) => void }) {
  const [year, setYear] = usePersistentState("first:year", years[0], (v): v is number => typeof v === "number" && years.includes(v));
  const [subject, setSubject] = usePersistentState("first:subject", subjects[0], (v): v is string => typeof v === "string" && subjects.includes(v));
  const paper = firstIndex.find(p => p.year === year && p.subject === subject)!;
  const change = (next: boolean) => {
    onRun(next);
    requestAnimationFrame(scrollPageToTop);
  };
  if (running) return <Test key={answersKey(paper)} paper={paper} exit={() => change(false)} />;

  const done = readStored<Answer[]>(answersKey(paper), [], validAnswers).length;
  const cursor = readStored(cursorKey(paper), 1, validNo);
  const reviewed = done > 0 && readStored(resultKey(paper), false, isBoolean);
  return (
    <section className={box} aria-label="1차 시험 선택">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-black">한 문제씩 시험 보기</h3>
        <span className="text-sm font-bold text-[var(--accent)]">{paper.count}문항</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <label className={caption}>시험 연도
          <select value={year} className={select} aria-label="시험 연도" onChange={e => setYear(Number(e.target.value))}>
            {years.map(y => <option key={y} value={y}>{y}년</option>)}
          </select>
        </label>
        <label className={caption}>과목
          <select value={subject} className={select} aria-label="시험 과목" onChange={e => setSubject(e.target.value)}>
            {subjects.map(s => <option key={s}>{s}</option>)}
          </select>
        </label>
      </div>
      <div className={caption + " mt-3"} aria-live="polite">
        제{paper.round}회 · {hasKey(paper.round) ? "시험을 마치면 채점해요." : "정답표 미확인 · 답안만 저장해요."}
        {done > 0 && <div className="font-bold">{done}문항 응답 · {paper.count - done}문항 미응답</div>}
      </div>
      <button type="button" className={primary + " mt-3 w-full"} onClick={() => change(true)}>
        {reviewed ? "시험 결과 보기" : done || cursor > 1 ? `${cursor}번부터 이어 풀기` : "한 문제씩 풀기"}
      </button>
      <a href={paper.url} target="_blank" rel="noopener noreferrer" className={link + " mt-1 w-full justify-center"}>시험지 PDF 열기 ↗</a>
    </section>
  );
}

function Test({ paper, exit }: { paper: Paper; exit: () => void }) {
  const { year, subject, count, round } = paper;
  const top = useRef<HTMLElement>(null);
  const [answers, setAnswers] = usePersistentState<Answer[]>(answersKey(paper), [], validAnswers);
  const [no, setNo] = usePersistentState(cursorKey(paper), 1, validNo);
  const [finished, setFinished] = usePersistentState(resultKey(paper), false, isBoolean);
  const [seen, setSeen] = usePersistentState<number[]>(`first:revealed:${year}:${subject}`, [],
    (v):v is number[] => Array.isArray(v) && v.length <= count && v.every(validNo) && new Set(v).size === v.length);
  const [sheet, setSheet] = useState(finished && answers.length > 0);
  const [confirmReset, setConfirmReset] = useState(false);
  const review = finished && answers.length > 0;
  const source = archivedSource(round);
  const chosen = new Map(answers.map(a => [Number(a.questionId), a.picked]));
  const all = Array.from({length:count}, (_,i) => i + 1);
  const missing = all.filter(n => !chosen.has(n));
  const key = new Map(EXAM_QUESTIONS.filter(q => q.round === round && q.subject === subject
    && !isConceptPractice(q.id) && !isAllAccepted(q.id) && q.answers.length === 1)
    .map(q => [q.no, q.answers[0]]));
  if (source) for (const n of all) {
    const answer = archivedAnswer(round, subject, n);
    const id = `${round}-${subject}-${n}`;
    if (answer && !key.has(n) && !isAllAccepted(id) && !isConceptPractice(id)) key.set(n, answer);
  }
  const graded = key.size > 0;
  const right = all.filter(n => key.has(n) && chosen.get(n) === key.get(n)).length;
  const wrong = all.filter(n => key.has(n) && chosen.has(n) && chosen.get(n) !== key.get(n));
  function status(n: number) {
    if (!graded) return "";
    if (!key.has(n)) {
      const id = `${round}-${subject}-${n}`;
      return isAllAccepted(id) ? "전항 인정 · 채점 제외" : isConceptPractice(id) ? "개념 연습 · 채점 제외" : "채점 제외";
    }
    return !chosen.has(n) ? "미응답" : chosen.get(n) === key.get(n) ? "정답" : "오답";
  }
  function show(next: number | "sheet") {
    if (next !== "sheet") setNo(next);
    setConfirmReset(false);
    setSheet(next === "sheet");
    requestAnimationFrame(() => {
      top.current?.focus({preventScroll:true});
      top.current?.scrollIntoView({block:"start"});
    });
  }
  function pick(value: number) {
    if (review) return;
    setFinished(false);
    setAnswers(old => {
      const next = old.filter(a => a.questionId !== String(no));
      if (value) next.push({questionId:String(no),picked:value});
      return next;
    });
  }
  return (
    <section ref={top} tabIndex={-1} aria-label="1차 시험" className="scroll-mt-2 outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-2">
        <button type="button" className={soft} onClick={exit}>← 시험 선택</button>
        <a href={paper.url} target="_blank" rel="noopener noreferrer" className={link}>시험지 PDF 열기 ↗</a>
      </div>
      <div className={box}>
        <div className="flex flex-wrap items-center justify-between gap-1">
          <h2 className="font-black">{subject} · 제{round}회</h2>
          <span className={caption}>{year}년</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--border)]">
          <div className="h-full rounded-full bg-[var(--base)]" style={{width:`${100*answers.length/count}%`}} />
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-1">
          <span className={caption} aria-live="polite">응답 {answers.length}/{count} · 미응답 {missing.length}</span>
          <button type="button" className={soft} onClick={() => show(sheet ? no : "sheet")}>
            {sheet ? `${no}번 보기` : review ? "시험 결과" : "답안표"}
          </button>
        </div>
        {sheet ? (
          <>
            <h3 className="mt-3 text-lg font-black" aria-live="polite">
              {review ? graded ? `채점 결과 · ${key.size}문항 중 ${right}개 정답` : "내 답안" : "답안표"}
            </h3>
            {review && graded && <div className={caption + " mt-1"}>
              오답 {wrong.length} · 미응답 {key.size - right - wrong.length} · 채점 제외 {count-key.size}
              <div>확정답안 공개 사본 기준이에요. 채점에서 빠진 문항은 ‘제외’로 표시해요.</div>
              {source && <a className={link} href={source} target="_blank" rel="noopener noreferrer">제{round}회 확정답안 사본 ↗</a>}
            </div>}
            {!graded && <div className={caption + " mt-1"}>확정답안을 대조하지 못해 채점하지 않아요. <a href="https://certi.kidi.or.kr/" className={link} target="_blank" rel="noopener noreferrer">보험개발원에서 확인 ↗</a></div>}
            <div className="mt-3 flex flex-wrap gap-2">
              {!review && missing.length > 0 && <button type="button" className={soft} onClick={() => show(missing[0])}>미응답 {missing[0]}번 풀기</button>}
              {!review && <button type="button" className={primary + " grow"} disabled={!answers.length} onClick={() => {setFinished(true);show("sheet")}}>시험 마치기</button>}
              {review && wrong.length > 0 && <button type="button" className={primary} onClick={() => show(wrong[0])}>오답 {wrong[0]}번 보기</button>}
              {review && <button type="button" className={soft} onClick={() => {setFinished(false);show(missing[0] ?? no)}}>답안 수정</button>}
            </div>
            {seen.length > 0 && <div className={caption + " mt-3"}>시험 중 답안·해설 확인 {seen.length}문항{graded && " · 점수는 선택한 답을 기준으로 계산해요."}</div>}
            <div className={caption + " mt-4"}>번호를 누르면 그 문제로 이동해요.</div>
            <div role="group" aria-label="시험 문제 번호" className="mt-2 grid grid-cols-5 gap-1 sm:grid-cols-8">
              {all.map(n => {
                const mark = chosen.get(n);
                const verdict = review && graded ? status(n) : "";
                return <button key={n} type="button" onClick={()=>show(n)} aria-current={n===no ? "step" : undefined}
                  aria-label={`${n}번 문제 · ${mark ? labels[mark-1] : "미응답"} ${verdict}${seen.includes(n) ? " · 해설 확인" : ""}`}
                  className={"flex min-h-14 flex-col items-center rounded-xl border py-1 tabular-nums " +
                    (n===no ? "border-[var(--accent)] " : "border-[var(--border)] ") +
                    (mark ? "bg-[var(--tint)] text-[var(--accent)]" : "text-[var(--dim)]")}>
                  <span className="text-xs">{n}번</span>
                  <b className="text-lg">{mark ? labels[mark-1] : "–"}</b>
                  {seen.includes(n) && <span className="text-xs font-bold">해설</span>}
                  {verdict && <span className="text-xs font-bold">{key.has(n) ? verdict : "제외"}</span>}
                </button>;
              })}
            </div>
            {confirmReset ? <div className="mt-4 space-y-2">
              <div className="text-sm">이 시험의 답안 {answers.length}개와 해설 확인 표시를 지우고 1번부터 풀까요?</div>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" className={soft} onClick={()=>setConfirmReset(false)}>취소</button>
                <button type="button" className={primary} onClick={()=>{setAnswers([]);setSeen([]);setFinished(false);show(1)}}>답안 지우기</button>
              </div>
            </div> : (answers.length > 0 || seen.length > 0) && <button type="button" className={soft + " mt-4 w-full"} onClick={()=>setConfirmReset(true)}>이 시험 다시 풀기</button>}
          </>
        ) : (
          <>
            <h3 className="mb-2 mt-3 font-black text-[var(--accent)]" aria-live="polite">{no}번 / {count}문항</h3>
            <QuestionView stage={1} year={year} subject={subject} number={no} url={paper.url} />
            {review ? <div className="mt-3 rounded-xl bg-[var(--tint)] p-3">
              <b className="text-[var(--accent)]">{status(no) || "답안 확인"}</b>
              <div>내 답 {labels[(chosen.get(no) ?? 0) - 1] ?? "없음"}{key.has(no) && ` · 정답 ${labels[key.get(no)! - 1]}`}</div>
            </div> : <>
              <div className="mt-2 flex items-center justify-between">
                <b className="text-sm">내 답</b>
                <button type="button" disabled={!chosen.has(no)} onClick={()=>pick(0)} className={btn + "text-[var(--dim)]"}>선택 지우기</button>
              </div>
              <div role="group" aria-label={`${no}번 답 선택`} className="grid grid-cols-4 gap-2">
                {labels.map((label,i) => <button type="button" key={label} aria-pressed={chosen.get(no)===i+1}
                  onClick={()=>pick(i+1)} className={chosen.get(no)===i+1 ? primary : soft}>
                  <span className="text-2xl">{label}</span>
                </button>)}
              </div>
            </>}
            <FirstAnswer key={no} year={year} round={round} subject={subject} no={no} picked={chosen.get(no)}
              answer={key.get(no)} source={source} seen={seen.includes(no)} reviewing={review}
              onReveal={() => setSeen(previous => previous.includes(no) ? previous : [...previous, no])} />
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" disabled={no===1} className={soft} onClick={()=>show(no-1)}>← 이전 문제</button>
              <button type="button" className={primary} onClick={()=>show(no===count ? "sheet" : no+1)}>
                {no===count ? review ? "시험 결과" : "답안표 확인" : "다음 문제 →"}
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-1">
              <span className={caption}>{review ? "시험 복습 중" : "이 기기에 자동 저장"}</span>
              <button type="button" className={btn + "text-[var(--accent)]"} onClick={()=>show("sheet")}>{review ? "결과로 돌아가기" : "답안 확인 및 종료"}</button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
