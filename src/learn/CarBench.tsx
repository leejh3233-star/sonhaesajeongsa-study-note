import {useState} from 'react'
import {cutaways,positions,references,type MapKey} from './vehicleParts'
import {isBoolean,usePersistentState} from '../persist'
import {ReadButton} from './Voice'
import './carBench.css'

// 같은 좌표계에 번호 버튼과 선을 둬서 화면 크기가 바뀌어도 각 부품의 끝에 닿는다.
const ink='#233b59',metal='#b0c5d3',dark='#576c87',silver='#e1eaf1',sun='#ffc265',coral='#e96949',teal='#40b4aa',ice='#9edfe8'
function Engine(){
 return <>
  <path fill={metal} d="M84 88H277V210H244V114H116V210H84Z"/>
  <path fill={silver} d="M89 35H270V97H245L215 83H144L115 97H89Z"/>
  <path fill="#fff3cd" d="M116 97L144 83H215L244 97V134H116Z"/>
  <path fill={dark} d="M172 25h16v57h-16z"/>
  <path fill="#fff" d="M170 36h20v19h-20z"/>
  <path d="M168 57h24v12h-24z" fill={metal}/>
  <path d="M172 72h16m-16 5h16m-16 5h16m-8 1v8m-9-8v12h6" strokeWidth="2.3"/>
  <path fill={sun} d="M187 89l-1 12 11-4-14 16 1-10-11 4z" stroke="#ab531e" strokeWidth="1.4"/>
  <g transform="rotate(-48 121 87)">
   <path d="M111 19h20v56h-20z" fill={teal}/><path d="M114 75h14v14h-14z" fill={dark}/>
   <path d="M108 31h26v9h-26zM108 54h26v9h-26z" fill={silver}/>
   <path d="M121 94l-13 24m13-24 12 26m-12-26v26" stroke="#068b92" strokeDasharray="2 5" strokeWidth="3"/>
  </g>
  <path d="M99 121v77M262 121v77" stroke="#627e99" strokeDasharray="3 6"/>
  <path fill={metal} d="M168 175h23v49h-23z"/>
  <path fill={silver} d="M118 134h124v52l-26 9h-18a20 20 0 0 0-36 0h-19l-25-9z"/>
  <path d="M117 141h126v5H117zm0 11h126v5H117z" fill={coral}/>
  <circle cx="180" cy="177" r="13" fill={metal}/><circle cx="180" cy="177" r="6" fill={dark}/>
  <path d="M137 105v20m-6-7 6 7 6-7m76-13v20m-6-7 6 7 6-7" stroke="#bc4c24" strokeWidth="3"/>
 </>
}
function Cooling(){
 return <>
  <path fill={metal} d="M24 64h89v114H24z"/><path fill={silver} d="M22 63h93v21H22z"/>
  <path fill={dark} d="M35 96h65v38H35z"/><path d="M48 103v25m19-25v25m19-25v25" stroke={silver} strokeWidth="8"/>
  <path fill={teal} d="M39 144h59v23H39z"/>
  <path d="M110 66H247Q258 66 258 78v17" stroke="#cc4724" strokeWidth="12"/>
  <path d="M258 138v17q0 11-11 11H112" stroke="#2164a4" strokeWidth="12"/>
  <path stroke="white" strokeWidth="3" d="M211 61l7 5-7 5M227 161l-7 5 7 5m-77-10-7 5 7 5"/>
  <rect x="244" y="78" width="72" height="85" rx="4" fill={ice}/>
  <path d="M240 75H320v12H240zm0 78H320v12H240z" fill={dark}/>
  {Array.from({length:8},(_,i)=><path key={i} d={'M'+(252+i*8)+' 88v63'} stroke="#19658a" strokeWidth="2"/>)}
  <path d="M328 107h24m-19-5-5 5 5 5m-5 14h24m-19-5-5 5 5 5m-5 14h24m-19-5-5 5 5 5" stroke="#34637c" strokeWidth="2.5"/>
  <circle cx="172" cy="66" r="21" fill={sun}/>
  <path d="M160 51v29m24-29v29m-24-23 13 6-8 5 19 5" strokeWidth="2.7"/>
  <circle cx="179" cy="166" r="23" fill={silver}/>
  {[0,60,120,180,240,300].map(a=><path key={a} d="M179 166q15 2 13 13q-12 0-13-13" transform={'rotate('+a+' 179 166)'} fill={teal} strokeWidth="1.5"/>)}
  <circle cx="179" cy="166" r="5" fill={dark}/>
 </>
}
function Wheel(){
 return <>
  <path d="M24 23H290" stroke={dark} strokeWidth="10"/>
  <path fill={metal} d="M147 23h20v66h-20z"/>
  <path fill={dark} d="M140 53h34v68h-34z"/>
  <path fill={silver} d="M125 18h65v13h-65zm0 65h65v10h-65z"/>
  <path d="M131 33q-9 3-3 7l57 7q8 4-3 7l-54 6q-9 4 3 7l54 7q9 4-4 8" stroke="#018182" strokeWidth="6"/>
  <path d="M174 138l82 47h53m-152-50-39 43H78" stroke={dark} strokeWidth="16"/>
  <circle cx="175" cy="148" r="69" fill={metal}/><circle cx="175" cy="148" r="57" fill={silver}/>
  {Array.from({length:12},(_,i)=><circle key={i} cx="175" cy="99" r="3.2" transform={'rotate('+i*30+' 175 148)'} fill={dark} stroke="none"/>)}
  <circle cx="175" cy="148" r="36" fill={dark}/><circle cx="175" cy="148" r="17" fill={silver}/>
  {[0,72,144,216,288].map(a=><circle key={a} cx="175" cy="122" r="4" transform={'rotate('+a+' 175 148)'} fill="#fff" strokeWidth="1.3"/>)}
  <path fill={coral} d="M215 91Q259 98 255 154L248 176L225 171Q212 160 216 149L211 128Q197 117 215 91Z"/>
  <path stroke="#fff4d9" strokeWidth="5" d="M226 113q14 13 11 40"/>
  <path d="M130 152Q93 154 87 123T65 94H47" stroke={ink} strokeWidth="6"/>
  <path fill={sun} d="M114 143h24v17h-24z"/>
 </>
}
function Drive(){
 return <>
  <path d="M21 99Q21 69 53 66L109 57H287Q320 60 334 74V159Q311 172 283 172H106L46 164Q21 161 21 130Z" fill={silver}/>
  {[67,267].map(x=><g key={x}><rect x={x} y="48" width="49" height="20" rx="6" fill={dark}/><rect x={x} y="161" width="49" height="20" rx="6" fill={dark}/></g>)}
  <path d="M88 69v90m204-90v90" stroke={dark} strokeWidth="6"/>
  <path d="M324 93H215M151 112H99v32" stroke={coral} strokeWidth="8"/>
  <rect x="311" y="84" width="20" height="20" rx="5" fill={ink}/>
  <path d="M309 94h24" stroke="#fff" strokeDasharray="1 6" strokeWidth="4"/>
  <rect x="241" y="76" width="43" height="40" rx="6" fill={sun}/>
  <path d="M249 90q4-8 10 0t10 0m-20 11h25" strokeWidth="2"/>
  <rect x="135" y="74" width="95" height="78" rx="6" fill={teal}/>
  {Array.from({length:12},(_,i)=><rect key={i} x={142+21*(i%4)} y={81+22*Math.floor(i/4)} width="17" height="18" rx="2" fill={ice} strokeWidth="1.4"/>)}
  <rect x="71" y="75" width="48" height="42" rx="4" fill="#8da5de"/>
  <path d="M78 88h32m-30 13q4-8 11 0t11 0" strokeWidth="2"/>
  <rect x="53" y="129" width="70" height="25" rx="9" fill={dark}/>
  <path d="M63 134v14m9-14v14m9-14v14" stroke={silver}/>
 </>
}
function Panel(){
 return <>
  <path d="M13 190h331" stroke={metal} strokeWidth="4"/>
  <path fill="#9ecddd" d="M24 148L35 122Q43 111 112 105L152 68Q162 57 193 57H230Q244 57 262 73L297 103L326 110Q337 113 337 151L327 162H24Z"/>
  <path fill={dark} d="M128 104L168 69H197V104ZM204 69H232L275 104H204Z"/>
  <path d="M199 106v52m-68-53 2 53m149-53-14 20M184 115h-11m61 0h-11" strokeWidth="2.5"/>
  <path fill={teal} d="M54 115L128 106L131 157H120Q111 123 80 123L65 125L46 136H35L40 122Z"/>
  <path fill={sun} d="M29 132l10-12 28-3-12 15Z"/>
  <path fill={coral} d="M122 151h116v12H122Z"/>
  <path d="M132 157h90" stroke="#fff" strokeWidth="2.5" strokeDasharray="5 4"/>
  {[83,270].map(cx=><g key={cx}><circle cx={cx} cy="159" r="35" fill={ink}/><circle cx={cx} cy="159" r="22" fill={silver}/><circle cx={cx} cy="159" r="9" fill={dark}/></g>)}
  <rect x="316" y="121" width="19" height="18" fill={coral} rx="4"/>
 </>
}
const scenes={fuel:Engine,cool:Cooling,corner:Wheel,power:Drive,outside:Panel}
const keys=Object.keys(scenes) as MapKey[]
function Explore({unit,initial}:{unit:string;initial:[MapKey,number]}){
 const [where,move]=usePersistentState<[MapKey,number]>('read:map-part:'+unit,initial,
  (v):v is [MapKey,number]=>Array.isArray(v)&&v.length===2&&keys.includes(v[0])&&[0,1,2].includes(v[1]))
 const [name,selected]=where
 const scene=cutaways[name],Art=scenes[name],part=scene.parts[selected]
 const say=[scene.name,part.name,'위치',part.at,'역할',part.does,'이상 신호 예시',part.sign].join('. ')
 return <div className="vb-open" data-section={name}>
  <label>그림 바꾸기
   <select onChange={e=>move([e.currentTarget.value as MapKey,0])} value={name}>
    {keys.map(k=><option key={k} value={k}>{cutaways[k].name}</option>)}
   </select>
  </label>
  <div className="vb-picture">
   <svg viewBox="0 0 360 234" role="img" aria-label={scene.name+' · '+part.name+' · '+part.at}>
    <g stroke={ink} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none"><Art/></g>
    {scene.parts.map(({pin,point},i)=><g key={i}>
     <line x1={pin[0]} y1={pin[1]} x2={point[0]} y2={point[1]} stroke="#fff" strokeWidth="6"/>
     <line x1={pin[0]} y1={pin[1]} x2={point[0]} y2={point[1]} stroke={selected===i?'#5031b4':ink} strokeWidth={selected===i?3.5:2.3}/>
     {selected===i&&<circle cx={point[0]} cy={point[1]} r="16" fill="#5031b41f" stroke="#5031b4" strokeWidth="3"/>}
     <circle cx={point[0]} cy={point[1]} r="5" fill={selected===i?'#5031b4':ink} stroke="white" strokeWidth="2.5"/>
    </g>)}
   </svg>
   {scene.parts.map(({name:label,pin},i)=><button type="button" key={i} aria-pressed={i===selected}
     aria-label={(i+1)+'번 '+label} onClick={()=>move([name,i])}
     style={{left:pin[0]*100/360+'%',top:pin[1]*100/234+'%'}}><span>{i+1}</span></button>)}
  </div>
  <div className="vb-parts" role="group" aria-label="부품 선택">
   {scene.parts.map(({name:label},i)=><button type="button" key={i} onClick={()=>move([name,i])} aria-pressed={i===selected}>{i+1} {label}</button>)}
  </div>
  <p className="sn-small">{scene.note}</p>
  <div className="vb-detail" aria-live="polite" aria-atomic="true">
   <h4>{selected+1}　{part.name}</h4>
   <dl>{[['위치',part.at],['역할',part.does],['이상 신호의 예',part.sign]].map(([label,v])=>
    <div key={label}><dt>{label}</dt><dd>{v}</dd></div>)}</dl>
  </div>
  <ReadButton key={part.name} text={say} title="부품 설명 듣기"/>
  <details className="sn-source" key={'ref-'+part.name}><summary>부품 자료와 적용 범위</summary>
   <p>원리를 보여 주려고 위치와 크기를 단순하게 그렸어요. 실제 구조와 고장 원인은 차종·연식과 검사 결과에 따라 달라져요.</p>
   {part.refs.map(key=><a key={key} href={references[key][1]} target="_blank" rel="noopener noreferrer">{references[key][0]} ↗</a>)}
  </details>
 </div>
}

export function CarBench({unit}:{unit:string}){
 const initial=positions[unit]
 const [open,show]=usePersistentState('read:map:'+unit,false,isBoolean)
 if(!initial)return null
 return <details className="vb" open={open} onToggle={e=>show(e.currentTarget.open)}>
  <summary>그림으로 찾기　·　{cutaways[initial[0]].name}</summary>
  {open&&<Explore unit={unit} initial={initial}/>}
 </details>
}
