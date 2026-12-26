import {recordPick} from '../learn/attempts'
import { useRef, useState } from "react";
import firstIndex from "../firstIndex.json";
import { answerMarks, firstAnswerKey } from "../lib/answerKeys";
import { isBoolean, readStored, scrollPageToTop, usePersistentState } from "../persist";
import { FirstAnswer, FirstSource } from "./FirstAnswer";
import { QuestionView } from "./QuestionView";

type Paper = (typeof firstIndex)[number];
type Answer = { questionId: string; picked: number };
const years = [...new Set(firstIndex.map(p => p.year))].sort((a, b) => b - a);
const subjects = [...new Set(firstIndex.map(p => p.subject))];
const labels = ["①", "②", "③", "④"];
const verdictLabels = {
  right: "정답", wrong: "오답", missing: "미응답",
  accepted: "전항 인정 · 채점 제외", practice: "개념 연습 · 채점 제외", unknown: "정답 미확인 · 채점 제외",
};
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

function paperKeys(paper:Paper) {
  return Array.from({length:paper.count}, (_,i) => firstAnswerKey(paper.round, paper.subject, i+1));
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
    if(next)requestAnimationFrame(scrollPageToTop);
  };
  if (running) return <Test key={answersKey(paper)} paper={paper} exit={() => change(false)} />;

  const done = readStored<Answer[]>(answersKey(paper), [], validAnswers).length;
  const cursor = readStored(cursorKey(paper), 1, validNo);
  const reviewed = done > 0 && readStored(resultKey(paper), false, isBoolean);
  const gradedCount = paperKeys(paper).filter(k => k.kind === "graded").length;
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
        제{paper.round}회 · {gradedCount ? `시험을 마치면 ${gradedCount}문항을 채점해요.` : "정답표 미확인 · 답안만 저장해요."}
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
  const [read,setRead]=useState<{key:string;paragraphs:string[]}>()
  const { year, subject, count, round } = paper;
  const top = useRef<HTMLElement>(null);
  const [answers, setAnswers] = usePersistentState<Answer[]>(answersKey(paper), [], validAnswers);
  const [no, setNo] = usePersistentState(cursorKey(paper), 1, validNo);
  const [recorded, setRecorded] = usePersistentState<Answer[]>('first:recorded:'+year+':'+subject, [], validAnswers)
  const [finished, setFinished] = usePersistentState(resultKey(paper), false, isBoolean);
  const [seen, setSeen] = usePersistentState<number[]>(`first:revealed:${year}:${subject}`, [],
    (v):v is number[] => Array.isArray(v) && v.length <= count && v.every(validNo) && new Set(v).size === v.length);
  const [sheet, setSheet] = useState(finished && answers.length > 0);
  const [confirmReset, setConfirmReset] = useState(false);
  const review = finished && answers.length > 0;
  const chosen = new Map(answers.map(a => [Number(a.questionId), a.picked]));
  const all = Array.from({length:count}, (_,i) => i + 1);
  const missing = all.filter(n => !chosen.has(n));
  // 기록에는 선택한 번호만 남긴다. 예전에 푼 시험도 현재의 대조표로 다시 계산한다.
  const keys = paperKeys(paper);
  const current = keys[no - 1];
  const gradedCount = keys.filter(k => k.kind === "graded").length;
  const graded = gradedCount > 0;
  const verdicts = keys.map((key,i) => {
    if (key.kind !== "graded") return key.kind;
    const picked = chosen.get(i + 1);
    return !picked ? "missing" : key.answers.includes(picked) ? "right" : "wrong";
  });
  const right = verdicts.filter(v => v === "right").length;
  const wrong = all.filter(n => verdicts[n-1] === "wrong");
  const status = (n:number) => verdictLabels[verdicts[n-1]];
  function show(next: number | "sheet") {
    if (next !== "sheet") setNo(next);
    setConfirmReset(false);
    setSheet(next === "sheet");
    requestAnimationFrame(() => {
      top.current?.focus({preventScroll:true});
      top.current?.scrollIntoView({block:"start"});
    });
  }
  const [attemptError,notify]=useState(false)
  function finish(){
    let failed=false
    const saved:Answer[]=[]
    for(const [n,pick] of chosen){
      if(recorded.some(r=>r.questionId===String(n)&&r.picked===pick)){saved.push({questionId:String(n),picked:pick});continue}
      if(keys[n-1]?.kind==='graded'&&!recordPick([round,subject,n].join('-'),pick,'exam'))failed=true
      else saved.push({questionId:String(n),picked:pick})
    }
    setRecorded(saved)
    notify(failed)
    setFinished(true)
    show('sheet')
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
        {attemptError&&<p role="alert">일부 문항의 반복 기록을 저장하지 못했어요. 현재 답안은 답안표에서 확인하세요.</p>}
        {sheet ? (
          <>
            <h3 className="mt-3 text-lg font-black" aria-live="polite">
              {review ? graded ? `채점 결과 · ${gradedCount}문항 중 ${right}개 정답` : "내 답안" : "답안표"}
            </h3>
            {review && graded && <div className={caption + " mt-1"}>
              오답 {wrong.length} · 미응답 {gradedCount - right - wrong.length} · 채점 제외 {count-gradedCount}
              <div>시험 당시 확정답안 기준이에요. ‘제외’ 문항은 정답률에 넣지 않아요.</div>
              <FirstSource round={round} />
            </div>}
            {!graded && <div className={caption + " mt-1"}>확정답안을 대조하지 못해 채점하지 않아요. <a href="https://certi.kidi.or.kr/" className={link} target="_blank" rel="noopener noreferrer">보험개발원에서 확인 ↗</a></div>}
            <div className="mt-3 flex flex-wrap gap-2">
              {!review && missing.length > 0 && <button type="button" className={soft} onClick={() => show(missing[0])}>미응답 {missing[0]}번 풀기</button>}
              {!review && <button type="button" className={primary + " grow"} disabled={!answers.length} onClick={finish}>시험 마치기</button>}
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
                  {verdict && <span className="text-xs font-bold">{keys[n-1].kind === "graded" ? verdict : "제외"}</span>}
                </button>;
              })}
            </div>
            {confirmReset ? <div className="mt-4 space-y-2">
              <div className="text-sm">이 시험의 답안 {answers.length}개와 해설 확인 표시를 지우고 1번부터 풀까요?</div>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" className={soft} onClick={()=>setConfirmReset(false)}>취소</button>
                <button type="button" className={primary} onClick={()=>{setAnswers([]);setRecorded([]);setSeen([]);setFinished(false);show(1)}}>답안 지우기</button>
              </div>
            </div> : (answers.length > 0 || seen.length > 0) && <button type="button" className={soft + " mt-4 w-full"} onClick={()=>setConfirmReset(true)}>이 시험 다시 풀기</button>}
          </>
        ) : (
          <>
            <h3 className="mb-2 mt-3 font-black text-[var(--accent)]" aria-live="polite">{no}번 / {count}문항</h3>
            <QuestionView stage={1} year={year} subject={subject} number={no} url={paper.url} onRead={round<48 ? setRead : undefined} />
            {review ? <div className="mt-3 rounded-xl bg-[var(--tint)] p-3">
              <b className="text-[var(--accent)]">{status(no) || "답안 확인"}</b>
              <div>내 답 {labels[(chosen.get(no) ?? 0) - 1] ?? "없음"}{current.kind === "graded" && ` · 정답 ${answerMarks(current.answers)}`}</div>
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
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" disabled={no===1} className={soft} onClick={()=>show(no-1)}>← 이전 문제</button>
              <button type="button" className={primary} onClick={()=>show(no===count ? "sheet" : no+1)}>
                {no===count ? review ? "시험 결과" : "답안표 확인" : "다음 문제 →"}
              </button>
            </div>
            <FirstAnswer url={paper.url} key={no} paragraphs={read?.key===[year,subject,no].join("-")?read.paragraphs:undefined} year={year} round={round} subject={subject} no={no} picked={chosen.get(no)}
              answer={current} seen={seen.includes(no)} reviewing={review}
              onReveal={() => setSeen(previous => previous.includes(no) ? previous : [...previous, no])} />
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
