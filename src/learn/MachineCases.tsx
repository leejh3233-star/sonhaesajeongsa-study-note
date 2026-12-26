import {useState} from 'react'
import {Bars,Choose,Explain,won} from './LabTools'
import {Tag,blue,ice,ink,aqua,lime,peach,steel,paper} from './LessonDiagram'
import {StudyGraphic} from './StudyGraphic'
import {silence} from './Voice'
import {CaseRound,Pick,type MarkCase} from './CaseRound'
import {PaperSources} from './PaperSources'
import {worked} from './library'
import {machineBenefits} from './machineBenefits'

const facts=[
 ['제38회 1번 · 2015년 7월','B는 쓰레기를 치워 달라고 800,000원을 약속했어요. 굴삭기 기사의 부탁으로 잠깐 줄을 잡다 다쳤어요.','타이어식 굴삭기가 컨테이너를 옮겨요. B는 줄을 잡고 있어요.'],
 ['제41회 1번 · 2018년 8월','A는 고소작업차를 빌려 직접 청소했어요. 차주 B의 직원이 작업대를 잘못 움직여 A가 다쳤어요.','A는 빌린 고소작업차의 작업대에 있어요. 차주 B의 직원이 조작해요.']
]
const gold='#efab35'
function Crew({x,y}:{x:number;y:number}){
 return <g transform={'translate('+x+' '+y+')'} strokeWidth="2">
  <path d="M-5 23v12M5 23v12" strokeWidth="5"/>
  <path d="M-9 23V10Q-3 4 6 9L9 23Z" fill={aqua}/>
  <circle r="8" fill={peach}/>
  <path d="M-9-2Q-9-12 0-12T9-2H12H-9Z" fill={gold}/>
 </g>
}
function WorkScene({lift}:{lift:boolean}){
 return <StudyGraphic viewBox="0 0 320 178" stroke={ink} fill="none" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" aria-label={facts[+lift][2]} role="img">
  <rect x="8" y="8" width="304" height="134" rx="12" fill="#e6f2fe" stroke="none"/>
  <path d="M8 141H312" stroke={ink}/>
  {lift?<g>
   <path d="M267 141V10H300V141" fill={steel}/>
   {[17,58,99].map(y=><rect key={y} x="275" y={y} width="18" height="31" fill={paper}/>)}
   <path d="M25 120V95L39 79H73V108H179V120Z" fill={blue}/>
   <path d="M35 96L44 85H64V96Z" fill={ice}/>
   <path d="M93 106V85H137V106ZM87 122L75 140H83L99 122M167 122L176 140H185L179 122" fill={gold}/>
   <path d="M108 90L187 46L194 61L118 102Z" fill={gold}/>
   <path d="M151 68L217 33L222 44L158 80Z" fill={paper}/>
   <Crew x={231} y={26}/>
   <path d="M244 38L265 31M243 39L235 44" stroke={aqua} strokeWidth="4"/>
   <path d="M207 51V37H256V51M224 38V56M238 38V54" stroke={ink}/>
   <path d="M205 49H258V63H205Z" fill={gold}/>
   <Tag x={91} y={35}>작업대 위의 A</Tag>
   <path d="M159 28H205" stroke={blue} strokeDasharray="3 4"/>
  </g>:<g>
   <path d="M19 118V87H61V68H98L113 97V117Z" fill={gold}/>
   <path d="M69 75H92L101 97H69Z" fill={ice}/>
   <path d="M102 97L139 19L232 36L231 48L149 37L116 108Z" fill={gold}/>
   <path d="M114 68L135 32" strokeWidth="6" stroke={blue}/>
   <circle cx="145" cy="28" r="6" fill={paper}/>
   <path d="M230 43V54L191 98M230 54L278 98" stroke={aqua} strokeWidth="2.3"/>
   <rect x="181" y="98" width="112" height="34" rx="4" fill={steel}/>
   {[192,209,226,243,260,277].map(x=><path key={x} d={'M'+x+' 105v20'} stroke="#708aab"/>)}
   <Crew x={260} y={62}/>
   <path d="M252 75L244 67" strokeWidth="4" stroke={aqua}/>
   <Tag x={64} y={36}>줄을 잡은 B</Tag>
  </g>}
  {[47,lift?145:94].map(x=><g key={x}><circle cx={x} cy="125" r="16" fill={ink}/><circle cx={x} cy="125" r="7.5" fill={steel}/></g>)}
  <rect x="64" y="147" width="192" height="29" rx="9" stroke="none" fill={lime}/>
  <Tag x={160} y={168} fill="#045342">{lift?'고소작업차':'타이어식 굴삭기'}</Tag>
 </StudyGraphic>
}

function Payment({lift}:{lift:boolean}){
 const [branch,choose]=useState(0)
 const scenario=lift?(branch?2:1):0
 const b=machineBenefits(scenario)
 const cause=!lift?'B는 장비를 맡아 쓰지 않았고 작업 결과를 부탁했어요. 갑 대인배상에서 보상하는 예예요.':
  branch?'B 측이 작업대 조작을 주도해 사고를 막기 쉬웠다고 봐요. A가 B에 대해 타인이고 갑 대인Ⅰ·Ⅱ가 모두 적용되는 경우예요.':
  'A와 B가 대등하게 운행을 지배해 A가 B에 대해 타인으로 인정되지 않고, 갑 대인Ⅱ도 적용되지 않는다고 가정해요. B와 직원에게 민법상 책임은 있어요.'
 const main='과실 '+(100-b.percent)+'%를 빼면 부상 '+won(b.dueInjury)+'과 후유장애 '+won(b.dueDisability)+'이 남아요.'
 const result=b.first?'갑 보험사는 대인Ⅰ에서 부상 '+won(b.firstInjury)+'과 후유장애 '+won(b.firstDisability)+'을 합해 '+won(b.first)+'을 줘요. 남은 '+won(b.extra)+'은 대인Ⅱ에서 줘요. 이 손해에 무보험차상해를 더하지 않아요.':
  '을 보험사가 무보험차상해로 '+won(b.other)+'을 줘요. A는 사고 당시 자신의 승용차에 타고 있지 않아도 보호되는 기명피보험자예요.'
 const self='부상은 '+won(b.injury)+'에서 '+won(b.dueInjury)+'을 빼고 '+won(b.selfInjury)+'을 인정해요. 장애는 '+won(b.disability)+'에서 '+won(b.dueDisability)+'을 뺀 뒤 한도 '+won(b.selfDisability)+'을 적용해요.'
 return <>
  {lift&&<>
   <b>누가 사고를 더 쉽게 막을 수 있었을까요?</b>
   <Choose label="운행지배 가정" list={['양쪽 대등','차주 쪽 주도']} at={branch} set={choose}/>
  </>}
  <p>{cause}</p>
  <p>{main}</p>
  <Bars values={[[ '갑 대인Ⅰ',b.first],['갑 대인Ⅱ',b.extra],['을 무보험차',b.other]]} max={b.due}/>
  <Explain title={'과실 반영 후 '+won(b.due)} lead={facts[+lift][0]+'. '+cause+' '+main} result={result}/>
  {lift&&<details key={branch} className="sn-allowance" onToggle={e=>{if(!e.currentTarget.open)silence()}}>
   <summary>갑의 자기신체사고도 계산하기</summary>
   <p>{branch?'갑의 대인배상':'을의 무보험차상해'}에서 받을 돈을 부상·장애별로 빼요. 제41회 지문의 공제 조건을 따르고, 청구는 포기하지 않은 경우예요.</p>
   <Bars values={[[ '부상',b.selfInjury],['후유장애',b.selfDisability]]}/>
   <Explain title={'갑 자기신체사고 '+won(b.self)} lead="다른 담보에서 받을 돈을 뺀 뒤 부상과 장애의 한도를 각각 적용해요." result={self}/>
  </details>}
  <p className="sn-small">{lift?'작업대가 사람이 타도록 만든 위치라는 전제예요. 지문만으로 실제 지휘 정도를 단정할 수 없어 두 가지로 풀었어요.':'제38회는 2016년 4월 1일 한도 인상 전 사고예요. 같은 1급이라도 제41회의 금액을 쓰지 않아요.'}</p>
 </>
}
function Contract({lift,mark}:{lift:boolean;mark:MarkCase}){
 const [title,given,scene]=facts[+lift]
 const question='다친 사람이 처음에 부탁한 것은 무엇인가요?'
 const verdict=lift?'A는 작업차를 빌려 직접 일했어요. 차를 빌렸다는 한 가지 사실만으로 운행을 누가 지배했는지 결정할 수는 없어요.':'B가 부탁한 것은 청소의 완성이에요. 잠시 줄을 잡아 줬다고 장비를 빌린 사람이 되지는 않아요.'
 const id='신체-자동차보험-'+(lift?'41':'38')+'-1'
 return <>
  <strong className="sn-site-date"><span>{title.split(' · ')[0]}</span><span>{title.split(' · ')[1]}</span></strong>
  <WorkScene lift={lift}/>
  <p>{given}</p>
  <Pick prompt={question} label="계약의 내용" given={[title,scene,given].join(' ')} listen="사례 듣기" mark={mark}
   choices={['청소 완료','장비 대여']} right={+lift} reasons={[verdict,verdict]}>
   <Payment lift={lift}/>
   <details className="sn-source">
    <summary>{title.split(' · ')[0]} 풀이 근거</summary>
    <PaperSources id={id} codes={worked[id][9]}/>
   </details>
  </Pick>
 </>
}
export function MachineCases(){
 return <CaseRound unit="A8" kind="sn-machines" title="기출 비교 · 청소를 맡길까, 장비를 빌릴까?" label="두 작업 현장" list={['38회 굴삭기','41회 작업차']}>
  {(n,mark)=><Contract lift={n===1} mark={mark}/>}
 </CaseRound>
}
