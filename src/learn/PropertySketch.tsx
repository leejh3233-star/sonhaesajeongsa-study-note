import {Arrow,Pin} from './SketchMarks'
import {Coins} from './MoneySketch'

const ink='#173758',jade='#087e7d',gold='#ffca72',sand='#f0a959'
function Crate({x,y,s=1,wet=false}:{x:number;y:number;s?:number;wet?:boolean}){
 return <g transform={`translate(${x} ${y}) scale(${s})`} stroke={ink} strokeWidth="2">
  <path d="M-35 -19L-8 -34L35 -22V18L9 32L-35 19Z" fill={wet?'#a5d7ee':gold}/>
  <path d="M9 -7L35 -22V18L9 32Z" fill={wet?'#58a5cc':sand}/>
  <path d="M-35 -19L9 -7M9 -7V32M-14 -13L13 -28" strokeWidth="2.3"/>
  <path d="M-27 4L-14 8M-27 10L-14 14" stroke="#774224" strokeWidth="3"/>
  {wet&&<path d="M-34 -17Q-24 -14 -19 1Q-15 9 -9 -8Q1 -5 4 10Q7 16 11 -6L35 -20" stroke="#136bad" strokeWidth="3"/>}
 </g>
}

function Inventory({average}:{average:boolean}){
 return <>
  <Crate x={58} y={85}/><Crate x={185} y={85}/><Crate x={306} y={85}/>
  {[1,3,average?2:1].map((count,k)=><g key={k}>
    {Array.from({length:count},(_,n)=><rect key={n} x={([58,185,306][k])-32} y={165-13*n} rx="4" width="64" height="11" fill={k===2?'#5949aa':jade}/>)}
   </g>)}
  {average?<><path d="M62 135Q111 113 151 135M140 129L150 135L141 141" stroke={jade} strokeWidth="2.7"/>
   <Arrow x={230} y={127} length={34} angle={28} color={jade}/>
   <path d="M107 92h25M119 80v25" stroke={ink} strokeWidth="4"/></>:
   <><path d="M95 71C106 5 259 2 279 63L267 54M279 63L284 49" stroke={jade} strokeWidth="3.5" strokeLinecap="round"/>
   <g stroke="#96511d" strokeWidth="2.3" strokeDasharray="4 3"><path d="M25 183H87M273 183H337"/></g></>}
  <Pin n={1} x={32} y={24} to={[47,72]}/><Pin n={2} x={146} y={62} to={[174,77]}/><Pin n={3} x={318} y={32} to={[312,83]}/>
 </>
}
function Sea({divide}:{divide:boolean}){
 return <>
  <path d="M0 131Q25 120 64 132T139 132T214 132T289 132T360 132V210H0Z" fill="#92cdda"/>
  <g transform={divide?'translate(0 3)':'rotate(-6 119 107)'}>
   <path d="M19 92H200L171 134H47Z" fill="#25577e" stroke={ink} strokeWidth="2"/>
   <path d="M25 102H191M44 125H174" stroke="#f07949" strokeWidth="6"/>
   <path d="M41 92V62H87V92M49 62V50H79V62" fill="white" stroke={ink} strokeWidth="2"/>
   <path d="M52 74H76M64 50V35" stroke={ink} strokeWidth="4"/>
   <Crate x={114} y={72} s={.61}/><Crate x={163} y={72} s={.61}/>
  </g>
  <path d="M10 148Q31 137 61 147T126 147T191 147T256 147T321 147T371 147" stroke="#ecfaff" strokeWidth="5" strokeLinecap="round"/>
  {divide?<g transform="translate(268 76)">
    <path d="M0 -42A42 42 0 0 0 0 42Z" fill={jade}/>
    <path d="M0 -42A42 42 0 0 1 42 0H0Z" fill={gold}/>
    <path d="M0 42A42 42 0 0 0 42 0H0Z" fill="#6355aa"/>
    <path d="M0 -42V42M0 0H42" stroke="white" strokeWidth="4"/>
   </g>:<>
   <path d="M184 54Q229 10 243 99L230 85M243 99L250 84" stroke="#c05b25" strokeWidth="3" strokeLinecap="round" strokeDasharray="5 4"/>
   <g transform="translate(303 93)">
    <circle r="27" fill="#b7d7de" stroke="#41688a" strokeWidth="2" strokeDasharray="4 3"/>
    <path d="M0 -26A26 26 0 0 1 26 0H0Z" fill="#ffe3b9"/>
    <path d="M0 26A26 26 0 0 0 26 0H0Z" fill="#b5b0d9"/>
    <path d="M0 -27V27M0 0H27" stroke="white" strokeWidth="2.5"/>
   </g>
  </>}
  <g transform={divide?'translate(216 145) rotate(-8)':'translate(245 124) rotate(22)'}><Crate x={0} y={0} s={.64} wet/></g>
  <Pin n={1} x={65} y={178} to={[96,116]}/><Pin n={2} x={275} y={180} to={divide?[224,150]:[249,125]}/>
  <Pin n={3} x={329} y={30} to={divide?[295,54]:[311,99]}/>
 </>
}

function Fire({cost}:{cost:boolean}){
 return <>
  <path d="M14 169H345M35 166V64L134 20L231 64V166" fill="#dae6f0" stroke={ink} strokeWidth="3"/>
  <path d="M16 70L134 17L252 70" stroke="#385680" strokeWidth="10" strokeLinecap="round"/>
  <path d="M114 166V80H213V166" fill="#edf4f8" stroke={ink} strokeWidth="2"/>
  <path d="M63 163Q26 149 51 100Q55 120 63 121Q56 91 75 68Q71 95 94 110Q119 144 86 163Z" fill="#e4512d"/>
  <path d="M62 155Q47 138 71 116Q74 130 85 135Q94 163 62 155Z" fill="#ffca4f"/>
  <Crate x={163} y={135} s={.88} wet/>
  {!cost?<><path d="M336 51L282 62Q225 50 165 103M283 65Q195 15 95 100" fill="none" stroke="#218ad1" strokeWidth="7" strokeDasharray="9 5" strokeLinecap="round"/>
  <path d="M281 53L335 34L343 64L285 72Z" fill="#354b74"/>
  <path d="M114 163Q140 158 173 164T214 163" stroke="#1d8ac9" strokeWidth="5"/>
  <path d="M269 122H325V180L316 174L307 180L297 174L287 180L278 174L269 180Z" fill="#f9fcff" stroke="#597189" strokeWidth="2" strokeDasharray="4 3"/>
  <path d="M278 134H312M278 144H295M278 154H311M298 165H315" stroke="#63718b" strokeWidth="2.8"/></>:
  <>
    <path d="M210 161H295M291 161L309 117H327" stroke={ink} strokeWidth="4"/>
    <circle cx="226" cy="171" r="9" fill={ink}/><circle cx="289" cy="171" r="9" fill={ink}/>
    <Crate x={257} y={135} s={.76}/>
    <Arrow x={185} y={95} length={46} color={jade}/>
    <path d="M267 29H325V103L315 96L305 103L296 96L286 103L277 96L267 103Z" fill="white" stroke={ink} strokeWidth="2"/>
    <path d="M277 43H310M277 53H310M277 63H295" stroke={ink} strokeWidth="3"/>
    <g transform="scale(.62)"><Coins x={483} y={146}/></g>
  </>}
  <Pin n={1} x={30} y={25} to={[63,102]}/><Pin n={2} x={144} y={187} to={[156,141]}/>
  <Pin n={3} x={336} y={cost?24:105} to={cost?[310,52]:[304,144]}/>
 </>
}

export function PropertySketch({scene,index:i}:{scene:string;index:number}){
 switch(scene){
  case 'stock':return <Inventory average={i===1}/>
  case 'sea':return <Sea divide={i===1}/>
  case 'fire':return <Fire cost={i===1}/>
  default:return null
 }
}
