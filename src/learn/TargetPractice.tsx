import {useMemo} from 'react'
import {TRACK} from '../course'
import {isBoolean,isString,usePersistentState} from '../persist'
import {contents,courseContents} from './library'
import {useReader} from './nav'
import {ReadButton,silence} from './Voice'
import {displayed,practiceTarget,scoreMean} from './scoring'
import './targets.css'

const keys=courseContents[TRACK]
const names=keys.map(k=>contents[k][0])
type Entry={id:string;tag:string;say?:string;missed:boolean}
function meter(steps:number,byQuestion:boolean){
 return displayed(steps)+'점'+(byQuestion?' · '+steps/250+'문제':'')
}
function rowNote(row:NonNullable<ReturnType<typeof practiceTarget>>['rows'][number],byQuestion:boolean,filled:boolean){
 if(filled){
  const room=byQuestion?Math.floor(row.allowed/250):row.allowed
  return room===0?'여유가 없어요. 한 번 더 복습해요.':'다른 과목이 같다면 '+(byQuestion?room+'문제':displayed(room)+'점')+'의 여유가 있어요.'
 }
 if(!row.gain)return '지금 점수를 유지해요.'
 const steps=[]
 if(row.toFloor)steps.push('과락 보완 +'+displayed(row.toFloor)+'점')
 if(row.toMean)steps.push('평균 보완 +'+displayed(row.toMean)+'점')
 return steps.join(' · ')+(byQuestion?' · '+row.gain/250+'문제 더':'')
}
export function TargetPractice({scores,recommend}:{scores:string[];recommend:(key:string)=>Entry|undefined}){
 const {go}=useReader()
 const [pick,choose]=usePersistentState('book:target-part','',isString)
 const [open,toggle]=usePersistentState('book:target-open',false,isBoolean)
 const data=useMemo(()=>practiceTarget(scores,TRACK==='공통',keys.indexOf(pick)),[scores,pick])
 if(!data)return null
 const {rows,byQuestion,total,target,required,floorGap,extra,needed}=data
 const filled=needed===0
 const title=filled?'지금 점수에서 얼마나 여유가 있을까요?':byQuestion?'과목별로 몇 문제 더 맞힐까요?':'어느 과목에서 몇 점 더 받을까요?'
 const mean=scoreMean(target,keys.length)
 const spoken=rows.map((row,i)=>[names[i]+'.',displayed(row.score)+'점'+(row.gain?'에서 '+displayed(row.goal)+'점으로.':'.'),rowNote(row,byQuestion,filled)].join(' '))
 return <div className="sn-target">
  <button type="button" aria-expanded={open} className="sn-target-top" onClick={()=>{silence();toggle(!open)}}>{title}<i aria-hidden>{open?'−':'＋'}</i></button>
  {open&&<div className="sn-target-body">
   {filled?<p className="sn-small">다른 과목을 그대로 두고 한 과목만 낮아진다고 가정해요. 과목별 40점과 평균 60점 중 먼저 닿는 기준까지 계산했어요. 과목별 여유를 더하면 안 돼요.</p>:<>
     <div className="sn-target-steps">
      <div><i>1</i><span>과목마다 40점까지<b>+{meter(floorGap,byQuestion)}</b></span></div>
      <div><i>2</i><span>이후 평균 60점까지<b>+{meter(extra,byQuestion)}</b></span></div>
     </div>
     {extra>0&&<label>평균을 올리기 쉬운 과목
      <select value={keys.includes(pick)?pick:''} onChange={e=>{silence();choose(e.currentTarget.value)}}>
       <option value="">낮은 점수부터 채우기</option>
       {names.map((name,i)=><option key={keys[i]} value={keys[i]}>{name} 먼저</option>)}
      </select>
     </label>}
     <div className="sn-small">{!extra?'과락을 메우면 평균 기준도 충족해요.':keys.includes(pick)?'선택한 과목을 최대 100점까지 올리고, 부족하면 낮은 과목에서 더 채워요.':'과락부터 메운 뒤 낮게 나온 과목부터 60점까지 필요한 만큼만 올려요.'} 입력한 점수는 그대로 둬요.</div>
    </>}
    <div className="sn-target-out" aria-live="polite" aria-atomic="true">
     {rows.map((row,i)=><div className="sn-target-row" key={keys[i]} data-subject={keys[i]}>
       <b>{names[i]}</b>
       <span className="sn-target-n">{displayed(row.score)}점{row.gain>0&&<strong> → {displayed(row.goal)}점</strong>}</span>
       <div className="sn-bar" aria-hidden>
         <i style={{width:row.score/100+'%'}}/>
         <i className="sn-floor" style={{width:row.toFloor/100+'%'}}/>
         <i className="sn-mean" style={{width:row.toMean/100+'%'}}/>
       </div>
       <div className="sn-small">{rowNote(row,byQuestion,filled)}</div>
     </div>)}
     <p className="sn-target-total">{filled?'현재':'보완 후'} 평균 <b>{mean}점</b><span className="sn-small">합계 {displayed(total)}점{!filled?' → '+displayed(target)+'점':''} · 목표 {displayed(required)}점 이상</span></p>
    </div>
    <ReadButton title="점수 계획 듣기" text={[title,...spoken,(filled?'현재':'보완 후')+' 평균 '+mean+'점. 연습용 계산이에요.'].join('\n')}/>
    <p className="sn-small">{byQuestion?'한 문제 2.5점으로 환산했어요. ':''}연습용 계산이에요. 실제 득점이나 합격을 예측하지 않아요.</p>
    {!filled&&<div className="sn-target-links">
     <b>보완할 과목부터 짧게 연습해요</b>
     {rows.map((row,i)=>{
      if(!row.gain)return null
      const t=recommend(keys[i])
      if(!t)return null
      return <div key={keys[i]}>
       <div className="sn-meta">{names[i]} · {t.missed?'다시 볼 기출':'반복 연습'}</div><b>{t.tag}</b>
       <div className="sn-actions">
        {t.say&&<button type="button" onClick={()=>go('say:'+t.say)}>듣고 말하기</button>}
        <button className="sn-primary" type="button" onClick={()=>go('series:'+t.id)}>기출 풀기 ›</button>
       </div>
      </div>
     })}
    </div>}
  </div>}
 </div>
}
