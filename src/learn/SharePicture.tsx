import {StudyGraphic} from './StudyGraphic'
import {useState} from 'react'
import {ReadButton} from './Voice'
import {readWon,won} from '../lib/money'
import {allocation,shareCases,splitExample,halfExample,sum,shareVariants,evenCases,defaultEven,arrangements38,loss38,distributeEvenly,contentsCase} from './shares'
import './casePictures.css'

const inks=['#155aa3','#a33912','#067057']
function Company({i,name}:{i:number;name:string}){
 return <b className="sn-company" style={{background:inks[i]}}>{name}</b>
}
export function SharePicture({id=splitExample}:{id?:string}){
 const initial=shareCases[id]
 const [practice,setPractice]=useState(initial.amount)
 const [index,select]=useState(0)
 const [second,choose]=useState(false)
 const c=second?contentsCase:initial
 const amount=second?c.amount:practice
 const variants=shareVariants(c)
 const {slice,shares,slots,bases,ceilings}=allocation(c,amount)
 const many=slots>10
 const {names,weights,notes,target='건물'}=c
 const owner=names[index]
 const limit=ceilings?.[index]
 const special=['motor','building','contents','independent'].includes(c.rule)
 const active=practice===initial.amount
 const picture=Array.from({length:slots},(_,p)=>weights.findIndex((_,i)=>sum(weights.slice(0,i+1))>p))
 const plate=names.map((n,i)=>n+' '+weights[i]+'칸').join(', ')
 return <figure className="sn-vis sn-cash" aria-label="비례분담 그림 계산">
  <figcaption>같은 손해 한 번, 누가 얼마씩 낼까요?</figcaption>
  {initial.rule==='building'&&<div className="sn-switch" role="group" aria-label="계산할 물건">
   {[false,true].map((k,i)=><button key={i} type="button" aria-pressed={second===k} onClick={()=>choose(k)}>{k?'집기':'건물'}</button>)}
  </div>}
  {notes&&<p>{notes}</p>}
  <b>1. {special?'각자 혼자였다면 얼마일까요?':'가입한 금액을 비교해요'}</b>
  <div className="sn-ratios">
   {names.map((name,i)=><div key={name}><Company name={name} i={i}/><span>{readWon(bases[i])}</span><b>{weights[i]}칸</b></div>)}
  </div>
  <p>{readWon(c.scale)}씩 묶으면 {slots}칸이에요. {weights.join(' 대 ')}로 나눠요.</p>
  <div className="sn-cost">
   <b>2. 실제로 나눌 {special?'손해':target+' 손해'}는 얼마인가요?</b>
   {!!c.value&&<p>{target}값은 {won(c.value)}이에요.</p>}
   {variants.length>1&&<div className="sn-switch" role="group" aria-label="손해액 비교">
    {variants.map(v=><button key={v} type="button" aria-pressed={v===amount} onClick={()=>setPractice(v)}>{v===initial.amount?'기출 · ':''}{v===c.value?'전손':v*100/c.value+'%'}</button>)}
   </div>}
   <div aria-live="polite" aria-atomic="true">
    <b>{active?'지문 기준':'바꿔 보기'} · {won(amount)}</b>
    <p>{readWon(amount)} ÷ {slots}칸<br/>한 칸에 <b>{won(slice)}</b>씩이에요.</p>
   </div>
   <StudyGraphic viewBox={'0 0 320 '+(many?121:80)} role="img" aria-label={won(amount)+'을 '+slots+'칸으로 분담해요. '+plate+'입니다. 한 칸은 '+won(slice)+'입니다.'}>
    {picture.map((k,x)=>{
      const step=300/(many?10:slots)
      return <g key={x} transform={'translate('+(11+x%10*step)+' '+(12+Math.floor(x/10)*47)+')'}>
        <rect width={step-3} height={many?39:51} fill={inks[k]} rx="5"/>
        <text x={(step-3)/2} y={many?27:33} fontSize="20" fontWeight="800" textAnchor="middle" fill="white">{names[k]}</text>
        {k===index&&<rect x={4} y={many?31:43} width={step-11} height={4} rx="2" fill="#ffda66"/>}
      </g>
    })}
   </StudyGraphic>
   <p className="sn-small">같은 글자의 칸을 모으면 그 회사의 몫이에요. 회사를 누르면 해당 칸에 밑줄이 생겨요.</p>
   <div className="sn-switch" role="group" aria-label="보험회사별 계산">
    {names.map((n,i)=><button type="button" key={n} aria-pressed={index===i} onClick={()=>select(i)}>{n} {weights[i]}칸</button>)}
   </div>
   <div className="sn-signal" aria-live="polite" aria-atomic="true">
    <b>{owner}의 분담액</b>
    <p>{won(slice)} × {weights[index]}칸<br/>= <strong>{won(shares[index])}</strong></p>
    {id===halfExample&&limit!=null&&<><b>{owner} 한 곳의 연대책임 한도</b>
     <p>이번에는 {target}값과 비교해요. {readWon(bases[index])}은 {readWon(c.value)}의 {bases[index]*100/c.value}%예요.</p>
     <p>{won(amount)} × {bases[index]*100/c.value}%<br/>= <strong>{won(limit)}</strong></p>
     <p>가입자가 한 곳에 청구할 한도와 회사끼리 나누는 몫은 달라요. 한도들을 더해 손해보다 더 받을 수는 없어요.</p></>}
   </div>
  </div>
  <b>3. 다 더하면 처음 손해와 같아요</b>
  <div className="sn-ratios" aria-live="polite">
   {names.map((n,i)=><div key={n}><Company i={i} name={n}/><strong>{won(shares[i])}</strong></div>)}
   <div><b>합계</b><strong>{won(sum(shares))}</strong></div>
  </div>
  {variants.length>1&&<p className="sn-small">크기만 달라지고 나눈 칸 수는 그대로예요. 같은 대상·사고를 보장하며 다른 약정이 없는 유효한 계약을 가정해요. {!active&&'지문으로 돌아가려면 ‘기출’을 눌러요.'}</p>}
  <ReadButton title="나눈 순서 듣기" text={[notes,plate+'. '+readWon(amount)+'을 '+slots+'칸으로 나누면, 한 칸에 '+readWon(slice)+'.',names.map((n,i)=>n+'의 몫은 '+weights[i]+'칸. '+readWon(shares[i])+'.').join(' ')].filter(Boolean).join('\n')}/>
  {c.rule==='statute'&&<a className="sn-small" href="https://www.law.go.kr/법령/상법/제672조" target="_blank" rel="noopener noreferrer">상법 제672조 · 중복보험 ↗</a>}
 </figure>
}

export function EqualPicture({id=defaultEven}:{id?:string}){
 const {names,caps,amount,size}=evenCases[id]
 const rounds=distributeEvenly(amount,caps)
 const [step,move]=useState(0)
 const {add,paid,left}=rounds[step]
 const rows=Math.max(...caps)/size
 const block=162/rows
 const donors=names.filter((_,i)=>add[i]>0)
 const done=names.filter((_,i)=>add[i]>0&&paid[i]===caps[i])
 const same=Math.max(...add)
 const before=step?rounds[step-1].left:amount
 const now=donors.length>1?donors.join('·')+'에서 '+readWon(same)+'씩 내요.':donors[0]+' 한 곳에서 남은 '+readWon(same)+'을 내요.'
 const note=done.length?done.join('·')+' 한도를 다 썼어요.':'더 나눌 금액이 없어요.'
 const list=names.map((n,i)=>n+' 한도 '+readWon(caps[i])+' 중 '+readWon(paid[i])+' 부담').join(', ')
 return <figure className="sn-vis" aria-label="균일부담 단계별 그림">
  <figcaption>한도가 찬 회사는 다음 순서에 쉬어요</figcaption>
  <p>손해 {readWon(amount)}을 나눠요. 칸 하나는 {readWon(size)}이에요. 맨 아래부터 같은 높이만큼 채우세요.</p>
  <div className="sn-switch" role="group" aria-label="균일부담 순서">{rounds.map((_,i)=><button type="button" key={i} aria-pressed={step===i} onClick={()=>move(i)}>{i+1}단계</button>)}</div>
  <StudyGraphic viewBox="0 0 360 246" role="img" aria-label={list}>
   {names.map((n,i)=>{
     const h=caps[i]/size
     return <g transform={'translate('+(22+i*120)+' 0)'} key={n}>
      <text textAnchor="middle" x={caps[i]===150000000?48:38} y={189-block*h} fontSize={caps[i]===150000000?18:20} fontWeight="740" fill="#1d3656">{readWon(caps[i])}</text>
      {Array.from({length:h},(_,z)=>{
        const filled=(z+1)*size<=paid[i],added=filled&&(z+1)*size>paid[i]-add[i]
        return <g key={z} transform={'translate(0 '+(198-(z+1)*block)+')'}>
         <rect width={76} height={block-2} rx={Math.min(5,block/4)} fill={filled?inks[i]:'#d4e1f3'}/>
         {added&&<path d={rows>8?'M32 '+(block/2-1)+' h12 M38 1 V'+(block-3):'M29 '+(block/2-1)+' h18 M38 4 V'+(block-6)} stroke="white" strokeWidth={rows>8?2.3:3} strokeLinecap="butt"/>}
        </g>
      })}
      <text x={38} y={228} fill={inks[i]} fontSize={25} textAnchor="middle" fontWeight="820">{n}</text>
     </g>
   })}
  </StudyGraphic>
  <p className="sn-small">위 숫자는 각 회사의 한도예요. ＋는 이번에 더 낸 칸이에요.</p>
  <div className="sn-signal" aria-live="polite" aria-atomic="true"><b>{now} {note}</b>
   <p>{readWon(before)} − {readWon(same*donors.length)}</p>
   <p>아직 남은 손해 {won(left)}</p>
  </div>
  <div className="sn-ratios">{names.map((n,i)=><div key={n}><Company name={n} i={i}/><span>{won(paid[i])}</span>{paid[i]===caps[i]&&<b>한도 도달</b>}</div>)}</div>
  <div className="sn-switch"><button type="button" onClick={()=>move((step+1)%rounds.length)}>{left?'남은 손해 나누기 →':'처음부터 다시 계산'}</button></div>
  <ReadButton title="이 단계 듣기" text={now+' '+note+' '+list+'. 남은 손해는 '+readWon(left)+'.'}/>
 </figure>
}
const methods=arrangements38()
export function ComparePicture(){
 const [active,focus]=useState(2)
 const {name,a,why,calc}=methods[active]
 return <figure className="sn-vis" aria-label="같은 손해에 분담 방식 네 가지 비교">
   <figcaption>A가 가장 적게 내는 때는 언제일까요?</figcaption>
   <p>손해는 600만 원으로 같아요. A의 한도는 200만 원, B의 한도는 800만 원이에요.</p>
   <StudyGraphic role="img" aria-label={methods.map(m=>m.name+'에서 A는 '+readWon(m.a)).join(', ')} viewBox="0 0 310 196">
    {methods.map((m,i)=>{
     const x=252*m.a/loss38
     return <g key={m.name} transform={'translate(0 '+(12+45*i)+')'}>
      {active===i&&<rect x={3} y={-5} rx={8} width={304} height={42} stroke="#663bb1" strokeWidth={3} fill="#eeebff"/>}
      <text fill="#143154" fontSize={20} fontWeight="750" x={11} y={23}>{'①②③④'[i]}</text>
      <rect x={38} y={0} width={x} height={31} rx="3" fill={inks[0]}/>
      <rect x={38+x} y={0} width={252-x} height={31} rx="3" fill={inks[1]}/>
      <text x={38+x/2} y={23} fill="#fff" textAnchor="middle" fontWeight="750" fontSize="20">{m.a/10000}</text>
      <text x={38+(252+x)/2} y={23} fill="#fff" textAnchor="middle" fontWeight="750" fontSize="20">{(loss38-m.a)/10000}</text>
     </g>
    })}
   </StudyGraphic>
   <p className="sn-small">왼쪽은 A, 오른쪽은 B예요. 숫자는 만 원 단위예요.</p>
   <div className="sn-switch" role="group" aria-label="분담 방식">{methods.map((m,i)=><button type="button" key={i} onClick={()=>focus(i)} aria-pressed={active===i}>{'①②③④'[i]} {m.name}</button>)}</div>
   <div className="sn-signal" aria-live="polite" aria-atomic="true">
    <b>{name} · A의 몫</b>
    <p>{why}</p>
    <p>{calc} = <strong>{won(a)}</strong></p>
   </div>
   <ReadButton title="이 방식 듣기" text={name+'. '+why+' 따라서 A는 '+readWon(a)+', B는 '+readWon(loss38-a)+'.'}/>
 </figure>
}
