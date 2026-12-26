import {useState} from 'react'
import {digits} from '../lib/money'
import {StudyGraphic} from './StudyGraphic'
import {Choose,Explain} from './LabTools'
import {ink,blue,hot,aqua,steel} from './LessonDiagram'

export type AmountSequence=(step:number)=>number[]
type Moment=readonly [pick:string,formula:string,why:string]

// 같은 예에서는 선택이 바뀌어도 눈금과 0의 위치를 유지한다. 수입과 손실은 반대 방향이다.
export function numberStory(measure:AmountSequence,question:string,labels:string[]|string[][],moments:readonly Moment[],unit='원'){
 const matrix=moments.map((_,n)=>measure(n))
 const axes=Array.isArray(labels[0])?labels as string[][]:moments.map(()=>labels as string[])
 const positive=Math.max(0,...matrix.flat()),negative=Math.max(0,...matrix.flat().map(x=>-x))
 const scale=284/Math.max(positive+negative,1)
 const origin=18+negative*scale
 return function NumberStory(){
  const [at,set]=useState(0)
  const values=matrix[at],names=axes[at]
  const lines=values.map((amount,i)=>names[i]+' '+(amount<0?'−':'')+digits(Math.abs(amount))+unit)
  const [choice,formula,reason]=moments[at]
  return <>
   <figcaption>{question}</figcaption>
   <Choose label={question} list={moments.map(v=>v[0])} at={at} set={set}/>
   <StudyGraphic role="img" aria-label={lines.join('. ')} viewBox={'0 0 320 '+(names.length*56+13)}>
    {values.map((amount,i)=>{
     const x=origin+amount*scale
     const color=amount<0?hot:i===values.length-1?aqua:blue
     return <g transform={'translate(0 '+(i*56+4)+')'} key={i} fill={ink} fontSize="18" fontWeight="800">
      <text x="13" y="23">{names[i]}</text>
      <text x="307" y="23" fill={color} textAnchor="end">{lines[i].slice(names[i].length+1)}</text>
      <rect x="14" width="292" height="13" y="32" fill={steel} rx="6"/>
      {amount!==0&&<rect x={Math.min(x,origin)} y="32" width={Math.abs(amount)*scale} height="13" rx="4" fill={color}/>}
      <path d={'M'+origin+' 28v21'} strokeWidth="2" stroke={ink}/>
     </g>
    })}
   </StudyGraphic>
   <p data-money="true">{formula}</p>
   <Explain title={lines[lines.length-1]} lead={question+' '+choice+'. '+lines.slice(0,-1).join('. ')+'. '+formula} result={reason}/>
  </>
 }
}
