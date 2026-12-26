import {useRef,useState} from 'react'
import {digits,readWon} from '../lib/money'
import {groupAmount} from './mathInput'
import {Explain} from './LabTools'
import {ReadButton,silence} from './Voice'
import {StudyGraphic} from './StudyGraphic'
import {blue,hot,aqua,ink,steel,ice,peach,lime,paper} from './LessonDiagram'
import {studyAmounts} from './studyAmounts'
import {usePersistentState,isBoolean} from '../persist'

// 수량과 가격은 길이로 비교하지 않는다. 같은 작업 내에서는 위에서 아래로 한 연산씩 읽는다.
type Line=readonly [label:string,unit:string]
type Action=readonly [title:string,lines:readonly Line[],signs:string,guide:string]
const display=(value:number,u:string)=>(value<0?'−':'')+digits(Math.abs(value))+u
function readResult(raw:string){
 const value=raw.trim().replace(/^−/,'-')
 if(!/^-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,6})?$/.test(value))return
 const n=Number(value.replaceAll(',',''))
 if(Number.isFinite(n)&&Math.abs(n)<=Number.MAX_SAFE_INTEGER)return n
}
function Feedback({value,unit,expected}:{value:number;unit:string;expected:number}){
 if(value===expected)return <b className="sn-hit">맞았어요! {display(expected,unit)}</b>
 if(value===-expected)return <>크기는 맞아요. 더해지는 돈인지 빠지는 돈인지 부호를 한 번 더 보세요.</>
 if(value&&expected&&Math.sign(value)===Math.sign(expected)){
  const multiple=Math.abs(Math.log10(value/expected))
  if(Math.abs(Math.round(multiple)-multiple)<1e-9&&multiple>.99)return <>자릿수를 다시 세어 보세요. 입력값이 계산 결과의 {Math.abs(value)>Math.abs(expected)?digits(10**Math.round(multiple))+'배':digits(10**Math.round(multiple))+'분의 1'}이에요.</>
 }
 return <>입력값과 {display(Math.abs(expected-value),unit)} 차이예요. 숫자와 계산 기호를 한 줄씩 다시 따라가 보세요.</>
}

export function accountSteps(code:keyof typeof studyAmounts,question:string,steps:readonly Action[]){
 const data=steps.map((_,n)=>studyAmounts[code](n))
 const key='book:amount:'+code
 const valid=(n:unknown):n is number=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<steps.length
 return function AccountSteps(){
  const jump=useRef<HTMLSelectElement>(null),feedback=useRef<HTMLDivElement>(null)
  // 보던 단계와 가리기만 이 기기에 기억한다. 아직 확인하지 않은 입력값은 남기지 않는다.
  const [at,set]=usePersistentState(key,0,valid),[practice,practiceMode]=usePersistentState(key+':hide',false,isBoolean)
  const [raw,edit]=useState(''),[reveal,show]=useState(false),[checked,check]=useState(false)
  const [choice,labels,ops,why]=steps[at],values=data[at],last=labels.length-1
  const [label,unit]=labels[last],expected=values[last],guess=readResult(raw)
  const hidden=practice&&!reveal,negative=data.some(ns=>ns.at(-1)!<0)
  const numbers=values.map((value,i)=>display(value,labels[i][1]))
  const lines=labels.map(([name],i)=>name+' '+(hidden&&i===last?'빈칸 '+unit:numbers[i]))
  const spoken=[choice,...lines.slice(0,hidden?lines.length:last).map((s,i)=>(i===last?'구할 값은 ':i?ops[i-1]+' ':'')+s)].join('. ')
  function reset(){silence();edit('');show(false);check(false)}
  const hide=()=>{reset();practiceMode(!practice)}
  function move(i:number){
   if(i<0||i>=steps.length||i===at)return
   reset()
   set(i)
   jump.current?.focus({preventScroll:true})
   jump.current?.closest('.sn-calc-track')?.scrollIntoView({block:'start'})
  }
  function result(grade:boolean){
   if(grade&&guess===undefined)return
   silence()
   check(grade)
   show(true)
   requestAnimationFrame(()=>{
    const region=feedback.current
    if(!region)return
    region.focus({preventScroll:true})
    const r=region.getBoundingClientRect()
    const threshold=region.closest('.sn-reader')&&region.closest('.sn-quick')?130:78
    if(r.top<threshold||r.bottom>window.innerHeight-98)region.scrollIntoView({block:'start'})
   })
  }
  const answer=()=>result(true)
  return <>
   <figcaption>{question}</figcaption>
   <div className="sn-try-amount">
    <div className="sn-calc-track">
     <label>계산 순서 <b>{at+1} / {steps.length}</b>
      <select ref={jump} aria-label="계산 단계 선택" value={at} onChange={e=>move(Number(e.currentTarget.value))}>
       {steps.map(([step],i)=><option key={i} value={i}>{step}</option>)}
      </select>
     </label>
     <div aria-hidden="true">{steps.map((_,i)=><i key={i} data-active={i===at} data-before={i<at}/>)}</div>
    </div>
    <button type="button" className="sn-hide-amount" aria-pressed={practice} onClick={hide}>{practice?'풀이로 돌아가기':'결과 가리고 계산하기'}</button>
    <StudyGraphic role="img" aria-label={hidden?spoken:spoken+'. 결과는 '+lines[last]} viewBox={'0 0 320 '+(lines.length*54+10)}>
     {labels.map(([title],i)=>{
      const sign=i===last?'=':i?ops[i-1]:'',out=i===last,minus=sign==='−'
      const color=out?aqua:minus?hot:blue
      return <g transform={'translate(0 '+(i*54+5)+')'} key={i} fill={ink} fontSize="19" fontWeight="800">
       <rect x="5" y="2" width="310" height="46" rx="9" fill={out?lime:minus?peach:i?ice:paper} stroke={out?color:steel} strokeWidth="1.6"/>
       {sign?<><circle cx="27" cy="25" r="15" fill={color}/><text x="27" y="32" fontSize="22" fill={paper} textAnchor="middle">{sign}</text></>:<circle cx="27" cy="25" r="7" fill={color}/>}
       <text x="50" y="32">{title}</text>
       <text x="304" y="32" fill={color} textAnchor="end">{hidden&&out?'( ? ) '+unit:numbers[i]}</text>
      </g>
     })}
    </StudyGraphic>
    {practice&&hidden&&<>
     <label>{label} · {unit||'숫자'}{unit?' 단위':''}
      <input type="text" inputMode="decimal" autoComplete="off" maxLength={24} aria-invalid={!!raw&&guess===undefined} value={raw}
       onChange={e=>edit(e.currentTarget.value)}
       onBlur={()=>{if(guess!==undefined)edit((guess<0?'−':'')+groupAmount(raw.trim().replace(/^[−-]/,'')))}}
       onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing){e.preventDefault();answer()}}}/>
     </label>
     <div aria-live="polite" className="sn-guess-tip">
      {raw&&guess===undefined?'단위 없이 숫자를 적고 쉼표 위치를 확인하세요.':guess!==undefined?display(guess,unit)+(unit==='원'&&readWon(guess)&&Math.abs(guess)>=10000?' · '+readWon(guess):''):'눈으로 따라가며 답을 말해도 좋아요.'}
     </div>
     <div className="sn-guess-actions">
      {negative&&<button type="button" onClick={()=>edit(t=>/^[-−]/.test(t)?t.slice(1):'−'+t)}>부호 바꾸기</button>}
      <button type="button" disabled={guess===undefined} onClick={answer}>답 확인</button>
      <button type="button" onClick={()=>result(false)}>풀이 보기</button>
     </div>
     <ReadButton text={question+' '+spoken} title="숫자 듣기"/>
    </>}
    {!hidden&&<div className="sn-figure-result" tabIndex={-1} ref={feedback}>
     {checked&&guess!==undefined&&<div role="status"><div>내 계산 {display(guess,unit)}</div><Feedback value={guess} unit={unit} expected={expected}/></div>}
     <Explain title={lines[last]} lead={question+' '+spoken} result={why}/>
     {practice&&<button type="button" className="sn-hide-amount" onClick={reset}>다시 계산하기</button>}
    </div>}
    <div className="sn-calc-nav">
     <button type="button" disabled={at===0} onClick={()=>move(at-1)}>이전 계산</button>
     {at+1<steps.length?<button type="button" onClick={()=>move(at+1)}>다음 계산</button>:<button type="button" onClick={()=>move(0)}>첫 계산으로</button>}
    </div>
   </div>
  </>
 }
}
