import {Arrow,Pin} from './SketchMarks'

const ink='#173758',accent='#5b53b8',jade='#087e7d',warm='#d06828',pale='#f0e7db'
function Person({x,y}:{x:number;y:number}){
 return <g transform={`translate(${x} ${y})`}>
  <path d="M-30 34V17Q-26 0 -12 -1H11Q28 1 30 17V34Z" fill={accent} stroke={ink} strokeWidth="2"/>
  <path d="M-8 -15V1Q0 11 8 1V-15" fill="#f3b28e" stroke={ink} strokeWidth="2"/>
  <rect x="-16" y="-41" rx="14" width="32" height="34" fill="#ffd2ae" stroke={ink} strokeWidth="2"/>
  <path d="M-17 -22Q-25 -49 -3 -47Q20 -50 18 -22Q12 -24 8 -34Q0 -24 -17 -22" fill={ink}/>
  <path d="M-18 20V34M19 20V34" stroke={ink} strokeWidth="2"/>
 </g>
}
function Office({x,y,color=jade}:{x:number;y:number;color?:string}){
 return <g transform={`translate(${x} ${y})`} stroke={ink} strokeWidth="2.1">
  <path d="M-30 36V-32H14V36Z" fill="#fff"/>
  <path d="M6 36V-14H32V36M-36 36H37" fill={color}/>
  {[-23,-9,5].map(p=><path key={p} d={`M-22 ${p}h7m6 0h7`} stroke={color} strokeWidth="7"/>)}
  <path d="M-15 35V21H-4V35" fill={ink}/>
  <path d="M13 1h11M13 12h11M13 23h11" stroke="white" strokeWidth="4"/>
 </g>
}
export function Coins({x,y}:{x:number;y:number}){
 return <g transform={`translate(${x} ${y})`} stroke="#985119" strokeWidth="2.3">
   {[12,3,-6,-15].map(h=><g transform={`translate(0 ${h})`} key={h}>
    <path d="M-23 -5v9c0 9 46 9 46 0v-9" fill="#f2ac39"/>
    <ellipse cy="-5" rx="23" ry="7" fill="#ffe691"/>
   </g>)}
   <circle cx="17" cy="7" r="18" fill="#fff2b9"/>
   <path d="M6 -1L12 15L17 2L22 15L28 -1M6 7H28" strokeLinecap="round" strokeLinejoin="round"/>
 </g>
}
function Letter({reply}:{reply:boolean}){
 return <g transform="translate(179 74)" stroke={ink} strokeWidth="2.6" strokeLinejoin="round">
  <rect x="-35" y="-19" width="70" height="48" rx="5" fill="#fdc575"/>
  <path d="M-33 -15L0 10L33 -15M-33 26L-10 5M33 26L10 5" fill="#ffddab"/>
  <path d="M-27 -11V-36H26V-11L0 10Z" fill="white"/>
  {reply?<path d="M-12 -16l9 9 15 -17" stroke={jade} strokeWidth="6"/>:<path d="M-15 -25H15M-15 -15H10" stroke={accent} strokeWidth="4"/>}
 </g>
}
function Contract({i}:{i:number}){
 const received=i%2===1
 return <>
  <path d="M20 149H340" stroke="#bfd8e5" strokeWidth="3"/>
  <Person x={59} y={112}/><Office x={301} y={112}/>
  {i<2?<Letter reply={received}/>:<Coins x={176} y={78}/>}
  <Arrow x={received?242:117} y={126} length={125} angle={received?180:0} color={received?jade:accent}/>
  <Pin n={1} x={52} y={183} to={[60,132]}/>
  <Pin n={2} x={308} y={183} to={[298,134]}/>
  <Pin n={3} x={219} y={23} to={[187,57]}/>
 </>
}
function Reinsurance({i}:{i:number}){
 const original=i===0
 return <>
   <rect x={original?7:127} width="226" rx="20" y="40" height="114" fill={i===2?'#fce6bf':'#cbeae7'} stroke={i===2?warm:jade} strokeWidth="2.5"/>
   <Person x={51} y={105}/><Office x={180} y={105}/><Office x={307} y={105} color={accent}/>
   <Arrow x={90} y={103} length={44} color={original?jade:'#9dabb9'} dash={!original}/>
   <Arrow x={223} y={103} length={42} color={i===2?warm:original?'#9dabb9':jade} dash={original}/>
   {i!==2?<path d={`M${original?99:231} 57h24v29h-24z`} fill="white" stroke={ink} strokeWidth="2"/>:<>
    <path d="M221 44v30h12M264 44v30h-12" stroke={warm} strokeWidth="3"/>
    <path d="M215 38Q242 4 269 38" stroke={warm} strokeWidth="3" strokeDasharray="5 4"/>
   </>}
   <Pin n={1} x={48} y={184} to={[51,131]}/><Pin n={2} x={180} y={184} to={[178,133]}/><Pin n={3} x={306} y={184} to={[307,133]}/>
 </>
}
function Reserves({i}:{i:number}){
 return <>
   <rect x="14" y="48" width="72" height="77" rx="9" fill="white" stroke={ink} strokeWidth="2.5"/>
   <path d="M16 67H84" stroke={accent} strokeWidth="12"/>
   <path stroke={ink} strokeWidth="4" strokeLinecap="round" d="M30 40V57M69 40V57M29 85h8m9 0h8m9 0h8m-42 17h8m9 0h8m9 0h8"/>
   <Arrow x={94} y={94} length={32}/>
   {[false,true].map((risk,j)=><g key={j} transform={`translate(${141+108*j} 36)`}>
    <rect width="95" height="110" y="3" rx="9" fill={i===j?'#fcf8ea':'#dae8ef'} stroke={i===j?ink:'#b6cdda'} strokeWidth={i===j?3:1.5}/>
    <path d="M13 4v108" stroke={i===j?accent:'#b6cdda'} strokeWidth="6"/>
    {risk?<g>
     <path d="M25 49Q16 33 34 30Q42 7 61 22Q83 19 81 44Q77 53 59 53H37Q28 53 25 49Z" fill="#435c81"/>
     <path d="M55 38L37 62H47L40 81L71 51H58L65 38Z" fill="#ffc84f" stroke="#945223" strokeWidth="2"/>
    </g>:<Coins x={50} y={52}/>}
    <path d="M29 94h48" stroke={i===j?jade:'#92aab6'} strokeWidth="5"/>
   </g>)}
   <Pin n={1} x={48} y={177} to={[54,111]}/><Pin n={2} x={181} y={183} to={[193,133]}/><Pin n={3} x={302} y={183} to={[301,133]}/>
 </>
}
function Parts({scene,i}:{scene:string;i:number}){
 const time=scene==='earned',ratio=scene==='revenue'
 const n=time?4:10,split=time?1:7,end=ratio?9:n,step=300/n
 const quota=(j:number)=>j<split?jade:j<end?accent:undefined
 const m=30+split*step
 return <>
   {Array.from({length:n},(_,j)=>{
     const hot=(i===2||(i===0?j<split:j>=split))&&j<end
     return <g key={j} transform={`translate(${30+j*step} 65)`}>
      <rect width={step-4} height="67" rx="6" fill={hot?quota(j):'#fdfefe'} stroke={quota(j)??'#8aa0b0'} strokeWidth={hot?3:2} strokeDasharray={j>=end?'5 4':undefined}/>
      {j<end&&<path d={j<split?`M6 36l5 7 ${step-21} -18`:`M6 28H${step-10}M6 39H${step-10}`} stroke={hot?'white':quota(j)} strokeLinecap="round" strokeWidth="3"/>}
     </g>
   })}
   <path d={`M31 54V45H${m-10}V54M${m+5} 54V45H${30+end*step-5}V54`} stroke={ink} strokeWidth="2.5"/>
   <path d={`M30 142V153H${30+end*step-5}V142`} stroke={i===2?warm:ink} strokeWidth={i===2?5:2.3}/>
   {time&&<path d={`M${m-2} 12V163`} stroke={warm} strokeWidth="3.2" strokeDasharray="6 5"/>}
   <Pin n={1} x={72} y={21} to={[(30+m)/2,45]}/><Pin n={2} x={276} y={21} to={[(m+30+step*end)/2,45]}/><Pin n={3} x={180} y={185} to={[180,153]}/>
 </>
}


function Growth({compound}:{compound:boolean}){
 return <>
  <path d="M12 158H348" stroke="#abbfce" strokeWidth="2"/>
  {[0,1,2].map(j=><g key={j} transform={`translate(${26+115*j} 0)`}>
    <rect y="67" width="74" height="90" rx="5" fill={jade}/>
    {Array.from({length:j},(_,n)=><rect key={n} y={56-11*n} width="74" height="9" rx="2" fill={accent}/>)}
    {j===2&&compound&&<>
     <rect x="0" y="33" width="7.4" height="9" rx="1.8" fill={warm}/>
     <circle cx="4" cy="38" r="13" stroke={warm} strokeWidth="2.5"/>
     <path d="M171 65Q190 14 243 32" transform="translate(-256 0)" stroke={warm} strokeWidth="2.5" strokeDasharray="5 4"/>
    </>}
    <path d="M15 112H59M37 89v46" stroke="#ceeae8" strokeWidth="6" strokeLinecap="round" opacity=".55"/>
    {j<2&&<Arrow x={81} y={114} length={26}/>}
    <Pin n={j+1} x={37} y={184} to={[37,150]}/>
  </g>)}
 </>
}
function Absence({auto}:{auto:boolean}){
 const part=auto?85:70
 return <>
  <g stroke={ink} strokeWidth="2">
    <rect x="18" y="51" width="103" height="87" rx="12" fill="white"/>
    <path d="M20 73H120" stroke={auto?jade:accent} strokeWidth="13"/>
    <path d="M37 43V61M102 43V61" strokeWidth="5" strokeLinecap="round"/>
  </g>
  {[0,1,2,3,4].map(n=><rect key={n} x={26+n*18} y="89" width="15" height="31" rx="3" fill={auto?jade:accent}/>)}
  <Arrow x={132} y={107} length={29}/>
  <rect x="174" y="42" width="52" height="100" rx="5" fill="white" stroke={ink} strokeWidth="2.3"/>
  <rect x="175" y={142-part} width="50" height={part-1} rx="4" fill={auto?jade:accent}/>
  {[0,1,2,3,4,5,6,7,8].map(i=><path key={i} stroke={ink} strokeWidth="1.5" d={`M174 ${132-10*i}h10`}/>)}
  <Arrow x={237} y={107} length={28}/>
  <Coins x={305} y={103}/>
  <Pin n={1} x={69} y={177} to={[67,118]}/><Pin n={2} x={201} y={181} to={[200,132]}/>
  <Pin n={3} x={313} y={172} to={[283,114]}/>
 </>
}

export function MoneySketch({scene,index:i}:{scene:string;index:number}){
 switch(scene){
  case 'contract':return <Contract i={i}/>
  case 'reserve':return <Reserves i={i}/>
  case 'reinsure':return <Reinsurance i={i}/>
  case 'premium':case 'earned':case 'revenue':return <Parts scene={scene} i={i}/>
  case 'recovery':return <Growth compound={i===1}/>
  case 'absence':return <Absence auto={i===1}/>
  default:return null
 }
}
