import {useRef,useState} from 'react'
import {byId,searchGuide} from '../lib/plain'
import {silence} from '../learn/Voice'
import {PlainMeaning} from './PlainMeaning'
import {label} from '../course'

export const contrasts = [
 {title:'간주와 추정', keys:['ganju','chujeong'], names:['간주','추정'],
  fact:'우리 반은 이름표가 붙은 우산을 일단 그 이름의 주인 것으로 여겨요. 누가 빌려준 우산이라는 증거가 나오면 주인을 다시 확인해요.',
  ask:'이 규칙은 어느 쪽에 가까울까요?', answer:1, why:'다른 증거로 처음 판단을 바꿀 수 있기 때문이에요. 간주는 정해진 조건이 맞으면 규칙대로 취급해요.'},
 {title:'보험료와 보험금',keys:['boheomryo','boheomgeum'],names:['보험료','보험금'],
  fact:'수아가 자전거 보험에 들며 5,000원을 냈어요. 나중에 자전거가 망가져 보험회사가 수아에게 30,000원을 보냈어요.',
  ask:'수아가 처음 낸 5,000원을 뭐라고 할까요?',answer:0,why:'가입하면서 회사에 낸 5,000원이 보험료예요. 사고 뒤 회사에서 받은 30,000원은 보험금이에요.'},
 {title:'계약자와 피보험자',keys:['boheom-gyeyakja','piboheomja'],names:['보험계약자','피보험자'],
  fact:'엄마가 보험회사와 계약을 맺었어요. 아이가 운동하다 다쳤을 때를 대비한 보험이에요. 할아버지가 이번 달 보험료를 대신 내 주셨어요.',
  ask:'이 보험에서 아이는 누구일까요?',answer:1,why:'아이의 몸을 기준으로 사고가 났는지 보니까 아이가 피보험자예요. 보험료를 누가 대신 내 줘도 계약을 맺은 사람은 엄마예요.'},
 {title:'청약과 승낙',keys:['cheongyak','seungnak'],names:['청약','승낙'],
  fact:'준호가 여행 보험 신청서를 냈어요. 이튿날 보험회사가 신청한 조건 그대로 계약을 받아들이겠다고 답했어요.',
  ask:'보험회사가 보낸 답은 무엇일까요?',answer:1,why:'준호가 먼저 계약을 제안한 게 청약, 회사가 그 조건을 받아들인 게 승낙이에요.'},
 {title:'해지와 해제',keys:['haeji','haeje'],names:['해지','해제'],
  fact:'지금까지 받은 월간 잡지는 그대로 두고, 다음 달부터 잡지를 받지 않기로 했어요.',
  ask:'앞으로의 약속만 끝내는 건 어느 쪽에 가까울까요?',answer:0,why:'해지는 앞으로 계약의 효력을 끝내요. 해제는 원칙적으로 이미 주고받은 것을 되돌리는 문제도 생겨요.'},
 {title:'준용과 소급',keys:['junyong','sogeup'],names:['준용','소급'],
  fact:'도서관이 책을 빌려주는 규칙을 가져와 우산에도 쓰기로 했어요. 규칙 속 ‘책’은 ‘우산’으로 바꿔 읽어요.',
  ask:'이렇게 다른 규칙을 빌려 쓰는 말은?',answer:0,why:'다른 상황의 규칙을 알맞게 바꿔 쓰면 준용이에요. 소급은 지나간 시점부터 적용한다는 뜻이에요.'}
]

function Lesson({idx,next}:{idx:number; next:()=>void}){
 const c=contrasts[idx]
 const [chosen,choose]=useState<number|null>(null)
 return <>
   <div className="storyHead"><strong>이야기로 구별하기</strong><span>{idx+1} / {contrasts.length}</span></div>
   <div className="storyBox">
     <h3>{c.title}</h3>
     <p>{c.fact}</p><strong>{c.ask}</strong>
     <div className="wordChoices">
     {c.names.map((name,i)=><button key={name} type="button" onClick={()=>choose(i)} aria-pressed={chosen===i} className={chosen===null?'':i===c.answer?'wordRight':chosen===i?'wordTry':''}>{name}</button>)}
     </div>
     <div aria-live="polite">{chosen!==null&&<p className="wordFeedback"><strong>{chosen===c.answer?'맞았어요!':('정답은 ‘'+c.names[c.answer]+'’예요.')}</strong> {c.why}</p>}</div>
     <button type="button" className="nextStory" onClick={next}>다음 이야기　→</button>
   </div>
   <p className="guideSub">두 용어를 나란히 살펴보세요.</p>
   {c.keys.map(key=>{const t=byId.get(key)!;return <article key={key} className="guideWord"><h3>{t.term}</h3><PlainMeaning term={t}/></article>})}
 </>
}

const featured=['junyong','ganju','chujeong','daman','seonui-agui','hayeo-ya','daehang','goji','boheom-gyeyakja','piboheomja']
const all=[...featured.map(k=>byId.get(k)!),...[...byId.values()].filter(t=>!featured.includes(t.key))]
export function WordGuide(){
 const dialog=useRef<HTMLDialogElement>(null)
 const content=useRef<HTMLDivElement>(null)
 const input=useRef<HTMLInputElement>(null)
 const [query,change]=useState('')
 const [index,select]=useState(0)
 const [story,setStory]=useState<number|null>(null)
 const found=query.trim()?searchGuide(query):all
 const at=Math.min(index,found.length-1)
 const word=found[at]
 function top(){content.current?.scrollTo(0,0)}
 function update(q:string){change(q);select(0);setStory(null);top()}
 function go(i:number){update('');setStory(i);input.current?.blur()}
 function move(i:number){select(i);input.current?.blur();top()}
 return <>
   <button type="button" className="guideOpen" aria-haspopup="dialog" onClick={()=>dialog.current?.showModal()}>
     <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true" fill="none"><circle cx="10.5" cy="10.5" r="7.3"/><path d="M16 16l5 5"/></svg>
     <b>쉬운 말 ↔ 시험 표현</b><span>전 과정 {byId.size}장</span><strong aria-hidden="true">›</strong>
   </button>
   <dialog onClose={silence} className="wordGuide" aria-label="쉬운 용어 사전" ref={dialog}>
    <div className="guideTop">
     <div className="guideTitle"><h2>쉬운 말 ↔ 시험 표현</h2><button type="button" onClick={()=>dialog.current?.close()}>닫기</button></div>
     <div className="guideInput">
       <input ref={input} aria-label="전 과정 용어 찾기" placeholder="용어·예시 찾기" maxLength={500} value={query} onChange={e=>update(e.currentTarget.value)}/>
       {query&&<button type="button" onClick={()=>{update('');input.current?.focus()}} aria-label="검색 지우기">×</button>}
     </div>
     <div className="guideChips">
       <button type="button" aria-pressed={!query&&story===null} onClick={()=>update('')}>전체</button>
       {['고지의무','추정'].map(s=><button type="button" key={s} aria-pressed={query===s} onClick={()=>update(s)}>{s}</button>)}
       <button type="button" onClick={()=>go(0)} aria-pressed={story!==null}>이야기 퀴즈</button>
     </div>
    </div>
    <div className="guideBody" ref={content}>
     {story!==null?<Lesson key={story} idx={story} next={()=>go((story+1)%contrasts.length)}/>:word?
      <article key={word.key} className="guideWord" data-word={word.key}>
       <span>{label(word.subject)}</span><h3>{word.term}</h3>
       <PlainMeaning term={word}/>
       <p className="guideSub">시험 표현은 연습용으로 풀어 쓴 문장입니다.</p>
      </article>:<p className="guideSub" role="status">일치하는 카드가 없어요. 짧은 단어로 다시 찾아보세요.</p>}
    </div>
    {word&&story===null&&<div className="guideNav">
     <button type="button" disabled={at===0} onClick={()=>move(at-1)}>‹ 이전</button>
     <div className="guideSelect">
      <span aria-hidden="true">{at+1} / {found.length}<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9L12 15L18 9"/></svg></span>
      <select aria-label="찾은 카드 선택" value={at} onChange={e=>move(Number(e.currentTarget.value))}>
       {found.map((w,i)=><option key={w.key} value={i}>{i+1}/{found.length} · {w.term} ({label(w.subject)})</option>)}
      </select>
     </div>
     <button type="button" disabled={at===found.length-1} onClick={()=>move(at+1)}>다음 ›</button>
    </div>}
   </dialog>
 </>
}
