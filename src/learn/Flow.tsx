import {SourceClue} from './SourceClue'
import {useState, type ReactNode} from 'react'
import shortText from './flows.json'
import {type Unit,sources,units,worked} from './library'
import {PaperSources} from './PaperSources'
import {ReadButton} from './Voice'
import {Picture,SymbolArt} from './Picture'
import {moneyWords} from '../components/moneyWords'
import './reader.css'

export const flows:Record<string,string[]>=shortText
const sceneId=new Set(['M1','M2','M3','M4','M5','M6','M7','M8','M9','M10','E1','E2','E3','E4','E5','E6','E7','E8','V9','V4','V8','F6','F7','W10','R1','S6','S1','S2','S3','S4','S5'])
const comparisons=new Set(['B2','B3','B9','C1','R1','R4','R10','M2','M4','M7','M10','W2','W7','W9','V1','V4','V5','V9','D4','A8','K8','K11','K12','F6','S6'])
const plates:Record<string,string[]>={
 M2:['H. V. Carter · Gray’s Anatomy, 도판 347','https://commons.wikimedia.org/wiki/File:Gray347.png','오른쪽 무릎을 앞에서 본 모습이에요. 안쪽 구조가 보이도록 슬개골을 제거한 그림이에요.'],
 M3:['Mikael Häggström · Human skeleton front','https://commons.wikimedia.org/wiki/File:Human_skeleton_front_-_no_labels.svg','앞에서 본 뼈대예요. 화면 왼쪽이 인체의 오른쪽이에요.']
}
export function UnitSources({unit,question}:{unit:Unit;question?:string}){
 const plate=plates[unit.id]
 const cited=question&&worked[question]?.[9]
 return <details className="sn-source"><summary>근거와 적용 범위</summary>
  <div className="sn-small">{unit.id.startsWith('M')?'시험용 개념과 모식도예요. 실제 진단과 치료는 의료진의 평가가 필요해요.':
   unit.id.startsWith('E')?'원리를 보여 주는 모식도예요. 구조와 정비 기준은 차종별 제작사 자료를 확인하세요.':
   unit.id.startsWith('K')?'회계원리 연습용으로 조건을 줄인 예시예요. 시험에 명시된 회계기준과 시점을 적용하세요.':
   '단원의 원리를 설명하는 예시예요. 기출에는 해당 회차의 법령, 약관과 문제의 조건을 적용하세요.'}</div>
  {cited&&<><b>문항의 근거</b><PaperSources id={question} codes={cited}/><b>단원 참고 자료</b></>}
  {sources[unit.source]?.map(([title,href])=><a key={href} href={href} target="_blank" rel="noopener noreferrer">{title} ↗<SourceClue url={href}/></a>)}
  {plate&&<a href={plate[1]} target="_blank" rel="noopener noreferrer">그림 · {plate[0]} (퍼블릭 도메인) ↗</a>}
 </details>
}
export function FlowRow({rows,label,active,select,parallel=false,illustrate=true}:{rows:{icon:string;caption:string;title:string}[];label:string;active?:number;select?:(i:number)=>void;parallel?:boolean;illustrate?:boolean}){
 return <div aria-label={label} role="group" className={'sn-ribbon'+(parallel?' sn-compare':'')}>
   {rows.map(({title,icon,caption},i)=>{
    const content=<>{illustrate&&<SymbolArt name={icon}/>}<b>{title}</b>{caption&&<span>{moneyWords(caption)}</span>}</>
    return select?<button type="button" key={i} className="sn-cell" data-i={i+1} onClick={()=>select(i)} aria-pressed={active===i}>{content}</button>:<div className="sn-cell" key={i}>{content}</div>
   })}
 </div>
}
export function flowRows(unit:Unit){
 return unit.steps.map(({label},i)=>{
  const raw=flows[unit.id][i],cut=raw.indexOf(' ')
  return {icon:raw.slice(0,cut),title:label,caption:raw.slice(cut+1)}
 })
}
export function UnitFigure({unit,index,select,compact=false,onFinish}:{unit:Unit;index:number;select:(i:number)=>void;compact?:boolean;onFinish?:()=>void}){
 const picture=sceneId.has(unit.id)
 const step=unit.steps[index]
 const visual=unit.id==='S5'?'ship':unit.visual
 const [full,expand]=useState(false)
 return <div className={'sn-figure'+(compact?' sn-compact':'')} data-unit={unit.id}>
  {picture&&<div className="sn-art"><Picture kind={visual} active={index} id={unit.id}/>
    {plates[unit.id]&&<div className="sn-note">{plates[unit.id][2]}</div>}
    {unit.id==='M8'&&<div className="sn-note">오른쪽 심장 → 폐 → 왼쪽 심장 → 온몸</div>}
    {unit.id==='E6'&&<div className="sn-note">위 화살표는 구동, 아래 화살표는 회생제동이에요.</div>}
    {unit.id==='E1'&&<div className="sn-note">흡입 ↓　압축 ↑　팽창 ↓　배기 ↑</div>}
  </div>}
  <FlowRow rows={flowRows(unit)} label={unit.title+' 핵심 세 가지'} active={index} parallel={comparisons.has(unit.id)} illustrate={!picture} select={i=>{expand(false);select(i)}}/>
  <div className="sn-reading" aria-live="polite">
   {(full?unit.steps:[step]).map(({label,body},i)=><div key={label}><b>{(full?i:index)+1}　{label}</b><p>{moneyWords(body)}</p></div>)}
  </div>
  <ReadButton title={full?'세 부분 듣기':'이 부분 듣기'} text={(full?unit.steps:[step]).map(v=>v.label+'. '+v.body).join('\n')}/>
  <div className="sn-readtools">
   <button type="button" onClick={()=>expand(!full)} aria-expanded={full}>{full?'한 부분씩 보기':'세 부분 함께 보기'}</button>
   {!full&&(index<2?<button type="button" onClick={()=>select(index+1)}>다음 · {unit.steps[index+1].label} ›</button>:onFinish?<button type="button" onClick={onFinish}>직접 풀기 ›</button>:<button type="button" onClick={()=>select(0)}>처음으로 ↺</button>)}
  </div>
 </div>
}
function QuickFigure({unit,children}:{unit:Unit;children?:ReactNode}){
 const [index,change]=useState(0)
 const [open,toggle]=useState(false)
 return <div className="sn-quick">
  {!open&&<FlowRow rows={flowRows(unit)} label="관련 개념의 흐름" parallel={comparisons.has(unit.id)} select={i=>{toggle(true);change(i)}}/>}
  <button className="sn-link" type="button" aria-expanded={open} onClick={()=>toggle(!open)}>{open?'그림 닫기':'그림으로 보기'} · {unit.title} {open?'⌃':'⌄'}</button>
  {open&&<><UnitFigure compact unit={unit} index={index} select={change}/><UnitSources unit={unit}/>{children}</>}
 </div>
}
export function QuickLook({id,children}:{id?:string;children?:ReactNode}){
 const unit=id?units[id]:undefined
 return unit?<QuickFigure key={unit.id} unit={unit}>{children}</QuickFigure>:null
}
