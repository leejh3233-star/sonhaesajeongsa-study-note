import { useState } from "react";
import { paperSolutions, relatedExamples, writingSteps } from "../lib/paperExamples";
import { PaperExplanation } from "./PaperExplanation";

type Paper = {id:string; subject:string; year:number; number:number; topic:string; group:string; skill:string};
const subhead = "font-black text-[var(--accent)]";
const muted = "text-sm text-[var(--dim)]";

export function SecondAnswer({paper}: {paper:Paper}) {
  const [open,setOpen] = useState(false);
  const solution = paperSolutions[paper.id];
  const examples = open ? relatedExamples(paper) : [];
  return <div className="mt-3 min-w-0 [overflow-wrap:anywhere]">
    <button type="button" aria-expanded={open}
      className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl bg-[var(--tint)] px-3 py-2 font-black text-[var(--accent)]"
      onClick={() => setOpen(!open)}>
      {open ? "답안·해설 닫기" : "답안·해설 보기"}
      <span aria-hidden="true">{open ? "▲" : "▼"}</span>
    </button>
    {open && <section aria-label="2차 답안·해설" className="mt-2 space-y-4 rounded-xl border border-[var(--border)] p-3">
      <div>
        <div className={muted}>{paper.year}년 · {paper.subject} {paper.number}번 · {paper.skill}</div>
        <h4 className="mt-1 font-black">{paper.topic}</h4>
      </div>
      {solution ? <div className="space-y-2">
        <h4 className={subhead}>학습용 예시 답안</h4>
        <p className="whitespace-pre-line rounded-xl bg-[var(--tint)] p-3 font-bold">{solution.answer}</p>
        <h4 className={subhead}>해설</h4>
        <p className="whitespace-pre-line">{solution.explanation}</p>
        <a className="inline-block py-1 text-sm font-bold text-[var(--accent)] underline underline-offset-4"
          href={solution.url} target="_blank" rel="noopener noreferrer">근거 · {solution.source} ↗</a>
        <div className={muted}>기출 원문과 참고 자료를 대조해 만든 연습용 풀이예요. 공식 답안과 채점 기준은 제공하지 않아요.</div>
      </div> : <div className={muted}>
        이 문항의 검토된 예시 답안은 아직 없어요. 아래 작성 순서와 문제의 조건을 대조해 보세요.
      </div>}
      <div>
        <h4 className={subhead}>답안 작성 순서</h4>
        <ol className="mt-1 list-decimal space-y-1.5 pl-5 marker:font-bold">
          {writingSteps(paper).map(step => <li key={step}>{step}</li>)}
        </ol>
      </div>
      {examples.length > 0 && <div className="space-y-2">
        <h4 className={subhead}>관련 약술 예시</h4>
        <div className={muted}>같은 주제를 다룬 실전 연습 문장이에요. 기출의 세부 조건과 적용 시점은 다를 수 있어요.</div>
        {examples.map(item => <details key={item.title} className="rounded-xl bg-[var(--surface2)] px-3">
          <summary className="cursor-pointer py-3 font-bold">{item.title}</summary>
          <div className="space-y-3 pb-3">
            {item.parts.map(([heading,,sentence])=><div key={heading}><b className={subhead}>{heading}</b><p>{sentence}</p></div>)}
          </div>
        </details>)}
      </div>}
      <PaperExplanation stage={2} subject={paper.subject} year={paper.year} number={paper.number}/>
    </section>}
  </div>;
}
