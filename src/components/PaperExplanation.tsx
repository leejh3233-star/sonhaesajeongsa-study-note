import {useIsMutating,useMutation,useQuery,useQueryClient} from "@tanstack/react-query"
import {checkedQuestion,explainPaper,localExplanation,sheetFor,type QuestionRef,type Solution} from "../lib/paperExplanation"
import {getCachedBreakdown} from "../lib/store"

type Saved={result:Solution;temporary?:boolean}
export function PaperExplanation(props:QuestionRef){
  const id=[props.stage,props.year,props.subject,props.number,sheetFor(props)?.sha].join("-")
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
        answer:existing.answerWhy,
        explanation:existing.choices.map(c=>c.label+" "+c.easy+"\n"+c.verdict).join("\n\n"),
        check:[existing.memoryPoint,...existing.traps].filter(Boolean).join("\n")
      }}
    },
  })
  const busy=useIsMutating({mutationKey:queryKey})>0
  const generate=useMutation({
    mutationKey:queryKey,retry:false,
    mutationFn:async()=>{
      const result=await explainPaper(q)
      const temporary=!await localExplanation(id,result).catch(()=>null)
      return {result,temporary}
    },
    onSuccess:data=>client.setQueryData(queryKey,data)
  })
  const solution=saved.data?.result
  return <section aria-label="문항별 AI 해설" className="mt-4 space-y-2 border-t border-[var(--border)] pt-3 [overflow-wrap:anywhere]">
    {solution&&<div className="space-y-3">
      <h4 className="font-black text-[var(--accent)]">{q.stage===1?"AI 참고 풀이":"AI 예시 답안"}</h4>
      <p className="whitespace-pre-wrap">{solution.answer}</p>
      <b className="block">해설</b>
      <p className="whitespace-pre-wrap">{solution.explanation}</p>
      <b className="block">다시 확인할 점</b>
      <p className="whitespace-pre-wrap">{solution.check}</p>
      <p className="text-sm text-[var(--dim)]">{saved.data?.temporary?"저장 공간이 부족해 이 화면에서만 볼 수 있어요.":"이 브라우저에 저장한 풀이예요."}</p>
    </div>}
    <div className="text-sm leading-relaxed text-[var(--dim)]">
      {solution?"AI 풀이에는 오류가 있을 수 있어요.":"원문을 바탕으로 이 문제의 답과 풀이 과정을 설명해요."}
      {" "}공식 해설은 제공되지 않아요. 생성할 때만 선택한 AI에 이 문항의 원본 이미지와 문제 정보를 보내요. 내 답안은 보내지 않아요. API 키가 필요하며 사용료가 발생할 수 있어요.
    </div>
    <button type="button" disabled={busy||saved.isPending} onClick={()=>generate.mutate()}
      className="min-h-11 w-full rounded-xl bg-[var(--tint)] px-3 py-3 font-bold text-[var(--accent)] disabled:opacity-60">
      {busy?"해설을 만드는 중…":solution?"AI 해설 다시 만들기":"AI 해설 만들기"}
    </button>
    {generate.isError&&<p role="status" className="font-bold text-[var(--accent)]">{generate.error.message}</p>}
  </section>
}
