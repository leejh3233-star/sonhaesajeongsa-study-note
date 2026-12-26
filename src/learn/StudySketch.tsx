import {useState,useRef} from 'react'
import {IdentifyPin,newPins,type PinAttempt} from './IdentifyPin'
import {DayPay} from './DayPay'
import {byId} from '../lib/plain'
import {wordHint} from '../lib/wordSteps'
import {ReadButton,silence} from './Voice'
import {TermSources} from './TermSources'
import {sketchFor} from './sketches'
import {SketchPicture} from './SketchPicture'
import './sketch.css'

// 색과 위치, 문장을 같은 선택에 맞춘다. 답을 가릴 때에는 전환 버튼과 그림 제목도 함께 치운다.
export function StudySketch({id,covered,book=false}:{id:string;covered:boolean;book?:boolean}){
 const deck=sketchFor(id)
 const [choice,select]=useState(id)
 const [locate,set]=useState<PinAttempt|null>(null)
 const round=covered?null:locate
 const area=useRef<HTMLDivElement|null>(null)
 const change=(attempt:PinAttempt|null)=>{
  set(attempt)
  if(attempt)requestAnimationFrame(()=>{
   const e=area.current
   if(!e?.isConnected)return
   e.scrollIntoView({block:'start',behavior:'instant'})
  })
 }
 if(!deck)return null
 const active=covered?id:choice
 const index=deck.frames.findIndex(row=>row[0]===active)
 const [key,,read]=deck.frames[index]
 const name=byId.get(key)!.term
 return <figure className="sn-sketch" data-scene={deck.scene} data-frame={index}>
  {!covered&&!round&&<div className="sn-sketch-intro">
   <b>{deck.title}</b>
   {deck.frames.length>1&&<div role="group" aria-label="그림 바꿔 보기" className="sn-sketch-tabs">
     {deck.frames.map(([code,label])=><button key={code} type="button" aria-pressed={key===code}
      onClick={()=>{silence();select(code)}}>{label}</button>)}
   </div>}
  </div>}
  <div ref={area} role="img" className="sn-sketch-sheet" data-focus={round?round.order[round.turn]+1:undefined}
   aria-label={round?(round.order[round.turn]+1)+'번 위치를 찾아보세요':covered?wordHint(id):name+'. '+read}>
   <SketchPicture scene={deck.scene} index={index}/>
  </div>
  {!round&&!!deck.legend?.length&&<ol className="sn-sketch-key" aria-label="그림 번호">
    {deck.legend.map((t,i)=><li key={t}><span aria-hidden="true">{i+1}</span>{t}</li>)}
  </ol>}
  {round&&<IdentifyPin labels={deck.legend} round={round} change={change}/>}
  {!covered&&!round&&<figcaption aria-live="polite">
    <strong>{choice===id?'':'비교 · '}{name}</strong>
    <p>{read}</p>
    <ReadButton key={key} title="그림 설명 듣기" text={[deck.title,name,deck.legend?.map((s,i)=>(i+1)+'번 '+s).join('. '),read].filter(Boolean).join('\n')}/>
    <button type="button" className="sn-pin-start" onClick={()=>{silence();change(newPins(deck.legend.length))}}>이름 가리고 번호 맞히기</button>
    {deck.scene==='absence'&&<DayPay key={choice} auto={index===1}/>}
    {(book||choice!==id)&&<TermSources id={choice} key={choice}/>}
    {choice!==id&&<>
      <button type="button" className="sn-sketch-back" onClick={()=>{silence();select(id)}}>처음 그림으로</button>
    </>}
  </figcaption>}
 </figure>
}
