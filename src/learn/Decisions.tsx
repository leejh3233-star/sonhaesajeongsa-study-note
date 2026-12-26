import {StudyGraphic} from './StudyGraphic'
import {Path,Tag,ice,blue,ink,lime,aqua,peach,hot,paper} from './LessonDiagram'

// 양쪽 조건을 한 장에 놓는다. 각 조건의 충족 여부와 마지막 결론을 따로 읽는다.
export function Conditions({rows,how,result}:{rows:[rule:string,given:string,ok:boolean][];how:'모두'|'하나라도';result:string}){
 const desc=rows.map(([rule,given,ok])=>rule+'에 '+given+', '+(ok?'충족':'미달'))
 return <StudyGraphic viewBox={'0 0 320 '+(rows.length*76+76)} role="img" aria-label={desc.join('. ')+'. '+how+' 충족하면 '+result}>
   {rows.map(([rule,given,ok],i)=><g key={rule} transform={'translate(0 '+(76*i+6)+')'}>
     <rect x="6" y="0" rx="11" width="254" height="67" fill={ok?lime:peach}/>
     <Tag x={112} y={26}>{rule}</Tag>
     <Tag x={112} y={53} fill={ok?aqua:hot}>{given}</Tag>
     <Tag x={233} y={44} fill={ok?aqua:hot} size={26}>{ok?'O':'X'}</Tag>
     <path d="M260 33h25" stroke={ink} strokeWidth="3" fill="none"/>
     <circle cx="285" cy="33" r="5" fill={ink}/>
   </g>)}
   <Path d={'M285 39V'+(76*rows.length+42)+'H267'} x={261} y={76*rows.length+42} deg={180}/>
   <rect x={6} y={rows.length*76+11} width={254} height="61" rx="11" fill={blue}/>
   <Tag x={133} y={rows.length*76+35} fill={ice} size={17}>{how} 충족하면</Tag>
   <Tag x={133} y={rows.length*76+61} fill={paper}>{result}</Tag>
 </StudyGraphic>
}

type Line=[date:string,words:string]
// 사건을 순서대로 놓고, 지금 기준이 되는 한 시점만 강조한다.
export function Sequence({items,at}:{items:Line[];at:number}){
 return <StudyGraphic role="img" viewBox={'0 0 320 '+(items.length*66+12)} aria-label={items.map(([d,w],i)=>(i===at?'지금 보는 단계, ':'')+d+' '+w).join('. ')}>
   <path d={'M29 40 V'+(items.length*66-26)} stroke={blue} strokeWidth={4}/>
   {items.map(([date,words],i)=><g key={date+i} transform={'translate(0 '+(66*i+6)+')'}>
     <circle cx={29} cy={30} r={17} fill={i===at?blue:paper} stroke={blue} strokeWidth={2.5}/>
     <Tag x={29} y={36} fill={i===at?paper:blue}>{i+1}</Tag>
     <rect x={54} y={0} width={262} height={61} rx={10} fill={i===at?blue:ice}/>
     <Tag x={185} y={24} fill={i===at?ice:blue} size={17}>{date}</Tag>
     <Tag x={185} y={49} fill={i===at?paper:ink}>{words}</Tag>
   </g>)}
 </StudyGraphic>
}
