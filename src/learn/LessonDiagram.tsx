import {useState,type ReactNode} from 'react'
import {Choose,Explain} from './LabTools'
import {silence} from './Voice'
import {StudyGraphic} from './StudyGraphic'

// 본문에서 켜는 연습 그림. 작은 화면에서는 그림의 글씨를 확대할 수 있고 설명을 음성으로도 확인한다.
export const ink='#142e51',aqua='#04755e',blue='#1853b2',hot='#ad3917',cold='#1f6188',grey='#617792'
export const ice='#d9eafd',lime='#bcf4d8',peach='#ffdebb',paper='#fff',steel='#cedaeb'
export function Tag({x,y,children,fill=ink,size=18}:{x:number;y:number;children:ReactNode;fill?:string;size?:number}){
 return <text x={x} y={y} fontSize={size} fontWeight="800" textAnchor="middle" fill={fill} stroke="none">{children}</text>
}
export function Tip({x,y,deg=0,color=ink}:{x:number;y:number;deg?:number;color?:string}){
 return <path transform={'translate('+x+' '+y+') rotate('+deg+')'} fill={color} stroke="none" d="M0 0 -12 -7 -10 0 -12 7Z"/>
}
export function Path({d,x,y,deg=0,color=ink,dash=false}:{d:string;x:number;y:number;deg?:number;color?:string;dash?:boolean}){
 return <><path d={d} strokeWidth={3.6} fill="none" stroke={color} strokeDasharray={dash?'7 6':undefined}/><Tip x={x} y={y} deg={deg} color={color}/></>
}
export function Card({x,y,w=96,text,fill=ice,color=ink}:{x:number;y:number;w?:number;text:string;fill?:string;color?:string}){
 return <g><rect x={x-w/2} y={y-21} width={w} height={42} rx="10" fill={fill} stroke={color} strokeWidth="1.6"/><Tag x={x} y={y+6} fill={color}>{text}</Tag></g>
}
export type PlateRow=readonly [label:string,title:string,reading:string,reason:string]
// 화면의 각 칸은 위의 기본 선택 버튼과 동일한 동작을 한다. 좌표는 SVG 원본 단위.
type TapZone=readonly [x:number,y:number,w:number,h:number,index?:number]
export function LessonDiagram({caption,rows,draw,height=230,zones}:{caption:string;rows:readonly PlateRow[];draw:(n:number)=>ReactNode;height?:number;zones?:readonly TapZone[]|((n:number)=>readonly TapZone[])}){
 const [at,set]=useState(0)
 const [label,title,reading,reason]=rows[at]
 const targets=typeof zones==='function'?zones(at):zones
 return <>
   <figcaption>{caption}</figcaption>
   <Choose label={caption} list={rows.map(r=>r[0])} at={at} set={set}/>
   <StudyGraphic role="img" touchLayer={targets&&<g aria-hidden="true">{targets.map(([x,y,w,h,step],i)=>
     <rect key={i} data-tap={step??i} className="sn-tap" x={x} y={y} width={w} height={h} rx={8} fill="transparent" stroke="none"
      onClick={()=>{const to=step??i;if(to!==at&&rows[to]){silence();set(to)}}}/>
   )}</g>} viewBox={'0 0 320 '+height} stroke={ink} fill="none" strokeWidth={2.3} strokeLinejoin="round" strokeLinecap="round" aria-label={label+' · '+reading}>
     {draw(at)}
   </StudyGraphic>
   <Explain title={title} lead={caption+' '+label+'. '+reading} result={reason}/>
 </>
}
