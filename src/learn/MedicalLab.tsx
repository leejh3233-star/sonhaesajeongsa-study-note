import {useState} from 'react'
import {Choose,Explain,type LabSet} from './LabTools'
import {StudyGraphic} from './StudyGraphic'

const growthTypes=[
 ['성장판을 따라 갈라져요','뼈끝과 몸통 쪽이 성장판에서 갈라져요. 뼈끝 안으로 선이 꺾이지 않아요.','M57 147H199'],
 ['몸통 쪽으로 꺾여요','성장판 일부를 지나다가 뼈 몸통과 성장판 사이인 골간단 쪽으로 이어져요.','M57 147H153L183 111'],
 ['관절 쪽으로 꺾여요','성장판 일부와 뼈끝인 골단을 지나 관절면까지 이어져요.','M57 147H142L132 214'],
 ['세 구역을 관통해요','골간단에서 성장판을 가로질러 골단의 관절면까지 이어져요.','M181 106L139 147L123 213'],
 ['성장판이 눌려요','위아래로 세게 눌린 손상이에요. 선이 어느 쪽으로 나갔는지보다 압박에 주목해요.','']
]
function Growth(){
 const [at,set]=useState(1)
 const [name,note,line]=growthTypes[at]
 const types=['Ⅰ형','Ⅱ형','Ⅲ형','Ⅳ형','Ⅴ형']
 return <>
  <figcaption>성장판에서 어느 쪽으로 꺾였나요?</figcaption>
  <p>긴뼈 한쪽 끝을 단순하게 그렸어요. 가운데 청록색 띠가 성장판이에요. 유형을 바꿔 붉은 표시를 따라가 보세요.</p>
  <Choose label="성장판 손상 유형" list={types} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 252" role="img" aria-label={'살터 해리스 '+(at+1)+'형. '+name}>
   <path d="M90 10H166Q161 87 182 108Q200 127 199 140H57Q56 127 74 108Q95 88 90 10Z" stroke="#865432" strokeWidth="2.3" fill="#f7dbad"/>
   <path d="M106 10H150V66L160 102Q128 92 96 102L106 66Z" fill="#fff5e3"/>
   <rect x="57" y="141" width="142" height="12" rx="4" fill="#007367"/>
   <path d="M57 154H199C222 210 168 214 128 214S34 210 57 154Z" fill="#ffdfa9" stroke="#865432" strokeWidth="2.3"/>
   <path d="M57 201Q77 217 128 217T199 201" fill="none" stroke="#5f82b9" strokeWidth={6} strokeLinecap="round"/>
   <g fontSize={18} fontWeight={760} fill="#203854">
    <text x="220" y="47">뼈 몸통</text>
    <text x="220" y="110">골간단</text>
    <text x="220" y="153" fill="#006356">성장판</text>
    <text x="220" y="194">골단</text>
    <text x="220" y="233">관절면</text>
    <path d="M163 41H213M175 105H213M199 147H213M201 189H213M171 216L213 227" fill="none" stroke="#47586c" strokeWidth={1.7}/>
   </g>
   {line?<><path d={line} stroke="white" strokeWidth={9} fill="none"/><path d={line} fill="none" stroke="#be251b" strokeWidth={5} strokeLinejoin="round"/></>:
    <g fill="#be251b">
      <path d="M121 92H135V116H147L128 137L109 116H121ZM121 200H135V176H147L128 155L109 176H121Z"/>
      <rect x="98" y="143" width="60" height="8" rx="4"/>
    </g>}
  </StudyGraphic>
  <Explain title={types[at]+' · '+name} lead={'살터 해리스 분류 '+(at+1)+'형'} result={note}>
    <p className="sn-small">소아의 불완전 골절인 녹색가지골절이나 융기골절과 분류 기준이 달라요. 여기서는 성장판을 봐요.</p>
  </Explain>
 </>
}
const gates=[
 ['삼첨판','우심방','우심실','온몸에서 정맥을 따라 돌아온 피가 우심방에서 우심실로 흘러요. 우심실이 수축할 때 우심방 쪽으로 새지 않게 막아요.'],
 ['폐동맥판','우심실','폐동맥','우심실에서 나온 피가 폐로 가요. 폐동맥판은 폐동맥의 피가 우심실로 돌아오는 것을 막아요.'],
 ['승모판','좌심방','좌심실','폐에서 산소를 받은 피가 폐정맥을 따라 좌심방에 와요. 좌심실에서 좌심방으로 새지 않게 하는 판막은 승모판이에요. 이첨판이라고도 해요.'],
 ['대동맥판','좌심실','대동맥','좌심실이 피를 온몸으로 보내요. 대동맥에 나간 피가 좌심실로 다시 들어오지 않도록 닫혀요.']
]
function Valves(){
 const [at,set]=useState(0),[quiz,hide]=useState(false)
 const [name,from,to,answer]=gates[at]
 const title=from+' → '+to
 return <>
  <figcaption>피가 지나가는 네 개의 문</figcaption>
  <p>그림 왼쪽의 ①과 ②를 지나 폐에 다녀와요. 오른쪽 ③과 ④를 지나면 온몸으로 다시 나가요.</p>
  <div className="sn-switch"><button type="button" aria-pressed={quiz} onClick={()=>hide(!quiz)}>{quiz?'이름 확인':'판막 가리기'}</button></div>
  <StudyGraphic viewBox="0 0 320 388" role="img" aria-label={'순환 흐름도. '+title+' 사이의 판막'+(quiz?'을 말해 보세요':'은 '+name)}>
   {['오른심장','왼심장'].map((part,i)=>{
    const c=i?'#a33332':'#194b9c'
    const p=i?['폐정맥에서','좌심방','좌심실','대동맥','온몸으로']:['대정맥에서','우심방','우심실','폐동맥','폐로']
    return <g key={part} transform={'translate('+(6+i*157)+' 0)'} fontSize={18} fontWeight={780} textAnchor="middle" fill={c}>
     <rect x={1} y={8} width="148" height="370" rx="18" fill={i?'#ffedeb':'#e3f0ff'}/>
     <text x="75" y="35">{part}</text>
     <text x="75" y="60" fontSize={17}>{p[0]}</text>
     <path d="M75 63V343" stroke={c} strokeWidth={3}/>
     {[75,194,313].map((y,j)=><g key={j}>
       <path d={'M67 '+(y-10)+'h16l-8 11Z'}/>
       <rect x="18" y={y} width="114" height={35} rx="13" fill={c}/>
       <text x="75" y={y+24} fill="white">{p[j+1]}</text>
     </g>)}
     {[127,246].map((y,j)=>{
      const id=2*i+j
      return <g key={j}>
       <rect x="10" y={y} width="130" height="41" rx="10" stroke={at===id?'#0a654a':c} strokeWidth={at===id?3:1} fill={at===id?'#fff2b6':'#fff'}/>
       <text x="75" y={y+27} fill="#14294a">{'①②③④'[id]+' '+(quiz?'?':gates[id][0])}</text>
      </g>
     })}
     <text x="75" y="369">{p[4]}</text>
    </g>
   })}
  </StudyGraphic>
  <Choose label="판막 번호" list={['①','②','③','④']} at={at} set={set}/>
  <Explain title={title} lead={'심장 판막 '+(at+1)+'번'} result={quiz?'이 사이에 있는 판막의 이름을 말해 보세요.':name+'. '+answer}/>
  <p className="sn-small">위치를 외우는 흐름도예요. 실제 해부 모양은 위의 인체 그림에서 확인해요.</p>
 </>
}
const strength=[
 ['수축이 없어요','검사할 근육에 힘을 주려 해도 수축이 보이거나 만져지지 않아요.'],
 ['수축만 확인해요','꿈틀하거나 만져지는 수축은 있지만 뼈를 움직이진 못해요.'],
 ['중력의 영향을 덜면 움직여요','팔을 받쳐 옆으로 움직이는 것처럼 중력의 영향을 덜면 검사 범위를 움직일 수 있어요.'],
 ['중력을 이겨요','다른 사람이 누르지 않을 때 스스로 중력을 이기고 검사 범위를 움직여요.'],
 ['저항도 일부 이겨요','중력에 더해 검사자가 주는 저항도 어느 정도 이기지만 정상 근력에는 미치지 못해요.'],
 ['정상 근력이에요','검사하는 동작에서 기대하는 정상적인 힘을 내요.']
]
function Strength(){
 const [at,set]=useState(3)
 return <>
  <figcaption>근력 2등급과 3등급 사이에는 무엇이 있을까요?</figcaption>
  <Choose label="근력 등급" list={strength.map((_,i)=>i+'등급')} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 257" role="img" aria-label={at+'등급. '+strength[at][0]}>
    <g fontWeight="750" fontSize="18">
     {['근육 수축','중력 덜고 움직임','중력 이김','저항도 이김','정상 근력'].map((label,i)=>
      <g key={label} transform={'translate('+(12+i*20)+' '+(198-46*i)+')'}>
       <rect width="217" height="43" rx="8" fill={at===i+1?'#103f94':at>i?'#19816c':'#d9e1ec'}/>
       <text x="15" y="28" fill={at>i?'#fff':'#47586c'}>{i+1+'. '+label}</text>
      </g>)}
     {!at&&<text x="23" y="103" fill="#163970">0등급</text>}
    </g>
  </StudyGraphic>
  <Explain title={at+'등급 · '+strength[at][0]} result={strength[at][1]}>
    <p className="sn-small">파란 칸이 고른 등급이에요. 0등급은 첫 칸인 수축부터 확인되지 않아요.</p>
  </Explain>
 </>
}
const air=[
 [1.26,2,2.8],[1.5,2,3],[.8,2,3.2]
]
function Airflow(){
 const [at,set]=useState(0)
 const [one,all,ref]=air[at]
 const ratio=Math.round(one/all*100),pct=Math.round(one/ref*100)
 const grade=pct<30?4:pct<50?3:pct<80?2:1
 const meaning=ratio>=70?'이 수치만으로 기류폐쇄 기준을 충족하지 않아요.':'첫 비율이 70% 미만이에요. 만성폐쇄성폐질환을 전제로 두 번째 비율로 판단한 기류폐쇄 등급은 GOLD '+grade+'이에요.'
 return <>
  <figcaption>왜 한 번의 검사에서 비율이 두 개 나올까요?</figcaption>
  <p>기관지확장제 사용 후의 연습값이에요. 같은 1초량을 무엇으로 나누는지 살펴요.</p>
  <Choose label="폐기능 수치 예시" list={['가','나','다']} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 229" role="img" aria-label={'첫 1초 '+one+'리터. 전체 '+all+'리터의 '+ratio+'%. 예측 1초량 '+ref+'리터의 '+pct+'%'}>
   <text x="160" y="28" fontWeight={850} fontSize="19" textAnchor="middle" fill="#173a73">처음 1초에 {one} L</text>
   {['실제 총량','예측 1초량'].map((label,i)=>{
     const rate=i?pct:ratio
     return <g key={label} transform={'translate(14 '+(44+i*89)+')'} fontSize={18} fontWeight={760} fill="#173a73">
       <text x="0" y="22">{label} {(i?ref:all)} L로 나눔</text>
       <text x="292" y="22" textAnchor="end">{rate}%</text>
       <rect y="34" width="292" height="33" fill="#dce6f6" rx="6"/>
       <rect y="34" width={292*rate/100} height="33" fill={i?'#007265':'#2453a0'} rx="6"/>
       <text x="7" y="57" fill="white">{one} L</text>
     </g>
   })}
  </StudyGraphic>
  <div className="sn-cost">
   <b>① 1초량 ÷ 실제 총량</b>
   <p>{one} ÷ {all} × 100 = {ratio}%</p>
   <b>② 1초량 ÷ 예측 1초량</b>
   <p>{one} ÷ {ref} × 100 = {pct}%</p>
  </div>
  <Explain title={'총량 대비 '+ratio+'% · 예측치 대비 '+pct+'%'} result={meaning}>
   <p className="sn-small">GOLD의 기류폐쇄 등급 예예요. 1초량은 FEV₁, 실제 총량은 FVC예요. 두 막대의 전체 길이는 각각의 분모를 100%로 놓은 길이예요.</p>
  </Explain>
 </>
}
function Density(){
 const [at,set]=useState(1)
 const scores=[-3,-2.5,-2.4,-1,0]
 const show=(n:number)=>String(n).replace('-','−')
 const n=scores[at]
 return <>
  <figcaption>−2.5에서 어느 쪽이 더 작을까요?</figcaption>
  <p>폐경 후 여성의 유효한 대퇴골 경부 골밀도 검사 예예요. T점수를 골라 보세요.</p>
  <Choose label="T점수" list={scores.map(show)} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 172" role="img" aria-label={'−2.5 이하 구간과 고른 값 '+show(n)}>
   <text x="93" y="26" textAnchor="middle" fontSize={18} fontWeight={760} fill="#8d390e">−2.5 이하</text>
   <path d="M14 83H300" stroke="#7689ab" strokeWidth="4"/>
   <path d="M15 83H118" stroke="#a64517" strokeWidth="13"/>
   <path d="M20 69L4 83L20 97Z" fill="#a64517"/>
   <path d="M117 40V79" stroke="#a64517" strokeWidth="2" strokeDasharray="4 4"/>
   {[-4,-3,-2.5,-2,-1,0].map(v=><g key={v} transform={'translate('+(292+v*70)+' 83)'}>
    <path d="M0 -8V9" stroke="#2f435d" strokeWidth="2"/>
    <text x="0" y={v===-2.5?56:32} fontSize={17} fontWeight={760} textAnchor="middle" fill="#123057">{show(v)}</text>
   </g>)}
   <circle cx={117} cy="83" r="7" fill="#a64517" stroke="#fff" strokeWidth="2"/>
   <path d={'M'+(292+n*70)+' 79l-11 -21h22Z'} fill="#143c97" stroke="#fff"/>
  </StudyGraphic>
  <Explain title={'T점수 '+show(n)+(n<=-2.5?' · 골밀도 기준 충족':' · −2.5보다 커요')}
    result={n<=-2.5?(n===-2.5?'‘이하’에는 정확히 −2.5도 들어가요.':'−3은 −2.5보다 왼쪽이라 더 작아요.')+' 이 부위의 T점수로 보아 골다공증에 해당해요.':'이 값은 −2.5보다 오른쪽이에요. 이 부위의 T점수만으로 골다공증 기준을 충족하지 않아요.'}>
    <p className="sn-small">뼈가 약해져 생긴 골절 이력과 다른 판정 부위도 중요해요. 같은 경계값을 Z점수에 쓰지 않아요.</p>
  </Explain>
 </>
}
const ids=(...nums:string[])=>nums.map(n=>'신체-의학이론-'+n)
export const medicalLab:LabSet={
 M6:['성장판 골절 Ⅰ~Ⅴ형',Growth,[],'Salter–Harris 분류 · 뼈 단면 모식도'],
 M8:['피가 지나가는 네 판막',Valves,ids('48-10'),'심장과 혈관 · 순환 순서'],
 M17:['근력 0~5등급 비교',Strength,ids('48-1','43-3','37-5'),'MRC · 6단계 근력 척도'],
 M19:['1초량을 나누는 두 가지 방법',Airflow,ids('48-7','46-10'),'시험용 계산 예 · 기류폐쇄 등급'],
 M27:['골밀도 T점수와 음수',Density,ids('49-6'),'중심 골밀도 검사 · DXA']
}
