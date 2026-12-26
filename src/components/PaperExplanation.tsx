import {useIsMutating,useMutation,useQuery,useQueryClient} from "@tanstack/react-query"
import {checkedQuestion,explainPaper,localExplanation,sheetFor,type QuestionRef,type Solution} from "../lib/paperExplanation"
import {getCachedBreakdown} from "../lib/store"
import {firstAnswerKey} from "../lib/answerKeys"
import {amountPlan} from "../lib/quantityGuard"
import {AnswerText} from "./AnswerText"
import {RuleNote} from "./RuleNote"
import {ruleFor,checkVisits,visitAnswer} from "../lib/verifiedRules"
import {studyEdition,agreedChoice,solutionIssue} from "../lib/answerContext"

type Saved={result:Solution;temporary?:boolean;historySaved?:boolean}
export function PaperExplanation(props:QuestionRef){
  const base=[props.stage,props.year,props.subject,props.number,sheetFor(props)?.sha].join("-")
  // 제37~45회에서 정답 대조 전 만들어 둔 추정 풀이를 새 정답표와 함께 보여 주지 않는다.
  const key=props.stage===1&&props.year<=2022?firstAnswerKey(props.year-1977,props.subject,props.number):undefined
  const oldId=key?.kind==="graded"?base+"-key-"+key.answers.join(""):base
  const id=oldId+"-review-"+studyEdition
  return <Explanation key={id} id={id} q={props}/>
}

function Explanation({id,q}:{id:string;q:QuestionRef}){
  const client=useQueryClient()
  const queryKey=["paper-solution",id]
  const saved=useQuery<Saved|null>({
    queryKey,staleTime:Infinity,retry:false,
    queryFn:async()=>{
      const stored=await localExplanation(id).catch(()=>null)
      if(stored)return {result:stored}
      const question=checkedQuestion(q)
      const existing=question&&getCachedBreakdown(question.id)
      if(!existing)return null
      return {result:{
        answer:agreedChoice(q),
        explanation:[existing.answerWhy,...existing.choices.map(c=>c.label+" "+c.easy+"\n"+c.verdict)].join("\n\n"),
        check:[existing.memoryPoint,...existing.traps].filter(Boolean).join("\n")
      }}
    },
  })
  const busy=useIsMutating({mutationKey:queryKey})>0
  const generate=useMutation({
    mutationKey:queryKey,retry:false,
    mutationFn:async()=>{
      const {result,historySaved}=await explainPaper(q)
      const temporary=!await localExplanation(id,result).catch(()=>null)
      return {result,temporary,historySaved}
    },
    onSuccess:data=>client.setQueryData(queryKey,data)
  })
  const result=saved.data?.result
  const held=result&&solutionIssue(q,result)
  const solution=held?undefined:result
  return <div className="mt-4 space-y-3 [overflow-wrap:anywhere]">
    <RuleNote note={ruleFor(q)}/>
    <section aria-label="문항별 AI 해설" className="aiExtra space-y-3">
    <h4 className="aiTitle">더 자세한 설명이 필요할 때 · AI 추가 풀이</h4>
    {held&&<p role="status">{held}</p>}
    {solution&&<div className="space-y-3">
      <h4 className="font-black text-[var(--accent)]">{q.stage===1?"AI 참고 풀이":"AI 예시 답안"} · {q.year}년 기출</h4>
      {!!amountPlan(q)?.required.length&&<p className="text-sm">단위가 표시된 주요 수치를 기본 풀이와 비교했어요. 항목별 배분과 조건 적용은 기본 풀이로 다시 확인하세요.</p>}
      {checkVisits(q)&&<p className="text-sm">급여·비급여 지급액 4개와 합계를 앱 계산식과 대조했어요. AI의 설명은 별도 검토가 필요해요.</p>}
      <div className="rounded-xl bg-[var(--surface2)] p-3"><AnswerText text={checkVisits(q)?visitAnswer:q.stage===1?'고를 번호 · '+solution.answer:solution.answer}/></div>
      <div className="solutionSection"><h4>{q.stage===1?"보기별 판단과 근거":"항목별 풀이 과정"}</h4>
        <AnswerText text={solution.explanation}/></div>
      <div className="solutionSection"><h4>다시 확인할 점</h4>
        <AnswerText text={solution.check}/></div>
      <p className="text-sm text-[var(--dim)]">{saved.data?.temporary?"이 문항의 기기용 사본을 저장하지 못했어요.":"이 브라우저에 저장한 풀이예요."}</p>
      {saved.data?.historySaved===false&&<p role="alert">AI 풀이 학습 기록에 저장하지 못했어요. 이 풀이는 동기화되지 않아요.</p>}
    </div>}
    <div className="text-sm leading-relaxed text-[var(--dim)]">
      {solution?"AI 풀이에는 오류가 있을 수 있어요. 기본 해설과 근거를 함께 보세요.":"기본 해설은 키 없이 읽을 수 있어요. AI로 추가 풀이를 요청할 수 있어요."}
      {" "}새 풀이 글은 학습 기록과 백업에 남고 계정 연동 시 동기화돼요. 생성을 누를 때만 선택한 AI에 문제 이미지와 문항 정보, 기본 풀이와 시점별 참고 기준을 보내요. 내 답안은 보내지 않아요. API 키가 필요하며 사용료가 발생할 수 있어요.
    </div>
    <button type="button" disabled={busy||saved.isPending} onClick={()=>generate.mutate()}
      className="min-h-11 w-full rounded-xl bg-[var(--tint)] px-3 py-3 font-bold text-[var(--accent)] disabled:opacity-60">
      {busy?"해설을 만드는 중…":solution?"AI 해설 다시 만들기":"AI 해설 만들기"}
    </button>
    {generate.isError&&<p role="status" className="font-bold text-[var(--accent)]">{generate.error.message}</p>}
    </section>
  </div>
}
