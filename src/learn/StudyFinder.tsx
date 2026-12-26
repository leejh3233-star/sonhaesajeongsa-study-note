import {useEffect,useMemo,useState,type ReactNode} from 'react'
import {TRACK} from '../course'
import {normalizeWord} from '../lib/plain'
import {unsafeStudyText} from '../lib/aiHistory'
import {searchUnits,findPapers,scanSaved,type SearchStatus} from './finder'
import {SearchWords} from './UnitWords'
import {useReader} from './nav'
import {queue} from './reviewQueue'
import './studyFinder.css'

const tabs=['이론·용어','기출',TRACK==='공통'?'오답·복습':'답안 복습'] as const
type Search={value:string;limit:number;expanded:Set<string>;index:number;pdf:boolean}
const fresh=(value=''):Search=>({value,limit:25,expanded:new Set(),index:0,pdf:false})
// 사용자 답안·사진·검색어는 방문 주소, 학습 기록, 기기 연동에 쓰지 않는다.
// 뒤로 가기와 같은 탭의 새로고침에만 쓰도록 창별 임시 저장소에 보존한다.
const memory=new Map<string,Search>()
const key='study:shelf:'+TRACK+':'
function restore(){
 try{
  const id=history.state?.shelfKey
  if(typeof id!=='string')return fresh()
  const memo=memory.get(id)
  if(memo)return memo
  const raw=JSON.parse(sessionStorage.getItem(key+id)||'null')
  if(raw&&typeof raw.value==='string'&&raw.value.length<=120&&[0,1,2].includes(raw.index)&&
    Number.isInteger(raw.limit)&&raw.limit>=25&&raw.limit<=3000&&Array.isArray(raw.expanded)&&raw.expanded.every((v:unknown)=>typeof v==='string')){
   return {value:raw.value,index:raw.index,limit:raw.limit,expanded:new Set<string>(raw.expanded),pdf:raw.pdf===true}
  }
 }catch{}
 return fresh()
}
function remember(s:Search){
 try{
  const id=history.state?.shelfKey||TRACK+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9)
  if(!history.state?.shelfKey)history.replaceState({...history.state,shelfKey:id},'')
  if(s.value)memory.set(id,s)
  else memory.delete(id)
  if(memory.size>20)memory.delete(memory.keys().next().value!)
  if(!s.value||unsafeStudyText.test(s.value)||/@|https?:|\d{6}/i.test(s.value))sessionStorage.removeItem(key+id)
  else sessionStorage.setItem(key+id,JSON.stringify({...s,expanded:[...s.expanded]}))
  const keys=Object.keys(sessionStorage).filter(k=>k.startsWith(key))
  if(keys.length>20)for(const k of keys.slice(0,-20))if(k!==key+id)sessionStorage.removeItem(k)
 }catch{}
}
export function useShelfFind(){
 const [s,change]=useState<Search>(restore)
 const update=(next:Search)=>{change(next);remember(next)}
 const input=(value:string)=>update({...fresh(value),index:value?s.index:0,pdf:!!value&&s.pdf})
 return {s,update,input,query:normalizeWord(s.value)}
}
type Props=ReturnType<typeof useShelfFind>&{entry:(id:string)=>ReactNode;active:boolean}
export function StudyFinder({s,query,entry,update,input,active}:Props){
 const {go}=useReader()
 const {value,index,pdf,expanded,limit}=s
 const [status,report]=useState<SearchStatus>()
 const [clock,refresh]=useState(0)
 const units=useMemo(()=>searchUnits(query),[query])
 const papers=useMemo(()=>findPapers(query,pdf),[query,pdf,status?.found])
 const notes=useMemo(()=>{
  const q=queue(),ids=new Map<string,string>()
  for(const x of q.schedules)ids.set(x.id,'복습 예정')
  for(const id of q.flags)ids.set(id,'다시 볼 문제')
  for(const id of q.essays.keys())if(!ids.has(id))ids.set(id,'제출 기록')
  for(const id of q.improve)ids.set(id,'답안 다시 쓰기')
  for(const x of q.repeats)ids.set(x.id,'반복 오답')
  for(const x of q.mistakes)ids.set(x.id,x.errors>1?'반복 오답':'최근 오답')
  return ids
 },[active,clock])
 const again=useMemo(()=>papers.filter(({q})=>notes.has(q.id)),[papers,notes])
 useEffect(()=>{
  if(!active)return
  const recheck=()=>refresh(x=>x+1)
  window.addEventListener('study-record-change',recheck)
  window.addEventListener('storage',recheck)
  return ()=>{window.removeEventListener('study-record-change',recheck);window.removeEventListener('storage',recheck)}
 },[active])
 useEffect(()=>{
  if(!pdf||!active){report(undefined);return}
  const control=new AbortController()
  void scanSaved(control.signal,report)
  return ()=>control.abort()
 },[pdf,active])
 const show=(k:number)=>update({...s,index:k,limit:25})
 const counts=[units.length,papers.length,again.length]
 const count=counts[index]
 const more=()=>update({...s,limit:limit+25})
 return <>
  <div role="group" aria-label="검색할 범위" className="sf-range">
   {tabs.map((title,i)=><button type="button" key={title} aria-pressed={index===i} onClick={()=>show(i)}>{title} <b>{counts[i]}</b></button>)}
  </div>
  {index!==0&&<div className="sf-extra">
   <small>기출 주제·물음·풀이에서 찾아요. 내가 쓴 답안은 검색하지 않아요.</small>
   <label><input type="checkbox" checked={pdf} onChange={e=>update({...s,pdf:e.currentTarget.checked})}/>저장된 시험지 본문까지 찾기</label>
   {pdf&&<small role="status">{!status||status.read<status.total?'글자를 읽고 있어요 '+(status?.read||0)+' / '+(status?.total||'…')+'부':
    '저장 시험지 '+status.available+'부 · 글자를 읽은 '+status.found.toLocaleString('ko-KR')+'문항'+(status.skipped?' · 미저장 '+status.skipped+'부':'')+(status.failed?' · 열지 못한 자료 '+status.failed+'부':'')}
    {status&&status.read===status.total?'　그림이나 수식은 원본으로 확인하세요.':''}</small>}
  </div>}
  <div className="sn-search-result">
   <div className="sn-volume-top">
    <span role="status">검색 결과 {count}{index?'문항':'단원'}</span><button type="button" className="sn-link" onClick={()=>input('')}>차례로 돌아가기</button>
   </div>
   {!count&&<p>{index===2?'이 검색어에 맞는 복습 대상이 없어요.':index===0&&papers.length?'기출에 일치하는 자료가 있어요.':'검색어를 줄이거나 다른 과목을 선택해 보세요.'}</p>}
   {!count&&index!==1&&!!papers.length&&<button type="button" className="sn-link" onClick={()=>show(1)}>기출 {papers.length}문항 보기 ›</button>}
   {index===0?units.slice(0,limit).map(({id,items,hit})=><div className="sn-found" key={id} data-result={id}>
     {entry(id)}
     {hit&&<p className="sf-why"><b>{hit.where}</b>　{hit.excerpt}</p>}
     {!!items.length&&<SearchWords key={value} items={items} id={id} expanded={expanded} onChange={()=>remember(s)}/>}
   </div>):(index===1?papers:again).slice(0,limit).map(({q,hit})=>
    <button className="sf-paper" data-match={q.id} type="button" key={q.id}
     onClick={()=>{
      go((TRACK==='공통'?(index===2?'resolve:':'archive:'):'paper:')+q.id)
     }}>
     <span>제{q.round}회 {q.subject} {q.number}번{index===2?' · '+notes.get(q.id):''}</span>
     <strong>{q.topic}</strong>
     <span className="sf-why"><b>{hit.where}</b>　{hit.excerpt}</span>
    </button>)}
   {count>limit&&<button type="button" className="sn-link" onClick={more}>검색 결과 더 보기 ›</button>}
  </div>
 </>
}
