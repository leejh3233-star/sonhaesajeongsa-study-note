import {LessonDiagram,Tag,Path,ice,blue,grey,hot,aqua,ink,lime,peach,paper,type PlateRow} from './LessonDiagram'
import {labelSize} from './CasePath'

const colors=[blue,aqua,hot],tones=[ice,lime,peach]
type People=[string,string,string]
type Move=readonly [pick:string,from:0|1|2,to:0|1|2,what:string,title:string,reason:string,state?:'blocked'|'review']
// 화살표의 방향과 소리로 읽어 주는 문장이 같은 자료를 쓴다.
export function sendTo(question:string,nodes:People,events:readonly Move[]){
 const points=[[160,34],[75,178],[245,178]]
 const rows:PlateRow[]=events.map(([pick,a,b,note,title,why,state])=>[pick,title,nodes[a]+' 쪽에서 '+nodes[b]+' 쪽으로. '+note+'.'+(state==='blocked'?' 연결되지 않아요.':state==='review'?' 조건을 더 확인해요.':''),why])
 return function PeopleFlow(){
  return <LessonDiagram caption={question} rows={rows} height={218} draw={n=>{
   const [,a,b,what,,,state]=events[n]
   const color=state==='blocked'?hot:state==='review'?blue:colors[n%3]
   const [x0,y0]=points[a],[x1,y1]=points[b]
   const tilt=y0!==y1,x=tilt?(a===0?x1:x0):x1+(b===2?-65:65),y=tilt?y1+(b===0?30:-31):y1
   const d=tilt?(a===0?'M'+x+' 65V'+y:'M'+x+' 148V'+y):'M'+(a===1?140:180)+' 178H'+x
   return <>
    {nodes.map((v,i)=>{
      const [cx,cy]=points[i],on=i===a||i===b,w=i===0?240:124
      return <g key={i} stroke={on?color:grey}>
       <rect x={cx-w/2} y={cy-28} width={w} height={56} rx="12" fill={i===b?(state?state==='blocked'?peach:ice:tones[n%3]):paper} strokeWidth={on?2.5:1.4}/>
       <Tag x={cx} y={cy+6} size={labelSize(v,w-8,19)} fill={on?ink:grey}>{v}</Tag>
      </g>
    })}
    {state?<g transform={'translate('+(tilt?x:160)+' '+(tilt?106:178)+')'} stroke={color}>
      <path d={tilt?'M0 -41v23M0 18v23':'M-22 0h5M17 0h5'} strokeDasharray={tilt?'5 3':undefined} strokeWidth={3}/>
      <circle r="15" fill={paper}/>
      {state==='blocked'?<path d="M-7 -7L7 7M-7 7L7 -7" strokeWidth={3.8}/>:<Tag x={0} y={7} fill={color} size={21}>?</Tag>}
    </g>:<Path d={d} x={x} y={y} deg={tilt?(b===0?-90:90):b===2?0:180} color={color}/>}
    <Tag x={tilt?(x===75?203:117):160} y={113} fill={color} size={labelSize(what,tilt?198:285,20)}>{what}</Tag>
   </>
  }}/>
 }
}
type Point=readonly [pick:string,what:string,when:string,title:string,why:string]
export function timeSteps(question:string,events:readonly Point[]){
 const rows:PlateRow[]=events.map(([pick,what,when,title,why],i)=>[pick,title,'순서 '+(i+1)+'. '+when+'. '+what+'.',why])
 return function CalendarFlow(){
  return <LessonDiagram caption={question} rows={rows} zones={rows.map((_,i)=>[4,5+i*69,312,63])} height={events.length*69+4} draw={n=><>
   {events.map(([,what,when],i)=>{
    const active=i===n,color=active?colors[i%3]:grey,cy=36+i*69
    return <g key={i} stroke={color}>
     {i+1<events.length&&<Path d={'M49 '+(cy+24)+'v17'} x={49} y={cy+41} deg={90} color={color}/>}
     <rect x={6} y={cy-24} width={86} height="48" rx="8" fill={active?tones[i%3]:paper} strokeWidth={active?3:1.4}/>
     <path d={'M24 '+(cy-29)+'v10m50-10v10M8 '+(cy-14)+'h82'}/>
     <Tag x={49} y={cy+11} size={labelSize(when,78,18)} fill={active?ink:grey}>{when}</Tag>
     <rect x={100} y={cy-24} width={214} height="48" rx="10" fill={active?color:paper} strokeWidth={1.2}/>
     <Tag x={207} y={cy+7} size={labelSize(what,201,19)} fill={active?paper:grey}>{what}</Tag>
    </g>
   })}
  </>}/>
 }
}
