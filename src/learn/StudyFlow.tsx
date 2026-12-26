import {ReviewPanel} from './ReviewPanel'
import {BookSketch} from './BookSketch'
import {UnitWords} from './UnitWords'
import {PaperSources} from './PaperSources'
import {Changes} from './Changes'
import {ReadButton} from './Voice'
import {priceQuestions} from './vehicleCases'
import {useState} from 'react'
import {worked,units} from './library'
import {FlowRow,UnitFigure,UnitSources,flowRows} from './Flow'
import {Revision} from './EssayCoach'
import {paperPoint,promptFor} from './pocketData'
import {useReader} from './nav'
import {moneyText} from '../lib/money'
import {relatedMath} from './maths'
import {MathLink} from './MathCoach'
import {PricePicture,TurnPicture} from './VehiclePictures'
import {Atlas} from './atlas/Atlas'
import {Exercise} from './Exercise'
import {LawLab} from './LawLab'
import {SharePicture,EqualPicture,ComparePicture} from './SharePicture'
import {shareCases,evenCases} from './shares'
import {RiskPractice} from './RiskPractice'

export function StudyFlow({id}:{id:string}){
 const row=worked[id],unit=units[row?.[0]]
 if(!row?.[5]||!unit)return null
 const icons=flowRows(unit)
 return <div className="sn-path">
   <div className="sn-meta">{row[8]}</div>
   <FlowRow rows={row[5].split('>').map((title,i)=>({title:moneyText(title),icon:icons[i].icon,caption:''}))} label="이 문제의 핵심 세 가지"/>
 </div>
}
export function MorePractice({id,stage}:{id:string;stage:1|2}){
 const {go}=useReader()
 const [index,move]=useState(0)
 const [open,show]=useState(false)
 const row=worked[id],unit=units[row?.[0]]
 if(!unit)return null
 const math=relatedMath(unit.id)
 const key=paperPoint(id),point=promptFor(key)
 return <div className="sn-quick">
  <Atlas key={'atlas'+id} unit={unit.id} id={id}/>
  <Exercise unit={unit.id} id={id}/>
  <LawLab key={'law'+id} unit={unit.id} id={id}/>
  {shareCases[id]&&<details className="sn-source"><summary>그림 계산 · 보험사별로 나눠 보기</summary><SharePicture id={id} key={id}/></details>}
  {evenCases[id]&&<EqualPicture key={id} id={id}/>}
  {id==='38-손해사정이론-29'&&<ComparePicture/>}
  {id==='46-손해사정이론-19'&&<RiskPractice/>}
  {priceQuestions.includes(id)&&
    <details className="sn-source sn-draw"><summary>그림 계산 · 수리비가 정확히 20%라면?</summary><PricePicture key={id} paper={id.endsWith('-42-2')}/></details>}
  {(id==='차량-대물·차량-47-6'||id==='차량-대물·차량-49-3')&&<TurnPicture key={id} shared={id.endsWith('-49-3')}/>}
  {row[10]&&<div className="sn-change" role="note"><b>{unit.id.startsWith('M')?'문제와 참고 기준을 구분해요':'이 풀이의 전제와 적용 기준'}</b>
    <p>{moneyText(row[10])}</p>
    <ReadButton title="적용 기준 듣기" text={row[10]}/>
  </div>}
  <Changes question={id}/>
  {stage===2&&row[6]&&<details className="sn-editline" open><summary>첨삭 예시 · 한 문장 고치기</summary>
    <Revision rough={row[6]} reason={row[11]} polished={row[7]}/>
  </details>}
  <UnitWords key={"vocab"+id} unit={unit}/>
  <BookSketch unit={unit.id}/>
  {point&&<button type="button" className="sn-pocket-slim" onClick={()=>go('say:'+key)}>
    <span>{point.issue?'같은 쟁점':'같은 단원'} · {point.years.length}/13회<br/>핵심 듣고 말하기</span><i>›</i>
  </button>}
  {row[9]&&<details className="sn-source sn-origin"><summary>이 문항의 근거 보기</summary>
    <PaperSources id={id} codes={row[9]}/>
  </details>}
  <ReviewPanel key={id} unit={unit.id} id={id}/>
  <details className="sn-source" onToggle={e=>show(e.currentTarget.open)}><summary>관련 개념 그림 · {unit.title}</summary>
    {open&&<><UnitFigure compact unit={unit} index={index} select={move}/>
      <UnitSources unit={unit}/>
      {math&&<MathLink topic={math}/>}
      <button type="button" className="sn-link" onClick={()=>go('read:'+unit.id)}>이론서에서 단원 연습 ›</button>
    </>}
  </details>
 </div>
}
