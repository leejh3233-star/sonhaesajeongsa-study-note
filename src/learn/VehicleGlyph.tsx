import {ink,blue,ice,steel,paper,aqua} from './LessonDiagram'

// 160 × 70, 정면은 화면 오른쪽. 바퀴와 축은 같은 비율로 줄인다.
export function SideCar({x=0,y=0,scale=1,body=blue,angle=0,windowOpen=false}:{x?:number;y?:number;scale?:number;body?:string;angle?:number;windowOpen?:boolean}){
 return <g transform={'translate('+x+' '+y+') scale('+scale+') rotate('+angle+' 80 45)'} stroke={ink} strokeWidth={2.6} fill={body}>
  <path d="M5 43Q5 31 20 29L41 8Q45 4 55 4H91Q100 5 105 11L121 28Q149 30 154 37V51Q153 56 143 56H11Q4 55 5 43Z"/>
  <path d="M27 29 45 10H66V29Z" fill={ice}/>
  <path d="M73 10H93Q99 10 115 29H73Z" fill={windowOpen?paper:ice}/>
  <path d="M69 30v24M107 30v19M75 37h9M50 37h10" stroke={paper} strokeWidth={2}/>
  <path d="M142 39h10M7 38h6" stroke="#ffe079" strokeWidth={6}/>
  <path d="M4 50h13M140 50h17" stroke={steel} strokeWidth={4}/>
  {[36,119].map(cx=><g key={cx}><circle cx={cx} cy={55} r={13} fill={ink}/><circle cx={cx} cy={55} r={8} fill={steel}/><circle cx={cx} cy={55} r={3} fill={paper} stroke="none"/></g>)}
 </g>
}
// 48 × 82, 차 앞은 위쪽. 범퍼·바퀴·유리의 색을 달리해 방향을 구별한다.
export function TopCar({x,y,angle=0,body=aqua,scale=1}:{x:number;y:number;angle?:number;body?:string;scale?:number}){
 return <g transform={'translate('+x+' '+y+') rotate('+angle+') scale('+scale+')'} stroke={ink} fill={body} strokeWidth={2}>
  <path d="M-21-18v10m0 24v10M21-18v10m0 24v10" strokeWidth={5}/>
  <rect x="-20" y="-39" width="40" height="78" rx="11"/>
  <path d="M-16-23Q0-29 16-23L13-10Q0-14-13-10ZM-13 14Q0 18 13 14L15 25Q0 30-15 25Z" fill={ice}/>
  <path d="M-15-34h9m12 0h9" stroke="#fff2b9" strokeWidth={4}/>
  <path d="M-15 34h9m12 0h9" stroke="#ff7962" strokeWidth={4}/>
  <path d="M0 7v-12m-5 5 5-5 5 5" stroke={paper} fill="none" strokeWidth={2.5}/>
 </g>
}
