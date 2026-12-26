import {Arrow,Bolt,Pin} from './SketchMarks'

const blood='#c32b4f',edge='#774e61',bone='#fff4d5',rim='#a67545',skin='#f6af88'
function Meninges({i}:{i:number}){
 // 1 두개골, 2 경막, 3 거미막, 4 연막, 5 뇌실질. 층을 비교하는 확대 단면이다.
 const pia='M18 159Q45 130 73 148C83 153 82 174 90 175C99 176 88 142 116 142Q142 140 159 153C172 163 169 181 178 181C188 180 171 146 209 145C240 141 228 168 244 169C255 170 242 144 263 145Q287 143 305 160'
 const arch='M18 111Q159 86 305 111'
 return <>
  <path fill="#cee9f4" d={arch+'V195H18Z'}/>
  <path fill="#ffe9bd" stroke={rim} strokeWidth="2.3" d="M18 30Q160 0 305 30V57Q160 27 18 57Z"/>
  <path d="M25 44Q160 15 298 44" fill="none" stroke="#d09f64" strokeWidth="10" strokeDasharray="2.8 5"/>
  <path d="M18 75Q159 49 305 75" fill="none" stroke="#354772" strokeWidth="10"/>
  <path d={arch} fill="none" stroke="#027987" strokeWidth="5"/>
  {[39,71,106,141,184,211,249,282].map((x,j)=><path key={x} d={`M${x} ${j===0||j===7?109:j<3||j>4?105:100}l${j%2?11:-11} 27 l${j%2?-15:15} 21`} fill="none" stroke="#69b5b9" strokeWidth="2.5"/>)}
  {i===0&&<path d="M45 53Q159 36 277 54Q169 68 45 53Z" fill={blood} stroke={blood} strokeWidth="2"/>}
  {i===1&&<path d="M29 82Q168 56 294 81C252 82 227 92 166 91C103 91 77 84 29 82" fill={blood}/>}
  {i===2&&<path d="M37 122C68 130 86 106 124 107S170 119 198 112C246 104 273 122 291 129C253 120 225 142 194 139L174 176L146 130L115 140L87 170L67 133Z" fill={blood} opacity=".92"/>}
  <path d={pia+'V196H18Z'} fill="#efa995"/>
  <path d={pia} stroke="#753a63" strokeWidth="5" fill="none"/>
  <path d="M35 187Q37 167 56 166Q73 166 74 189M109 179Q131 140 154 185M194 187Q203 155 223 174M255 184Q272 160 293 183" fill="none" stroke="#ca746c" strokeWidth="5" strokeLinecap="round"/>
  {i===3&&<g fill={blood}><path d="M106 176Q114 152 132 156T155 178Q146 190 128 184L114 193Z"/><circle cx="142" cy="191" r="3"/><circle cx="106" cy="166" r="4"/></g>}
  {i===4&&<><Bolt x={162} y={35}/><path d="M123 27L110 18M118 40L99 44M194 27L208 18M197 40L218 44" stroke="#ac601c" strokeWidth="3" strokeLinecap="round"/></>}
  {[[27,38],[69,71],[108,107],[146,149],[185,181]].map(([y,t],j)=><Pin key={j} n={j+1} x={334} y={y} to={[j===3?281:286,t]}/>)}
 </>
}

function Broken({i}:{i:number}){
 const open=i===1
 return <>
  <path d="M15 48Q146 44 345 48V177Q142 182 15 177Z" fill="#f9cfb8"/>
  <path d={open?'M15 48Q85 46 145 46L153 66L166 46Q237 46 345 48':'M15 48Q146 44 345 48'} stroke={skin} strokeWidth="11" fill="none"/>
  <path d="M15 177Q160 182 345 177" stroke={skin} strokeWidth="11" fill="none"/>
  {open&&<path d="M143 37L152 65L181 93L161 46L170 37Z" fill="#edf5fa"/>}
  <path d="M26 76C85 103 261 96 324 78M26 151C85 130 256 132 329 154" fill="none" stroke="#df8877" strokeWidth="6" strokeLinecap="round"/>
  <path d="M21 90C55 75 74 96 105 96H249C288 96 295 77 332 91Q351 113 332 139C295 153 287 131 249 131H105C74 131 55 154 21 139Q3 116 21 90Z" fill={bone} stroke={rim} strokeWidth="2.6"/>
  <path d="M60 114H295" stroke="#edbf79" strokeWidth="14" opacity=".8" strokeLinecap="round"/>
  <path d={i===2?'M187 96L181 104L185 109L175 118':'M179 94L191 105L174 119L186 133L176 132L163 118L180 104L169 94Z'} fill={i===2?'none':'#f8d8c7'} stroke="#a53542" strokeWidth={i===2?3:2.6} strokeLinejoin="round"/>
  {open&&<path d="M149 20L155 58L179 93" stroke="#b21139" strokeWidth="4.5" strokeLinecap="round" strokeDasharray="3.5 7" fill="none"/>}
  {i===2&&[139,187,235].map(x=><Arrow key={x} x={x} y={14} angle={90} length={57} color="#ae4025"/>)}
  <Pin n={1} x={42} y={21} to={[89,46]}/><Pin n={2} x={318} y={66} to={[280,103]}/>
  <Pin n={3} x={182} y={181} to={[179,i===2?116:122]}/>
 </>
}

function Joint({i}:{i:number}){
 const upper=i===0?'translate(70 -7) rotate(15 180 96)':'rotate(7 180 96)'
 return <>
  <ellipse cx="188" cy="112" rx="101" ry="85" fill="#d9e9f0"/>
  <path d="M146 198L142 156C140 140 117 139 126 119Q172 140 218 119Q229 136 205 156L201 198" fill={bone} stroke={rim} strokeWidth="3"/>
  <path d="M127 118Q173 135 218 118" stroke="#319aab" strokeWidth="9" fill="none"/>
  <g transform={upper}>
   <path d="M148 10L148 40C147 63 122 66 135 92C150 115 200 115 215 90C225 65 203 60 203 38L203 10" fill={bone} stroke={rim} strokeWidth="3"/>
   <path d="M134 87C144 116 202 116 216 87" stroke="#319aab" strokeWidth="9" fill="none"/>
   <path d="M162 19V45" stroke="#f0c080" strokeWidth="12" strokeLinecap="round"/>
  </g>
  <path d={i===0?'M215 40Q152 68 131 158':'M154 38L126 87L141 83L128 113M125 161L142 130L130 132L140 116'} fill="none" stroke="#5757af" strokeWidth="12" strokeLinecap="round"/>
  {i===0?<Arrow x={132} y={101} length={59} color={blood}/>:<path d="M108 96l-14 -10M105 112H83M108 131l-14 12" stroke={blood} strokeWidth="4" strokeLinecap="round"/>}
  <Pin n={1} x={90} y={186} to={[168,165]}/>
  <Pin n={2} x={301} y={148} to={[207,122]}/>
  <Pin n={3} x={58} y={44} to={i===0?[187,59]:[135,74]}/>
 </>
}


function Spine({i}:{i:number}){
 const pressed=i===0
 return <>
  <path d="M223 0V210H279V0" fill="#c7e4df"/>
  {[0,1,2].map(j=><g key={j} transform={`translate(0 ${70*j})`}>
   <path d={j===1&&i===2?'M275 10C266 9 251 28 252 50L287 51L327 63L289 28Z':'M279 10Q269 23 277 50L287 51L327 63L289 28Z'} fill={bone} stroke={rim} strokeWidth="2"/>
   <path d={pressed&&j===1?'M92 94L208 80L212 130L92 119Z':'M92 11L209 9Q217 33 211 59L92 59Q84 33 92 11Z'} transform={pressed&&j===1?'translate(0 -70)':undefined} fill={bone} stroke={rim} strokeWidth="3"/>
   <path d="M100 35H198" stroke="#edbe74" strokeWidth={pressed&&j===1?8:20} strokeDasharray="3 5" opacity=".77"/>
  </g>)}
  {i===2&&<path d="M201 83Q249 99 236 123L210 127Z" fill={bone} stroke={rim} strokeWidth="2"/>}
  <path d="M252 0V57Q252 84 247 99V131Q252 147 252 165V210" stroke="#b17e19" strokeWidth="18" fill="none"/>
  <path d="M252 0V57Q252 84 247 99V131Q252 147 252 165V210" stroke="#ffcf4e" strokeWidth="13" fill="none"/>
  <path d={pressed?'M95 60H205V79L95 92Z':i===1?'M94 60H198Q242 57 242 70Q240 83 205 78H94Z':'M94 60H205Q215 69 204 78H94Z'} fill="#65bfc4" stroke="#23777e" strokeWidth="2.4"/>
  <path d={pressed?'M95 121L207 131V149H95Z':'M95 131H205Q215 139 205 149H95Z'} fill="#65bfc4" stroke="#23777e" strokeWidth="2.4"/>
  {pressed?<><path d="M93 104L111 109L121 100L129 110L151 105" stroke={blood} strokeWidth="3.5" fill="none"/><Arrow x={67} y={59} length={35} angle={90} color={blood}/><Arrow x={67} y={153} length={35} angle={-90} color={blood}/></>:
   i===1?<><path d="M200 66Q231 55 242 68Q244 78 212 73Z" fill={blood}/><Arrow x={221} y={27} length={29} angle={70} color={blood}/></>:
   <><Arrow x={185} y={102} length={45} color={blood}/><Arrow x={310} y={102} length={44} angle={180} color={blood}/></>}
  <Pin n={1} x={39} y={115} to={[118,113]}/><Pin n={2} x={37} y={35} to={[133,68]}/><Pin n={3} x={322} y={19} to={[232,39]}/>
 </>
}

function Skin({i}:{i:number}){
 return <>
  <path fill="#f5cd75" d="M22 121H298V191H22Z"/>
  {[0,1,2,3,4,5,6,7,8,9].map(n=><g key={n} fill="#ffe5a6" stroke="#c59448" strokeWidth="1.4">
    <ellipse cx={37+n*27} cy={159+(n%2)*6} rx="11" ry="15"/>
    <ellipse cx={37+n*27} cy={182-(n%2)*4} rx="13" ry="7"/>
  </g>)}
  <path fill="#f8b29c" d="M22 55H298V144Q265 135 237 143T177 143T117 143T57 143T22 143Z"/>
  <path d="M32 134Q61 135 72 124T115 127T159 127T213 127T275 129M63 130Q68 80 79 83Q89 85 80 103M235 129Q231 94 245 89Q254 83 251 103" stroke="#b94d5b" strokeWidth="3.5" fill="none"/>
  <path fill="#bd7059" d="M22 39H298V60Q286 71 271 61T239 61T207 61T175 61T143 61T111 61T79 61T47 61T22 61Z"/>
  <path d="M22 39H298" stroke="#f8d9ba" strokeWidth="6"/>
  {i===3?<><path d="M92 17V43H224V17M92 25H224" stroke="#413e72" strokeWidth="3"/><path d="M136 18V29M180 18V29" stroke="#413e72" strokeWidth="3"/><path d="M92 44Q112 57 139 48T188 47T224 42" stroke="#993b5c" strokeWidth="6" fill="none" strokeLinecap="round"/></>:i===0?<><path d="M106 37Q117 71 136 67Q166 101 187 68Q215 76 218 37Z" fill="#db553c"/><path d="M129 28q-7 -6 0 -13M159 29q-7 -6 0 -13M189 28q-7 -6 0 -13" stroke="#ae4025" strokeWidth="4" strokeLinecap="round" fill="none"/></>:
   i===1?<path d="M126 34L155 68L151 84L174 115L169 78L184 71L185 34" fill="#edf5fa" stroke="#9b3e48" strokeWidth="4"/>:
   <><ellipse cx="155" cy="94" rx="56" ry="26" fill="#713f86" opacity=".7"/><ellipse cx="164" cy="93" rx="30" ry="15" fill="#7a356c"/><Arrow x={159} y={8} length={22} angle={90}/></>}
  <Pin n={1} x={329} y={43} to={[281,48]}/><Pin n={2} x={329} y={104} to={[281,108]}/><Pin n={3} x={329} y={169} to={[281,170]}/>
 </>
}


function Vessel({i}:{i:number}){
 const vein=i===1
 return <>
  <path d={vein?'M0 48H360V162H0Z':'M0 48Q144 39 208 83Q235 92 360 91V124Q240 121 194 137Q135 167 0 162Z'} fill={vein?'#9cd7e6':'#f9d2c5'}/>
  <path d={vein?'M0 48H360M360 162H0':'M0 48Q144 39 208 83Q235 92 360 91M360 124Q240 121 194 137Q135 167 0 162'} stroke={vein?'#376b9c':'#bd6665'} strokeWidth="14" fill="none"/>
  {[[9,116],[119,75],[62,89],[291,104],[43,140],[125,123],[206,115]].map(([x,y],n)=><ellipse key={n} cx={x} cy={y} rx="14" ry="7" fill="#c75863" stroke="#973350" strokeWidth="1.4" transform={`rotate(${vein||n<5?18:0} ${x} ${y})`}/>)}
  <Arrow x={30} y={108} length={58} color="#233860"/>
  {vein?<><path d="M120 154C148 146 155 103 179 106S207 70 243 99Q273 104 292 154Z" fill="#8f2e51"/>
    <path d="M156 142Q164 113 189 124M213 111Q231 92 248 127M200 140Q228 121 253 144" stroke="#bd5d76" fill="none" strokeWidth="6" strokeLinecap="round"/></>:
    [[93,128,10],[140,95,12],[180,103,15],[223,107,15],[246,106,9]].map(([x,y,r])=><g key={x}><circle cx={x} cy={y} r={r} fill="#ffc340" stroke="#a06914" strokeWidth="2"/><circle cx={x-r/3} cy={y-r/3} r={r/4} fill="#fff4cc"/></g>)}
  <Pin n={1} x={142} y={21} to={[92,48]}/><Pin n={2} x={32} y={187} to={[57,108]}/><Pin n={3} x={252} y={183} to={vein?[219,137]:[220,109]}/>
 </>
}

function Heart({i}:{i:number}){
 return <>
  <path d="M76 87V17M92 94Q93 34 170 51" fill="none" stroke="#4379a9" strokeWidth="20"/>
  <path d="M114 64C108 -5 172 9 170 70M129 25L127 6M144 26L150 7" fill="none" stroke="#ac3e52" strokeWidth="13"/>
  <path d="M119 69Q81 43 57 79C25 126 91 178 165 191Q186 193 190 160C198 107 179 48 145 54Q133 54 119 69Z" fill="#d67571" stroke={edge} strokeWidth="3"/>
  <path d="M111 126Q151 99 173 142Q188 165 173 182Q127 177 111 126" fill={i===0?'#eaab53':'#703766'}/>
  <path d="M114 68Q101 102 127 123T161 172M109 87Q145 95 157 117M109 96Q87 107 77 135M130 125Q100 124 98 152" fill="none" stroke="#923044" strokeWidth="6" strokeLinecap="round"/>
  <circle cx="112" cy="98" r="16" stroke="#fff" strokeWidth="2.8" fill="none"/>
  <path d="M125 87L215 50M126 107L215 118" stroke={edge} strokeDasharray="4 3" fill="none" strokeWidth="1.8"/>
  <rect x="209" y="48" width="136" height="74" fill="#fff4e3" rx="14"/>
  <path d="M212 57Q268 50 277 73Q289 54 341 57M212 112Q267 119 277 97Q289 118 341 112" stroke="#b44953" strokeWidth="14" fill="none"/>
  {i===0?<Arrow x={230} y={85} length={86} color="#24587f"/>:<path d="M253 68C271 56 277 76 292 69Q296 85 289 104Q266 98 260 105Q248 96 253 68" fill="#842141"/>}
  <Pin n={1} x={30} y={166} to={[83,135]}/><Pin n={2} x={238} y={23} to={[220,57]}/><Pin n={3} x={249} y={168} to={[153,145]}/>
 </>
}
export function BodySketch({scene,index:i}:{scene:string;index:number}){
 switch(scene){
  case 'meninges':return <Meninges i={i}/>
  case 'bone':return <Broken i={i}/>
  case 'joint':return <Joint i={i}/>
  case 'spine':return <Spine i={i}/>
  case 'skin':return <Skin i={i}/>
  case 'scar':return <Skin i={i===1?3:0}/>
  case 'vessel':return <Vessel i={i}/>
  case 'heart':return <Heart i={i}/>
  default:return null
 }
}
