import {StudyGraphic} from '../StudyGraphic'
import {useState} from 'react'
import {ReadButton,silence} from '../Voice'
import {byChapter,decks,relatedPlate,type Deck} from './decks'
import {plates} from './pictures'
import './atlas.css'

const codes='ABCDEFGH'
const names=['에이','비','씨','디','이','에프','지','에이치']
function drawingRef(n:number){
 return n===0?'https://commons.wikimedia.org/wiki/File:Human_skeleton_front_-_no_labels.svg':
  'https://commons.wikimedia.org/wiki/File:Gray'+(n===1086?'1086-liver.PNG':n+'.png')
}
function MapPoint({deck,index,zoom,read,choose}:{deck:Deck;index:number;zoom:boolean;read:boolean;choose:(i:number)=>void}){
 const [uri,w,h]=plates[deck.plate]
 const [x,y,name]=deck.points[index]
 const [left,top,width,height]=deck.crop
 const k=Math.min(320/width,378/height)
 const factor=zoom?k*1.75:k
 const board=Math.max(201,Math.min(378,Math.ceil(height*k)))+24
 const ox=zoom?170-x*factor:170-(left+width/2)*factor
 const oy=zoom?board/2-y*factor:board/2-(top+height/2)*factor
 const u=x*factor+ox,v=y*factor+oy
 const a=u<164?294:46
 const b=Math.max(31,Math.min(board-31,v<board/2?v+58:v-58))
 const dots=deck.points.map(([ax,ay],idx)=>({idx,x:ax*factor+ox,y:ay*factor+oy}))
 const targets=!zoom&&<g aria-hidden="true">
   {dots.filter(d=>d.idx!==index).map(d=><circle key={d.idx} cx={d.x} cy={d.y} r="5.5" stroke="#fff" strokeWidth="2" fill="#1762be"/>)}
   <rect x="0" y="0" width="340" height={board} fill="transparent" className="sn-atlas-taps" onClick={e=>{
    const rect=e.currentTarget.getBoundingClientRect()
    const tx=(e.clientX-rect.x)*340/rect.width,ty=(e.clientY-rect.y)*board/rect.height
    const distance=(d:typeof dots[number])=>Math.hypot(d.x-tx,d.y-ty)
    const nearest=dots.reduce((best,d)=>distance(d)<distance(best)?d:best)
    if(distance(nearest)<=28&&index!==nearest.idx)choose(nearest.idx)
   }}/>
  </g>
 return <StudyGraphic touchLayer={targets} className="sn-plate-focus" role="img" aria-label={deck.title+' · '+codes[index]+(read?' '+name:' 위치를 짚은 점')} viewBox={'0 0 340 '+board}>
  <rect width="340" height={board} fill="white"/>
  <image href={uri} x={ox} y={oy} width={w*factor} height={h*factor} preserveAspectRatio="xMidYMid meet"/>
  <path d={'M'+u+' '+v+'L'+a+' '+b} stroke="white" strokeOpacity=".9" strokeWidth="5" fill="none"/>
  <path d={'M'+u+' '+v+'L'+a+' '+b} stroke="#2346a2" strokeWidth="2" fill="none"/>
  <circle cx={u} cy={v} r="10" fill="none" stroke="#fff" strokeWidth="4"/>
  <circle cx={u} cy={v} r="10" fill="none" stroke="#1944c6" strokeWidth="2"/>
  <circle cx={u} cy={v} r="4" stroke="#fff" strokeWidth="1.5" fill="#ab3109"/>
  <circle cx={a} cy={b} r="21" fill="#193d96" stroke="white" strokeWidth="3"/>
  <text x={a} y={b+8.2} fontSize="25" textAnchor="middle" fill="white" fontWeight="800">{codes[index]}</text>
 </StudyGraphic>
}
function Diagram({deck}:{deck:Deck}){
 const [index,focus]=useState(0)
 const [hide,conceal]=useState(false)
 const [shown,reveal]=useState(false)
 const [zoom,setZoom]=useState(false)
 const n=deck.points.length
 const [, ,answer,meaning]=deck.points[index]
 const read=!hide||shown
 const next=(x:number)=>{silence();focus((x+n)%n);reveal(false)}
 const question=deck.title+' 그림. '+names[index]+' 지점의 이름과 역할을 말해 보세요.'
 return <figure className="sn-vis sn-atlas-figure" data-plate={deck.plate}>
  <figcaption>{deck.title} · {index+1} / {n}</figcaption>
  <p className="sn-small">{deck.orient}</p>
  <MapPoint deck={deck} index={index} zoom={zoom} read={read} choose={next}/>
  <p className="sn-small">{zoom?'아래 글자를 누르면 그 지점을 확대해요.':'그림의 파란 점이나 아래 글자를 눌러 위치를 바꿔요.'}</p>
  <div className="sn-switch">
    <button type="button" aria-pressed={zoom} onClick={()=>setZoom(!zoom)}>{zoom?'전체 보기':'위치 확대'}</button>
    <button type="button" aria-pressed={hide} onClick={()=>{silence();conceal(!hide);reveal(false)}}>{hide?'이름 켜기':'가리고 말하기'}</button>
  </div>
  <div role="group" className="sn-marks" aria-label="해부 그림 위치">
   {deck.points.map(([, ,name],i)=><button type="button" key={name} onClick={()=>next(i)} aria-pressed={index===i}
    aria-label={codes[i]+' 지점'+(hide?'':' · '+name)}>{codes[i]}</button>)}
  </div>
  <div className="sn-signal" aria-live="polite" aria-atomic="true">
   {read?<><b>{codes[index]} · {answer}</b><p>{meaning}</p></>:<><b>{codes[index]} · 점이 찍힌 곳은 어디일까요?</b>
    <p>이름을 말하고 주변 구조와 어떻게 연결되는지 덧붙여 보세요.</p>
    <div className="sn-switch"><button type="button" onClick={()=>reveal(true)}>이름과 설명 확인</button></div></>}
  </div>
  <div className="sn-switch">
    <button type="button" onClick={()=>next(index-1)}>‹ 이전 위치</button>
    <button type="button" onClick={()=>next(index+1)}>{index+1===n?'처음으로 ↺':'다음 위치 ›'}</button>
  </div>
  <ReadButton title={read?'이 위치 듣기':'질문 듣기'} text={read?names[index]+' 지점, '+answer+'. '+meaning:question}/>
  <div className="sn-small">알파벳은 이 그림의 연습용 표시예요. 시험지에는 다른 방향과 번호가 쓰일 수 있어요.</div>
  <a className="sn-small" href={drawingRef(deck.plate)} target="_blank" rel="noopener noreferrer">
    {deck.plate?'Gray’s Anatomy · 도판 '+deck.plate:'Mikael Häggström · 앞에서 본 뼈대'} · 퍼블릭 도메인 ↗
  </a>
 </figure>
}
export function Atlas({unit,id}:{unit:string;id?:string}){
 const [open,toggle]=useState(false)
 const [active,select]=useState(0)
 const tiles=byChapter[unit]
 const q=id?.split('-').slice(-2).join('-')
 const key=q?relatedPlate[q]:undefined
 if(!tiles||id&&(!id.startsWith('신체-의학이론-')||!key||!tiles.includes(key)))return null
 const order=key?[key,...tiles.filter(v=>v!==key)]:tiles
 const current=decks[order[active]||order[0]]
 return <details className="sn-source sn-atlas" onToggle={e=>toggle(e.currentTarget.open)}>
   <summary>인체 그림에서 찾기 · {decks[order[0]].title}{order.length>1?' 외 '+(order.length-1)+'개':''}</summary>
   {open&&<>
    {order.length>1&&<div className="sn-switch" role="group" aria-label="해부 그림 고르기">
      {order.map((v,i)=><button type="button" key={v} aria-pressed={i===active} onClick={()=>select(i)}>{decks[v].title}</button>)}
    </div>}
    <Diagram key={current.title} deck={current}/>
   </>}
 </details>
}
