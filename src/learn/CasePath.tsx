import {LessonDiagram,Tag,Path,ice,blue,grey,hot,aqua,ink,lime,peach,steel,paper,type PlateRow} from './LessonDiagram'

// 분류 문제에서 가지는 고를 수 있는 경우, 시간 순서는 위에서 아래다.
// 화면에서 멀리 떨어져 있어도 세 가지 판단 기준과 선택한 이유를 함께 읽을 수 있게 한다.
export type PathStep=readonly [pick:string,node:string,target:string,conclusion:string,why:string]
export type ThreeSteps=readonly [PathStep,PathStep,PathStep]
type PathStyle='분류'|'단계'|'비교'|'사람'|'기록'
const colors=[blue,aqua,hot],tones=[ice,lime,peach]
export function labelSize(text:string,room:number,max=18){
 const wide=[...text].reduce((v,c)=>v+(/[A-Z%]/.test(c)?.84:/[0-9a-z]/.test(c)?.66:c===' '?.35:1),0)
 return Math.min(max,Math.floor(room/Math.max(1,wide)))
}
export function PersonSign({x,y,active=true}:{x:number;y:number;active?:boolean}){
 return <g transform={'translate('+x+' '+y+')'} stroke={active?ink:grey} strokeWidth="2">
  <circle cy="-7" r="7" fill={active?peach:paper}/>
  <path d="M-13 13V9Q-13 1 0 1Q13 1 13 9V13Z" fill={active?lime:paper}/>
 </g>
}
function Traces({topic,steps,n,style}:{topic:string;steps:ThreeSteps;n:number;style:PathStyle}){
 const tint=colors[n],person=style==='사람'
 const down=person?32:0
 return <>
  <rect x="35" y="8" width="250" height="40" rx="16" fill={ink}/>
  <Tag x={160} y={34} fill={paper} size={labelSize(topic,233,19)}>{topic}</Tag>
  {[0,1,2].filter(x=>x!==n).concat(n).map(i=>{
   const x=56+i*104,on=n===i,color=on?tint:grey,node=steps[i][1]
   return <g key={i} stroke={color}>
    <path d={'M160 48V61H'+x+'V77'} strokeWidth={on?4:1.5} strokeDasharray={on?'':'4 4'}/>
    <rect x={x-48} y="77" width="96" height={43+down} fill={on?tones[n]:paper} strokeWidth={on?3:1.5} rx="10"/>
    {person&&<PersonSign x={x} y={98} active={on}/>}
    <Tag x={x} y={105+down} size={labelSize(node,87)} fill={on?ink:grey}>{node}</Tag>
   </g>
  })}
  <Path d={'M'+(56+n*104)+' '+(120+down)+'v35'} x={56+n*104} y={155+down} deg={90} color={tint}/>
  <rect x="8" width="304" y={158+down} height="45" rx="11" fill={tones[n]} stroke={tint}/>
  <Tag x={160} y={187+down} size={labelSize(steps[n][2],284,19)}>{steps[n][2]}</Tag>
 </>
}
function Pairs({topic,steps,n,style}:{topic:string;steps:ThreeSteps;n:number;style:PathStyle}){
 const ladder=style==='단계',book=style==='기록'
 return <>
  <Tag x={160} y={25} size={labelSize(topic,296,19)}>{topic}</Tag>
  {steps.map(([,node,target],i)=>{
   const on=n===i,y=65+i*66,color=on?colors[i]:grey
   return <g key={steps[i][0]} stroke={color}>
    {ladder&&i<2&&<Path d={'M24 '+(y+17)+'v28'} x={24} y={y+45} deg={90} color={color}/>}
    {book?<g transform={'translate(24 '+y+')'}>
       <path d="M-14-20H4L14-10V20H-14ZM4-20V-10H14M-8-3H8M-8 4H5M-8 11H8" fill={on?tones[i]:paper}/>
      </g>:<circle cx="24" cy={y} r="16" fill={on?colors[i]:paper}/>}
    {!book&&<Tag x={24} y={y+6} fill={on?paper:grey}>{ladder?i+1:String.fromCharCode(65+i)}</Tag>}
    <rect x="49" y={y-23} width="262" height="46" rx="10" strokeWidth={on?3:1.3} fill={on?tones[i]:paper}/>
    <Tag x={102} y={y+6} size={labelSize(node,92)} fill={on?ink:grey}>{node}</Tag>
    <Path d={'M155 '+y+'h17'} x={172} y={y} color={color}/>
    <Tag x={239} y={y+6} size={labelSize(target,126)} fill={on?ink:grey}>{target}</Tag>
   </g>
  })}
 </>
}
export function casePath(style:PathStyle,caption:string,topic:string,steps:ThreeSteps){
 const fork=style==='분류'||style==='사람'
 const rows:PlateRow[]=steps.map(([pick,node,target,title,why])=>[pick,title,topic+'. '+node+'. '+target+'.',why])
 return function Scenario(){
  return <LessonDiagram caption={caption} rows={rows}
   zones={steps.map((_,i)=>fork?[6+104*i,69,100,style==='사람'?92:62]:[4,35+66*i,312,59])}
   height={fork?style==='사람'?246:214:232}
   draw={n=>fork?<Traces topic={topic} style={style} steps={steps} n={n}/>:<Pairs topic={topic} style={style} steps={steps} n={n}/>}/>
 }
}
