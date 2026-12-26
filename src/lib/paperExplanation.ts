import {z} from "zod"
import {rememberAi,solutionBody} from "./aiStudy"
import {callAi, getActiveKey, AiKeyMissingError} from "./ai"
import {courseInstruction} from "./aiTasks"
import {answerStyle,checkVisits,visitInstruction} from "./verifiedRules"
import {questionInstruction,agreedChoice,solutionIssue} from "./answerContext"
import {openSheet,regions,type Sheet} from "./paperReader"
import {answerMarks, firstAnswerKey} from "./answerKeys"
import {EXAM_QUESTIONS} from "./questions"

export type QuestionRef = {stage:1|2; year:number; subject:string; number:number}
const text=z.string().trim().min(1).max(12000)
const solutionSchema=z.object({answer:text,explanation:text,check:text})
export type Solution=z.infer<typeof solutionSchema>

export function sheetFor(q:QuestionRef){
  return regions[[q.stage,q.subject,q.year].join("-")]
}
export function checkedQuestion(q:QuestionRef){
  if(q.stage!==1)return
  return EXAM_QUESTIONS.find(t=>t.year===q.year&&t.subject===q.subject&&t.no===q.number)
}

// 원본과 동일한 검증된 PDF의 해당 문항 영역만 다시 그린다. 화면이나 수험자의 답안은 읽지 않는다.
async function questionImage(sheet:Sheet,no:number){
  const areas=sheet.items[no-1]
  if(!areas?.length)throw Error("paper")
  const pdf=await openSheet(sheet)
  const width=Math.max(...areas.map(r=>r[3]-r[1]))
  const height=areas.reduce((n,r)=>n+r[4]-r[2],0)
  const gap=12
  const scale=Math.min(4,1720/width,(4090-areas.length*gap)/height)
  const pageImage=document.createElement("canvas")
  const fragment=document.createElement("canvas")
  pageImage.width=Math.ceil(width*scale)
  pageImage.height=areas.reduce((n,r)=>n+Math.ceil((r[4]-r[2])*scale)+gap,0)
  const ctx=pageImage.getContext("2d")
  if(!ctx)throw Error("canvas")
  ctx.fillStyle="#fff"
  ctx.fillRect(0,0,pageImage.width,pageImage.height)
  let y=0
  try{
    for(const [pageNumber,x,top,right,bottom] of areas){
      const page=await pdf.getPage(pageNumber)
      fragment.width=Math.ceil((right-x)*scale)
      fragment.height=Math.ceil((bottom-top)*scale)
      const viewport=page.getViewport({scale,offsetX:-x*scale,offsetY:-top*scale})
      await page.render({canvas:fragment,viewport,background:"white"}).promise
      ctx.drawImage(fragment,0,y)
      y+=fragment.height+gap
    }
    const dataBase64=pageImage.toDataURL("image/jpeg",.9).split(",")[1]
    if(!dataBase64||dataBase64.length>3800000)throw Error("image")
    return {dataBase64,mimeType:"image/jpeg"}
  }finally{
    fragment.width=pageImage.width=0
  }
}

export async function explainPaper(q:QuestionRef){
  if(!getActiveKey())throw new AiKeyMissingError()
  const sheet=sheetFor(q)
  const key=q.stage===1?firstAnswerKey(q.year-1977,q.subject,q.number):undefined
  if(key?.kind==="practice"||key?.kind==="accepted")throw Error("채점에서 제외된 문제는 저장된 안내를 확인하세요.")
  const known=key?.kind==="graded"?key.answers:undefined
  const subjectGuide=courseInstruction(q.subject)
  const image=await questionImage(sheet,q.number).catch(()=>{
    throw Error("문제 원본을 불러오지 못했어요. 위에서 시험지가 보이는지 확인하고 다시 시도하세요.")
  })
  const instruction=q.stage===1
    ? "질문이 옳은 것과 틀린 것 중 무엇을 찾는지 밝히고, 각 보기를 번호 순서대로 판단한 이유를 설명하세요. "+
      (known?"대조된 정답은 "+answerMarks(known)+"입니다. "+
        (known.length>1?"복수 정답입니다. 인정된 보기 중 하나를 고르면 정답입니다. 변경 이유를 지어내지 마세요. ":"")+
        "결론이 다르면 임의로 맞추지 말고 불일치 근거를 밝히세요.":"정답표를 대조하지 못한 문제입니다. 제안하는 선택지는 추정이라고 명시하세요.")
    : "모든 소문항을 빠짐없이 번호순으로 풀고 답안에 쓸 구체적인 문장을 제시하세요. 해당 사례에서 결론을 좌우하는 조건, 적용 원칙과 적용 결과를 보여 주세요. 계산 문제는 식, 수치 대입과 단위를 표시하세요."
  const result=await callAi({
    task:"paperSolution",image,
    system:[subjectGuide,questionInstruction(q),answerStyle,q.stage===2?"각 소문항에서 빠진 조건이나 근거가 있다면 명시하세요.":"보기 ①부터 ④까지 별도 문단으로 나누고, 번호 뒤에 한 칸을 띄우세요. 각 문단에는 옳고 그름, 판단 근거, 틀린 부분을 바르게 고친 문장을 차례로 쓰세요.",checkVisits(q)?visitInstruction:"",
      "어려운 말 옆에 뜻을 짧게 풀고, 한 문장에 한 가지씩 설명하세요. 옳지 않은 보기를 고르는 문제에서는 선택해야 할 번호와 문장이 사실인지 따로 밝히세요. 틀린 보기는 ‘틀린 문장’, ‘틀린 이유’, ‘맞는 설명’을 새 줄로 구분하세요.",
      "기본 풀이를 보충하는 설명입니다. answer에는 결론, explanation에는 각 항목별 근거와 적용 과정, check에는 자주 혼동하는 조건만 쓰세요. 한글 띄어쓰기와 문장 뒤 공백을 지키고 문장 두 개 이내마다 빈 줄을 넣으세요. 소제목, 계산식, 단위가 있는 결과는 각각 새 줄로 분리하세요. 마크다운과 표는 사용하지 마세요.",
      q.stage===1?"answer에는 확인한 정답 기호 "+agreedChoice(q)+"만 적으세요. 번호를 바꾸거나 정답의 일부를 생략하지 마세요. 자세한 설명과 보기별 판단은 explanation에 적으세요. 지문과 모순되면 answer에 불일치라고 쓰세요.":"",
      "사진의 수치나 조건이 불명확하면 추정하지 마세요. 답과 풀이 과정을 한국어로 쓰세요. 공식성, 최신성, URL을 응답에 쓰지 마세요. JSON의 answer, explanation, check 세 문자열만 반환하세요."].join("\n"),
    prompt:q.year+"년 손해사정사 "+q.stage+"차 "+q.subject+" "+q.number+"번 문제를 풀이해 주세요. 첨부된 시험지의 공통 조건 및 이어지는 부분을 함께 읽으세요. "+instruction,
  })
  const parsed=solutionSchema.safeParse(result)
  if(!parsed.success)throw Error("해설 형식을 확인할 수 없어요. 다시 시도해 주세요.")
  const reason=solutionIssue(q,parsed.data)
  if(reason)throw Error(reason)
  const historySaved=rememberAi({kind:"exam",subject:q.subject,title:q.year+"년 "+q.stage+"차 "+q.subject+" "+q.number+"번",body:solutionBody(parsed.data)})
  return {result:parsed.data,historySaved}
}

// 원문항 재열기용 캐시는 계속 이 기기에만 둔다. 새 풀이 글만 학습 기록으로 따로 저장한다.
export function localExplanation(key:string,value?:Solution):Promise<Solution|null>{
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open("sonhae-paper-solutions-v1",1)
    req.onupgradeneeded=()=>req.result.createObjectStore("answers")
    req.onerror=req.onblocked=()=>reject(Error("storage"))
    req.onsuccess=()=>{
      const db=req.result
      try{
        const tx=db.transaction("answers",value?"readwrite":"readonly")
        const store=tx.objectStore("answers")
        const request=value?store.put(value,key):store.get(key)
        tx.oncomplete=()=>{
          const result=solutionSchema.safeParse(value??request.result)
          resolve(result.success?result.data:null)
        }
        tx.onabort=()=>reject(Error("storage"))
      }catch(e){reject(e)}
      finally{db.close()}
    }
  })
}
