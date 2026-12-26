import {mockKey,mockRecords} from '../learn/mockPaper'
import {essayRecords,firstRecords,dueRecord} from '../learn/attempts'
import {conditionId,conditionUnit,validConditions} from '../learn/conditionMarks'
import {useRef, useState} from 'react'
import {z} from 'zod'
import {timeRows} from '../lib/studyTime'
import {aiHistoryKey,aiHistoryRows,unsafeStudyText as unsafe} from '../lib/aiHistory'
import {COURSES, tracks, courseName, type Track} from '../course'
import papers from '../papers.json'
import firstIndex from '../firstIndex.json'
import {ALL_TERMS} from '../lib/catalog'
import {EXAM_QUESTIONS} from '../lib/questions'
import {position,validRecap,chapterAt} from '../learn/outline'
import {isRun,runKey} from '../learn/pocketData'
import {validPair,type TwinRun} from '../learn/twins'
import {validMarks} from '../learn/demands'
import {courseContents,unitIds} from '../learn/library'

// AI 관련 자료는 저장된 풀이 글에 한정한다. 입력, 원본, 첨삭, 설정은 읽지 않는다.
const limit=12*1024*1024
const base=(track:Track)=>'sonhae-study:v2:'+track+':'
const count=z.number().int().min(0).max(100000000)
const id=count.min(1)
const text=(n:number)=>z.string().max(n).refine(s=>!unsafe.test(s))
const safeKey=(s:string)=>!/(?:__proto__|prototype|constructor|ai-settings|api[_-]?key|[\u0000-\u001f<>\\])/i.test(s)&&!unsafe.test(s)
const termIds=new Set(ALL_TERMS.map(t=>t.key))
const examIds=new Set(EXAM_QUESTIONS.map(q=>q.id))
const paperIds=new Map(papers.map(p=>[p.id,p.track]))
const termKey=z.string().min(1).max(160).refine(s=>safeKey(s)&&(termIds.has(s)||/^(?:custom-[1-9]\d{0,8}|mk-[\w-]+|s2-[가-힣a-zA-Z0-9· ()ⅠⅡ·/.,%+\-]+)$/.test(s)))
const unique=<T,>(rows:T[],key:(v:T)=>unknown)=>new Set(rows.map(key)).size===rows.length
const progress=z.array(z.strictObject({
  termKey,status:z.enum(['unstudied','learning','know','unknown']),correct:count,wrong:count,
})).max(5000).refine(rows=>unique(rows,r=>r.termKey))
const terms=z.array(z.strictObject({
  id,term:text(60).refine(v=>!!v.trim()),subject:text(40),
  category:z.enum(['contract','people','money','accident','ending','system']),
  groupName:text(500),easy:text(500).refine(v=>!!v.trim()),example:text(4000),memory:text(4000)
})).max(4000).refine(rows=>unique(rows,r=>r.id))
const days=z.array(z.strictObject({day:z.iso.date(),reviewed:count})).max(24000).refine(rows=>unique(rows,r=>r.day))
const attempts=z.array(z.strictObject({
  questionId:z.string().refine(q=>examIds.has(q)),picked:id.max(4),correct:count.max(1),attempts:id
})).max(examIds.size).refine(rows=>unique(rows,r=>r.questionId))
const firstSheets=new Set(firstIndex.map(p=>'first:answers:'+p.year+':'+p.subject))
const firstIds=new Set(firstIndex.flatMap(p=>Array.from({length:p.count},(_,n)=>[p.round,p.subject,n+1].join('-'))))
const chapterIds=new Map(tracks.map(track=>[track,new Set(courseContents[track].flatMap(unitIds))]))
const recall=z.strictObject({
  round:id,order:z.boolean(),flip:z.boolean(),choices:z.array(z.union([z.literal(0),z.literal(1)])).max(2)
}).nullable()
const firstAttempts=z.array(z.strictObject({
  questionId:z.string().regex(/^(?:[1-9]|[1-3][0-9]|40)$/),picked:id.max(4)
})).max(40).refine(rows=>unique(rows,r=>r.questionId))
const review=z.record(termKey,z.strictObject({due:count.max(100000),last:count.max(100000),step:count.max(6),lapses:count}))
const marked=z.array(z.string().max(120)).max(papers.length).refine(rows=>unique(rows,x=>x))
const sequence=z.strictObject({customTerm:count.optional(),passage:count.optional(),secondAttempt:count.optional()})
const envelope=z.strictObject({
  app:z.literal('sonhae-study'),version:z.literal(1),savedAt:z.iso.datetime(),
  records:z.array(z.tuple([z.enum(['공통','신체','재물','차량']),z.string().max(260),z.unknown()])).max(10000)
})
type Backup=z.infer<typeof envelope>
type Entry=Backup['records'][number]
type Edit={key:string;before:string|null;after:string|null}
const best=/^game:best-(?:speed|number|survival|match(?:-[1-6])?)$/
function schema(track:Track,key:string):z.ZodType|undefined{
  if(!safeKey(key)||key.length>260)return
  switch(key){
    case 'store:progress':return progress
    case 'store:custom-terms':return terms.refine(rows=>rows.every(t=>(COURSES[track] as readonly string[]).includes(t.subject)))
    case 'store:study-days':return days
    case 'store:study-time':return timeRows
    case aiHistoryKey:return aiHistoryRows
    case 'store:exam-attempts':return track==='공통'?attempts:undefined
    case 'review':return review
    case 'second:draft':return track==='신체'?text(60000):undefined
  }
  if(key===mockKey)return track==='공통'?mockRecords:undefined
  if(key.startsWith('study:')){
    const id=key.split(':').slice(2).join(':')
    if(!(track==='공통'?firstIds.has(id):paperIds.get(id)===track))return
    if(key==='study:essay:'+id&&track!=='공통')return essayRecords
    if(key==='study:first:'+id&&track==='공통')return firstRecords
    if(key==='study:due:'+id)return dueRecord
    return
  }
  if(track==='신체'&&key==='second:essay-topic')return z.string().regex(/^(med|liab|auto|third)-t(0[1-9]|1[0-2])$/)
  if(track==='신체'&&/^second:draft:(med|liab|auto|third)-t(0[1-9]|1[0-2])$/.test(key))return text(60000)
  if(track==='공통'&&firstSheets.has(key))return firstAttempts
  // 이론서 학습 내용만 이동한다. 현재 화면·검색·공식 계산 입력과 임시 UI는 기기별로 둔다.
  if(key.startsWith('book:')){
    const chapters=chapterIds.get(track)!
    const paperSet=track==='공통'?firstIds:undefined
    if(/^book:route:[A-Z]$/.test(key)&&courseContents[track].includes(key.slice(-1)))return z.string().refine(v=>!!position(v,track,key.slice(-1)))
    if(key.startsWith('book:twin:')){
      const first=key.slice('book:twin:'.length)
      if(chapters.has(first)&&chapterAt[first]?.ids[0]===first)return z.unknown().refine(validPair).nullable()
      return
    }
    if(key.startsWith('book:recap:')){
      const first=key.slice('book:recap:'.length)
      if(chapters.has(first)&&chapterAt[first]?.ids[0]===first)return z.unknown().refine(v=>validRecap(first,track,v)).nullable()
      return
    }
    if(key===runKey)return z.unknown().refine(v=>isRun(v,track)).nullable()
    if(key==='book:last')return z.string().refine(unit=>chapters.has(unit))
    if(key==='book:again')return z.array(z.string().max(120)).max(paperSet?.size??papers.length)
      .refine(rows=>unique(rows,p=>p)&&rows.every(p=>paperSet?paperSet.has(p):paperIds.get(p)===track))
    if(key.startsWith('book:condition:')){
      const unit=key.slice('book:condition:'.length)
      if(conditionId(unit)&&chapters.has(conditionUnit(unit)))return z.string().max(48).refine(v=>validConditions(unit,v))
      return
    }
    if(key.startsWith('book:demand:')){
      const paper=key.slice('book:demand:'.length)
      if(paperIds.get(paper)===track)return z.string().max(48).refine(v=>validMarks(paper,v))
      return
    }
    if(key.startsWith('book:pick:')&&paperSet?.has(key.slice('book:pick:'.length)))return count.max(4)
    if(key.startsWith('book:step:')&&chapters.has(key.slice('book:step:'.length)))return count.max(2)
    if(key.startsWith('book:recall:')&&chapters.has(key.slice('book:recall:'.length)))return recall
    return
  }
  if(best.test(key))return count
  const scope='papers:'+track+':'
  if(key===scope+'review')return marked.refine(rows=>rows.every(p=>paperIds.get(p)===track))
  if(key.startsWith(scope+'answer:')&&paperIds.get(key.slice(scope.length+7))===track)return text(100000)
  if(/^writing:body:.+:(?:lead|trace|plan|draft|previous)$/.test(key))return text(12000)
  if(key.startsWith('practical:'+track+':s2-'+track+'-')&&key.endsWith(':draft'))return text(12000)
}
function check<T>(model:z.ZodType<T>,value:unknown):T{
  const result=model.safeParse(value)
  if(!result.success)throw Error('invalid')
  return result.data
}
function parse(raw:string):unknown{
  return JSON.parse(raw,(key,v)=>{
    if(key==='__proto__'||key==='constructor'||key==='prototype')throw Error('invalid')
    return v
  })
}
function collect(snapshot?:Map<string,string>):Backup{
  const records:Entry[]=[]
  for(let i=0;i<localStorage.length;i++){
    const full=localStorage.key(i)
    if(!full)continue
    const track=tracks.find(t=>full.startsWith(base(t)))
    if(!track)continue
    const key=full.slice(base(track).length)
    const model=schema(track,key)
    if(!model)continue
    const raw=localStorage.getItem(full)
    if(raw===null)continue
    const value=check(model,parse(raw))
    snapshot?.set(full,raw)
    if(key.startsWith('book:recall:')&&!(value as z.infer<typeof recall>)?.choices.length)continue
    if(key.startsWith('book:twin:')&&!(value as TwinRun|null)?.picks.length)continue
    if(value&&(!(typeof value==='object')||Object.keys(value).length))records.push([track,key,value])
  }
  return check(envelope,{app:'sonhae-study',version:1,savedAt:new Date().toISOString(),records})
}

function validate(input:unknown):Backup{
  const backup=check(envelope,input)
  const seen=new Set<string>()
  const records=backup.records.map(([track,key,value]):Entry=>{
    const full=base(track)+key,model=schema(track,key)
    if(!model||seen.has(full))throw Error('invalid')
    seen.add(full)
    return [track,key,check(model,value)]
  })
  return {...backup,records}
}

// 모든 항목을 먼저 검사하고, 별도 미리보기를 만든다. 여기까지 저장소는 읽기 전용이다.
function prepare(input:unknown){
  const backup=validate(input)
  const checked=backup.records,edits:Edit[]=[]
  const stats=tracks.map(track=>({track,added:0,skipped:0}))
  for(const stat of stats){
    const {track}=stat,pre=base(track)
    const entries=checked.filter(([t])=>t===track)
    if(!entries.length)continue
    const load=(name:string)=>{
      const raw=localStorage.getItem(pre+name)
      return raw===null?undefined:parse(raw)
    }
    const add=(name:string,value:unknown)=>{
      const key=pre+name
      edits.push({key,before:localStorage.getItem(key),after:JSON.stringify(value)})
    }
    const custom='store:custom-terms'
    const available=new Set<string>()
    // 같은 번호의 다른 개인 용어에 예전 진도와 복습일을 잘못 연결하지 않는다.
    const incoming=check(terms,entries.find(([,name])=>name===custom)?.[2]??[])
    if(incoming.length){
      const current=check(terms,load(custom)??[])
      const ids=new Map(current.map(t=>[t.id,t]))
      const seq=check(sequence,load('store:seq')??{})
      const next=[...current]
      for(const row of incoming){
        const old=ids.get(row.id)
        if(old)stat.skipped++
        else {next.push(row);stat.added++}
        if(!old||JSON.stringify(row)===JSON.stringify(old))available.add('custom-'+row.id)
      }
      if(next.length!==current.length){
        add(custom,check(terms,next))
        const highest=next.reduce((n,t)=>Math.max(n,t.id),seq.customTerm??0)
        if(highest!==(seq.customTerm??0))add('store:seq',{...seq,customTerm:highest})
      }
    }
    const validTerm=(key:string)=>!key.startsWith('custom-')||available.has(key)
    for(const [,name,data] of entries){
      if(name===custom)continue
      const model=schema(track,name)!
      const current=load(name)
      const prev=current===undefined?undefined:check(model,current)
      if(Array.isArray(data)){
        const identity=(row:unknown):string=>{
          if(typeof row==='string')return row
          const item=row as Record<string,string>
          if(name==='store:study-time'||name===aiHistoryKey||name.startsWith('study:'))return item.id
          return item.termKey??item.questionId??item.day
        }
        const existing=Array.isArray(prev)?prev:[]
        const ids=new Set(existing.map(identity))
        const extra=data.filter(r=>!ids.has(identity(r))&&validTerm(identity(r)))
        stat.added+=extra.length
        stat.skipped+=data.length-extra.length
        if(extra.length)add(name,check(model,[...existing,...extra]))
      }else if(name==='review'){
        const book=check(review,prev??{})
        let change=false
        for(const [key,entry] of Object.entries(check(review,data))){
          if(Object.hasOwn(book,key)||!validTerm(key)){stat.skipped++;continue}
          book[key]=entry;change=true;stat.added++
        }
        if(change)add(name,book)
      }else if(data){
        const unanswered=name.startsWith('book:recall:')&&!(prev as z.infer<typeof recall>)?.choices.length
          ||name.startsWith('book:twin:')&&!(prev as TwinRun|null)?.picks.length
        if(prev&&!unanswered)stat.skipped++
        else {add(name,data);stat.added++}
      }
    }
  }
  return {backup,edits,stats,total:stats.reduce((sum,s)=>sum+s.added,0)}
}
type Plan=ReturnType<typeof prepare>
function save(plan:Plan){
  // 미리보기 후 다른 탭이나 현재 화면에서 값이 바뀐 경우 재확인을 요구한다.
  const fresh=prepare(plan.backup)
  if(JSON.stringify(plan.edits)!==JSON.stringify(fresh.edits))throw Error('changed')
  commit(fresh.edits)
}
function commit(edits:Edit[]){
  const done:Edit[]=[]
  try{
    for(const edit of edits){
      if(localStorage.getItem(edit.key)!==edit.before)throw Error('changed')
      if(edit.after===null)localStorage.removeItem(edit.key)
      else localStorage.setItem(edit.key,edit.after)
      done.push(edit)
      if(localStorage.getItem(edit.key)!==edit.after)throw Error('failed')
    }
  }catch(error){
    let failed=false
    for(const {key,before,after} of done.reverse()){
      try{
        if(localStorage.getItem(key)!==after){failed=true;continue}
        if(before===null)localStorage.removeItem(key)
        else localStorage.setItem(key,before)
        if(localStorage.getItem(key)!==before)failed=true
      }catch{failed=true}
    }
    if(failed)throw Error('rollback')
    throw error
  }
  if(done.some(edit=>edit.key.endsWith(':'+aiHistoryKey)))window.dispatchEvent(new CustomEvent('study-ai-history'))
}
export const backupStore={base,limit,sequence,check,parse,collect,validate,commit}
const button='min-h-11 rounded-xl px-3 py-2 text-sm font-bold disabled:opacity-50'
const action=button+' bg-[var(--surface2)]'
export function StudyBackup(){
  const input=useRef<HTMLInputElement>(null)
  const [busy,setBusy]=useState(false),[plan,setPlan]=useState<Plan|null>(null),[message,setMessage]=useState('')
  function download(){
    window.dispatchEvent(new Event('study-clock-flush'))
    setPlan(null)
    try{
      const data=collect()
      if(!data.records.length){setMessage('이 브라우저에 내보낼 학습 기록이 없어요.');return}
      const file=new Blob([JSON.stringify(data)],{type:'application/json'})
      if(file.size>limit){setMessage('기록이 12MB를 넘어 파일로 내보낼 수 없어요.');return}
      const url=URL.createObjectURL(file)
      const link=document.createElement('a')
      link.href=url;link.download='공부노트_학습기록_'+new Date(Date.now()+32400000).toISOString().slice(0,10)+'.json'
      document.body.append(link);link.click();link.remove()
      setTimeout(()=>URL.revokeObjectURL(url),60000)
      setMessage('내보내기를 요청했어요. 다운로드 폴더에서 JSON 파일을 확인하세요.')
    }catch{setMessage('기록을 확인할 수 없어요. 저장 권한과 입력한 글에 비밀 키나 이미지 데이터가 있는지 살펴보세요.')}
  }
  async function inspect(file:File){
    setPlan(null);setBusy(true);setMessage('')
    try{
      if(file.size>limit||!file.size){setMessage('12MB 이하의 비어 있지 않은 백업 파일을 선택하세요.');return}
      const next=prepare(parse(await file.text()))
      setPlan(next)
    }catch{setMessage('이 백업을 읽을 수 없어요. 앱에서 내보낸 원본 파일과 브라우저 저장 권한을 확인하세요. 기록은 변경하지 않았어요.')}
    finally{setBusy(false)}
  }
  function restore(){
    if(!plan?.total||!window.confirm('직접 만든 백업인가요? 빈 기록 '+plan.total+'건만 복원하고 화면을 새로고침합니다.'))return
    try{save(plan)}
    catch(e){
      const code=e instanceof Error?e.message:''
      setPlan(null)
      setMessage(code==='rollback'?'일부 변경을 되돌리지 못했어요. 백업을 보관하고 현재 기록을 확인하세요.':code==='changed'?'학습 기록이 바뀌었어요. 파일을 다시 선택해 주세요.':'복원을 중단했어요. 기존 기록은 유지했어요. 브라우저 저장 공간과 권한을 확인하세요.')
      return
    }
    setPlan(null)
    setMessage('복원했어요. 화면이 바뀌지 않으면 새로고침해 주세요.')
    window.location.reload()
  }
  return <details className="mt-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-[var(--text)]">
    <summary className="cursor-pointer text-base font-black">학습 기록 백업 · 복원</summary>
    <div className="mt-3 space-y-3 text-sm leading-relaxed">
      <p>이 브라우저에 저장한 네 과정의 학습 시간, 이론서 진도와 연습 기록, 복습일, 내 용어, 기출 응답, 작성한 답안과 따라쓰기, AI 풀이 글, 게임 최고 기록을 JSON 파일로 옮겨요.</p>
      <p className="text-[var(--dim)]">API 키, 사진·PDF 원본과 파일명, AI에 입력한 원문, 첨삭 내역과 임시 화면은 제외해요. 백업 파일은 암호화되지 않으니 공유하지 말고 직접 만든 파일만 여세요.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={action} disabled={busy} onClick={download}>기록 내보내기</button>
        <button type="button" className={action} disabled={busy} onClick={()=>{setPlan(null);setMessage('');input.current?.click()}}>백업 파일 선택</button>
        <input type="file" hidden ref={input} accept=".json,application/json" aria-label="학습 기록 JSON 파일" onChange={e=>{
          const file=e.currentTarget.files?.[0];e.currentTarget.value=''
          if(file)void inspect(file)
        }}/>
      </div>
      <div role="status" aria-live="polite">
        {busy?'파일을 확인하고 있어요.':message}
        {plan&&<div className="rounded-xl bg-[var(--surface2)] p-3">
          <p className="font-black">복원 전 확인 · {new Date(plan.backup.savedAt).toLocaleDateString('ko-KR')}</p>
          {plan.stats.map(s=><p key={s.track}>{courseName(s.track)}　추가 {s.added}건 · 건너뜀 {s.skipped}건</p>)}
          <p className="my-2">이미 있는 기록과 같은 번호의 내 용어는 그대로 둬요. 진도와 복습일은 따로 세어요. 다른 탭에서 공부 중이면 먼저 닫아 주세요.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!plan.total} onClick={restore} className={button+' bg-[var(--accent)] text-[var(--on-accent)]'}>빈 기록 {plan.total}건 복원</button>
            <button type="button" className={action} onClick={()=>setPlan(null)}>취소</button>
          </div>
        </div>}
      </div>
    </div>
  </details>
}
