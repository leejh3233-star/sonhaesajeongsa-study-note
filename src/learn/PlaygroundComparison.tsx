import {useLayoutEffect,useRef,useState} from 'react'
import {Bars,Choose,Explain,won} from './LabTools'
import {ReadButton,silence} from './Voice'
import {useConditions} from './useConditions'
import {resumeCondition} from './conditionMarks'
import {losses,playLimits} from './playLimits'
import './casePictures.css'

const topic='어린이놀이시설의 사고배상책임보험'
const details=[
 '같은 사고라도 단순 부상에는 사망 한도를 쓰지 않아요. 치료 중 그 부상으로 사망하면 부상 금액과 사망 금액을 합쳐요.',
 '부상과 그로 인한 장해는 해당 표의 금액을 합쳐요. 장해 금액을 지급한 뒤 같은 부상으로 사망했다면 사망 기준액에서 지급한 장해 금액을 빼요.',
 '사망 실손해가 20,000,000원 미만일 때는 20,000,000원이라는 단서가 두 표 모두에 있어요.',
 '물건이 망가진 경우예요. 사람이 다쳤을 때의 등급을 적용하지 않아요.'
]
export function PlayLimits(){
 const [kind,pick]=useState(0)
 const [grade,slide]=useState(1)
 const {prior,after,label}=playLimits(kind,grade)!
 const title=label+' · 최소 가입한도'
 const context='2025년 6월 18일부터 가입하거나 갱신한 보험에 개정 표를 써요.'
 const result='제43회 당시 '+won(prior)+'에서 개정 후 '+won(after)+'으로 '+won(after-prior)+' 늘었어요.'
 const resultPanel=useRef<HTMLDivElement>(null)
 const {marks,done,again,note,retryIndex}=useConditions('W5c')
 const [expanded,show]=useState(retryIndex!==null)
 const [day,renew]=useState(()=>retryIndex??resumeCondition(marks))
 const [answer,check]=useState(-1)
 useLayoutEffect(()=>{
  if(answer>=0)resultPanel.current?.scrollIntoView({block:'nearest',behavior:'instant'})
 },[answer])
 const question='2025년 6월 '+(17+day)+'일에 갱신한 뒤 6월 19일에 사고가 났다면 '+label+' 한도는 어느 표로 확인할까요?'
 function select(k:number){pick(k);check(-1)}
 function changeGrade(n:number){silence();slide(n);check(-1)}
 const chart=<>
  <Bars values={[[ '제43회',prior,'#3455a8'],['개정 후',after,'#067661']]}/>
  <Explain title={title} lead={topic+'. '+context} result={result+' '+details[kind]}/>
 </>
 return <details open={retryIndex===null?undefined:expanded} className="sn-allowance sn-play-limit" onToggle={e=>{
  if(e.target!==e.currentTarget)return
  show(e.currentTarget.open)
  if(!e.currentTarget.open){silence();check(-1);renew(retryIndex??resumeCondition(marks))}
 }}>
  <summary>제43회와 개정 후 한도 비교<small>맞힌 갱신일 {done} / 2{again?' · 다시 '+again:''}</small></summary>
  {retryIndex===null?<p>{context} 실제 보상액은 손해와 계약 조건을 확인해요.</p>:<p>놀이시설 보험의 갱신일과 사고일을 비교해 보세요.</p>}
  {retryIndex===null&&<><Choose label="피해 종류" list={losses} at={kind} set={select}/>
  {kind<2&&<label>{label}
   <input type="range" min={1} max={14} step={1} value={grade} aria-label="피해 등급" aria-valuetext={label} onChange={e=>changeGrade(e.currentTarget.valueAsNumber)}/>
  </label>}
  {chart}
  <p><strong>갱신일을 바꿔 보세요</strong></p>
  <Choose label="갱신일" at={day} list={['6월 17일','6월 18일']} set={n=>{renew(n);check(-1)}}/></>}
  {retryIndex!==null&&<strong>갱신일 · 6월 {17+day}일</strong>}
  <p>{question}</p>
  <ReadButton title="질문 듣기" text={question}/>
  <div ref={resultPanel} className="sn-limit-check">
  <Choose label="적용할 한도표" list={['종전 표','개정 표']} at={answer} set={n=>{check(n);note(day,n===day)}}/>
  {answer!==-1&&<Explain title={answer===day?'맞아요. 갱신일이 기준이에요.':day?'틀렸어요. 시행 당일부터 적용해요.':'틀렸어요. 사고일로 고르면 안 돼요.'}
   result={day?'6월 18일 갱신은 개정 표의 '+won(after)+'이에요.':'6월 17일 갱신은 종전 표의 '+won(prior)+'이에요. 다음 날부터 표가 바뀌어요.'}/>}
  </div>
  {retryIndex!==null&&answer>=0&&<><p>{context} 실제 보상액은 손해와 계약 조건을 확인해요.</p>{chart}</>}
 </details>
}
