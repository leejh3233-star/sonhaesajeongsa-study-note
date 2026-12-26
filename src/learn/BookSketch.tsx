import {useState} from 'react'
import {diagrams} from './sketches'
import {wordStep} from '../lib/wordSteps'
import {StudySketch} from './StudySketch'

const attached:Record<string,Map<string,{key:string;title:string}>>={}
for(const diagram of diagrams)for(const [key] of diagram.frames){
 const unit=wordStep(key)?.[0]
 if(!unit)continue
 const list=attached[unit]??=new Map()
 if(!list.has(diagram.scene))list.set(diagram.scene,{key,title:diagram.title})
}
function Panel({title,id}:{title:string;id:string}){
 const [open,expand]=useState(false)
 return <details className="sn-book-sketch" data-diagram={id} onToggle={e=>expand(e.currentTarget.open)}>
   <summary>그림 비교 · {title}</summary>
   {open&&<StudySketch key={id} id={id} covered={false} book/>}
 </details>
}
export function BookSketch({unit}:{unit:string}){
 const list=attached[unit]
 return list?<>{Array.from(list.values(),item=><Panel key={item.key} id={item.key} title={item.title}/>)}</>:null
}
