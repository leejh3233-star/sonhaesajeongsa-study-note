import {StudyGraphic} from './StudyGraphic'
import type {ReactNode} from 'react'
import bodyPlate from './skeleton.webp?url'
import kneePlate from './knee.png?url'

// 좌표는 원본 판화의 비율을 유지한다. 번호 단추는 축소되지 않도록 도해 밖에 둔다.
const dark='#173954',blue='#3565d5',sky='#a9dfff',mint='#4ac5af',gold='#ffcd62',white='#fff',red='#e95e49',steel='#88a7c2'
const person=<><path d="M9 54v-6q0-13 19-14 18 0 19 14v6" fill={blue}/><circle cx="28" cy="21" r="12" fill="#ffdbaf"/><path d="M16 19Q15 4 30 7 41 8 40 18L29 14Q24 20 16 19" fill={dark}/></>
const house=<><path fill={white} d="M9 27v25h38V27"/><path fill={red} d="M3 26 28 6l25 20v4H3Z"/><path fill={gold} d="M15 52V35h11v17M32 36h10v9H32z"/></>
const paper=<><path d="M11 4h26l9 10v38H11Z" fill={white}/><path d="M36 5v11h10M18 24h20M18 31h16M18 38h12" fill={sky}/></>
const money=<><ellipse cx="24" cy="42" rx="18" ry="7" fill={gold}/><path d="M6 41V28h36v13c0 9-36 9-36 0Z" fill="#ffa734"/><ellipse cx="24" cy="28" rx="18" ry="7" fill={gold}/><path d="M6 34c0 9 36 9 36 0"/><circle cx="36" cy="20" r="15" fill={gold}/><path d="m27 14 4 13 5-13 5 13 4-13M26 19h20"/></>
const lens=<><circle cx="22" cy="22" r="16" fill={sky}/><path d="M15 21q0-6 7-6" stroke={white} strokeWidth="4"/><path d="m34 34 15 15" strokeWidth="8"/><path d="m34 34 15 15" strokeWidth="3.5" stroke={gold}/></>
const box=<><path d="M4 16 28 4l24 12v26L28 54 4 42Z" fill={gold}/><path d="m4 16 24 12 24-12v26L28 54V28" fill="#e8972b"/><path d="M16 10l24 12v10l-6 3V25L10 13Z" fill={white}/></>
const car=<><path d="M4 41V29l5-5 7-12h24l7 12 5 5v12Z" fill={blue}/><path d="M12 25h32l-6-10H18Z" fill={sky}/><path d="M8 42v6h8v-6m24 0v6h8v-6" fill={dark}/><path stroke={white} strokeWidth="4" d="M11 32h5m24 0h5"/><path d="M22 37h12"/></>
const flame=<><path d="M27 53C8 51 6 34 13 22c4 5 7 6 7 6C18 20 32 17 25 3q16 6 15 23l5-5c11 23-4 32-18 32" fill={red}/><path d="M28 52q-12-4-5-14l4 2 4-11q13 17-3 23Z" fill={gold}/></>
const symbols:Record<string,ReactNode>={
 home:house,doc:paper,coin:money,search:lens,box,car,person,flame,
 people:<><g transform="translate(2 7) scale(.76)">{person}</g><g transform="translate(19 11) scale(.75)">{person}<path d="M10 50q2-28 36-8v11H10" fill={mint}/></g></>,
 bank:<><path d="M3 21 28 5l25 16H3Zm2 24h46v7H5Z" fill={blue}/><path d="M10 21h7v24h-7zm15 0h6v24h-6zm14 0h7v24h-7z" fill={white}/><circle cx="28" cy="15" r="3" fill={gold}/></>,
 stamp:<><path d="M20 10c0-9 16-9 16 0 0 5-5 16-1 19 15 0 15 3 15 12H6q0-13 15-12c4-3-1-13-1-19Z" fill={red}/><path d="M9 41v5h38v-5" fill={steel}/><path d="M11 52h34" stroke={red} strokeWidth="4"/></>,
 chart:<><path fill={mint} d="M6 49V34h10v15zm17 0V25h10v24zm17 0V16h10v33z"/><path d="M4 28 18 17l8 2L46 5m-10 0h10v8M3 50h51" strokeWidth="3"/></>,
 clock:<><circle cx="28" cy="28" r="23" fill={white}/><circle cx="28" cy="28" r="17" fill="#ddebff" stroke="none"/><path d="M28 13v15l11 5" strokeWidth="4" stroke={blue}/><circle cx="28" cy="28" r="3" fill={gold}/></>,
 shield:<><path d="M7 12 28 4l21 8v11Q49 44 28 53 7 44 7 23Z" fill={mint}/><path d="m17 27 8 8 14-16" strokeWidth="5" stroke={white}/></>,
 med:<><path d="M5 23Q2 7 17 6q7 0 11 8Q33 6 40 6 55 7 51 23q-3 13-23 28Q8 36 5 23Z" fill={red}/><path d="M2 27h16l5-9 6 18 6-11 4 2h15" stroke={white} strokeWidth="3.5"/></>,
 warn:<><path d="M24 8q4-6 8 0l21 38q2 4-4 4H7q-6 0-4-4Z" fill={gold}/><path d="M28 20v13m0 8v1" strokeWidth="5"/></>,
 bill:<><path d="M10 5h36v46l-6-4-6 4-6-4-6 4-6-4-6 4Z" fill={white}/><path d="M17 16h22M17 24h8m9 0h5M17 31h8m9 0h5M27 39h12" stroke={blue} strokeWidth="3"/></>,
 balance:<><path d="M28 6v40m-12 3h24M6 15h44" strokeWidth="4"/><path d="M11 15 3 32h16ZM45 15l-8 17h16Z"/><path d="M3 32a8 8 0 0 0 16 0ZM37 32a8 8 0 0 0 16 0Z" fill={gold}/><circle cx="28" cy="15" r="5" fill={blue}/></>,
 tools:<path d="M45 5a14 14 0 0 0-18 18L6 43c-6 7 2 14 9 9l20-21a14 14 0 0 0 17-18L41 23l-7-7Z" fill={steel}/>,
 ship:<><path d="M10 33V14h21v18M16 14V6h6v8m10 18V20h14v12" fill={gold}/><path d="M4 30h48l-9 14H12Z" fill={blue}/><path d="M3 49q6 6 12 0 6 6 12 0 6 6 12 0 6 6 12 0" stroke={blue} strokeWidth="3"/></>,
 cart:<><path d="M3 9h8l7 30h26l8-22H14" fill={mint}/><path d="M24 22v10m9-10v10m9-10v10"/><circle cx="21" cy="48" r="4" fill={dark}/><circle cx="42" cy="48" r="4" fill={dark}/></>,
 bell:<><path d="M8 42q6-8 6-19 1-12 14-12t14 12q0 11 6 19ZM23 43q5 15 10 0Z" fill={gold}/><path d="M28 11V5M11 8l-6 9m40-9 6 9"/></>,
}
export const hasSymbol=(name:string)=>Object.hasOwn(symbols,name)
export function SymbolArt({name}:{name:string}){
 return <svg className="sn-icon" viewBox="0 0 56 56" fill="none" stroke={dark} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{symbols[name]??paper}</svg>
}

function Arrow({d,x,y,angle=0,tone=blue}:{d:string;x:number;y:number;angle?:number;tone?:string}){
 return <g stroke={tone}><path d={d} strokeDasharray="6 6" strokeWidth="3"/><path transform={'translate('+x+' '+y+') rotate('+angle+')'} d="m-10-6 10 6-10 6Z" fill={tone}/></g>
}
const wheels=[73,277].map(x=><g key={x} transform={'translate('+x+' 123)'}>
 <circle r="28" fill={dark}/><circle r="18" fill={white}/><circle r="10" fill={steel}/>
 <path d="M0-14V14M-14 0H14" strokeWidth="3"/><circle r="5" fill={gold}/></g>)
const coach=<>
 <path d="M17 125q-9-13 0-40L31 74l50-6 56-41q30-10 106 1l58 42 26 7 14 32-6 16h-23q-9-41-36-40-28 0-36 40H109q-5-42-36-42-28 0-36 42Z" fill={blue} strokeWidth="3"/>
 <path d="M105 66 142 35Q165 30 238 36l49 32Z" fill={sky}/>
 <path d="m185 34 4 34m0 0 3 48m-84-48 12 47h116l30-47M149 77h21m42 0h21" stroke={dark} strokeWidth="3"/>
 <path d="m20 88 35-7-8 10-29 6" fill={gold}/><path d="m316 83 16 6 3 10-18-5Z" fill={red}/>{wheels}
</>
const boat=<>
 <path d="M18 96h246l30-17h53l-42 57H49Z" fill={blue} strokeWidth="3"/>
 <path d="M34 117h288l-17 19H49Z" fill="#ef6e52"/>
 <path d="M41 95V47h61v48M32 47V32h74v15M50 32V17h11v15" fill={white}/>
 <path d="M39 39h59M54 59h32M54 68h18" strokeWidth="4"/>
 {[0,1,2].map(i=><g key={i} transform={'translate('+(113+53*i)+' 0)'}>
 <rect y={63} width="50" height="31" rx="2" fill={[gold,red,mint][i]}/><path d="M9 69V88M19 69v19m10-19v19m10-19v19"/>
 {i!==2&&<><rect y={31} width="50" height="31" rx="2" fill={[mint,gold][i]}/><path d="M9 36v19m10-19v19m10-19v19m10-19v19"/></>}</g>)}
 <path d="M10 137q20-10 41 0t42 0 42 0 42 0 42 0 42 0 42 0 42 0" strokeWidth="5" stroke="#4390d8"/><path d="M25 151h75m94 0h119" stroke="#82c1e8" strokeWidth="4"/>
</>
const factory=<>
 <path d="M13 146h334" strokeWidth="4"/><path d="M106 104V23h22v81m7 0V11h22v93" fill={steel}/>
 <path d="M106 30h22m8-10h20" strokeWidth="6" stroke={red}/>
 <path d="M25 144V77l50-27v27l55-25v25l50-25v92Z" fill="#accfee"/><path d="M34 95h48v49H34Z" fill={white}/>
 <path d="M41 106h34m-34 8h34m-34 8h34" stroke={steel} strokeWidth="5"/>
 <g transform="translate(106 85) scale(.95)">{box}</g><g transform="translate(25 9) scale(1.6)">{flame}</g>
 <g transform="translate(250 55) scale(1.7)">{house}</g>
 <path d="M174 34q32 2 40 26M187 55l14 13" strokeDasharray="4 5" stroke={red} strokeWidth="4"/>
 <g transform="translate(184 91)">{person}</g>
</>
const bone=<path d="M23 23c-18-13-23 15-8 19-12 7-6 29 10 20q10-9 21-9h36q13 0 21 10c16 10 23-14 10-21 13-6 7-31-10-19-7 7-12 9-21 9H46q-12 0-23-9Z" fill="#ffe1a4" stroke="#805537" strokeWidth="2.8"/>
function Anatomy({knee,active}:{knee:boolean;active:number}){
 const xy=knee?[[143,98],[145,238],[220,293]]:[[130,127],[172,102],[113,300]]
 const tags=knee?['대퇴골','전방십자인대','반월상연골']:['갈비뼈','어깨뼈와 빗장뼈','대퇴골']
 return <StudyGraphic className="sn-scene sn-plate" role="img" aria-label={knee?'오른 무릎을 앞에서 본 그림. 슬개골을 제거한 상태.':'인체 뼈대의 앞모습'} viewBox="0 0 360 236">
  <rect width="360" height="236" fill={white}/>
  <image href={knee?kneePlate:bodyPlate} x={18} y={4} width={knee?125:118} height={228} preserveAspectRatio="xMidYMid meet"/>
  {xy.map(([px,py],i)=>{
   const x=18+px*(knee?228/550:228/521),y=4+py*(knee?228/550:228/521),yy=[45,107,176][i]
   const tone=i===active?blue:dark
   return <g key={i} fill={tone}>
    <path d={'M'+x+' '+y+' L'+(i===1&&!knee?'142 65':'151 '+yy)+' L168 '+yy} stroke={tone} strokeWidth={i===active?2:1.2} fill="none"/>
    <circle cx={x} cy={y} r={i===active?6:4} stroke="white" strokeWidth="1.5"/>
    <circle cx={180} cy={yy} r="12"/><text fontSize="14" fontWeight="800" x="180" y={yy+5} textAnchor="middle" fill="white">{i+1}</text>
    <text fontSize="17" x="198" y={yy+6} fontWeight={i===active?900:650}>{tags[i]}</text>
   </g>})}
 </StudyGraphic>
}


// 그림은 위치·순서를 이해하기 위한 모식도다. 축척 또는 진단 영상으로 사용하지 않는다.
const figures:Record<string,[string,ReactNode,number[][]?]>={
 fracture:['왼쪽부터 골절선, 외부와 통하는 상처, 골절 부위의 유합',<>
   {[0,1,2].map(i=><g key={i} transform={'translate('+(5+118*i)+' 8)'}>
    <rect x="2" y="30" width="110" height="102" rx="46" fill="#ffe3da" stroke="none"/>
    <g transform="translate(22 132) rotate(-90) scale(.82)">{bone}</g>
    {i===2?<><ellipse cx="57" cy="78" rx="17" ry="22" fill="#ffce70" opacity=".85"/><path d="M43 68q11 16 26 17M42 82l15 8" stroke="#b27a41" strokeWidth="2" strokeDasharray="3 4"/></>:<path d="m46 70 15 6-9 5 16 6" stroke={red} strokeWidth="4"/>}
    {i===1&&<path d="M69 87 86 79l5 6 25-9" stroke={red} strokeWidth="5"/>}
   </g>)}
 </>],
 growth:['긴뼈 끝 성장판, 성장판을 지나는 손상, 한쪽 성장이 달라진 예',<>
   {[0,1,2].map(i=><g key={i} transform={'translate('+(17+118*i)+' 0)'}>
     <path d="M24 64Q3 40 16 30q7-8 17-2 12 4 23-1 18-6 21 10 4 9-14 28L60 128H28Z" fill="#ffe5ad"/>
     <path d="M17 50 Q23 54 40 50T72 50" stroke={mint} strokeWidth="8"/>
     {i===1&&<path d="m36 25 6 15-5 12 29-2" stroke={red} strokeWidth="4"/>}
     {i===2&&<path d="M22 50h16" stroke={red} strokeWidth="8"/>}
     <path d={i===2?'M27 68 34 138h34L59 69':'M26 69v67h36V69'} fill="#ffe5ad"/>
   </g>)}
 </>],
 blood:['산소를 나르는 적혈구, 방어에 관여하는 백혈구, 상처에 모인 혈소판',<>
  <rect x="8" y="24" width="344" height="112" rx="50" fill="#ffe2dd" stroke="#b94040"/>
  {[[36,80,14],[79,62,-17],[71,111,27],[131,102,-20],[226,69,20],[320,90,8]].map(([x,y,a],i)=>
    <g key={i} transform={'translate('+x+' '+y+') rotate('+a+')'} stroke="#ac3829"><ellipse rx="23" ry="15" fill="#fb6f5c"/><ellipse rx="12" ry="6" fill="#d6474b"/></g>)}
  <circle cx="174" cy="76" r="34" fill="#f5f0ff" stroke="#8161be"/>
  <path d="M148 74c0-30 40-28 30-7 25-27 41 24 10 21-2 30-45 4-24-8q-16 8-16-6" fill="#9667cb" stroke="#7859be"/>
  <path d="M266 24 272 9l6 18 7-10 7 7" fill="#ffe2dd" stroke={red}/>
  {[0,1,2,3,4,5,6].map(i=><ellipse key={i} cx={269+((i*11)%28)} cy={28+5*i} rx="8" ry="5" fill={gold} stroke="#a47918"/>)}
 </>,[[62,59],[175,40],[297,34]]],
 sugar:['혈액에서 세포로 포도당이 이동하는 과정과 인슐린 신호',<>
  <rect x="10" y="43" width="340" height="78" rx="39" fill="#ffded3" stroke={red}/>
  {[38,74,109,152,236].map((x,i)=><path key={x} d="M-10 0l5-9H5l5 9-5 9H-5Z" transform={'translate('+x+' '+(i%2?94:69)+')'} fill={gold}/>)}
  <circle cx="290" cy="83" r="59" fill="#b5ebdc"/><circle cx="308" cy="87" r="16" fill={mint}/>
  <path d="M172 30v20m-10-31 10 11 10-11M213 30V50m-12-31 12 11 12-11M230 59h22v18h-22m1 25h19" strokeWidth="5" stroke={blue}/>
  <Arrow d="M137 86H262" x={266} y={86}/>
  <path d="M175 128h37m-11-9 11 9-11 9" stroke={mint} strokeWidth="4"/>
 </>],
 gcs:['글래스고 혼수척도에서 관찰하는 눈과 언어, 운동 반응',<>
  <path d="M9 79Q59 17 109 79 59 141 9 79Z" fill={white}/><circle cx="59" cy="79" r="22" fill={sky}/><circle cx="59" cy="79" r="12" fill={dark}/><circle cx="64" cy="73" r="4" fill={white}/>
  <path d="M140 46q41-27 79 0v52l-39 7-24 18 5-20-21-5Z" fill={gold}/>
  <path d="M155 73v6m12-16v24m12-35v43m12-32v24m12-14v6" strokeWidth="5"/>
  <path fill="#ffd3ae" d="M268 130q0-15-13-35l-13-16q-7-15 5-14l19 13-3-37q5-13 13-4l4 29v-42q7-11 13 0l2 41 3-36q8-10 13 2l-2 37 5-22q11-8 12 4l-3 38q-1 15-12 42Z"/>
  <path d="M272 86q22 5 22 21"/>
 </>],
 heart:['오른심장은 폐로, 폐는 왼심장으로, 왼심장은 온몸으로 혈액을 보낸다. 파랑은 상대적으로 산소가 적은 구간이다.',<>
  <path d="M177 63V20m0 23-24 37m24-37 26 37" stroke="#6c919e" strokeWidth="7"/>
  <path d="M163 45c-17-17-38 31-37 49q0 19 33 5 17-7 4-54Zm29 0c17-17 38 31 37 49q0 19-33 5-17-7-4-54Z" fill="#ffd2c8"/>
  <g transform="translate(12 26) scale(1.65)">{symbols.med}</g><g transform="translate(249 26) scale(1.65)">{symbols.med}</g>
  <path d="M27 64C24 39 49 23 60 51Q73 30 91 46L60 109Q44 95 27 64" fill={blue} stroke="none"/>
  <Arrow d="M81 42Q99 12 133 32" x={136} y={33} angle={24}/>
  <Arrow d="M225 33Q254 15 277 42" x={277} y={42} angle={28} tone={red}/>
  <Arrow d="M310 114Q272 148 196 142" x={196} y={142} angle={180} tone={red}/>
  <Arrow d="M157 142Q83 149 56 117" x={56} y={117} angle={225}/>
  <g transform="translate(160 115) scale(.7)">{person}</g>
 </>,[[51,46],[180,72],[297,46]]],
 pressure:['구획을 가로로 자른 모식도. 근육이 부으면서 혈관이 눌리고 혈류가 줄어드는 과정',<>
  {[0,1,2].map(i=><g transform={'translate('+(60+i*118)+' 80)'} key={i}>
   <circle r="51" stroke={dark} strokeWidth="4" fill="#ffebd9"/>
   <ellipse rx={40+i*3} ry={28+i*7} fill="#ec9173" stroke="#ac492f"/>
   <ellipse rx="17" ry={15-i*6} fill="#bb242d" stroke={white} strokeWidth="3"/>
   {i>0&&<path d="M0-46v24m-7-7 7 7 7-7M0 46V22m-7 7 7-7 7 7" strokeWidth="4"/>}
  </g>)}
 </>],
 tnm:['원발 부위의 종양, 구역 림프절, 먼 부위 전이를 따로 확인하는 모식도',<>
  <path d="M16 68q45-69 88 0t-19 62L16 104Z" fill="#ffe3d1"/>
  <path d="M98 82h46m67 0h63" stroke={steel} strokeDasharray="4 8" strokeWidth="4"/>
  <path d="M136 52q47-44 64-10t11 82m-63-29 30-13 5 58" stroke={mint} strokeWidth="4"/>
  {[[146,43],[172,32],[185,78],[204,54],[210,105],[151,93],[181,120]].map(([x,y])=><ellipse key={x} cx={x} cy={y} rx="13" ry="10" fill={mint}/>)}
  <path d="M263 44q44-34 76 5l-19 68-47 16q-32-46-10-89Z" fill="#d2defd"/>
  {[52,176,290].map((x,i)=><g key={x} transform={'translate('+x+' 81) scale('+(i===0?1:.59)+')'} stroke="#972f40" fill={red}>{[[0,0],[10,11],[-7,12],[13,-6],[0,-9]].map(([cx,cy],i)=><circle key={i} cx={cx} cy={cy} r="8"/>)}</g>)}
 </>],
 fire:['공장 화재와 주변의 물건, 이웃집 피해',factory,[[54,46],[137,107],[292,96]]],
 ship:['선박의 본체와 운송 중인 화물',boat],
 car:['차량의 부품과 차체 골격',coach,[[68,89],[187,59],[292,90]]],

 engine:['4행정 기관의 흡입·압축·팽창·배기. 피스톤의 움직임을 화살표로 표시',<>
  {[0,1,2,3].map(i=><g key={i} transform={'translate('+(11+88*i)+' 5)'}>
    <path d="M7 101V21h59v80" strokeWidth="7" stroke={steel}/>
    <rect x="11" y="24" width="51" height={i%2?19:55} fill={[sky,sky,'#ffbe72','#c3d3db'][i]} stroke="none"/>
    <path d={'M25 8v'+(i===0?23:14)+'m-8 0h16M48 8v'+(i===3?23:14)+'m-8 0h16'} strokeWidth="4"/>
    <circle cx="36" cy="128" r="13" fill={steel}/>
    <path d={'M36 128 36 '+(i%2?53:85)} strokeWidth="8"/>
    <rect x="11" y={i%2?43:80} width="51" height="17" rx="3" fill={white}/>
    <path d={'M13 '+(i%2?49:86)+'h47'} strokeWidth="3" stroke={dark}/>
    {i===2&&<g transform="translate(22 28) scale(.53)">{flame}</g>}
    <Arrow d={i%2?'M76 96V50':'M76 47V88'} x={76} y={i%2?48:92} angle={i%2?-90:90} tone={i===2?red:blue}/>
  </g>)}
 </>],
 drive:['변속기에서 차동장치로, 다시 구동축을 통해 좌우 바퀴로 회전이 전달된다.',<>
  <rect x="21" y="45" width="91" height="71" rx="9" fill={sky}/>
  {[44,77].map((cx,i)=><g key={cx}><circle cx={cx} cy={i?70:93} r={i?23:14} fill={white} strokeWidth="6" strokeDasharray="6 3"/><circle cx={cx} cy={i?70:93} r="5" fill={blue}/></g>)}
  <path d="M112 79h119M235 34v99" stroke={steel} strokeWidth="12"/>
  <path d="M112 79h112M235 34v99" strokeWidth="2"/>
  <circle cx="235" cy="79" r="33" fill={mint}/><path d="m213 79 22-20 21 20-21 20Z" fill={white}/>
  {[14,120].map(y=><g key={y}><rect x="200" y={y} width="70" height="26" rx="7" fill={dark}/><path d={'M215 '+(y+3)+'v19m8-19v19m8-19v19m8-19v19m8-19v19m8-19v19'} stroke={steel}/></g>)}
  <Arrow d="M131 65h47" x={181} y={65}/><Arrow d="M276 27h65" x={343} y={27}/><Arrow d="M276 133h40" x={317} y={133}/>
 </>,[[63,43],[199,80],[283,100]]],
 sensor:['바퀴 속도 센서 신호가 전자제어장치에 들어가고 제어 명령이 밸브에 전달되는 예',<>
   <g transform="translate(58 80)"><circle r="39" fill={steel} strokeWidth="8" strokeDasharray="6 5"/><circle r="21" fill={white}/><path d="M37-42h23v18H37Z" fill={gold}/></g>
   <path d="M108 58v25h9V59h10v24h10V60h13" stroke={blue} strokeWidth="3"/>
   <rect x="150" y="45" width="68" height="69" rx="9" fill={mint}/>
   <rect x="164" y="60" width="40" height="39" rx="6" fill={dark}/>
   <text fill="white" stroke="none" fontWeight="800" x="167" y="84" fontSize="16">ECU</text>
   <path d="M161 38v7m12-7v7m12-7v7m12-7v7m10-7v7m-46 69v7m12-7v7m12-7v7m12-7v7m10-7v7"/>
   <Arrow d="M222 79h41" x={264} y={79}/><path d="M270 63h29V41h24v22h26v35h-79Z" fill={steel}/>
   <path d="M270 79h79" stroke={blue} strokeWidth="7"/><path d="M310 43v35m-10 0h20" stroke={red} strokeWidth="7"/>
 </>],
 brake:['제동 페달과 유압 관, 디스크를 잡는 캘리퍼, 회전속도를 감지해 압력을 조절하는 ABS',<>
  <path d="M74 24 34 113" strokeWidth="9"/><rect x="12" y="106" width="47" height="22" rx="7" transform="rotate(25 35 117)" fill={dark}/>
  <path d="M64 60h65" strokeWidth="8" stroke={steel}/><rect x="87" y="44" width="48" height="33" rx="6" fill={sky}/>
  <path d="M135 59h47m39 0h66" stroke={blue} strokeWidth="8"/>
  <rect x="167" y="35" width="60" height="54" rx="8" fill={mint}/>
  <text x="197" y="68" fontSize="18" fontWeight="900" textAnchor="middle" fill={dark} stroke="none">ABS</text>
  <circle cx="289" cy="83" r="57" fill={steel}/><circle cx="289" cy="83" r="44" strokeDasharray="3 7" strokeWidth="4"/>
  <circle cx="289" cy="83" r="22" fill={white}/><circle cx="289" cy="83" r="9" fill={dark}/>
  <path d="M245 105Q225 67 263 44l-18-18Q197 59 218 116Z" fill={red} strokeWidth="2.6"/>
  <path d="M197 89v42h62" strokeDasharray="4 4" strokeWidth="3"/><rect x="254" y="124" width="17" height="12" fill={gold}/>
  <Arrow d="M15 80H43" x={47} y={80} tone={red}/>
 </>,[[114,35],[245,78],[195,111]]],
 assist:['앞차를 감지하고 경고를 보내거나 제동을 보조하는 기능',<>
   <path d="M12 134h336M26 144h31m25 0h32m18 0h32m18 0h32m18 0h32m18 0h32" stroke={steel} strokeWidth="4"/>
   <path d="m190 98 80-40v65Z" fill="#8ddad8" stroke="none"/>
   <g transform="translate(199 51) scale(-.54 .54)">{coach}</g>
   <g transform="translate(259 60) scale(.48)">{coach}</g>
   <path d="M210 72q12 24 0 47m14-52q15 28 0 54" strokeWidth="4" stroke={blue}/>
   <g transform="translate(100 9) scale(.75)">{symbols.warn}</g>
   <path d="M11 122h38M25 114h16" strokeWidth="3" stroke={red}/>
 </>,[[218,88],[150,36],[63,100]]],
 electric:['배터리와 인버터, 구동 모터와 바퀴. 위는 구동, 아래는 회생제동 때의 에너지 방향',<>
  <rect x="16" y="50" width="95" height="62" rx="8" fill={white}/>
  <path d="M30 50V39h16v11m37 0V39h16v11" fill={steel}/>
  {[24,45,66,87].map(x=><rect key={x} x={x} y="61" width="14" height="40" rx="2" fill={mint}/>)}
  <rect x="147" y="55" width="60" height="51" rx="6" fill={dark}/>
  <path d="M156 71h42m-42 18q10-16 21 0t21 0" stroke={white} strokeWidth="3"/>
  <rect x="246" y="54" width="50" height="52" rx="6" fill={steel}/><path d="M253 61v38m10-38v38m10-38v38m10-38v38" stroke={blue} strokeWidth="3"/>
  <path d="M111 81h36m60 0h39m49 0h23" strokeWidth="6"/>
  <rect x="315" y="38" width="29" height="85" rx="9" fill={dark}/>
  <Arrow d="M66 30q74-18 204 0" x={272} y={30} angle={10}/>
  <Arrow d="M271 124q-97 36-203 4" x={67} y={128} angle={195} tone="#13816f"/>
 </>,[[62,84],[242,48],[174,128]]],
 cool:['압축기에서 응축기, 팽창장치, 증발기를 거쳐 되돌아오는 냉매 순환',<>
  <path d="M57 90V35H258" stroke={red} strokeWidth="7"/>
  <path d="M259 35h45v90H55V86" stroke={blue} strokeWidth="7"/>
  <circle cx="56" cy="82" r="28" fill={steel}/><path d="M41 70h28l-14 23Z" fill={white}/>
  <rect x="117" y="20" width="88" height="32" rx="3" fill="#ffd9b9"/><path d="M125 47 133 25l8 21 8-21 8 21 8-21 8 21 8-21 8 21 8-21" stroke={red}/>
  <path d="M245 20l31 30V20l-31 30Z" fill={gold}/>
  <rect x="220" y="108" width="77" height="34" rx="5" fill={sky}/>
  <path d="M227 135 235 114l8 21 8-21 8 21 8-21 8 21 8-21" stroke={blue}/>
  <Arrow d="M218 35h15" x={236} y={35} tone={red}/>
  <Arrow d="M304 59v32" x={304} y={91} angle={90}/>
  <Arrow d="M184 125h-35" x={148} y={125} angle={180}/>
  <path d="M128 104V68m-7 7 7-7 7 7m35 29V68m-7 7 7-7 7 7" stroke={red} strokeWidth="3"/>
  <path d="M227 65v29m-7-7 7 7 7-7m28-22v29m-7-7 7 7 7-7" stroke={blue} strokeWidth="3"/>
 </>,[[42,74],[158,24],[283,126]]]
}
export function Picture({kind,active,id}:{kind:string;active:number;id:string}){
 if(kind==='knee'||kind==='skeleton')return <Anatomy knee={kind==='knee'} active={active}/>
 const row=figures[kind]
 if(!row)return null
 const [title,scene,marks]=row
 const [x,y]=(marks||[[60,24],[180,24],[300,24]])[active]
 const marked=id.startsWith('M')||id.startsWith('E')&&kind!=='engine'
 return <StudyGraphic role="img" aria-label={title} className="sn-scene" viewBox="0 0 360 163" fill="none" stroke={dark} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
  {scene}
  {kind==='engine'&&<rect x={[6,181,269][active]} y="7" width={active===0?172:84} height="148" rx="11" stroke={blue} strokeWidth="3"/>}
  {marked&&<g className="sn-pin" key={active}>
    <circle cx={x} cy={y} r="14" stroke="white" strokeWidth="3" fill="#1b3bb2"/>
    <text x={x} y={y+6} textAnchor="middle" fill="white" stroke="none" fontSize="17" fontWeight="900">{active+1}</text>
  </g>}
 </StudyGraphic>
}
