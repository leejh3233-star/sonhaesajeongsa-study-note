import {StudyGraphic} from './StudyGraphic'
import {useLayoutEffect,useRef,useState} from 'react'
import {useConditions} from './useConditions'
import {ReadButton} from './Voice'
import './lab.css'

// 시험 당시 해설과 별도로 여는 비교 실습. 선임 연도를 바꾸더라도 과거 기출의 원문·정답을 바꾸지 않는다.
function Statute({a,company=false}:{a:string;company?:boolean}){
 const title=company?'보험업법':'상법'
 return <a className="sn-small" href={'https://www.law.go.kr/법령/'+title+'/제'+a+'조'} target="_blank" rel="noopener noreferrer">{title} 제{a}조 ↗</a>
}
function Timeline({heading,events,focus}:{heading:string;events:[string,string][];focus:number}){
 return <ol className="sn-clockline" aria-label={heading}>
   {events.map(([name,time],i)=><li key={i} aria-current={focus===i?'step':undefined}>
    <span>{i+1}</span><div><small>{name}</small><b>{time}</b></div>
   </li>)}
 </ol>
}
function Switch({list,label,index,select}:{list:string[];label:string;index:number;select:(i:number)=>void}){
 return <div className="sn-switch" role="group" aria-label={label}>{list.map((name,i)=>
  <button type="button" key={i} onClick={()=>select(i)} aria-pressed={i===index}>{name}</button>)}</div>
}
function Period(){
 const [start,set]=useState(0)
 const [rule,exception]=useState(0)
 const year=[2019,2023,2025][start]
 const choices=['별도 사유 없음','회사 기밀 누설','금융위의 해임 요구']
 const until=year+3
 const result=rule?'법정 예외에 해당해요':'원칙상 '+until+'년 12월 31일까지 해임 제한'
 const note=rule===2?'보험업법 제192조에 따른 금융위원회의 해임 요구예요. 단순 업무정지명령을 해임 요구와 같다고 보면 안 돼요.':rule===1?'법이 따로 지정한 예외예요. 제한이 풀릴 수 있다는 뜻이에요. 기밀을 누설한 날 자동으로 해임됐다는 뜻은 아니에요.':'선임한 해를 1년째로 세거나 선임일에 그대로 3년만 더하면 어긋나요. 다음 사업연도부터 마지막 날까지 세요.'
 return <>
  <figcaption>선임계리사를 언제까지 해임할 수 없을까요?</figcaption>
  <p>사업연도는 1월 1일부터 12월 31일까지로 가정해요. 선임한 해를 골라 보세요.</p>
  <Switch list={['2019년','2023년','2025년']} label="선임한 해" index={start} select={set}/>
  <StudyGraphic viewBox="0 0 330 150" role="img" aria-label={year+'년에 선임, 다음 해부터 '+until+'년까지 세 사업연도'}>
   <path d="M48 79H279" fill="none" stroke="#687e98" strokeWidth="4"/>
   {[0,1,2,3].map(i=><g key={i} transform={'translate('+(8+80*i)+' 20)'}>
    <rect width="72" height="89" rx="9" fill={i?'#e0f1ff':'#e3e6ed'} stroke={i===3?'#1752ad':'#bcccdf'} strokeWidth="2.5"/>
    <path d="M0 26V9Q0 0 9 0H63Q72 0 72 9V26Z" fill={i?'#1752ad':'#4d5f74'}/>
    <path d="M16 -6v12M56 -6v12" stroke="#233858" strokeWidth="5" strokeLinecap="round"/>
    <g fontSize={20} fontWeight={760} textAnchor="middle">
     <text x={36} y={20} fill="#fff">{year+i}</text>
     <text x={36} y={66} fill="#102c4d">{i?i+'년째':'선임'}</text>
    </g>
   </g>)}
   <path d="M89 117v8h230v-8" fill="none" stroke="#137054" strokeWidth="3"/>
   <text x="205" y="146" textAnchor="middle" fontSize={19} fontWeight={800} fill="#0d6249">연속 3개 사업연도</text>
  </StudyGraphic>
  <b>어떤 일이 생겼나요?</b>
  <Switch list={choices} label="해임 사유" index={rule} select={exception}/>
  <div className="sn-signal" aria-live="polite"><b>{result}</b><p>{note}</p></div>
  <ReadButton title="계산 순서 듣기" text={year+'년 선임. '+(year+1)+'년부터 '+until+'년까지 세 사업연도. '+choices[rule]+'. '+result+'. '+note}/>
  <p className="sn-small">업무를 게을리해 회사에 손해가 났거나 계리업무와 관련해 부당한 요구나 압력을 가한 경우도 예외예요.</p>
  <Statute a="184" company/>
 </>
}
const reports=[
 ['소유 보고','자회사를 소유하게 된 날','자회사 정관 등','15일 이내','소유하게 됐다는 사실을 알리는 서류예요. 결산일까지 기다리지 않아요.','117'],
 ['자회사 결산','자회사 사업연도가 끝난 날','자회사 재무상태표 등','3개월 이내','앞에서 정관을 냈더라도 결산 후에는 새로 보고할 자료가 생겨요.','117'],
 ['본사 결산','보험회사가 장부를 폐쇄한 날','보험회사 재무제표와 사업보고서','3개월 이내','자회사와 기간은 같아요. 누구의 장부인지로 두 규정을 구분해요.','118'],
 ['매월 보고','보고할 달이 끝난 뒤','한 달간의 업무 내용','다음 달 말일까지','4월 업무를 보고한다면 5월 말일이 기준이에요. 모든 달을 30일로 세지 마세요.','118']
]
const receivers=[
 ['법 제118조','보험업법 제118조에 적힌 제출처는 어디인가요?',0,'법 조문에는 금융위원회에 제출한다고 적혀 있어요. 누가 서류를 받아 처리하는지는 시행령에서 살펴요.'],
 ['시행령 별표 8','시행령에서 접수 업무를 맡긴 사람은 누구인가요?',1,'금융위원회가 금융감독원장에게 보고서를 받는 일을 맡겼어요. 이처럼 일을 맡기는 것을 위탁이라고 해요.'],
 ['감독규정','보험업감독규정 제6-8조가 정한 업무보고서 제출 상대방은 누구인가요?',1,'여기서는 감독원장에게 낸다고 정해요. 법 제118조에 적힌 기관을 묻는다면 답은 금융위원회예요.']
] as const
export function ReportQuiz({annual}:{annual:boolean}){
 const {marks,note:save,retryIndex}=useConditions('B8')
 const [index,set]=useState(retryIndex??0)
 const [answer,pick]=useState(-1)
 const result=useRef<HTMLDivElement>(null)
 const choices=['금융위원회','금융감독원장']
 const [,question,right,note]=receivers[index]
 const reveal=answer!==-1
 const verdict=(answer===right?'맞아요. ':'틀렸어요. 정답은 ')+choices[right]+(right?'이에요.':'예요.')
 useLayoutEffect(()=>{
  const area=result.current
  if(!area||!reveal)return
  const r=area.getBoundingClientRect()
  if(r.top<110||r.bottom>innerHeight-95)area.scrollIntoView({block:r.height>innerHeight-250?'start':'center',behavior:'instant'})
 },[answer,reveal])
 return <div className="sn-report-test">
  <b>제출처와 접수를 구분해 볼까요?</b>
  {retryIndex===null?<Switch list={receivers.slice(0,annual?2:3).map(row=>row[0])} label="어떤 규정에서 묻나요?" index={index} select={i=>{set(i);pick(-1)}}/>:<div className="sn-meta">{receivers[index][0]}</div>}
  <p>{question}</p>
  {!reveal&&retryIndex===null&&marks[index]==='2'&&<small>지난번에 헷갈린 질문이에요. 누가 어떤 일을 맡는지 보세요.</small>}
  <Switch list={choices} label="보고서를 내는 상대방" index={answer} select={i=>{pick(i);save(index,i===right)}}/>
  <div aria-live="polite" ref={result}>
   {reveal&&<div className="sn-signal">
    <b>{verdict}</b><p>{note}</p>
    <div className="sn-report-split">
     <div><small>법에 적힌 제출처</small><strong>금융위원회</strong></div>
     <span aria-hidden="true">↓ 접수 위탁</span>
     <div><small>접수를 맡은 사람</small><strong>금융감독원장</strong></div>
    </div>
   </div>}
  </div>
  <ReadButton title={reveal?'정답과 이유 듣기':'질문 듣기'} text={reveal?[question,verdict,note,'금융위원회가 금융감독원장에게 접수 업무를 위탁해요.'].join(' '):question}/>
  {retryIndex===null&&reveal&&<button className="sn-btn" type="button" onClick={()=>pick(-1)}>가리고 다시 풀기</button>}
 </div>
}
function Reports({initial}:{initial:number}){
 const [i,select]=useState(initial)
 const [name,when,what,due,why,article]=reports[i]
 return <>
  <figcaption>같은 회사도 내는 때가 달라요</figcaption>
  <p>보험회사가 금융위원회에 내는 서류예요. 보고할 일을 골라 보세요.</p>
  <Switch list={reports.map(r=>r[0])} label="보고할 일" index={i} select={select}/>
  <div aria-live="polite">
   <Timeline heading={name} focus={2} events={[['기준일',when],['서류',what],['제출 기한',due]]}/>
   <p>{why}</p>
  </div>
  <ReadButton title="기준일과 기한 듣기" text={[name,when,what,due,why].join('. ')}/>
  <p className="sn-small">{i<2?'시행령으로 정한 자회사는 일부 서류를 생략할 수 있어요.':'시행령에 따라 전자문서로도 낼 수 있어요.'}</p>
  {i>=2&&<ReportQuiz key={i} annual={i===2}/>}
  <Statute a={article} company/>
  {i>=2&&<a className="sn-small" href="https://www.law.go.kr/LSW/lsInfoR.do?ancYnChk=0&chrClsCd=010202&efYd=20261002&lsiSeq=290427" target="_blank" rel="noopener noreferrer">시행령 제100조 · 별표 8 제26호 ↗</a>}
  {i===3&&<a className="sn-small" href="https://www.law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000288080" target="_blank" rel="noopener noreferrer">보험업감독규정 제6-8조 ↗</a>}
 </>
}
const durations=[
 ['보험금을 받아요','청구권자','보험회사','보험금','사고가 나고 보장 요건을 갖춰 보험금을 요구해요.',3],
 ['보험료를 돌려받아요','반환청구권자','보험회사','보험료 반환','이미 낸 보험료를 돌려달라는 청구예요. 회사가 받을 때와 방향이 반대예요.',3],
 ['적립금을 돌려받아요','반환청구권자','보험회사','적립금 반환','약정과 법에 따라 쌓인 돈을 돌려달라는 청구예요.',3],
 ['회사가 보험료를 받아요','보험회사','납부 의무자','보험료','보험회사가 계약자에게 약정한 보험료를 내라고 청구해요. ‘반환’ 두 글자가 붙어 있는지 확인하세요.',2],
] as const
function Limitation(){
 const [i,select]=useState(3)
 const [,who,other,kind,note,years]=durations[i]
 return <>
  <figcaption>보험료를 누가 달라고 할까요?</figcaption>
  <p>청구하는 쪽을 먼저 고르면 3년과 2년을 구분할 수 있어요.</p>
  <Switch list={durations.map(d=>d[0])} label="누구의 청구인가요?" index={i} select={select}/>
  <div aria-live="polite">
   <StudyGraphic role="img" aria-label={who+' 쪽에서 '+other+'에게 '+kind+' 청구'} viewBox="0 0 320 159">
    <rect x="9" y="11" width="143" height="47" rx="12" fill="#dce8f6"/>
    <rect x="168" y="11" width="143" height="47" rx="12" fill="#d4f1df"/>
    <g textAnchor="middle" fill="#143154" fontSize="20" fontWeight="720">
     <text x="80" y="42">보험회사</text>
     <text x="240" y="42">{i===3?other:who}</text>
     <text x="160" y="92">{kind} 청구</text>
    </g>
    <path d="M42 124H271M247 109l24 15-24 15" transform={i===3?undefined:'translate(320 0) scale(-1 1)'} fill="none" stroke="#245bbd" strokeWidth="7" strokeLinecap="round"/>
   </StudyGraphic>
   <div className="sn-signal"><b>{kind}청구권 · {years}년</b><p>{note}</p></div>
  </div>
  <ReadButton title="청구 방향 듣기" text={who+' 쪽에서 '+other+'에게 '+kind+' 청구. 소멸시효 '+years+'년. '+note}/>
  <p className="sn-small">화살표는 요구하는 방향이에요. 상법 제662조에 해당하는 권리의 기간을 비교한 거예요. 언제부터 셀지, 다른 법률상 청구인지는 별도로 확인해요.</p>
  <Statute a="662"/>
 </>
}
function Disclosure(){
 const [t,select]=useState(0)
 const [noEffect,change]=useState(0)
 const when=['둘 다 기간 안','안 지 1개월 초과','계약 후 3년 초과']
 const events=['무관함을 증명함','무관함을 증명 못 함']
 const timing=t?'이 사유로는 해지 기한이 지났어요':'두 기간 안에 적법하게 해지했다고 가정해요'
 const result=t?'이 해지 사유만으로 지급을 거절할 수 없어요':noEffect?'상법상 보험사는 지급 책임이 없어요':'해지해도 이 사고의 보험금은 지급해요'
 const why=t?'두 시간표 중 하나만 지나도 제651조에 따라 해지할 수 없어요.':noEffect?'법에서 정한 지급 예외에 필요한 증명이 없어요. 보험사가 모든 경우에 원인 관계를 증명해야 한다고 외우면 안 돼요.':'알리지 않은 사실이 이번 사고에 영향을 주지 않았다고 증명됐어요. 이미 생긴 사고의 보상과 앞으로의 계약 유지를 따로 판단해요.'
 return <>
  <figcaption>계약을 끝내면 보험금도 사라질까요?</figcaption>
  <p>중요한 사실을 고의나 중대한 과실로 알리지 않았어요. 회사는 계약 당시 이를 몰랐고 모른 데 중대한 과실이 없었어요.</p>
  <b>1. 해지할 기간이 남았을까요?</b>
  <div className="sn-deadlines">
   {['회사가 위반을 안 날','계약을 맺은 날'].map((item,i)=><div key={item} data-late={t===i+1}>
    <span>{item}부터</span><b>{i===0?'1개월':'3년'} 이내</b>
    <strong>{t===i+1?'× 지남':'✓ 기간 안'}</strong>
   </div>)}
  </div>
  <Switch list={when} label="위반을 알고 해지하기까지" index={t} select={select}/>
  <b>2. 이미 생긴 사고는 어떨까요?</b>
  <p>계약자 쪽에서 위반이 사고 발생에 영향을 주지 않았다는 점을 증명했나요?</p>
  <Switch list={events} label="사고와의 관계" index={noEffect} select={change}/>
  <div className="sn-signal" aria-live="polite">
   <p>{timing}.</p><b>{result}.</b><p>{why}</p>
  </div>
  <ReadButton title="두 판단 듣기" text={[when[t],events[noEffect],timing,result,why].join('. ')}/>
  <p className="sn-small">상법의 기본 규정만 비교해요. 다른 해지·면책 사유나 설명의무 위반은 없고, 원래 보장되는 사고예요. 약관에서 회사가 원인 관계를 증명하도록 정한 경우 등은 따로 보세요.</p>
  <Statute a="651"/>　<Statute a="655"/>
 </>
}

export const legal:Record<string,[string,string[]]>={
 B9:['3개 사업연도 세기',['42-보험업법-38','46-보험업법-36','47-보험업법-36','49-보험업법-39']],
 B5:['자회사 보고 기한 비교',['38-보험업법-31','41-보험업법-26','45-보험업법-25','49-보험업법-12']],
 B8:['월별 보고와 결산 구분',['38-보험업법-28','39-보험업법-21','44-보험업법-26','47-보험업법-13','49-보험업법-27']],
 C4:['고지의무 위반 · 계약 해지와 사고 보상',['37-보험계약법-35','39-보험계약법-12','42-보험계약법-2','46-보험계약법-10','48-보험계약법-6','49-보험계약법-5']],
 C6:['보험금을 청구할 때와 보험료를 청구할 때',['38-보험계약법-10','40-보험계약법-12','45-보험계약법-11','47-보험계약법-13']]
}
export function LawLab({unit,id}:{unit:string;id?:string}){
 const [open,setOpen]=useState(false)
 const args=legal[unit]
 if(!args||id&&!args[1].includes(id))return null
 return <details className="sn-source sn-draw" onToggle={e=>setOpen(e.currentTarget.open)}>
  <summary>그림 연습 · {args[0]}</summary>
  {open&&<figure className="sn-vis" data-lab={unit}>
    <div className="sn-meta">현행 조문으로 연습 · {unit==='B5'||unit==='B8'?'2026.12.26':'2026.12.23'} 기준</div>
    {unit==='B9'?<Period/>:unit==='B5'||unit==='B8'?<Reports initial={unit==='B8'?3:0}/>:unit==='C6'?<Limitation/>:<Disclosure/>}
  </figure>}
 </details>
}
