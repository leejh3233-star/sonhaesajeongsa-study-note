import {Fragment} from 'react'
import type {LabSet} from './LabTools'
import {LessonDiagram as Lesson,Card,Path,Tag,Tip,ink,blue,grey,hot,aqua,ice,lime,peach,paper,steel} from './LessonDiagram'

function Rotor({x,color,lit}:{x:number;color:string;lit:boolean}){
 return <g transform={'translate('+x+' 105)'} stroke={lit?color:grey}>
   <circle r="36" fill={paper} strokeWidth={lit?4:2}/>
   {Array.from({length:8},(_,i)=><path key={i} transform={'rotate('+i*45+')'} d="M0 -6Q17 -7 18 -24Q7 -21 0 -6" fill={lit?color:steel}/>)}
   <circle r="7" fill={paper}/>
 </g>
}
function Turbo(){return <Lesson caption="배기와 새 공기가 만나는 건 어디일까요?" rows={[
 ['배기 쪽','배기가 터빈을 돌려요','엔진에서 나온 배기가 왼쪽 터빈을 지나 밖으로 나가요.','빨간 화살표를 따라가요. 엔진에서 나온 배기의 에너지가 터빈을 돌려요.'],
 ['흡기 쪽','회전을 건네는 것은 축이에요','오른쪽에서 새 공기가 들어와 압축기를 지나 엔진으로 가요.','양쪽을 잇는 막대는 회전축이에요. 터빈과 압축기는 같이 돌지만 두 통로의 기체는 여기서 섞이지 않아요.'],
 ['우회로 열기','터빈을 비켜 가는 배기가 생겨요','왼쪽 바깥 점선이 터빈을 지나지 않는 길이에요.','웨이스트게이트를 열면 터빈을 돌리는 힘이 줄어 과급압이 지나치게 높아지는 것을 막아요.']
 ]} draw={n=><>
   <Card x={160} y={27} text="엔진"/>
   <Path d="M110 25H70V61" x={70} y={66} deg={90} color={n===1?grey:hot}/>
   <Path d="M250 63V25H215" x={211} y={25} deg={180} color={n===1?blue:grey}/>
   <Tag x={160} y={83}>축</Tag>
   <rect x="99" y="98" width="122" height="14" rx="5" fill={steel}/>
   <path d="M122 103h76" stroke="white" strokeWidth="3"/>
   <Rotor x={70} color={hot} lit={n!==1}/><Rotor x={250} color={blue} lit={n===1}/>
   <Tag x={70} y={170} fill={hot}>터빈</Tag>
   <Tag x={250} y={170} fill={blue}>압축기</Tag>
   <Path d="M49 136Q26 155 26 190" x={26} y={193} deg={90} color={n===1?grey:hot}/>
   <Path d="M294 190Q294 163 274 140" x={271} y={136} deg={231} color={n===1?blue:grey}/>
   {n===2&&<><Path d="M70 45H12V180H22" x={31} y={180} color={hot} dash/><Tag x={160} y={143} fill={hot}>우회 열림</Tag></>}
   <Tag x={70} y={214} fill={hot}>배기 출구</Tag>
   <Tag x={250} y={214} fill={blue}>새 공기</Tag>
 </>}/>}
function Rail(){return <Lesson caption="연료를 미리 모아 두는 까닭은?" rows={[
 ['고압펌프','연료 압력을 높여요','왼쪽에서 들어온 연료가 펌프를 지나 아래로 내려가요.','먼저 압력을 만들어 둬요. 펌프를 한 번 작동시킨다고 분사가 매번 동시에 일어나지는 않아요.'],
 ['공용 레일','고압 연료가 모이는 곳이에요','하나의 가로 통로에서 네 분사기로 길이 나뉘어요.','레일은 각 분사기가 사용할 고압 연료를 모아 둬요. 압력을 만드는 시기와 뿌리는 시기를 나눌 수 있어요.'],
 ['분사기','선택된 분사기가 연료를 뿌려요','두 번째 분사기만 열린 순간을 그렸어요.','제어 신호에 맞춰 필요한 시점과 양으로 뿌려요. 그림의 네 개는 구성 예시이고 분사 순서를 뜻하지 않아요.']
 ]} draw={n=><>
   <Path d="M19 32h64" x={90} y={32} color={aqua}/><Card x={154} y={32} w={118} text="고압펌프" fill={n===0?lime:paper}/>
   <Path d="M154 55v17" x={154} y={78} deg={90} color={aqua}/>
   <Card x={160} y={101} w={288} text="모두 함께 쓰는 레일" fill={n===1?lime:ice}/>
   {[49,123,197,271].map((x,i)=><g key={x} transform={'translate('+x+' 121)'}>
    <path d="M0 1v20" strokeWidth="7" stroke={grey}/>
    <path d="M-12 16h24v24l-8 8v7h-8v-7l-8-8Z" fill={n===2&&i===1?lime:paper}/>
    {n===2&&i===1?<path d="M0 60 -14 91M0 60v31m0-31 14 31" stroke={aqua} strokeDasharray="3 6" strokeWidth="4"/>:<Tag x={0} y={88} size={17}>{i+1}번</Tag>}
   </g>)}
 </>}/>}
function Exhaust(){return <Lesson caption="질소산화물은 어디에서 줄일까요?" rows={[
 ['EGR','엔진 안에서 덜 생기게 해요','배기 일부가 위쪽 순환로를 따라 흡기로 돌아와요.','재순환된 가스가 연소 중 열을 받아 최고 온도가 낮아져요. 질소산화물 생성량도 줄어들어요.'],
 ['LNT','저장했다가 환원해요','배기가 엔진을 나온 다음 저장촉매를 지나가요.','산소가 많을 때 질소산화물을 붙잡아 두고, 주기적으로 환원할 수 있는 조건을 만들어요.'],
 ['요소수 SCR','촉매에서 반응시켜요','배기 통로에 요소수를 보내고 촉매에서 반응해요.','요소수에서 생긴 암모니아가 질소산화물과 반응해요. 이 반응으로 주로 질소와 물이 생겨요.']
 ]} draw={n=><>
   <Path d="M18 116h55" x={81} y={116} color={blue}/><Tag x={39} y={100} fill={blue}>흡기</Tag>
   <Card x={121} y={116} w={75} text="엔진" fill={peach}/>
   <Path d="M161 116h138" x={306} y={116} color={hot}/><Tag x={183} y={146}>배기</Tag>
   {n===0?<><Path d="M182 116V56H50V110" x={50} y={116} color={aqua} deg={90}/><Tag x={122} y={38} fill={aqua}>일부를 다시</Tag></>:<>
    <Card x={245} y={116} w={80} text={n===1?'LNT':'SCR'} fill={lime}/>
    {n===1?<><Tag x={249} y={43}>저장 후</Tag><Tag x={249} y={69}>환원</Tag></>:<>
     <Tag x={182} y={34}>요소수</Tag><Path d="M182 47v56" x={182} y={111} deg={90} color={aqua}/>
    </>}
   </>}
   <Card x={160} y={192} w={282} text={['연소온도를 낮춰요','저장한 것을 줄여요','질소와 물로 바꿔요'][n]} fill={ice}/>
 </>}/>}
function Pulley(){return <Lesson caption="입력이 두 바퀴 돌면 출력은 몇 바퀴일까요?" rows={[
 ['속도를 줄일 때','출력은 한 바퀴','입력 반지름 2, 출력 반지름 4.','큰 원은 한 바퀴에 필요한 벨트 길이가 두 배예요. 작은 입력이 두 바퀴 돌 때 큰 출력은 한 바퀴 돌아요.'],
 ['같을 때','출력도 두 바퀴','입력과 출력 반지름이 같아요.','벨트가 미끄러지지 않으면 두 풀리를 지나는 벨트 길이는 같아요. 두 원의 크기도 같으니 회전수도 같아요.'],
 ['속도를 높일 때','출력은 네 바퀴','입력 반지름 4, 출력 반지름 2.','큰 입력이 한 바퀴 도는 사이 작은 출력은 두 바퀴 돌아요. 입력이 두 바퀴면 출력은 두 배인 네 바퀴예요.']
 ]} draw={n=>{
   const a=[24,36.5,48][n],b=[48,36.5,24][n],k=(a-b)/174,t=Math.sqrt(1-k*k)
   return <>
    {[a,b].map((r,i)=><g key={i} transform={'translate('+(73+i*174)+' 108)'}>
      <circle r="57" fill={steel} stroke={grey}/><circle r={r} fill={i?lime:ice} stroke={i?aqua:blue} strokeWidth="4"/>
      <circle r="7" fill={paper}/><path d={'M0 0h'+r} stroke={i?aqua:blue} strokeWidth="3.5"/>
      <Tag x={0} y={-76}>{i?'출력':'입력'}</Tag>
      <Tag x={0} y={89} fill={i?aqua:blue}>{(i?[1,2,4][n]:2)+'바퀴'}</Tag>
    </g>)}
    {[-1,1].map(sign=><path key={sign} strokeWidth="4.2" d={'M'+(73+a*k)+' '+(108+sign*a*t)+'L'+(247+b*k)+' '+(108+sign*b*t)}/>)}
    <Tag x={160} y={114} size={17}>벨트</Tag>
   </>
 }}/>}
function Springs(){return <Lesson caption="왼쪽 바퀴만 턱을 넘어요" rows={[
 ['평지','바퀴 위의 스프링이 차체를 받쳐요','평평한 길에서 좌우가 같은 높이에 있어요.','위 상자는 스프링이 받치는 차체예요. 아래에는 노면을 따라 움직이는 바퀴가 있어요.'],
 ['일체 차축','단단한 축의 양 끝이 같이 기울어요','왼쪽이 올라가며 연결된 축이 기울어져요.','좌우가 단단한 부재로 연결돼 있어 한쪽의 움직임이 다른 쪽에 직접 영향을 줘요.'],
 ['독립식','양쪽이 따로 움직일 수 있어요','왼쪽은 올라가고 오른쪽은 평평한 길에 남아요.','서로 다른 링크가 좌우를 안내해요. 두 바퀴 사이에 단단한 한 줄의 차축은 없지만 차체나 안정봉으로 힘이 전달될 수 있어요.']
 ]} draw={n=>{
   const rise=n?38:0,ang=n===1?10.5:0
   return <>
    <Card x={160} y={38} text="차체" w={267}/>
    <path d={'M8 222V'+(198-rise)+'H95V198H312V222Z'} fill={steel} stroke={grey}/>
    {n!==2?<path d={'M57 '+(155-rise)+'L263 155'} strokeWidth="12"/>:<path d="M57 117 118 98V60M263 155 202 117V60" strokeWidth="8"/>}
    {[57,263].map((x,i)=>{
      const y=155-(i?0:rise),l=(y-59)/8
      return <g key={i}>
       <path d={'M'+x+' 59'+Array.from({length:8},(_,i)=>'l'+(i===0?14:i===7?-14:i%2?-28:28)+' '+l).join('')} stroke={aqua} strokeWidth="4"/>
       <g transform={'translate('+x+' '+y+') rotate('+ang+')'}>
        <rect x="-19" y="-39" width="38" height="78" rx="9" fill={ink}/>
        <path d="M-8 -36v72M8 -36v72" stroke={grey} strokeWidth="5"/><circle r="6" fill={paper}/>
       </g>
      </g>
    })}
    <Tag x={160} y={n===2?165:111} fill={blue} size={17}>{n===2?'따로':'연결'}</Tag>
   </>
 }}/>}

function Alignment(){return <Lesson caption="같은 바퀴를 어느 쪽에서 볼까요?" rows={[
 ['위에서','앞끝이 모이면 토인이에요','그림 위가 차의 앞쪽이에요. 바퀴의 앞끝 간격이 뒤끝보다 좁아요.','차를 위에서 내려다봐요. 바퀴 앞끝 사이가 뒤끝보다 좁으면 토인, 넓으면 토아웃이에요.'],
 ['앞에서','위쪽이 벌어지면 양의 캠버예요','정면에서 본 바퀴 두 개의 위쪽이 바깥으로 기울었어요.','그림에서 위쪽이 차 바깥으로 기울면 양의 캠버, 안쪽으로 기울면 음의 캠버예요.'],
 ['옆에서','캐스터는 조향축의 기울기예요','오른쪽이 앞이에요. 점선은 수직선이고 파란 실선은 조향축이에요.','자동차를 옆에서 보세요. 바퀴를 좌우로 돌리는 중심축이 수직선과 이루는 앞뒤 각도를 봐요. 바퀴 위쪽이 옆으로 벌어진 각도는 캠버예요.']
 ]} draw={n=>n===2?<>
    <circle cx="138" cy="142" r="67" fill={ink}/>
    <circle cx="138" cy="142" r="46" fill={steel}/>
    <circle cx="138" cy="142" r="15" fill={ice}/>
    <path d="M13 210h294" stroke={grey}/>
    <path d="M138 15v192" strokeDasharray="6 5" strokeWidth="3" stroke={grey}/>
    <path d="M98 16 159 209" stroke={paper} strokeWidth="9"/><path d="M98 16 159 209" stroke={blue} strokeWidth="5"/>
    <path d="M113 66Q124 62 138 62" stroke={hot} strokeWidth="4"/>
    <Tag x={49} y={36} fill={blue}>조향축</Tag><Tag x={190} y={30} fill={grey}>수직선</Tag>
    <Path d="M232 143H293" x={300} y={143} color={aqua}/><Tag x={261} y={126}>앞</Tag>
   </>:<>
    <Tag x={160} y={29} fill={blue}>{n?'위가 벌어져요':'차의 앞쪽'}</Tag>
    {n===1?<><path d="M16 211h288" stroke={grey}/><path d="M91 121h138" strokeWidth="9" stroke={grey}/></>:<><path d="M160 182V78" stroke={grey} strokeWidth="5"/><Tip x={160} y={72} deg={-90} color={grey}/></>}
    {[1,-1].map(s=><g key={s} transform={'translate('+(160-s*87)+' 128)'}>
     <path d="M0 -83V83" stroke={grey} strokeDasharray="6 4"/>
     <g transform={'rotate('+s*(n?-12:12)+')'}>
      <rect x="-18" y="-77" width="36" height="154" rx="12" fill={ink}/>
      <path d="M-8 -66V66M8 -66V66" stroke={grey} strokeWidth="5"/>
      <path d="M0 -86V85" stroke={n?'#81f4c6':'#ffba74'} strokeWidth="4"/>
     </g>
    </g>)}
    <path d={n?'M58 45H262M88 214H232':'M88 45H232M58 214H262'} stroke={n?aqua:hot} strokeWidth="3"/>
    <Tag x={160} y={197}>{n?'바닥':'차의 뒤쪽'}</Tag>
   </>}/>}
function Turns(){return <Lesson caption="같이 왼쪽으로 꺾어도 어디로 갈까요?" rows={[
 ['기준 경로','점선이 목표 경로예요','차가 아래에서 위로 이동하다 왼쪽으로 휘어요.','같은 속도와 같은 조향각에서 비교하는 예시예요. 차가 가려는 길을 파란 점선으로 표시했어요.'],
 ['앞이 밀림','언더스티어 · 덜 돌아요','앞바퀴가 미끄러져 오른쪽 바깥의 큰 곡선을 그려요.','왼쪽으로 가려고 했지만 차의 앞이 예상보다 덜 돌아요. 점선 바깥으로 벗어나고 회전 반경이 더 커져요.'],
 ['뒤가 밀림','오버스티어 · 더 돌아요','뒤가 바깥으로 밀려 차 앞머리가 왼쪽으로 더 돌아요.','뒤가 오른쪽 바깥으로 나가면서 차 앞머리는 왼쪽 안으로 더 돌아요. 같은 조향에서 반경이 더 작아지는 모습을 그렸어요.']
 ]} draw={n=>{
  const y=[70,25,122][n]
  return <>
    <path d="M236 226A156 156 0 0 0 80 70H10" stroke="#dce5f4" strokeWidth="76"/>
    <path d="M236 223A156 156 0 0 0 80 67H16" stroke={blue} strokeDasharray="9 7" strokeWidth="4"/>
    <Tip x={10} y={67} deg={180} color={blue}/>
    {n!==0&&<>
     <path d={'M236 226A'+(226-y)+' '+(226-y)+' 0 0 0 '+(10+y)+' '+y+'H15'} stroke={n===1?hot:aqua} strokeWidth="5"/>
     <Tip x={10} y={y} deg={180} color={n===1?hot:aqua}/>
    </>}
    <g transform="translate(236 187)">
     {[-1,1].map(s=><Fragment key={s}><rect x={s*23-5} y="-23" width="10" height="16" rx="3" fill={ink}/><rect x={s*23-5} y="12" width="10" height="16" rx="3" fill={ink}/></Fragment>)}
     <rect x="-22" y="-31" width="44" height="66" rx="10" fill="#ffdd91"/>
     <path d="M-17 -16Q0 -23 17 -16L14 -2h-28Z" fill={blue}/><path d="M-14 16h28l2 10h-32Z" fill={grey}/>
    </g>
    <Tag x={85} y={173} fill={blue}>점선 · 목표</Tag>
    <Tag x={85} y={203} fill={[ink,hot,aqua][n]}>{['왼쪽으로 회전','실선 · 바깥쪽','실선 · 안쪽'][n]}</Tag>
  </>
 }}/>}
function Restraint(){return <Lesson caption="안전띠를 왜 당겼다가 조금 풀어 줄까요?" rows={[
 ['평상시','작동 전의 여유를 먼저 봐요','어깨와 허리 앞에 안전띠가 있어요. 그림은 차이를 보여 주려고 틈을 과장했어요.','안전띠를 올바르게 착용한 상태에서 사고 직전 약간의 여유가 있다고 가정해요.'],
 ['충돌 초기','프리텐셔너가 여유를 줄여요','어깨 쪽 안전띠가 당겨져 몸과의 간격이 좁아져요.','몸이 앞으로 크게 움직이기 전에 안전띠를 재빨리 당겨 몸을 잡아 줘요.'],
 ['하중이 클 때','로드 리미터가 큰 힘을 줄여요','몸이 앞으로 이동하면서 안전띠가 제한된 만큼 풀려요.','몸을 계속 잡아 주면서 가슴에 걸리는 지나친 힘을 줄여요. 안전띠를 완전히 풀어 버리는 장치는 아니에요.']
 ]} draw={n=><>
   <path d="M50 26H77L117 166H228V199H89Z" fill={steel}/>
   <path d="M116 182h92l42 33" stroke={ink} strokeWidth="21"/>
   <g transform={'rotate('+[0,0,12][n]+' 136 165)'}>
     <path d="M147 170Q103 163 110 77Q111 53 132 65L155 117 174 162Z" fill={ice}/>
     <circle cx="115" cy="39" r="24" fill={peach}/><path d="M138 34l9 9-9 3" fill={peach}/>
     <path d="M128 92 176 127 212 99" strokeWidth="13" stroke={grey}/>
   </g>
   <path d={['M84 64Q211 35 186 135L121 166','M84 64Q127 50 144 88L165 142 121 166','M84 64Q162 51 170 97L178 141 121 166'][n]} stroke={n===1?aqua:hot} strokeWidth="10"/>
   <rect x="73" y="52" width="20" height="23" fill={paper} rx="5"/>
   {n===1?<Path d="M197 49H151" color={aqua} x={148} y={49} deg={180}/>:n===2?<Path d="M189 66h72" x={266} y={66} color={hot}/>:null}
   <Tag x={260} y={34}>{['여유','당겨요','힘 제한'][n]}</Tag>
   <Tag x={260} y={153} fill={blue}>앞쪽 →</Tag>
 </>}/>}
function Electric(){return <Lesson caption="어디로 보낼 전기인지 먼저 정해 봐요" rows={[
 ['교류 충전','OBC · 교류를 직류로','외부 전원에서 교류가 탑재형 충전기를 거쳐 배터리로 들어가요.','외부의 교류를 배터리가 받을 수 있도록 바꿔요. 외부 장치에서 변환한 직류를 받는 충전은 이 예와 달라요.'],
 ['주행','인버터 · 직류를 교류로','고전압 배터리에서 인버터를 지나 교류 모터로 가요.','배터리에 저장한 전기는 직류예요. 교류 모터를 돌리려면 필요한 모양의 교류로 바꿔야 해요.'],
 ['보조 배터리','LDC · 직류 전압을 낮춰요','고전압 배터리에서 낮은 전압의 직류로 바뀌어 보조 배터리에 가요.','낮은 전압으로 동작하는 전장품에도 전기를 공급해요. 전압은 바뀌어도 전류의 종류는 계속 직류예요.']
 ]} draw={n=><>
    <Card x={160} y={29} w={168} text={n?'고전압 배터리':'외부 전원'}/>
    <Path d="M160 53v29" color={blue} x={160} y={87} deg={90}/>
    <Tag x={240} y={77} fill={blue}>{n?'직류':'교류'}</Tag>
    <Card x={160} y={111} w={159} text={['OBC','인버터','LDC'][n]} fill={peach}/>
    <Path d="M160 136v31" color={aqua} x={160} y={175} deg={90}/>
    <Tag x={240} y={162} fill={aqua}>{['직류','교류','저전압 직류'][n]}</Tag>
    <Card x={160} y={201} w={168} text={['고전압 배터리','모터','보조 배터리'][n]} fill={lime}/>
 </>}/>}
function Hydrogen(){return <Lesson caption="막을 지나는 입자는 무엇일까요?" rows={[
 ['수소극','수소가 나뉘어요','왼쪽 수소극에서 수소이온과 전자로 나뉘어요.','수소 분자 한 개에서 수소이온 두 개와 전자 두 개가 생겨요. 그림은 이동 방향에 집중해요.'],
 ['이동 경로','이온은 막, 전자는 외부 회로','가운데 전해질막은 수소이온이 지나고, 전자는 위 회로로 돌아가요.','두 입자는 같은 길로 이동하지 않아요. 전자가 바깥 회로를 지나는 동안 기기에 전력을 공급할 수 있어요.'],
 ['공기극','산소와 만나 물이 생겨요','오른쪽에서 수소이온과 전자가 산소와 반응해요.','스택에서 전기를 얻고 모터가 그 전기로 차를 움직여요. 수소를 엔진에서 태워 바퀴를 미는 구조와 구별해요.']
 ]} draw={n=><>
   <rect x="39" y="82" width="242" height="106" rx="12" fill={paper}/>
   <rect x="129" y="82" width="62" height="106" fill={lime}/>
   <Tag x={160} y={107}>막</Tag>
   <Tag x={82} y={112} fill={blue}>수소</Tag>
   <Tag x={235} y={112} fill={hot}>산소</Tag>
   <Tag x={80} y={218}>수소극</Tag>
   <Tag x={241} y={218}>공기극</Tag>
   <Path d="M80 82V37H241V73" x={241} y={80} deg={90} color={n===1?hot:grey}/>
   <Card text="전자" x={160} y={37} fill={n===1?peach:ice}/>
   <Path d="M78 130H228" x={235} y={130} color={n===1?blue:grey}/>
   <Tag x={152} y={166} size={16} fill={blue}>수소이온</Tag>
   {n===2&&<><path d="M238 143q-28 33 0 33t0-33Z" fill={ice} stroke={blue}/><Tag x={266} y={170} fill={blue}>물</Tag></>}
 </>}/>}

function Frame(){return <Lesson caption="차체의 어느 부분이 어긋났을까요?" rows={[
 ['기준 모양','먼저 네 지점을 잡아요','반듯한 직사각형으로 단순화한 예에서 대각선 두 개가 같아요.','앞쪽과 뒤쪽의 두 기준점을 이어요. 실차는 차종별 측정 지점과 제작사 표준 치수를 기준으로 삼아요.'],
 ['앞뒤 어긋남','다이아몬드 · 대각선이 달라져요','오른쪽 부재가 왼쪽보다 앞에 있어요. 대각선 두 개의 길이가 달라요.','위에서 볼 때 한쪽 부재가 다른 쪽보다 앞으로 나갔어요. 양쪽 길이만 재면 놓치기 쉬워 대각선도 봐요.'],
 ['높이 어긋남','비틀림 · 앞뒤에서 높이를 봐요','같은 방향으로 자른 단면에서 앞은 왼쪽이 높고 뒤는 오른쪽이 높아요.','높이를 재는 기준면에서 각 점까지의 거리를 봐요. 앞뒤의 좌우 기울기가 서로 반대라면 위에서 본 모양만으로는 비틀림을 놓칠 수 있어요.']
 ]} draw={n=>n<2?<>
   <Tag x={160} y={25}>앞</Tag>
   <rect x="88" width="144" y="45" height="140" stroke={grey} strokeDasharray="4 5"/>
   <g>
    <path d={'M88 45v140M232 '+(n?13:45)+'v140'} stroke={ink} strokeWidth="12"/>
    <path d={'M88 45 232 '+(n?13:45)+'M88 185 232 '+(n?153:185)} stroke={ink} strokeWidth="7"/>
    <path d={'M88 45 232 '+(n?153:185)} stroke={blue} strokeWidth="4"/>
    <path d={'M88 185 232 '+(n?13:45)} stroke={n?hot:blue} strokeWidth="4"/>
    {[[88,45],[88,185],[232,n?13:45],[232,n?153:185]].map(([x,y])=><circle key={x+'-'+y} cx={x} cy={y} r="7" fill={paper}/>)}
   </g>
   <Tag x={160} y={215}>뒤</Tag>
  </>:<>
   {[0,1].map(i=><g key={i} transform={'translate(0 '+i*110+')'}>
     <Tag x={47} y={53}>{i?'뒤쪽':'앞쪽'}</Tag>
     <path d="M87 90H293" stroke={grey} strokeDasharray="5 5"/>
     <path d={i?'M102 57 280 18':'M102 18 280 57'} strokeWidth="9"/>
     {[102,280].map((x,j)=><g key={x}><path d={'M'+x+' 89V'+(i===j?18:57)} stroke={i===j?hot:blue} strokeWidth="5"/><circle cx={x} cy={i===j?18:57} r="7" fill={paper}/></g>)}
     <Tag x={191} y={83} size={16}>기준면</Tag>
   </g>)}
  </>}/>}
function Paint(){return <Lesson caption="아래에서 위로 어떤 층이 쌓일까요?" rows={[
 ['바탕','노출된 금속부터 보호해요','맨 아래에는 금속판, 그 위에는 지정된 보호층이 있어요.','차체를 만드는 금속판은 겉에 색만 입힌다고 방청이 끝나지 않아요. 판금으로 없어진 보호층도 확인해요.'],
 ['중도','상도를 위한 바탕을 고르게 해요','보호된 바탕 위에 프라이머 서페이서가 올라가요.','중도는 연마 뒤의 작은 흠이나 바탕의 차이를 줄여 줘요. 큰 찌그러짐을 복원하는 단계는 따로 있어요.'],
 ['상도 예시','색상층과 투명층이 보이는 예예요','색상층 위에 투명층을 입힌 예예요.','이 그림은 색상층과 투명층을 나눈 도료 체계예요. 실제 층의 구성과 도포 횟수는 재료와 지정 공정에 따라 달라요.']
 ]} draw={n=><>
   {['금속판','방청 바탕','중도','색상층','투명층'].slice(0,[2,3,5][n]).map((label,i)=>
    <g key={i} transform={'translate(0 '+(183-i*39)+')'}>
      <path d="M13 2h133l23 -12H36Z" fill={paper}/>
      <path d="M13 2h133v29H13Z" fill={[steel,lime,peach,'#4e68bd',ice][i]}/>
      <path d="M146 2 169 -10V19L146 31Z" fill={grey}/>
      <path d="M178 12h22" stroke={grey}/>
      <Tag x={253} y={18}>{label}</Tag>
    </g>
   )}
   {n===0&&<Tag x={160} y={78} fill={blue}>녹 방지부터</Tag>}
   {n===1&&<Tag x={160} y={48} fill={blue}>잔흠과 흡수 차이 줄이기</Tag>}
  </>}/>}
function Defect(){return <Lesson caption="도막의 어디가 어떻게 변했나요?" rows={[
 ['박리','층 사이가 떨어졌어요','윗도막이 바탕에서 떨어져 들려 있어요.','층 사이의 부착이 약해져 벗겨졌어요. 미세한 연마 흠을 줄이는 광택만으로 떨어진 층을 붙일 수는 없어요.'],
 ['부풀음','물집처럼 솟았어요','도막 아래 국소적인 공간이 생겨 위가 부풀었어요.','수분 등이 도막 아래에 갇혀 작은 물집처럼 솟는 블리스터링의 예예요. 원인은 작업 과정과 바탕 상태도 봐야 해요.'],
 ['치핑','충격이 작은 조각을 깼어요','돌이 튄 자리가 한곳만 깨져 있어요.','국소적인 충격으로 떨어져 나간 흔적이에요. 보호층과 금속까지 손상됐는지 깊이를 구분해요.'],
 ['초킹','표면이 가루처럼 변했어요','윗면에 작은 가루가 퍼져 있어요.','표면이 햇빛 등으로 열화해 손에 가루가 묻어날 수 있어요. 돌에 맞아 일부가 깨진 치핑과 구분해요.']
 ]} draw={n=><>
    <rect x="17" y="152" width="286" height="45" rx="3" fill={steel}/>
    <rect x="17" y="128" width="286" height="24" fill={lime}/>
    <Tag x={160} y={181}>금속 바탕</Tag>
    <path fill="#6685e9" d={[
      'M17 128V96H120Q165 96 207 30L233 55Q184 128 120 128Z M230 128V96H303V128Z',
      'M17 128V96H83Q110 96 121 70Q161 14 200 70Q216 96 235 96H303V128H235Q202 128 182 105Q160 77 138 105Q118 128 83 128Z',
      'M17 128V96H110L132 111 137 104 171 125 183 111 194 113 206 96H303V128Z',
      'M17 128V96Q100 101 150 96T303 96V128Z'
    ][n]}/>
    {n===2&&<><path d="M87 20 101 13 113 26 99 35Z" fill={grey}/><Path d="M112 35 159 95" color={hot} x={162} y={99} deg={50}/></>}
    {n===3&&Array.from({length:40},(_,i)=><circle key={i} cx={29+(i*41)%264} cy={59+(i*11)%32} r={2+i%3} fill={blue} stroke="none"/>)}
    <Tag x={160} y={222}>{['들뜬 가장자리','물집 모양','깨진 자리','가루로 변한 표면'][n]}</Tag>
 </>}/>}
const ids=(...nums:string[])=>nums.map(n=>'차량-구조·정비-'+n)
export const engineLab:LabSet={
 E10:['터빈과 압축기 사이',Turbo,ids('48-1','40-1'),'터보차저 · 웨이스트게이트 예시'],
 E11:['커먼레일의 연료 이동',Rail,ids('49-1'),'디젤 · 4기통 예시'],
 E13:['엔진 안과 밖의 질소산화물',Exhaust,ids('38-1','41-3','46-5'),'세 가지 작용을 따로 그린 그림'],
 E15:['풀리 크기와 회전수',Pulley,ids('40-3'),'벨트식 CVT · 미끄러짐 없는 예시'],
 E16:['바퀴 한쪽만 턱을 넘을 때',Springs,ids('43-5','39-3'),'앞에서 본 현가 구조 · 차체 움직임 생략'],
 E17:['세 방향에서 본 바퀴',Alignment,ids('47-1'),'기울기를 과장한 개념도 · 실제 정렬값과 구별'],
 E18:['왼쪽 커브에서 밀리는 방향',Turns,ids('46-2'),'같은 조향 조건에서 비교한 모식도'],
 E21:['안전띠가 몸을 보호하는 순서',Restraint,ids('44-2','49-5'),'충돌 시 작용 · 간격을 과장한 개념도'],
 E24:['전기차의 전력 변환',Electric,ids('49-7','47-4','42-2'),'교류 구동 모터를 쓰는 전기차'],
 E25:['수소이온과 전자의 이동',Hydrogen,ids('42-3','48-6'),'고분자 전해질막 연료전지'],
 E28:['기준점 네 개로 보는 변형',Frame,ids('39-5','46-6','37-5'),'치수와 변형을 단순화한 기준점 예시'],
 E32:['칠하는 순서와 층별 역할',Paint,ids('45-1','40-7','38-5'),'색상층 위에 투명층을 올리는 예시 · 실제 두께와 다름'],
 E34:['도막 결함의 단면',Defect,ids('43-6','44-3'),'도막과 바탕을 단순화한 확대도']
}
