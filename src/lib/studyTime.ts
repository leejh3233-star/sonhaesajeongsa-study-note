import {z} from 'zod'
import {TRACK,tracks,type Track} from '../course'

export const DAY = 86400000
const KST = 9*3600000
const IDLE = 5*60000
const pauseKey = 'sonhae:clock-paused'
const ownerKey = 'sonhae:clock-tab'
const sourceKey = 'sonhae:clock-source'
const key = (track:Track) => 'sonhae-study:v2:'+track+':store:study-time'
export const dateOf = (now:number) => new Date(now+KST).toISOString().slice(0,10)
export const timeRows = z.array(z.strictObject({
  id:z.string().regex(/^[a-f0-9]{24}-\d{4}-\d{2}-\d{2}$/),
  day:z.iso.date(), ms:z.number().int().positive().max(DAY), manual:z.boolean()
}).refine(row=>row.id.endsWith('-'+row.day))).max(24000)
  .refine(rows=>new Set(rows.map(r=>r.id)).size===rows.length)
type Row = z.infer<typeof timeRows>[number]
export type RecordWithTrack = Row & {track:Track}
function randomId(){
  return Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('')
}
function source(){
  const saved=localStorage.getItem(sourceKey)
  if(saved&&/^[a-f0-9]{24}$/.test(saved))return saved
  const fresh=randomId()
  localStorage.setItem(sourceKey,fresh)
  return fresh
}
function load(track:Track){
  return timeRows.parse(JSON.parse(localStorage.getItem(key(track))??'[]'))
}
function update(track:Track,rows:Row[]){
  localStorage.setItem(key(track),JSON.stringify(timeRows.parse(rows)))
}
function allRows(){
  return tracks.flatMap(track=>load(track).map(row=>({...row,track})))
}
// 한 출처·과정·날짜당 자동 기록 한 줄. 자정을 지난 구간은 한국 날짜별로 분리한다.
function credit(start:number,end:number){
  if(end<=start)return
  const rows=load(TRACK)
  const device=source()
  while(start<end){
    const day=dateOf(start)
    const until=Math.min(end,(Math.floor((start+KST)/DAY)+1)*DAY-KST)
    const id=device+'-'+day
    const match=rows.find(r=>r.id===id)
    const remaining=DAY-allRows().reduce((n,r)=>n+(r.day===day?r.ms:0),0)
    const ms=Math.min(remaining,until-start)
    if(ms>0){
      if(match)match.ms+=ms
      else rows.push({id,day,ms,manual:false})
    }
    start=until
  }
  update(TRACK,rows)
}
export type Snapshot={now:number; rows:RecordWithTrack[]; paused:boolean; active:boolean; failed:boolean}

export function startClock(render:(s:Snapshot)=>void,excluded:boolean){
  let last=Date.now(),input=last,focused=document.hasFocus(),hidden=document.hidden
  let paused=false,failed=false,rows:RecordWithTrack[]=[]
  const session=randomId()
  let owner=false
  function claim(){
    if(hidden||!focused)return
    try{localStorage.setItem(ownerKey,session);owner=true}catch{failed=true}
  }
  const eligible=()=>owner && !hidden && focused && !paused && !excluded
  const refresh=()=>{
    try{
      owner=localStorage.getItem(ownerKey)===session
      paused=localStorage.getItem(pauseKey)==='1'
      rows=allRows()
      failed=false
    } catch {failed=true}
  }
  claim();refresh()
  function display(){
    const now=Date.now()
    render({now,rows,paused,active:eligible() && now-input<IDLE,failed})
  }
  function save(){
    const now=Date.now()
    // 오래 멈춘 기기가 다시 켜지거나 시계가 바뀌어도 빈 시간을 더하지 않는다.
    try{owner=localStorage.getItem(ownerKey)===session}catch{failed=true;owner=false}
    if(eligible() && now>last && now-last<=15000){
      const end=Math.min(now,input+IDLE)
      if(end>last){
        try{credit(last,end);refresh()}catch{failed=true}
      }
    }
    last=now
    display()
  }
  function presence(e:Event){
    save()
    if(e.type==='blur'||e.type==='pagehide')focused=false
    else focused=document.hasFocus()
    hidden=document.hidden||e.type==='pagehide'
    if(!hidden&&focused){input=Date.now();claim()}
    refresh()
    display()
  }
  function activity(){
    if(hidden||!focused||paused||excluded)return
    if(!owner){claim();last=Date.now()}
    if(Date.now()-input>=IDLE||Date.now()<input)save()
    input=Date.now()
  }
  function storage(e:StorageEvent){
    if(e.key && e.key!==ownerKey && e.key!==pauseKey&&!e.key.endsWith(':store:study-time'))return
    if(e.key===pauseKey){last=input=Date.now()}
    refresh();display()
  }
  function toggle(){
    save()
    try{
      localStorage.setItem(pauseKey,paused?'0':'1')
      input=Date.now();refresh()
    }catch{failed=true}
    display()
  }
  function add(track:Track,day:string,minutes:number){
    save()
    if(!z.iso.date().safeParse(day).success||day>dateOf(Date.now())||!Number.isInteger(minutes)||minutes<1||minutes>1440)
      return '오늘까지의 날짜와 1~1,440분 사이의 정수를 입력해 주세요.'
    try{
      const ms=minutes*60000
      if(allRows().filter(r=>r.day===day).reduce((n,r)=>n+r.ms,ms)>DAY)
        return '하루 합계가 24시간을 넘어요. 시간을 확인해 주세요.'
      update(track,[...load(track),{day,ms,id:randomId()+'-'+day,manual:true}])
      refresh();display()
      window.dispatchEvent(new Event('study-record-change'))
      return ''
    }catch{return '시간을 저장하지 못했어요. 브라우저 저장 공간을 확인하세요.'}
  }
  function remove(row:RecordWithTrack){
    try{
      update(row.track,load(row.track).filter(r=>!r.manual||r.id!==row.id))
      window.dispatchEvent(new Event('study-record-change'))
      refresh()
    }catch{failed=true}
    display()
  }
  const listeners=['pointerdown','keydown','wheel','touchmove','input']
  const changes=['focus','blur','pagehide','pageshow']
  for(const event of listeners)window.addEventListener(event,activity,{capture:true,passive:true})
  for(const event of changes)window.addEventListener(event,presence)
  window.addEventListener('storage',storage)
  const reload=()=>{refresh();display()}
  window.addEventListener('study-clock-reload',reload)
  window.addEventListener('study-clock-flush',save)
  document.addEventListener('visibilitychange',presence)
  const timer=window.setInterval(()=>{if(!hidden && focused)save()},1000)
  display()
  return {add,remove,toggle,stop(){
    window.clearInterval(timer)
    for(const event of listeners)window.removeEventListener(event,activity,true)
    for(const event of changes)window.removeEventListener(event,presence)
    window.removeEventListener('storage',storage)
    window.removeEventListener('study-clock-reload',reload)
    window.removeEventListener('study-clock-flush',save)
    document.removeEventListener('visibilitychange',presence)
    save()
  }}
}
