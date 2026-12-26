import {Arrow,Bolt,Pin} from './SketchMarks'

const ink='#183554',teal='#007876',orange='#b74420',violet='#584cad'
function Car({color,x,y,reverse=false}:{color:string;x:number;y:number;reverse?:boolean}){
 return <g transform={`translate(${x} ${y}) scale(${reverse?-1:1} 1)`} stroke={ink} strokeWidth="2.8">
   <path d="M-65 15V-16L-51 -39Q-47 -45 -40 -45H3Q12 -45 18 -38L35 -18L60 -12Q68 -9 68 1L69 15Q60 20 53 20H-51Q-68 21 -65 15Z" fill={color}/>
   <path d="M-40 -37H-18V-17H-50ZM-10 -37H4Q10 -36 23 -17H-10Z" fill="#d8f3f6" strokeWidth="2"/>
   <path d="M-14 -9V12M-8 -6H2M51 0H65" strokeLinecap="round"/>
   <rect x="-64" y="-11" width="11" height="13" fill="#db603c" strokeWidth="1.3" rx="2"/>
   {[-37,41].map(cx=><g key={cx}>
     <circle cx={cx} cy="17" r="16" fill={ink}/><circle cx={cx} cy="17" r="9" fill="#d3e3ef"/>
   </g>)}
  </g>
}
function Collision({other}:{other:boolean}){
 const hot=other?204:154
 return <>
  <path d="M0 155H360" stroke="#c0d3df" strokeWidth="6"/>
  <rect x={other?194:12} width="151" height="108" y="62" rx="19" fill={other?'#fde6c7':'#d4e0ff'} stroke={other?orange:violet} strokeWidth="2" strokeDasharray="6 4"/>
  <Car x={88} y={120} color="#7188dc"/>
  <Car x={270} y={120} color="#efb552"/>
  <path d="M179 102L166 79L178 84L190 72L189 91L196 101" stroke={orange} fill="#ffb549" strokeWidth="2"/>
  <path d={`M${hot} 132l${other?14:-14} -12l${other?-13:12} -7`} stroke="#8c2433" strokeWidth="5" strokeLinecap="round"/>
  <circle cx={hot} cy={122} r="25" stroke="#b92c49" strokeWidth="3.5"/>
  <Pin n={1} x={52} y={37} to={[84,90]}/><Pin n={2} x={301} y={37} to={[278,92]}/><Pin n={3} x={177} y={184} to={[hot,128]}/>
 </>
}

function Paint({i}:{i:number}){
 return <>
   <path d="M21 136H286V191H21Z" fill="#627187"/>
   <path d="M21 107H286V136H21Z" fill={i===2?'#ffbd5c':'#91c3c0'}/>
   <path d="M21 77H286V107H21Z" fill={i===2?'#dae3ec':'#3c65b7'}/>
   <path d="M21 50H286V77H21Z" fill="#acdff0"/>
   <path d="M21 46H286" stroke="#72baca" strokeWidth="3"/>
   {i===0?<>{[69,151,235].map((x,j)=><path key={x} d={`M${x-20} 43L${x} ${[71,99,156][j]}L${x+20} 43`} fill="#edf5fa" stroke="#343b63" strokeWidth="2.5"/>)}</>:
    i===1?<g>
     <path d="M65 46L70 58L75 46M95 46L101 56L107 46" stroke={ink} strokeWidth="2" fill="#edf5fa"/>
     <rect x="143" y="29" width="81" height="18" rx="6" fill="#ead79c" stroke={ink} strokeWidth="2"/>
     <path d="M159 27V17L188 8H224Q240 8 240 26H205V29" fill={teal} stroke={ink} strokeWidth="2"/>
     <Arrow x={143} y={18} length={66} angle={180} color={teal}/>
     <path d="M263 17V40M252 29H275" stroke={orange} strokeWidth="3" strokeLinecap="round"/>
    </g>:<>
      <path d="M21 43H287V107H21Z" fill="#edf5fa"/>
      <path d="M199 50H286V76H199Z" fill="#acdff0" opacity=".65"/>
      <path d="M199 77H286V104H199Z" fill="#81a6d9" opacity=".6"/>
      <path d="M21 135H97L122 145L131 136L148 143L170 135H286" fill="#ffbd5c" stroke="#6e543d" strokeWidth="2.6"/>
      <path d="M28 76H105M28 50H105M28 104H105M286 76H199M286 50H199V104H286Z" stroke="#7f94ad" strokeDasharray="4 4" strokeWidth="1.7"/>
      <path d="M136 27L159 35L179 14L207 32L197 57L167 49L154 63L189 76L181 92L124 66Z" fill="#9daaba" stroke={ink} strokeWidth="2" transform="translate(-14 -10) scale(.88)"/>
      <path d="M99 60L85 95M110 65L111 98M122 70L140 95" stroke="#b15d16" strokeWidth="3" strokeDasharray="3 4"/>
    </>}
   {[[23,62],[80,91],[132,122],[183,162]].map(([y,t],j)=><Pin key={j} n={j+1} x={327} y={y} to={[274,t]}/>)}
 </>
}

function Battery({x,y,small=false,active=false}:{x:number;y:number;small?:boolean;active?:boolean}){
 return <g transform={`translate(${x} ${y}) scale(${small?.56:1})`}>
  <path d="M-30 -26V-34H-17V-26M17 -26V-34H30V-26" fill={ink} stroke={ink} strokeWidth="2"/>
  <rect x="-47" y="-26" width="94" height="55" rx="8" fill="#fff" stroke={active?teal:ink} strokeWidth="3.2"/>
  {[-39,-19,1,21].map((dx,k)=><rect key={dx} x={dx} y="-18" width="17" height="39" rx="3" fill={active&&k===2?'#fbba56':'#27a997'}/>)}
 </g>
}
function Power({i}:{i:number}){
 return <>
  <path d="M75 58L106 28Q117 20 140 20H241L286 52L332 65L348 91V134H73Z" fill="#d4e5f1" stroke="#8da6be" strokeWidth="2.3"/>
  <path d="M15 109V52Q13 45 29 45H55V106H15" fill="#fff" stroke={ink} strokeWidth="2.6"/>
  <path d="M20 70Q27 51 35 70T49 70" stroke={violet} strokeWidth="3"/>
  <path d="M21 96h26M11 113H60" stroke={ink} strokeWidth="4"/>
  <Battery x={164} y={111} active={i===3}/>
  <Battery x={154} y={49} small/>
  <circle cx="301" cy="101" r="26" fill="#fff" stroke={ink} strokeWidth="3"/>
  <path d="M301 81C284 81 284 111 293 105Q307 109 296 121C316 124 325 94 310 98Q298 94 301 81" fill="#5267a9"/>
  <g stroke={ink} strokeWidth="1.8">
   <rect x="76" y="64" width="29" height="40" rx="6" fill={i===0?'#ffd16b':'#f1f7fb'}/>
   <rect x="228" y="82" width="32" height="39" rx="6" fill={i===1?'#ffd16b':'#f1f7fb'}/>
   <rect x="201" y="36" width="36" height="24" rx="6" fill={i===2?'#ffd16b':'#f1f7fb'}/>
  </g>
  <path d="M56 82H76M105 82L118 99M212 101H228M260 101H275M203 79L215 61M201 48H181" stroke="#7d90ad" strokeWidth="3"/>
  {i===0&&<><path d="M55 82Q64 71 68 83L79 83H103L109 92" stroke={violet} strokeWidth="4"/><Arrow x={106} y={89} angle={39} length={24} color={violet}/></>}
  {i===1&&<Arrow x={209} y={101} length={72} color={violet}/>}
  {i===2&&<><path d="M202 84L220 59V48H201" stroke={violet} strokeWidth="4"/><Arrow x={219} y={48} length={36} angle={180} color={violet}/></>}
  {i===3&&<g stroke={violet} strokeWidth="3">
   <path d="M136 128V149H240M156 128V149M176 128V149M196 128V149" strokeDasharray="4 4"/>
   <rect x="228" y="134" width="38" height="29" rx="5" fill="#fff"/>
   <path d="M232 149h6l5 -9 6 17 5 -8h8"/>
  </g>}
  <Pin n={1} x={36} y={158} to={[33,97]}/><Pin n={2} x={166} y={181} to={[145,127]}/>
  <Pin n={3} x={311} y={168} to={[307,108]}/><Pin n={4} x={87} y={19} to={[145,46]}/>
 </>
}
function Heater({pump}:{pump:boolean}){
 return <>
   <path d="M23 146V72L105 32H223L278 92L334 105L345 146Z" fill="#fff" stroke={ink} strokeWidth="2.7"/>
   <path d="M140 45H216L257 90H140Z" fill="#e3f5ff"/>
   <path d="M199 132h-42l-10 -37M262 132h-40l-12 -37" stroke="#647d9d" strokeWidth="10" strokeLinecap="round"/>
   <Battery x={59} y={118} small/>
   <rect x="104" y="81" height="54" width="30" rx="4" stroke={ink} strokeWidth="2.5" fill="#ffd779"/>
   <path d="M88 115H103M116 91l10 9 -14 10 14 9 -7 9" stroke={orange} strokeWidth="3.8" strokeLinecap="round"/>
   <circle cx="307" cy="123" r="16" fill="#e1ebf3" stroke={ink} strokeWidth="2.5"/>
   <path d="M296 123h22m-11 -11v22" stroke={ink} strokeWidth="3"/>
   {!pump?<Bolt x={82} y={82}/>:<>
     <path d="M307 106V65H238Q216 65 208 89Q202 108 151 108H137" stroke="#c86022" strokeWidth="4" strokeDasharray="7 3"/>
     <path d="M119 137V158H306V142" stroke="#3477b0" strokeWidth="4" strokeDasharray="7 3"/>
     <Arrow x={306} y={64} angle={180} length={47} color={orange}/>
     <Arrow x={206} y={158} length={32} color="#3477b0"/>
   </>}
   <path d="M137 94Q154 89 152 80T179 72M138 85Q145 78 144 71T171 58M138 109Q167 111 176 92T198 77" stroke="#e78a30" strokeWidth="4.2" strokeLinecap="round"/>
   <Pin n={1} x={43} y={177} to={[54,125]}/><Pin n={2} x={327} y={178} to={[309,125]}/><Pin n={3} x={181} y={18} to={[183,85]}/>
 </>
}
export function VehicleSketch({scene,index:i}:{scene:string;index:number}){
 switch(scene){
  case 'auto':return <Collision other={i===0}/>
  case 'paint':return <Paint i={i}/>
  case 'electric':return <Power i={i}/>
  case 'heater':return <Heater pump={i===1}/>
  default:return null
 }
}
