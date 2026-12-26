import {useEffect,useState} from 'react'
import {TRACK,courseName,SUBJECTS} from '../course'
import {regions,checkSheet} from '../lib/paperReader'
import {usePersistentState} from '../persist'
import {useReader} from '../learn/nav'
import {questionById} from '../learn/practice'

const portable=location.protocol==='file:'
const stage=TRACK==='공통'?'1':'2'
const years=[...new Set(Object.keys(regions).filter(k=>k.startsWith(stage+'-')).map(k=>k.slice(-4)))].sort().reverse()
const isYear=(x:unknown):x is string=>typeof x==='string'&&years.includes(x)
const availability={
 checking:'학습 자료를 확인하고 있어요.',
 portable:'이 파일에 이론서와 기본 풀이가 들어 있어요.',
 ready:'이 기기에서 이론서와 기본 풀이를 오프라인으로 볼 수 있어요.',
 changed:'다른 버전의 앱이 저장돼 있어요. 작성 중인 글을 저장한 뒤 연결된 상태에서 새로고침하세요.',
 missing:'아직 저장이 끝나지 않았거나 공간이 부족해요. 연결과 저장 공간을 확인한 뒤 다시 확인하세요.',
 unknown:'오프라인 준비 상태를 확인하지 못했어요. 인터넷이 연결돼 있을 때 다시 확인하세요.',
 unsupported:'이 브라우저에서는 오프라인 실행을 확인할 수 없어요.'
}
type Availability=keyof typeof availability
type Status=Awaited<ReturnType<typeof checkSheet>>|'saving'
const copy:Record<Status,string>={ready:'저장 확인',missing:'저장 전',failed:'저장 확인 실패',unsupported:'저장 불가',saving:'저장 중'}
async function offlineReady():Promise<Availability>{
 if(portable)return 'portable'
 if(!('serviceWorker' in navigator)||!('caches' in window))return 'unsupported'
 const active=navigator.serviceWorker?.controller
 const entry=document.querySelector<HTMLScriptElement>('script[type=module][src]')?.src
 if(!active||!entry)return 'missing'
 const pipe=new MessageChannel()
 return new Promise<Availability>(resolve=>{
  function finish(status:Availability){clearTimeout(limit);pipe.port1.close();resolve(status)}
  const limit=setTimeout(()=>finish('unknown'),3500)
  pipe.port1.onmessage=ev=>finish(['ready','changed','missing'].includes(ev.data)?ev.data:'unknown')
  try{active.postMessage({type:'check-offline',entry:new URL(entry).pathname},[pipe.port2])}
  catch{finish('unknown')}
 })
}
function OfflineShelf(){
 const {go}=useReader()
 const [year,select]=usePersistentState('book:offline-year',years[0],isYear)
 const [state,setState]=useState<Availability>('checking')
 const [files,mark]=useState<Record<string,Status>>({})
 const [attempt,refresh]=useState(0)
 const items=SUBJECTS.filter(s=>s!=='공통').map(subject=>{
  const sheet=regions[[stage,subject,year].join('-')]
  const first=[...questionById.values()].find(q=>q.subject===subject&&String(q.year)===year&&q.number===1)
  return {subject,sheet,first}
 }).filter(t=>t.sheet)
 const busy=state==='checking'||items.some(t=>!files[t.sheet.sha]||files[t.sheet.sha]==='saving')
 useEffect(()=>{
  let subscribed=true
  let turn=0
  const inspect=()=>{
    const id=++turn
    offlineReady().then(s=>{if(subscribed&&id===turn)setState(s)},()=>{if(subscribed&&id===turn)setState('unknown')})
  }
  inspect()
  const worker=(()=>{try{return portable?null:navigator.serviceWorker}catch{return null}})()
  worker?.addEventListener('controllerchange',inspect)
  Promise.all(items.map(async({sheet})=>[sheet.sha,await checkSheet(sheet)] as const))
   .then(entries=>{if(subscribed)mark(Object.fromEntries(entries))})
  return ()=>{subscribed=false;worker?.removeEventListener('controllerchange',inspect)}
 },[year,attempt])
 async function save(sheet:typeof regions[string]){
   const update=(status:Status)=>mark(old=>({...old,[sheet.sha]:status}))
   update('saving')
   update(await checkSheet(sheet,true))
 }
 return <>
  <p role="status">{availability[state]}</p>
  <label>시험지 · {courseName(TRACK)}
   <select aria-label="미리 볼 시험 회차" disabled={busy} value={year} onChange={ev=>{mark({});select(ev.target.value)}}>
    {years.map(y=><option key={y} value={y}>제{Number(y)-1977}회 · {y}년</option>)}
   </select>
  </label>
  {items.map(({subject,sheet,first})=>{
    const s=files[sheet.sha]
    return <div key={sheet.sha} className="sn-offline-row">
     <div><b>{subject}</b><small role="status">{s?copy[s]:'확인 중'}</small></div>
     {s==='ready'&&first?<button type="button" aria-label={subject+' 1번 풀기'} onClick={()=>go('paper:'+first.id)}>1번 풀기</button>:
      !portable&&s&&s!=='unsupported'&&<button type="button" disabled={busy} aria-label={subject+' 시험지 저장'} onClick={()=>save(sheet)}>{s==='failed'?'다시 저장':s==='saving'?'저장 중':'미리 저장'}</button>}
    </div>
  })}
  {Object.values(files).includes('failed')&&<p>인터넷 연결이나 저장 공간을 확인해 주세요. 등록된 원문과 다른 파일도 저장할 수 없어요.</p>}
  <button className="sn-link" disabled={busy} type="button" onClick={()=>{setState('checking');mark({});refresh(x=>x+1)}}>저장 상태 다시 확인</button>
  <p className="sn-small">{portable?'이 파일에 포함된 시험지를 확인해요.':'공개 기출 시험지를 과목별로 저장해요. 인터넷 연결이 필요해요. 브라우저가 저장 공간을 비우면 다시 준비해야 해요.'} AI 추가 풀이와 외부 원문은 연결이 필요해요.</p>
 </>
}
export function OfflineStudy(){
 const [open,show]=useState(false)
 return <details className="outlineGuide sn-offline" onToggle={ev=>show(ev.currentTarget.open)}>
  <summary>오프라인 학습 · 시험지 {portable?'확인':'미리 저장'}</summary>
  {open&&<OfflineShelf/>}
 </details>
}
