import { useEffect, useMemo, useRef, useState } from "react";
import { TRACK, SUBJECTS } from "./course";
import {useExamPath} from './learn/nav'
import {findPapers} from './learn/finder'
import {normalizeWord} from './lib/plain'
import {SelfReview} from "./learn/SelfReview";
import { QuestionView } from "./components/QuestionView";
import { SecondAnswer } from "./components/SecondAnswer";
import { paperSolutions } from "./lib/paperExamples";
import papers from "./papers.json";
import { isBoolean, isFiniteNumber, isString, isStringArray, readStored, usePersistentState } from "./persist";

type Paper = {
  track: string; subject: string; id: string; year: number; round: number;
  number: number; points: number; group: string; topic: string; skill: string; url: string;
};
const bank: Paper[] = papers;
const scope = `papers:${TRACK}:`;
const answerKey = (id: string) => scope + "answer:" + id;
const recentEnd = Math.max(...bank.map(p => p.year));
const recentStart = recentEnd - 4;
const box = "rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm";
const dim = "text-sm text-[var(--dim)]";
const button = "min-h-11 rounded-xl px-3 py-2 text-sm font-bold disabled:opacity-40";
const primary = "bg-[var(--accent)] text-[var(--on-accent)]";
const secondary = "bg-[var(--surface2)] text-[var(--text)]";
const field = "min-h-11 min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3 py-2 text-base focus:border-[var(--accent)]";

type Clock = { left: number; end: number };
function isClock(value: unknown): value is Clock {
  return !!value && typeof value === "object" &&
    "left" in value && isFiniteNumber(value.left) && value.left >= 0 &&
    "end" in value && isFiniteNumber(value.end) && value.end >= 0;
}

function Timer({ active, name, seconds }: { active: boolean; name: string; seconds: number }) {
  const initial = { left: seconds, end: 0 };
  const [clock, setClock] = usePersistentState(scope + "clock:" + name, initial, isClock);
  const [now, setNow] = useState(Date.now);
  // 종료 시각만 저장해 PDF를 읽거나 앱을 다시 여는 동안에도 시간을 반영한다.
  useEffect(() => {
    if (!active || !clock.end) return;
    const tick = () => {
      const time = Date.now();
      setNow(time);
      if (time >= clock.end) setClock({ left: 0, end: 0 });
    };
    tick();
    const handle = window.setInterval(tick, 500);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(handle);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [active, clock.end, setClock]);
  const remaining = (time: number) => clock.end ? Math.max(0, Math.ceil((clock.end - time) / 1000)) : clock.left;
  const left = remaining(now);
  function toggle() {
    const time = Date.now();
    setNow(time);
    const duration = remaining(time) || seconds;
    setClock(clock.end && remaining(time) > 0
      ? { left: remaining(time), end: 0 }
      : { left: duration, end: time + duration * 1000 });
  }
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span role="timer" aria-label="남은 시간" className="mr-auto text-2xl font-black tabular-nums">
          {String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}
        </span>
        <button type="button" className={button + " " + primary} onClick={toggle}>
          {!left ? "다시 시작" : clock.end ? "일시정지" : left < seconds ? "계속" : "시작"}
        </button>
        <button type="button" className={button + " " + secondary} onClick={() => setClock(initial)}>초기화</button>
      </div>
      {!left && <p role="status" className={dim}>시간이 끝났어요. 답안은 계속 쓸 수 있어요.</p>}
    </>
  );
}

function Draft({ paper }: { paper: Paper }) {
  const key = answerKey(paper.id);
  const input = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = usePersistentState(key, "", isString);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(readStored(key, "", isString) !== text);
  }, [key, text]);
  return (
    <div className="mt-4">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <label className="font-black" htmlFor="paper-answer">내 답안</label>
        <span className="text-xs text-[var(--dim)]">{text.length.toLocaleString()}자</span>
      </div>
      <textarea ref={input} id="paper-answer" rows={9} maxLength={100000} className={field + " block w-full leading-7"}
        value={text} onChange={e => setText(e.target.value)}
        placeholder={"문제에서 묻는 내용을 먼저 적어 보세요.\n\n1. 핵심 쟁점\n2. 근거와 풀이 과정\n3. 결론"} />
      {failed
        ? <p role="alert" className="mt-2 text-sm font-bold text-[var(--coral)]">저장하지 못했어요. 이동하기 전에 답안을 복사해 주세요.</p>
        : <p className="mt-2 text-xs text-[var(--dim)]">이 기기의 브라우저에 문항별로 자동 저장돼요.</p>}
      <SelfReview id={paper.id} points={paper.points} mode="exam" field={input} draft={text} clear={()=>setText("")} draftKey={key}/>
    </div>
  );
}

export function PaperLab({ active }: { active: boolean }) {
  const top = useRef<HTMLElement>(null);
  const [subject, setSubject] = usePersistentState<string>(scope + "subject", SUBJECTS[0],
    (v): v is string => typeof v === "string" && (SUBJECTS as readonly string[]).includes(v));
  const [period, setPeriod] = usePersistentState(scope + "year", "recent", isString);
  const [query, setQuery] = usePersistentState(scope + "search", "", isString);
  const [group, setGroup] = usePersistentState(scope + "group", "", isString);
  const [marked, setMarked] = usePersistentState<string[]>(scope + "review", [], isStringArray);
  const [reviewOnly, setReviewOnly] = usePersistentState(scope + "review-only", false, isBoolean);
  const [current, setCurrent] = usePersistentState(scope + "current", "", isString);
  const [fullTime, setFullTime] = usePersistentState(scope + "full-time", false, isBoolean);
  const [year, setYear] = usePersistentState(scope + "test-year", recentEnd, isFiniteNumber);
  const [page, setPage] = usePersistentState(scope + "page", 0, isFiniteNumber);
  const [more, setMore] = usePersistentState(scope+'more',false,isBoolean);
  const [openSolution, setOpenSolution] = useState(false);
  const [examplesOnly, setExamplesOnly] = usePersistentState(scope+'examples-only',false,isBoolean);
  const path=useExamPath(screen=>{
    const target=bank.find(p=>p.track===TRACK&&p.id===screen)
    if(screen&&!target)return
    if(target)setSubject(target.subject)
    setCurrent(screen)
    setOpenSolution(false)
  })
  const rows = useMemo(() => bank.filter(p => p.track === TRACK && p.subject === subject)
    .sort((a,b) => b.year - a.year || a.number - b.number), [subject]);
  const years = [...new Set(rows.map(p => p.year))];
  const chosenYear = years.includes(year) ? year : years[0];
  const selected = rows.filter(p => p.year === chosenYear);
  const written = (p:Paper) => !!readStored(answerKey(p.id), "", isString).trim();
  const resume = selected.find(p=>!written(p)) ?? selected[0];
  const recent = rows.filter(p => p.year >= recentStart);
  const counts = new Map<string, { points: number; n: number; years: Set<number> }>();
  for (const p of recent) {
    const tally = counts.get(p.group) ?? { points: 0, n: 0, years: new Set<number>() };
    tally.points += p.points;
    tally.n++;
    tally.years.add(p.year);
    counts.set(p.group, tally);
  }
  const ranking = [...counts].sort((a,b) => b[1].n - a[1].n || b[1].points - a[1].points);
  const needle=normalizeWord(query)
  const details=useMemo(()=>new Map(findPapers(needle,false).map(({q,hit})=>[q.id,hit])),[needle])
  const matching = rows.filter(p =>
    (period === "all" || (period === "recent" ? p.year >= recentStart : p.year === Number(period))) &&
    (!group || p.group === group) && (!reviewOnly || marked.includes(p.id)) &&
    (!needle||details.has(p.id)||normalizeWord(p.group+p.topic+p.skill+p.round+'회').includes(needle)));
  const withExample = matching.filter(p=>paperSolutions[p.id]);
  const filtered = examplesOnly ? withExample : matching;
  const paper = rows.find(p => p.id === current);
  const size = 10;
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const index = Math.min(Math.max(0, Math.floor(page)), pages - 1);
  const pageRows = filtered.slice(index * size, (index + 1) * size);
  function jump(id = "", solution = false) {
    if(!id&&paper&&path.close())return
    if(id){
      if(paper)path.replace(id)
      else path.open(id)
    }
    setOpenSolution(solution);
    setCurrent(id);
    const item=rows.find(p=>p.id===id);
    if (item) setYear(item.year);
    if(!solution) requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" }));
  }
  function clear(nextPeriod = "recent") {
    setQuery(""); setGroup(""); setPeriod(nextPeriod); setPage(0); setReviewOnly(false); setExamplesOnly(false);
  }

  if (paper) {
    const sheet = rows.filter(p => p.year === paper.year);
    const pos = sheet.findIndex(q=>q.id===paper.id);
    const checked = marked.includes(paper.id);
    const timerName = fullTime ? `sheet:${subject}:${paper.year}` : `question:${paper.id}`;
    return (
      <section ref={top} aria-label="2차 기출 답안 쓰기" className={box + " mt-4 scroll-mt-24 [overflow-wrap:anywhere]"}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" className={button + " " + secondary} onClick={() => jump()}>← 기출 목록</button>
          <label className="flex min-h-11 cursor-pointer items-center gap-2 px-1 text-sm font-bold">
            <input type="checkbox" className="size-5 accent-[var(--accent)]" checked={checked}
              onChange={() => setMarked(prev => checked ? prev.filter(id => id !== current) : [...prev, current])} />
            다시 풀기
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className={dim}>{subject} · {paper.year}년 제{paper.round}회</span>
          <a href={paper.url} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-[var(--accent)] underline underline-offset-4">{paper.url.endsWith(".pdf")?"시험지 PDF 열기":"보험개발원 시험지 자료실"} ↗</a>
        </div>
        <h3 className="mt-2 flex flex-wrap items-center gap-2 text-xl font-black" aria-live="polite">
          {paper.number}번 / {sheet.length}문항
          <span className="rounded-lg bg-[var(--tint)] px-2 py-1 text-sm text-[var(--accent)]">{paper.points}점</span>
        </h3>
        <QuestionView stage={2} subject={subject} year={paper.year} number={paper.number} url={paper.url}/>
        <details key={paper.id} className="mt-2">
          <summary className="font-bold text-[var(--dim)]">출제 주제 힌트 보기</summary>
          <div className="rounded-xl bg-[var(--surface2)] p-3">{paper.topic} · {paper.skill}</div>
        </details>
        <div className="mt-4 space-y-2 rounded-xl border border-[var(--border)] p-3">
          <div role="group" aria-label="시간 배분" className="grid grid-cols-2 gap-2">
            {["문항별", "과목 90분"].map((label, i) => (
              <button type="button" key={label} className={button + " " + (fullTime === !!i ? primary : secondary)}
                aria-pressed={fullTime === !!i} onClick={() => setFullTime(!!i)}>{label}</button>
            ))}
          </div>
          <Timer key={timerName} active={active} name={timerName} seconds={fullTime ? 5400 : Math.round(paper.points * 54)} />
          <p className="text-xs leading-5 text-[var(--dim)]">
            {fullTime ? "이 회차의 같은 과목 문항들이 시간을 함께 써요." : "배점 1점당 54초로 연습해요."} 이동 중에도 시간은 흘러요.
          </p>
        </div>
        <Draft key={paper.id} paper={paper} />
        <SecondAnswer key={"solution-"+paper.id} paper={paper} initiallyOpen={openSolution} />
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" className={button+" "+secondary} disabled={!pos} onClick={()=>jump(sheet[pos-1].id)}>← 이전 문제</button>
          <button type="button" className={button+" "+primary} onClick={()=>jump(sheet[pos+1]?.id)}>
            {pos+1===sheet.length ? "목록으로" : "다음 문제 →"}
          </button>
        </div>
        <h4 className="mt-5 font-black">같은 회차의 문항</h4>
        <div role="group" aria-label="같은 회차의 문항" className="mt-2 flex flex-wrap gap-1.5">
          {sheet.map(p => (
            <button type="button" key={p.id} aria-pressed={p.id === current}
              className={button + " " + (p.id === current ? primary : secondary)} onClick={() => jump(p.id)}>
              {p.number}번{marked.includes(p.id) ? " ★" : ""}{p.id!==current && written(p) ? " ✓" : ""}
            </button>
          ))}
        </div>
        <div className={dim+" mt-2"}>✓ 작성한 답안 · ★ 다시 풀기</div>
      </section>
    );
  }

  return (
    <section ref={top} aria-label="2차 기출 연습" className="mt-4 scroll-mt-24 space-y-3 [overflow-wrap:anywhere]">
      <div className={box}>
        <h2 className="text-xl font-black">{TRACK} 2차 기출 연습</h2>
        <div role="group" aria-label="기출 과목" className="mt-3 flex flex-wrap gap-2">
          {SUBJECTS.map(s => (
            <button type="button" key={s} aria-pressed={s === subject} className={button + " " + (s === subject ? primary : secondary)}
              onClick={() => { if (s !== subject) { setSubject(s); clear(); setMore(false); } }}>{s}</button>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-black">한 문제씩 시험 보기</h3>
          <select aria-label="한 문제씩 풀 연도" className={field} value={chosenYear} onChange={e=>setYear(Number(e.target.value))}>
            {years.map(y=><option key={y} value={y}>{y}년</option>)}
          </select>
        </div>
        <div className={dim+" mt-2"}>제{resume.round}회 · {selected.length}문항 · 답안 {selected.filter(written).length}개 작성</div>
        <button type="button" className={button+" mt-3 w-full bg-[var(--base)] text-white"} onClick={()=>jump(resume.id)}>
          {resume.number===1?"한 문제씩 풀기":resume.number+"번부터 이어 풀기"}
        </button>
        <div className="flex flex-wrap items-center justify-between gap-x-3">
          {resume.number>1?<button type="button" className="font-bold text-[var(--accent)]" onClick={()=>jump(selected[0].id)}>1번부터 보기</button>:null}
          <a className="mx-auto py-3 font-bold text-[var(--accent)] underline underline-offset-4" href={resume.url} target="_blank" rel="noopener noreferrer">{resume.url.endsWith(".pdf")?"시험지 PDF 열기":"보험개발원 시험지 자료실"} ↗</a>
        </div>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2 border-t border-[var(--border)] pt-4">
          <h3 className="font-black">최근 5년 빈출 영역</h3>
          <span className="text-xs text-[var(--dim)]">{recentStart}–{recentEnd} · {recent.length}문항</span>
        </div>
        <div className="mt-2 grid gap-1.5">
          {ranking.slice(0, more ? ranking.length : 3).map(([name, value]) => (
            <button type="button" key={name} aria-pressed={group === name}
              className={button + " flex flex-wrap items-center justify-between gap-x-2 text-left " + (group === name ? primary : secondary)}
              onClick={() => { clear(); setGroup(group === name ? "" : name); }}>
              <span>{name}</span>
              <span className="ml-auto whitespace-nowrap text-xs tabular-nums">{value.n}문항 · {value.points}점 · {value.years.size}개년</span>
            </button>
          ))}
        </div>
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="text-xs leading-5 text-[var(--dim)]">한 문항은 대표 주제 한 곳에만 집계해요.</p>
          {ranking.length > 3 && <button type="button" aria-expanded={more}
            className="shrink-0 text-sm font-bold text-[var(--accent)]" onClick={() => setMore(!more)}>{more ? "접기" : "더 보기"}</button>}
        </div>
      </div>
      <div className={box}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-black" aria-live="polite">기출 목록 · {filtered.length}문항</h3>
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-bold">
            <input type="checkbox" className="size-5 accent-[var(--accent)]" checked={reviewOnly}
              onChange={e => { setReviewOnly(e.target.checked); setPage(0); }} />
            다시 풀 문제만
          </label>
        </div>
        <div className="mt-1 flex gap-2">
          <select aria-label="시험 연도" className={field} value={period} onChange={e => { setPeriod(e.target.value); setPage(0); }}>
            <option value="recent">최근 5년</option><option value="all">전체 연도</option>
            {years.map(y => <option key={y} value={y}>{y}년</option>)}
          </select>
          <input aria-label="주제 검색" className={field + " w-0 flex-1"} type="search" value={query} placeholder="주제 검색"
            onChange={e => { setQuery(e.target.value); setPage(0); }} />
        </div>
        {group && <button type="button" className={button + " mt-2 " + secondary} aria-label={group + " 필터 해제"}
          onClick={() => { setGroup(""); setPage(0); }}>{group} ×</button>}
        <label className="mt-2 flex min-h-11 cursor-pointer items-center gap-2 text-sm font-bold">
          <input type="checkbox" className="size-5 shrink-0 accent-[var(--accent)]" checked={examplesOnly}
            onChange={e=>{setExamplesOnly(e.target.checked);setPage(0)}} />
          대표 예제만 보기 ({withExample.length}문항)
        </label>
        <div className={dim}>모든 문항에 학습용 예시 답안과 해설이 있어요. 대표 예제는 먼저 연습할 수 있도록 골라 둔 문제예요. 외부 해설은 새 창에서 열려요.</div>
        <div className="mt-2 divide-y divide-[var(--border)]">
          {pageRows.map(p => (
            <div key={p.id} className="paperEntry" data-essay-row={p.id}>
            <button type="button" className="flex w-full items-center gap-2 py-3 text-left" onClick={() => jump(p.id)}>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-[var(--dim)]">
                  {p.year}년 · 제{p.round}회 {p.number}번 · {p.points}점
                  {marked.includes(p.id) && <span className="text-[var(--accent)]"> · ★ 복습</span>}
                  {readStored(answerKey(p.id), "", isString).trim() && " · 작성함"}
                </span>
                <span className="mt-1 block font-bold">{p.topic}</span>
                {needle&&details.has(p.id)&&<span className="sf-why"><b>{details.get(p.id)!.where}</b>　{details.get(p.id)!.excerpt}</span>}
              </span>
              <span aria-hidden="true" className="text-xl text-[var(--dim)]">›</span>
            </button>
            <button type="button" className="answerLink" aria-label={p.year+"년 "+subject+" "+p.number+"번 답안·해설 보기"}
              onClick={()=>jump(p.id,true)}>
              답안·해설 보기
              {paperSolutions[p.id] && <span>대표 예제</span>}
            </button>
            </div>
          ))}
        </div>
        {!filtered.length && <div className="py-6 text-center">
          <p className={dim}>조건에 맞는 문항이 없어요.</p>
          <button type="button" className={button + " mt-3 " + secondary} onClick={() => clear("all")}>전체 문항 보기</button>
        </div>}
        {pages > 1 && <div className="mt-3 flex items-center justify-between gap-2">
          <button type="button" className={button + " " + secondary} disabled={index === 0}
            onClick={() => { setPage(index - 1); jump(); }}>이전</button>
          <span className={dim}>{index + 1} / {pages}</span>
          <button type="button" className={button + " " + secondary} disabled={index + 1 >= pages}
            onClick={() => { setPage(index + 1); jump(); }}>다음</button>
        </div>}
      </div>
    </section>
  );
}
