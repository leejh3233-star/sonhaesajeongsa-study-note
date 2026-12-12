import {useEffect, useMemo, useRef, useState, type ChangeEvent} from "react";
import {getActiveKey, isFileMode, OFFLINE_AI_MESSAGE} from "../lib/ai";
import {explainPdfPage} from "../lib/aiStudy";
import {materialTerms,studyContext} from "../lib/studyContext";
import {pageExam} from "../lib/materialExam";
import {readMaterialPhoto} from "../lib/materialOcr";
import {openMaterialPdf,splitMaterialText} from "../lib/materialReader";
import {AnswerText} from "./AnswerText";

type Book = Awaited<ReturnType<typeof openMaterialPdf>>;
type Solution = Awaited<ReturnType<typeof explainPdfPage>>;
type Page = {number: number; text: string; image: Blob};
const button = "rounded-xl bg-[var(--surface2)] text-[var(--accent)] font-bold px-3 py-2.5 disabled:opacity-50";
const main = "rounded-xl bg-[var(--accent)] text-[var(--on-accent)] font-bold px-3 py-3 disabled:opacity-50";
const hint = "text-sm leading-relaxed text-[var(--dim)]";
const field = "w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 text-center";

function Preview({page, subject}: {page: Page; subject: string}) {
  const img = useRef<HTMLImageElement>(null);
  const blocks=useMemo(()=>splitMaterialText(page.text),[page.text]);
  useEffect(() => {
    const url = URL.createObjectURL(page.image);
    if (img.current) img.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [page.image]);
  const terms = useMemo(()=>materialTerms(page.text,subject),[page.text,subject]);
  const context = useMemo(()=>studyContext(page.text,subject),[page.text,subject]);
  return <>
    <img ref={img} className="w-full rounded-lg border border-[var(--border)]" alt={page.number + "쪽 미리보기"}/>
    {page.text.trim() ? <>
      <details>
        <summary className="cursor-pointer font-bold">기기에서 읽은 글자 확인{blocks.length>1?" · "+blocks.length+"문항":""}</summary>
        <div className="max-h-72 overflow-auto">{blocks.map((part,i)=><p className="whitespace-pre-wrap mb-3" key={i}>{part}</p>)}</div>
      </details>
      {context&&<details><summary className="cursor-pointer font-bold">AI가 참고할 내장 학습 자료</summary>
        <div className="mt-2 grid gap-2">{context.split("\n").slice(1).map(line=><p className={hint} key={line}>{line}</p>)}</div>
      </details>}
      <div>
        <b>이 쪽에서 찾은 용어 {terms.length}개</b>
        {!terms.length && <p className={hint}>읽은 글자와 일치하는 교재 용어가 없어요.</p>}
        {terms.map(t => <details key={t.key} className="py-1">
          <summary className="cursor-pointer text-[var(--accent)]">{t.term} · {t.subject}</summary>
          <p>{t.easy}</p>
          {t.example && <p className={hint}>{t.example}</p>}
        </details>)}
      </div>
    </> : <p className={hint}>따로 읽을 수 있는 글자가 없어요. 스캔한 쪽도 AI로 용어와 문제를 풀어 볼 수 있어요.</p>}
  </>;
}

export function PdfStudy({subject}: {subject: string}) {
  const input = useRef<HTMLInputElement>(null);
  const book = useRef<Book | null>(null);
  const token = useRef(0);
  const busy = useRef(false);
  const stop = useRef(false);
  const scan = useRef<AbortController|null>(null);
  const [pages, setPages] = useState(0);
  const [page, setPage] = useState<Page | null>(null);
  const [jump, setJump] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [reading, setReading] = useState(false);
  const [running, setRunning] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [message, setMessage] = useState("");
  const [results, setResults] = useState<Record<number, Solution>>({});
  const locked = reading || running;
  const provider = getActiveKey()?.provider;
  const exam = page ? pageExam(book.current?.sheetId,page.number) : undefined;
  const valid = (n: number) => Number.isInteger(n) && n >= 1 && n <= pages;
  const from = Number(start), to = Number(end);
  const total = valid(from) && valid(to) && from <= to ? to - from + 1 : 0;
  const pending = Array.from({length: total}, (_,i) => from + i).filter(n => !results[n]);
  const unsaved = Object.entries(results).filter(([,r]) => !r.saved).map(([n]) => n);

  useEffect(() => () => {
    token.current++;
    scan.current?.abort();
    void book.current?.close().catch(() => {});
    book.current = null;
  }, []);

  function reset() {
    token.current++;
    const previous = book.current;
    book.current = null;
    setPages(0);
    setPage(null);
    setResults({});
    setMessage("");
    return previous?.close().catch(() => {});
  }

  async function read(n: number, file?: File) {
    if (busy.current || (!file && !valid(n))) return;
    busy.current = true;
    setReading(true);
    const closed = file ? reset() : undefined;
    const id = token.current;
    setMessage(n + "쪽을 기기에서 읽고 있어요.");
    try {
      if (file) {
        await closed;
        if (id !== token.current) return;
        const pdf = await openMaterialPdf(file);
        if (id !== token.current) return await pdf.close();
        book.current = pdf;
        setPages(pdf.pages);
      }
      const pdf = book.current;
      if (!pdf) return;
      const image = await pdf.image(n);
      if (id !== token.current) return;
      const text = await pdf.text(n).catch(() => "");
      if (id !== token.current) return;
      setPage({number:n, image, text});
      setJump(String(n));
      setStart(String(n));
      setEnd(String(n));
      setMessage("");
    } catch (error) {
      if (id === token.current) setMessage(error instanceof Error ? error.message : "PDF를 열지 못했어요.");
    } finally {
      if (id === token.current) {busy.current = false; setReading(false);}
    }
  }

  function choose(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) void read(1, file);
  }

  async function recognize(){
    if(!page||busy.current)return;
    busy.current=true;
    const id=token.current;
    const controller=new AbortController();
    scan.current=controller;
    const timer=window.setTimeout(()=>controller.abort(),60000);
    setReading(true);
    setMessage("스캔한 쪽의 한글을 기기에서 읽고 있어요.");
    try {
      const text=await readMaterialPhoto(page.image,controller.signal);
      if(id!==token.current)return;
      setPage({...page,text});
      setMessage("인식한 글에서 용어를 찾았어요. 숫자와 부정 표현은 원문을 대조하세요.");
    }catch{
      if(id===token.current)setMessage(controller.signal.aborted?"읽기를 중단했어요.":"글자를 읽기 어려워요. 한 문단씩 사진으로 시도해 주세요.");
    }finally{
      window.clearTimeout(timer);
      scan.current=null;
      if(id===token.current){busy.current=false;setReading(false);}
    }
  }

  async function explain(numbers: number[]) {
    const pdf = book.current;
    if (!pdf || !page || busy.current || !numbers.length || !provider) return;
    busy.current = true;
    stop.current = false;
    setStopping(false);
    setRunning(true);
    const id = token.current;
    let done = 0;
    try {
      for (const n of numbers) {
        if (stop.current || id !== token.current) break;
        if (results[n]) continue;
        setMessage(n + "쪽 AI 풀이 중 · " + done + "/" + numbers.length + "쪽 완료");
        const image = page.number === n ? page.image : await pdf.image(n);
        if (stop.current || id !== token.current) break;
        const localText = page.number === n ? page.text : await pdf.text(n).catch(() => "");
        if (stop.current || id !== token.current) break;
        if (getActiveKey()?.provider.id !== provider.id) throw Error("AI 설정이 변경됐어요. 연결한 서비스를 확인해 주세요.");
        const result = await explainPdfPage(image, subject, n, localText, pageExam(pdf.sheetId,n));
        if (id !== token.current) return;
        setResults(prev => ({...prev, [n]:result}));
        done++;
      }
      if (id === token.current) setMessage((done < numbers.length ? "중단했어요. " : "") + done + "/" + numbers.length + "쪽 풀이 완료");
    } catch (error) {
      const reason = error instanceof Error && error.message ? error.message : "연결과 API 설정을 확인해 주세요.";
      if (id === token.current) setMessage(numbers[done] + "쪽에서 중단했어요. " + reason + " 다시 요청하면 완료한 쪽은 건너뛰어요.");
    } finally {
      if (id === token.current) {busy.current = false; setRunning(false);}
    }
  }

  return <div className="mt-2 grid min-w-0 grid-cols-1 gap-2 [overflow-wrap:anywhere]">
    <input ref={input} type="file" accept=".pdf,application/pdf" hidden aria-label="공부할 PDF 선택" onChange={choose}/>
    <button type="button" className={button} disabled={locked} onClick={() => input.current?.click()}>PDF 선택</button>
    {!pages && <p className={hint}>50MB · 500쪽까지. 글자 인식과 용어 찾기는 기기에서 처리해요. 등록된 기출과 같은 파일이면 기본 해설도 열 수 있어요.</p>}
    {!!pages && <>
      <div className="flex flex-wrap gap-2 items-center justify-between">
        <b>{page ? page.number + " / " : "전체 "}{pages}쪽</b>
        <button type="button" className={button} disabled={locked} onClick={() => void reset()}>PDF 닫기</button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className={button} disabled={locked || !page || page.number === 1} onClick={() => void read(Number(page?.number)-1)}>이전 쪽</button>
        <button type="button" className={button} disabled={locked || !page || page.number === pages} onClick={() => void read(Number(page?.number)+1)}>다음 쪽</button>
        <input className={field} type="number" aria-label="이동할 쪽" min={1} max={pages} value={jump} disabled={locked}
          onChange={e => setJump(e.target.value)} onKeyDown={e => {if(e.key === "Enter"){e.preventDefault(); void read(Number(jump));}}}/>
        <button type="button" className={button} disabled={locked || !valid(Number(jump))} onClick={() => void read(Number(jump))}>쪽 이동</button>
      </div>
    </>}
    {page && <>
      {exam&&<details className="rounded-xl bg-[var(--surface2)] p-3">
        <summary className="cursor-pointer font-bold text-[var(--accent)]">{exam.label} · 기본 해설 보기</summary>
        <AnswerText text={exam.body}/>
      </details>}
      <Preview key={page.number} page={page} subject={subject}/>
      {(!page.text.trim()||scan.current)&&<button type="button" className={button} disabled={locked&&!scan.current}
        onClick={()=>scan.current?scan.current.abort():void recognize()}>{scan.current?"읽기 중지":"스캔 글자·용어 찾기 · 기기에서 처리"}</button>}
      <p className={hint}>기기에서 1차와 2차의 관련 용어와 기출 개념을 찾아요. 여러 쪽은 한 쪽씩 독립적으로 풀어요. 앞뒤에 걸친 문제는 조건 전체를 확인해 주세요. AI에는 요청한 쪽의 이미지와 과목·쪽 번호, 찾은 참고 자료를 보내요. 원본 파일과 추출한 글은 보관하지 않아요.</p>
      <p className={hint}>{provider ? provider.name + " 유료 API를 쪽마다 한 번 호출해요. 개인정보가 있는 쪽은 제외해 주세요." : isFileMode() ? OFFLINE_AI_MESSAGE : "설정에서 유료 AI API 키를 연결하면 풀이를 요청할 수 있어요."}</p>
      <button type="button" className={main} disabled={locked || !provider || !!results[page.number]} onClick={() => void explain([page.number])}>이 쪽 AI 풀이</button>
      {results[page.number] && <p className={hint}>{page.number}쪽은 아래 풀이에서 확인하세요.</p>}
      {pages > 1 && <details>
        <summary className="cursor-pointer font-bold">여러 쪽 AI 풀이</summary>
        <div className="grid grid-cols-2 gap-2 my-2">
          <label>시작 쪽<input className={field} type="number" min={1} max={pages} disabled={locked} value={start} onChange={e => setStart(e.target.value)}/></label>
          <label>끝 쪽<input className={field} type="number" min={1} max={pages} disabled={locked} value={end} onChange={e => setEnd(e.target.value)}/></label>
        </div>
        <p className={hint}>{total ? "선택한 " + total + "쪽 중 이미 푼 " + (total-pending.length) + "쪽 제외 · 이미지 " + pending.length + "장 전송, 유료 API " + pending.length + "회" : "1~" + pages + "쪽에서 시작과 끝을 순서대로 입력하세요."}</p>
        <button type="button" className={main+" w-full"} disabled={locked || !provider || !pending.length} onClick={() => void explain(pending)}>선택 범위 AI 풀이</button>
      </details>}
    </>}
    <p role="status" className={message ? hint : "sr-only"}>{message}</p>
    {running && <button type="button" className={button} disabled={stopping} onClick={() => {stop.current = true; setStopping(true);}}>{stopping ? "보낸 요청의 응답을 기다려요" : "중단 · 이미 보낸 요청은 완료돼요"}</button>}
    {!!unsaved.length && <p role="alert">기록에 저장되지 않은 쪽 · {unsaved.join(", ")}쪽은 이 화면에만 있어요. PDF를 닫거나 바꾸기 전에 풀이를 복사해 주세요.</p>}
    {Object.entries(results).map(([n,r]) => <details key={n} open={Number(n) === page?.number} className="rounded-xl bg-[var(--surface2)] p-3">
      <summary className="cursor-pointer font-bold">{r.title} · {r.saved ? "풀이 시 저장" : "저장 실패"}</summary>
      <AnswerText text={r.body}/>
    </details>)}
  </div>;
}
