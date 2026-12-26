import {useId,useState} from 'react'
import {portion} from './parts'
import {lessons,relatedMath,mathSections} from './maths'
import {isString,isBoolean,usePersistentState,writeStored} from '../persist'
import {won,readWon,digits} from '../lib/money'
import {book,kday,schedule} from '../lib/review'
import {TRACK} from '../course'
import {units,courseContents,unitIds} from './library'
import {SymbolArt} from './Picture'
import {ReadButton} from './Voice'
import {useReader} from './nav'
import {scaledInteger,groupAmount} from './mathInput'

export function PriceConverter(){
 const [input,edit]=usePersistentState('book:converter','1200',isString)
 const [u,unit]=usePersistentState('book:scale','만 원',isString)
 const scale:Record<string,number>={'원':0,'만 원':4,'억 원':8}
 const scaleKey=Object.hasOwn(scale,u)?u:'만 원'
 const amount=scaledInteger(input,scale[scaleKey])
 const valid=amount!==undefined&&amount<=9999999999999
 return <div className="sn-convert">
  <div className="sn-suminput"><input aria-label="환산할 금액" inputMode="decimal" maxLength={24} value={input} aria-invalid={!valid}
    onChange={e=>edit(e.currentTarget.value)} onBlur={()=>{if(valid)edit(groupAmount(input))}}/>
    <select aria-label="입력 금액 단위" value={scaleKey} onChange={e=>unit(e.currentTarget.value)}>{Object.keys(scale).map(k=><option key={k}>{k}</option>)}</select>
  </div>
  <output aria-live="polite">{valid?<><b>{won(amount)}</b>{readWon(amount)!==won(amount)&&<span>{readWon(amount)}</span>}</>:'쉼표 위치를 확인하고, 1원 단위로 나누어떨어지는 10조 원 미만의 금액을 입력해 주세요.'}</output>
  <div className="sn-small">1만 원은 10,000원 · 1억 원은 100,000,000원</div>
 </div>
}

const storage=(id:string,alt:boolean)=>'book:calc:'+id+':'+Number(alt)
const mark=(id:string,alt:boolean)=>'mk-math-'+id+'-'+Number(alt)
const chapters=courseContents[TRACK].flatMap(unitIds)
const groups=mathSections.filter(g=>!g.track||g.track===TRACK)
const ids=groups.flatMap(g=>g.list)
function dueMath(){
 const all=book(),day=kday()
 return ids.flatMap(id=>[false,true].map(alt=>({id,alt,entry:all[mark(id,alt)]})))
   .filter(v=>v.entry?.due<=day).sort((a,b)=>a.entry.due-b.entry.due||b.entry.lapses-a.entry.lapses)
}
export function MathReview({restart}:{restart?:(id:string,alt:boolean)=>void}){
 const {go}=useReader(),due=dueMath()
 function open(id:string,alt:boolean){
  const key=storage(id,alt)
  writeStored('book:calc:'+id+':alt',alt)
  writeStored(key+':step',0)
  writeStored(key+':guess','')
  writeStored(key+':check',false)
  writeStored(key+':hint',false)
  if(restart)restart(id,alt)
  else go('math:'+id)
 }
 if(!due.length)return null
 return <details className="sn-panel sn-math-due"><summary>계산 복습 · {due.length}문제</summary>
  <p className="sn-small">문제를 고르면 풀이와 지난 답을 가려요. 먼저 혼자 계산해 보세요.</p>
  {due.map(({id,alt,entry})=><button key={mark(id,alt)} type="button" className="sn-entry" onClick={()=>open(id,alt)}><span><small>{entry.lapses&&entry.step===0?'한 번 더':'복습할 때'} · {alt?'숫자 바꾼 문제':'기본 문제'}</small><b>{lessons[id](alt).name}</b></span><i>›</i></button>)}
 </details>
}
export function MathCoach({mode}:{mode:string}){
 const {go}=useReader()
 const id=ids.includes(mode)?mode:'unit'
 const section=groups.find(g=>g.list.includes(id))!
 const [alt,toggle]=usePersistentState('book:calc:'+id+':alt',false,isBoolean)
 const [attempt,restart]=useState(0),[,refresh]=useState(0)
 function focusCase(){
   requestAnimationFrame(()=>document.querySelector<HTMLElement>('.sn-case')?.scrollIntoView({block:'start'}))
 }
 return <>
  <div className="sn-header"><h2>계산 한 걸음</h2>
   {groups.length>1&&<select value={section.name} aria-label="계산 분야" onChange={e=>{
     const group=groups.find(x=>x.name===e.currentTarget.value)
     if(group)go('math:'+group.list[0])
   }}>
    {groups.map(g=><option key={g.name} value={g.name}>{g.name} · {g.list.length}</option>)}
   </select>}
   <select value={id} aria-label="계산 연습 주제" onChange={e=>go('math:'+e.currentTarget.value)}>
   {section.list.map((k,i)=><option key={k} value={k}>{i+1}. {lessons[k](false).name}</option>)}
  </select></div>
  <MathReview restart={(next,second)=>{
   if(id===next){toggle(second);restart(a=>a+1);focusCase()}
   else go('math:'+next)
  }}/>
  {id==='unit'&&<section className="sn-panel"><h3>금액 바로 읽기</h3><PriceConverter/></section>}
  <Case key={id+alt+attempt} id={id} alt={alt} change={()=>{toggle(!alt);focusCase()}} update={()=>refresh(i=>i+1)}/>
  {id!=='unit'&&<details className="sn-panel"><summary>금액 환산하기</summary><PriceConverter/></details>}
 </>
}
function Case({id,alt,change,update}:{id:string;alt:boolean;change:()=>void;update:()=>void}){
 const {go}=useReader()
 const {problem,ratio,rows,name,check,answer,unit}=lessons[id](alt)
 const key=storage(id,alt),result=mark(id,alt)
 const [show,reveal]=usePersistentState(key+':step',alt?0:1,(x):x is number=>Number.isInteger(x)&&Number(x)>=0&&Number(x)<=3)
 const [raw,input]=usePersistentState(key+':guess','',isString)
 const [checked,finish]=usePersistentState(key+':check',false,isBoolean)
 const [hint,help]=usePersistentState(key+':hint',false,isBoolean)
 const field=useId()
 const value=scaledInteger(raw)
 const correct=value===answer
 const next=ids[(ids.indexOf(id)+1)%ids.length]
 const labels=unit==='원'?won(answer):digits(answer)+unit
 const bar=portion(id,alt,show,ratio)
 const visible=show===3||(checked&&correct)
 const links=chapters.filter(k=>relatedMath(k)===id)
 const entry=book()[result]
 const prompt=rows[Math.min(show,2)]
 const voice=[problem,...rows.slice(0,show).map((r,i)=>[i+1+'단계',...r].join('. ')),...(bar?[bar.spoken]:[]),...(visible?['거꾸로 확인. '+check]:[])].join('\n')
 function tryAgain(){
   finish(false);reveal(0);help(false);input('')
   requestAnimationFrame(()=>document.getElementById(field)?.closest('.sn-case')?.scrollIntoView({block:'start'}))
 }
 function assess(){
   if(value===undefined||checked)return
   finish(true);input(digits(value))
   schedule(result,!correct?'unknown':show||hint?'learning':'know')
   if(!correct)help(true)
   update()
 }
 return <section className="sn-panel sn-case">
  <div className="sn-meta">{name} · {alt?'숫자를 바꾼 연습':'함께 풀기'}</div>
  <h3>{problem}</h3>
  <ReadButton text={voice} title={show?'여기까지 듣기':'문제 듣기'}/>
  {bar&&<figure className="sn-portions">
   <figcaption>전체 · {bar.whole}</figcaption>
   {bar.grid?<div className="sn-percent" aria-hidden="true"><i style={{width:bar.tag}}/></div>:
   <div className="sn-portions-row" aria-hidden="true">
    {Array.from({length:bar.total},(_,i)=><i key={i} className={i<bar.fill?'on':''}/>)}
   </div>}
   <span>{bar.part}<b>{bar.tag}</b></span>
  </figure>}
  {show>0&&<div className="sn-stages" aria-live="polite">{rows.slice(0,show).map(([title,formula,details],i)=><div key={title} className="sn-stage">
   <span>{i+1}</span><div><b>{title}</b><div className="sn-eq">{formula}</div><p>{details}</p></div>
  </div>)}</div>}
  <div className="sn-actions">
   {show>0&&<button type="button" onClick={()=>{reveal(show-1);finish(false);help(true)}}>‹ 한 단계 가리기</button>}
   {show<3?<button type="button" className="sn-primary" onClick={()=>{reveal(show+1);help(true)}}>{show?'다음 단계':'풀이 시작'} ›</button>:<button type="button" onClick={tryAgain}>가리고 풀기</button>}
  </div>
  <form className="sn-response" onSubmit={e=>{e.preventDefault();assess()}}>
    <label htmlFor={field}>내 계산 결과</label>
    <div className="sn-suminput"><input id={field} inputMode="decimal" maxLength={22} value={raw} aria-describedby={field+'-unit'} onChange={e=>{input(e.currentTarget.value);finish(false)}} onBlur={()=>{if(value!==undefined)input(groupAmount(raw))}} placeholder="숫자 입력"/><b id={field+'-unit'}>{unit}</b><button type="submit" disabled={value===undefined||checked}>확인</button></div>
    {raw.trim()&&value===undefined&&<span className="sn-small">단위는 빼고 정수만 적어 주세요. 쉼표는 오른쪽부터 세 자리씩 넣거나 모두 빼세요.</span>}
    {checked&&value!==undefined&&<div role="status" className={correct?'sn-right':'sn-retry'}>{correct?'맞았어요. '+labels+'입니다.':'다시 살펴볼 곳 · '+prompt[0]}
     {!correct&&<p>{unit==='원'&&value>0&&answer>0&&(value*10000===answer||value===answer*10000)?'만 원과 원의 차이는 10,000배예요. 문제와 입력 칸의 단위를 맞춰 보세요.':prompt[2]}</p>}
     {entry&&<span className="sn-small">{entry.due<=kday()?'오늘 계산 복습에 담았어요.':'다음 복습까지 '+(entry.due-kday())+'일'}</span>}
    </div>}
  </form>
  {visible&&<div className="sn-answer"><strong>거꾸로 확인</strong><p>{check}</p></div>}
  <div className="sn-actions">
   {checked&&show<3&&<button type="button" onClick={tryAgain}>가리고 다시 풀기</button>}
   <button type="button" onClick={change}>{alt?'처음 예제':'숫자 바꿔 풀기'}</button>
   <button type="button" onClick={()=>go('math:'+next)}>{lessons[next](false).name} ›</button>
  </div>
  {links.length>0&&<details className="sn-words"><summary>이 계산이 쓰이는 이론</summary>
    {links.map(k=><button key={k} type="button" className="sn-entry" onClick={()=>go('read:'+k)}><span><small>{units[k].subject}</small><b>{units[k].title}</b></span><i>›</i></button>)}
  </details>}
 </section>
}
export function MathLink({topic='unit',children}:{topic?:string;children?:string}){
 const {go}=useReader(),n=topic==='unit'&&children?dueMath().length:0
 return <button type="button" className="sn-minilink" onClick={()=>go('math:'+topic)}><SymbolArt name="coin"/>{children||lessons[topic](false).name}{n?` · 복습 ${n}`:''} ›</button>
}
