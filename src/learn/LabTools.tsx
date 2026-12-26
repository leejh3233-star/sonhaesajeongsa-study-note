import {moneyWords} from '../components/moneyWords'
import {StudyGraphic} from './StudyGraphic'
import {useState,type ComponentType,type ReactNode} from 'react'
import {readWon,won} from '../lib/money'
import {units} from './library'
import {UnitSources} from './Flow'
import {ReadButton,silence} from './Voice'

/** 구체적인 조건을 바꿔 보는 개념 연습. 시험지의 수치·채점과 분리한다. */
export type LabSet=Record<string,[summary:string,component:ComponentType,questions:string[],basis:string]>
export function TryLab({unit,id,group,scene=unit}:{unit:string;id?:string;group:LabSet;scene?:string}){
 const [open,show]=useState(false)
 const info=group[scene]
 if(!info||!units[unit]||id&&!info[2].includes(id))return null
 const [title,Example,,basis]=info
 return <details className="sn-source sn-try" onToggle={e=>show(e.currentTarget.open)}>
   <summary>그림 연습 · {title}</summary>
   {open&&<figure data-lab={scene} className="sn-vis">
     <div className="sn-meta">{basis}</div>
     <Example/>
     <UnitSources unit={units[unit]} question={id}/>
   </figure>}
 </details>
}
export function Choose({label,list,at,set}:{label:string;list:string[];at:number;set:(i:number)=>void}){
 return <div className="sn-switch" role="group" aria-label={label}>{list.map((v,i)=>
   <button type="button" key={v} data-money={/\d[\d,]*(?:\s*[억만천])?\s*원/.test(v)||undefined} onClick={()=>{if(at!==i){silence();set(i)}}} aria-pressed={at===i}>{v}</button>
 )}</div>
}
export function Explain({title,result,lead='',children}:{title:string;result:string;lead?:string;children?:ReactNode}){
 return <>
  <div className="sn-signal" aria-live="polite" aria-atomic="true"><b>{moneyWords(title)}</b><p>{moneyWords(result)}</p></div>
  {children}
  <ReadButton text={[lead,title,result].filter(Boolean).join('. ')}/>
 </>
}
export {won}

// 길이에 비례하는 막대와 숫자를 한 쌍으로 둔다. 빈칸은 아직 채우지 않은 범위.
export function Bars({values,max,unit='원'}:{values:[string,number,string?][];max?:number;unit?:string}){
 const upper=Math.max(1,...values.map(v=>Math.abs(v[1])),max||0)
 const format=(n:number)=>unit==='만 원'?readWon(n*10000):n.toLocaleString('ko-KR')+unit
 const notes=values.map(([label,value])=>label+' '+format(value))
 return <StudyGraphic viewBox={'0 0 320 '+(values.length*58+15)} role="img" aria-label={notes.join(', ')}>
   {values.map(([label,value,color],i)=><g key={i} transform={'translate(12 '+(i*58+7)+')'}>
    <text x="0" y="23" fontSize="19" fontWeight={750} fill="#193452">{label}</text>
    <text x="296" y="23" textAnchor="end" fontSize="19" fontWeight={760} fill="#193452">{format(value)}</text>
    <rect y="32" width="296" height="17" rx="6" fill="#d9e3f3"/>
    {value!==0&&<rect y="32" width={296*Math.abs(value)/upper} height="17" rx="5" fill={color||['#294eaa','#b65418','#05735a','#583496'][i%4]}/>}
   </g>)}
 </StudyGraphic>
}
