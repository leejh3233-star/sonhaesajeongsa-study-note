import {firstLesson,secondLesson} from "../lib/basicLessons"
import {AnswerText} from "./AnswerText"

function Lesson({note,title,individual,stage,detail}:{note:string[];title:string;individual:boolean;stage:1|2;detail?:string}){
  const [idea,application,url]=note
  return <section className="basicLesson mt-3" aria-label="기본 해설" data-kind={individual?"individual":"topic"}>
    <div className="lessonLabel">기본 해설 · 키 없이 보기</div>
    <div className="lessonSummary">
      <h4>{individual ? title : "핵심 개념 · "+title}</h4>
      <AnswerText text={idea}/>
    </div>
    <div className="lessonBlock">
      <h5>{individual ? stage===1?"판단 포인트":"근거와 적용" : "구별하는 법"}</h5>
      <AnswerText text={application}/>
      {detail&&<p className="mt-3 font-bold">{detail}</p>}
    </div>
    {url&&<a href={url} target="_blank" rel="noopener noreferrer" className="inline-block py-2 font-bold text-[var(--accent)] underline underline-offset-4">참고 자료 열기 ↗</a>}
    <div className="text-sm leading-relaxed text-[var(--dim)]">{individual?
      stage===1?"시험 당시 정답과 구분해 읽는 학습용 해설입니다.":"학습용 풀이입니다. 공식 답안이나 채점 기준은 아닙니다.":
      "이 주제에 공통으로 쓰이는 풀이입니다. 예시의 숫자와 조건은 시험지와 다를 수 있습니다."}</div>
  </section>
}

export function FirstLesson({id}:{id:string}){
  const data=firstLesson(id)
  if(!data)return null
  const items="items" in data?data.items:undefined
  const detail=items?"정답 보기에 포함되는 항목은 "+items+"입니다. 지문에서 각 항목이 질문의 조건에 맞는지 대조하세요.":undefined
  return <Lesson {...data} stage={1} detail={detail}/>
}

export function SecondLesson({paper}:{paper:{id:string;group:string}}){
  const data=secondLesson(paper)
  return data?<Lesson {...data} stage={2}/>:null
}
