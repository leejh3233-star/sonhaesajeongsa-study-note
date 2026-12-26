import {NextReview} from '../learn/NextReview'
import {AnswerPlan} from '../learn/AnswerPlan'
import {DemandCheck} from '../learn/DemandCheck'
import {AnswerTools} from './AnswerTools'
import {useAnswerPanel} from "../learn/nav";
import { useId, useRef, useEffect } from "react";
import { paperSolutions, relatedExamples, writingSteps } from "../lib/paperExamples";
import { PaperExplanation } from "./PaperExplanation";
import { referenceLinks, referenceWarnings } from "../lib/secondReferences";
import { StudyFlow, MorePractice } from "../learn/StudyFlow";
import { SecondLesson } from "./BasicLesson";
import {ReadButton} from '../learn/Voice'
import { AnswerText } from "./AnswerText";
import "./answer.css";

type Paper = {url:string;id:string; subject:string; year:number; number:number; points:number; topic:string; group:string; skill:string};
const subhead = "font-black text-[var(--accent)]";
const muted = "text-sm text-[var(--dim)]";

export function SecondAnswer({paper, initiallyOpen=false,readerPage}: {paper:Paper; initiallyOpen?:boolean;readerPage?:string}) {
  const [open,setOpen] = useAnswerPanel(readerPage,initiallyOpen);
  const ref = useRef<HTMLDivElement>(null);
  const panelId = useId();
  useEffect(()=>{
    if(!initiallyOpen)return;
    ref.current?.querySelector("button")?.focus({preventScroll:true});
    ref.current?.scrollIntoView({block:"start"});
  },[initiallyOpen]);
  const solution = paperSolutions[paper.id];
  const examples = open ? relatedExamples(paper) : [];
  const links = referenceLinks(paper.id);
  const checkCard=<DemandCheck key={paper.id} id={paper.id} points={paper.points}/>
  return <div ref={ref} className="answerPanel mt-3 min-w-0 [overflow-wrap:anywhere]">
    <button type="button" aria-expanded={open} aria-controls={open?panelId:undefined}
      className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl bg-[var(--tint)] px-3 py-2 font-black text-[var(--accent)]"
      onClick={() => setOpen(!open)}>
      {open ? "답안·해설 닫기" : "답안·해설 보기"}
      <span aria-hidden="true">{open ? "▲" : "▼"}</span>
    </button>
    {!open&&checkCard}
    {open && <section id={panelId} aria-label="2차 답안·해설" className="mt-2 space-y-4 rounded-xl border border-[var(--border)] p-3">
      <AnswerTools id={paper.id} stage={2} year={paper.year} subject={paper.subject} number={paper.number} url={paper.url} ai/>
      <div>
        <div className={muted}>{paper.year}년 · {paper.subject} {paper.number}번 · {paper.skill}</div>
        <h4 className="mt-1 font-black">{paper.topic}</h4>
      </div>
      <p className="sn-small">비공식 학습용 답안 · 출제기관의 채점 기준은 확인되지 않았어요.</p>
      {checkCard}
      <NextReview id={paper.id}/>
      <AnswerPlan id={paper.id}/>
      {!solution && <SecondLesson paper={paper}/>}
      {solution && <div className="space-y-2 basicLesson" aria-label="기본 해설" data-kind="example">
        <div className="lessonLabel">기본 해설 · 키 없이 보기</div>
        <ReadButton title="예시 답안과 해설 듣기" text={['학습용 예시 답안입니다.',solution.answer,solution.explanation].join('\n')}/>
        <div className="lessonSummary">
          <h4>학습용 예시 답안</h4>
          <AnswerText text={solution.answer}/>
        </div>
        <div className="lessonBlock">
          <h5>근거와 적용</h5>
          <AnswerText text={solution.explanation}/>
        </div>
        <StudyFlow id={paper.id}/>
        <a className="inline-block py-1 text-sm font-bold text-[var(--accent)] underline underline-offset-4"
          href={solution.url} target="_blank" rel="noopener noreferrer">근거 · {solution.source} ↗</a>
        <MorePractice id={paper.id} stage={2}/>
        <div className={muted}>기출 원문과 참고 자료를 대조해 만든 연습용 풀이예요. 공식 답안과 채점 기준은 제공하지 않아요.</div>
      </div>}
      <div className="space-y-2">
        <h4 className={subhead}>기출콕 답안·해설</h4>
        <div className={muted}>민간 학습 자료예요. {links.length>1?"이 문제를 여러 항목으로 나눠 놓았어요. ":""}외부 사이트의 번호는 시험지와 다를 수 있어요.</div>
        {referenceWarnings[paper.id] && <p className="font-bold">{referenceWarnings[paper.id]}</p>}
        <div className="sourceLinks">{links.map(({number,url},i)=>
          <a key={url} href={url} target="_blank" rel="noopener noreferrer">
            {links.length===1?"이 문제의 해설":(i+1)+"번째 해설"} · {number}번 ↗
          </a>)}</div>
      </div>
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
            {item.parts.map(([heading,,sentence])=><div key={heading}><b className={subhead}>{heading}</b><AnswerText text={sentence}/></div>)}
          </div>
        </details>)}
      </div>}
      <PaperExplanation stage={2} subject={paper.subject} year={paper.year} number={paper.number}/>
    </section>}
  </div>;
}
