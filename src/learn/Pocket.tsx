import {useEffect,useRef,useState,useSyncExternalStore} from 'react'
import {TRACK} from '../course'
import {book,kday,schedule,type Mark} from '../lib/review'
import {readStored,writeStored,usePersistentState,isString} from '../persist'
import {moneyText} from '../lib/money'
import {chapterAt,recapKey,validRecap,table} from './outline'
import {contents,courseContents,units} from './library'
import {type PocketPoint,type PracticeScope,type Run,plainAnswer,promptFor,pocketKey,runKey,isRun,weightedPoints,byScope,plan} from './pocketData'
import {roundList} from './scoring'
import {studyOnly} from './coverage'
import {useReader} from './nav'
import {UnitFigure,UnitSources} from './Flow'
import {Echo} from './Echo'
import {weakItems,questionById,practiceLabel} from './practice'
import {SoundIcon,SpeedSelect,ReadButton,useVoice,silence} from './Voice'
import './pocket.css'

const updateEvent='pocket-changed'
function observe(update:()=>void){
 window.addEventListener(updateEvent,update)
 window.addEventListener('study-record-change',update)
 return ()=>{window.removeEventListener(updateEvent,update);window.removeEventListener('study-record-change',update)}
}
// 저장 공간이 모자라도 현재 탭에서는 남은 문장을 계속 연습할 수 있다.
let temporary:Run|null=null
const fromDisk=()=>readStored<Run|null>(runKey,null,(v):v is Run|null=>isRun(v,TRACK))
const readRun=()=>temporary||fromDisk()
function useRun(){
 const raw=useSyncExternalStore(observe,()=>JSON.stringify(readRun()))
 return JSON.parse(raw) as Run|null
}
function save(s:Run){
 temporary=null
 writeStored(runKey,s)
 if(JSON.stringify(fromDisk())!==JSON.stringify(s))temporary=s
 window.dispatchEvent(new Event(updateEvent))
}
function rankings(){return weightedPoints(TRACK,book(),kday(),weakItems())}
function begin(run:Run,go:(s:string)=>void){
 if(!run.keys.length)return
 save(run);go('pocket')
}
const lengths=[1,3,5]
const scopes:Record<PracticeScope,string>={star:'추천',focus:'필수 반복',frequent:'과목별 최다',weak:'막힌 곳',due:'복습할 때',chapter:'단원 연습',new:'처음 보는 것'}
const status=(p:PocketPoint)=>p.issue?p.top?'필수 반복':p.local?'과목 내 최다':'반복 쟁점':'단원 연습'
const waitTimes=[6,12,20]
function usePause(){
 const [seconds,set]=usePersistentState('pocket:speaking-time',6,(v):v is number=>typeof v==='number'&&waitTimes.includes(v))
 const choice=<label className="sn-speed">말할 시간 <select value={seconds} aria-label="말할 시간" onChange={e=>{silence();set(Number(e.currentTarget.value))}}>
  {waitTimes.map(t=><option value={t} key={t}>{t}초</option>)}
 </select></label>
 return {seconds,choice}
}
function Headset(){
 return <svg width="66" height="62" viewBox="0 0 84 76" fill="none" aria-hidden="true">
  <path d="M6 23Q6 11 18 11H39Q50 11 50 23V32Q50 43 39 43H26L15 51V43Q6 41 6 32Z" fill="#ffd579"/>
  <path d="M16 25L21 30 30 20" stroke="#493484" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round"/>
  <path d="M29 51V41a22 22 0 0144 0v10" stroke="#2b215a" strokeWidth="8" strokeLinecap="round"/>
  <path d="M29 49V40a22 22 0 0144 0v9" stroke="#b7c9ff" strokeWidth="4" strokeLinecap="round"/>
  <path d="M70 55Q70 67 55 67" stroke="#c0d6ff" strokeWidth="4"/>
  <rect x="21" y="40" width="17" height="23" rx="7" fill="#f2f5ff"/>
  <rect x="64" y="40" width="17" height="23" rx="7" fill="#e5f3ff"/>
  <rect x="46" y="63" width="16" height="8" rx="4" fill="#ffcf6c"/>
  <path d="M44 43V51M51 37V57M58 42V52" stroke="#c2ffeb" strokeWidth="3.8" strokeLinecap="round"/>
 </svg>
}
export function PocketEntry({compact=false}:{compact?:boolean}){
 const {go}=useReader(),s=useRun()
 const next=s&&promptFor(s.keys[s.marks.length])
 if(compact)return <button className="sn-pocket-slim" type="button" onClick={()=>go(next?'pocket':'picks')}><SoundIcon/><span>{next?'말하기 이어서 · '+next.title:'틈새 학습 · 듣고 말하기'}</span><i>›</i></button>
 return <section className="sn-pocket-banner" aria-label="틈새 학습">
  <div className="sn-pocket-head"><Headset/><div>
   <small>틈새 학습 · 기출 쪽집게</small>
   <h2>{next?next.title:'한 문장, 말해 볼까요?'}</h2>
   <span>{next?'진행 중 · '+(s!.marks.length+1)+' / '+s!.keys.length:'듣고 떠올리기 · 소리 없이도 가능'}</span>
  </div></div>
  <div className="sn-quicktime">
   {next?<button type="button" onClick={()=>go('pocket')}>이어서 말하기 →</button>:lengths.map(n=>
    <button type="button" key={n} onClick={()=>begin(plan(rankings(),n),go)} aria-label={n+'분 틈새 학습'}>{n}분</button>)}
   <button type="button" className="sn-choose" onClick={()=>go('picks')}>골라서 ›</button>
  </div>
 </section>
}
function Evidence({point}:{point:PocketPoint}){
 const {go}=useReader()
 const {years,ids,issue,recent,anchor}=point
 const source=questionById.get(anchor)
 return <details className="sn-source">
  <summary>기출 기록과 근거 · {ids.length}문제</summary>
  <p className="sn-small">제37~49회 중 {years.length}회, 최근 5회 중 {recent}회예요. {issue?'같은 쟁점으로 묶은 횟수예요. 이 문장이 그대로 반복됐다는 뜻은 아니에요.':'이 단원에서 다룬 여러 쟁점을 합친 기록이에요. 이 질문 하나의 횟수와 구별해요.'}</p>
  <div className="sn-timeline" aria-label="출제 회차">{roundList.map(n=><i key={n} aria-label={n+'회 '+(years.includes(n)?'출제':'없음')} className={years.includes(n)?'in':''}>{n}</i>)}</div>
  {issue&&source&&<button type="button" className="sn-entry" onClick={()=>go('paper:'+anchor)}><span><small>이 문장의 바탕 · 해당 시험 당시 기준</small>{practiceLabel(source)}</span><i>›</i></button>}
  {ids.filter(id=>!issue||id!==anchor).map(id=>{
    const q=questionById.get(id)
    if(!q)return null
    return <button key={id} type="button" className="sn-entry" onClick={()=>go('paper:'+id)}><span><small>{practiceLabel(q)}{studyOnly(q)&&' · '+studyOnly(q)}</small>{q.topic}</span><i>›</i></button>
  })}
 </details>
}
function AnswerLine({text}:{text:string}){
 return <>{text.split(/(\[[^\]]+\])/).map((chunk,i)=>chunk.startsWith('[')?<mark key={i}>{moneyText(chunk.slice(1,-1))}</mark>:moneyText(chunk))}</>
}
function highlighted(point:PocketPoint){
 const cue=point.answer.match(/\[([^\]]+)\]/)?.[1]
 return cue&&'첫 단서 · '+cue
}
function ruleNote(point:PocketPoint){
 if(!point.issue)return '단원 응용 예시'
 const source=questionById.get(point.anchor)
 return source?'제'+source.round+'회 '+source.number+'번에서 뽑은 핵심':'핵심 정리'
}
export function PointLink({code,children}:{code?:string;children?:string}){
 const {go}=useReader()
 if(!code||!promptFor(code))return null
 return <button className="sn-pocket-slim" type="button" onClick={()=>go('say:'+code)}><SoundIcon/><span>{children||'가리고 말해 보기'}</span><i>›</i></button>
}
export function PocketShelf(){
 const {go}=useReader(),current=useRun()
 const [scope,select]=usePersistentState<PracticeScope>('pocket:filter','star',(v):v is PracticeScope=>isString(v)&&Object.hasOwn(scopes,v))
 const [part,subject]=usePersistentState('pocket:subject','',(v):v is string=>typeof v==='string'&&(v===''||courseContents[TRACK].includes(v)))
 const [term,setTerm]=usePersistentState('pocket:search','',isString)
 const [count,show]=useState(8)
 const [replace,allow]=useState(false)
 const items=rankings()
 const needle=term.trim().replace(/\s+/g,'').toLowerCase()
 const matches=byScope(items,scope,part).filter(x=>!needle||(x.p.title+x.p.prompt+plainAnswer(x.p.answer)).toLowerCase().replace(/\s+/g,'').includes(needle))
 const continuing=current&&current.marks.length<current.keys.length
 const subjects=courseContents[TRACK]
 const row=items.filter(r=>r.p.issue)
 const list=plan(matches,5).keys.map(key=>promptFor(key)!)
 const picked=row.filter(x=>!part||part===x.part)
 const strict=picked.filter(x=>x.p.top)
 const marked=row.filter(r=>r.review?.step>0)
 const due=items.filter(x=>x.due)
 const durations=lengths.filter((n,i)=>n<=matches.length||i>0&&lengths[i-1]<matches.length)
 return <>
  <section className="sn-panel sn-pick-list" aria-label="쪽집게 말하기">
   <div className="sn-meta">제37~49회 · 기출에서 뽑은 질문</div>
   <h2>핵심을 내 말로</h2>
   <p className="sn-small">반복 쟁점 {row.length}개 중 {marked.length}개를 ‘말했어요’로 체크했어요. 단원 연습까지 오늘 다시 볼 질문은 {due.length}개예요.</p>
   <div className="sn-bar"><i style={{width:(row.length?100*marked.length/row.length:0)+'%'}}/></div>
   {continuing&&<button type="button" className="sn-resume" onClick={()=>go('pocket')}><span><small>풀던 질문 · {current.marks.length+1} / {current.keys.length}</small><b>{promptFor(current.keys[current.marks.length])?.title}</b></span><i>→</i></button>}
   <select value={part} aria-label="말하기 과목" onChange={e=>{subject(e.currentTarget.value);show(8)}}>
    <option value="">과목 섞기</option>{subjects.map(k=><option value={k} key={k}>{contents[k][0]}</option>)}
   </select>
   <div className="sn-filters" role="group" aria-label="말하기 순서">
    {Object.entries(scopes).map(([v,label])=><button type="button" key={v} aria-pressed={scope===v} onClick={()=>{show(8);select(v as PracticeScope)}}>{label}</button>)}
   </div>
   {scope==='focus'&&<p className="sn-small">{strict.length?'13회 중 7회 이상 또는 최근 5회 중 3회 이상 나온 쟁점 '+strict.length+'개예요.':'이 과목은 이 기준을 채운 세부 쟁점이 없어요. 과목 안에서 가장 많이 나온 쟁점과 넓은 단원도 보세요.'}</p>}
   {scope==='frequent'&&<p className="sn-small">각 과목에서 가장 여러 회에 걸쳐 나온 쟁점을 동률까지 모았어요. ‘필수 반복’과 기준이 달라요.</p>}
   <input type="search" aria-label="외울 문장 찾기" placeholder="주제나 단어로 찾기" value={term} onChange={e=>{show(8);setTerm(e.currentTarget.value)}}/>
   {matches.length>0&&(!continuing||replace?<div className="sn-switch" role="group" aria-label="문장 수 고르기">
    {durations.map(n=><button key={n} type="button" onClick={()=>begin(plan(matches,n),go)}>{Math.min(n,matches.length)}개 시작</button>)}
   </div>:<button type="button" className="sn-link" onClick={()=>allow(true)}>풀던 순서 대신 새로 고르기</button>)}
   {continuing&&replace&&<p className="sn-small">새로 시작해도 전의 복습 기록은 남아요. 풀던 순서만 바뀌어요.</p>}
   <p className="sn-small">{scope==='weak'?'말이 막혔던 질문과 틀리거나 직접 표시한 기출의 쟁점을 모았어요. 한 회만 나온 문제는 같은 단원으로 복습해요.':'한 문장에 약 1분을 잡아요. 타이머에 맞출 필요는 없어요.'}</p>
   {!!list.length&&<details className="sn-source" onToggle={e=>{if(!e.currentTarget.open)silence()}}>
    <summary>연속으로 듣기 · 추천 순서 {list.length}개</summary>
    <p className="sn-small">질문 뒤에 말할 시간을 두고 답을 읽어요. 듣기만 하면 복습 기록이나 풀던 순서는 바뀌지 않아요.</p>
    <Replay key={list.map(x=>x.key).join(':')} list={list}/>
    <ol className="sn-playlist">{list.map(p=><li key={p.key}>{p.title}</li>)}</ol>
   </details>}
   <details className="sn-source">
    <summary>무엇부터 외우면 좋을까요?</summary>
    <p>먼저 오늘 다시 볼 어려운 질문과 틀린 기출을 챙겨요. 이력이 없으면 여러 회차에서 다룬 쟁점부터 시작해요. 과목을 섞으면 비슷한 우선순위의 질문을 번갈아 꺼내요.</p>
    <p>각 문제를 대표 쟁점 하나로 묶었어요. 13회 중 7회 이상 또는 최근 5회 중 3회 이상은 ‘필수 반복’, 서로 다른 2회 이상은 ‘반복 쟁점’이에요. ‘단원 연습’은 더 넓은 범위예요. 다음 시험의 출제를 보장하진 않아요.</p>
    <p>‘다시’는 오늘, ‘헷갈려요’는 내일 나와요. ‘말했어요’는 1·3·7·14·30·60일 간격으로 다시 떠올려요. 앱에서 정한 연습 간격이에요.</p>
    <a href="https://ies.ed.gov/ncee/wwc/PracticeGuide/1" target="_blank" rel="noopener noreferrer">회상·간격 연습 연구 안내 ↗</a>
    <a href="https://pubmed.ncbi.nlm.nih.gov/22898928/" target="_blank" rel="noopener noreferrer">소리 내거나 마음속으로 회상하는 연습 ↗<span className="sn-small">PubMed 22898928</span></a>
   </details>
  </section>
  <section className="sn-panel"><h3>{matches.length}개의 질문</h3>
   {!matches.length&&<><p>이 조건에 맞는 질문이 없어요.</p>{scope==='focus'&&!strict.length&&<button type="button" className="sn-primary sn-full" onClick={()=>{select('frequent');setTerm('')}}>과목별 최다 쟁점 보기</button>}<button type="button" className="sn-link" onClick={()=>{select('star');subject('');setTerm('')}}>추천으로 돌아가기</button></>}
   {matches.slice(0,count).map(x=><button className="sn-entry" key={x.p.key} type="button" onClick={()=>go('say:'+x.p.key)}>
    <span><small>{contents[x.part][0]} · {status(x.p)} {x.p.years.length}/13회</small>
    <b>{x.p.title}</b>
    <small>{x.stuck?'다시 말할 문장':x.marked?'내 복습 기출':x.due?'복습할 날':x.fresh?'첫 연습':'말했어요'} · 최근 5회 중 {x.p.recent}회</small></span><i>›</i>
   </button>)}
   {matches.length>count&&<button type="button" className="sn-link" onClick={()=>show(count+12)}>다음 질문 더 보기</button>}
  </section>
 </>
}

type SetRun=(s:Run)=>void
function top(){
 const root=document.querySelector('.sn-reader')
 if(root)requestAnimationFrame(()=>root.scrollIntoView({block:'start'}))
}
const words:Record<Mark,string>={unknown:'다시',learning:'헷갈려요',know:'말했어요'}
function Turn({run,set,p,solo}:{run:Run;set:SetRun;p:PocketPoint;solo:boolean}){
 const {go}=useReader()
 const unit=units[p.chapter]
 const [hint,toggle]=useState(false),[frame,select]=useState(0)
 const [open,show]=useState(false)
 const voice=useVoice()
 const pause=usePause()
 const answer=plainAnswer(p.answer),index=run.marks.length
 const practice=run.revealed
 const prior=book()[pocketKey(p.key)]
 const retry=prior?.step===0
 const reveal=()=>{set({...run,revealed:true})}
 const supports=highlighted(p)
 const intro=p.issue?ruleNote(p)+'.':''
 const sample=questionById.get(p.anchor)
 const selected=useRef<HTMLElement>(null)
 function rate(mark:Mark){
  silence()
  schedule(pocketKey(p.key),mark)
  set({...run,marks:[...run.marks,mark],revealed:false})
  top()
 }
 function listen(){
  if(voice.busy){voice.stop();return}
  if(practice){voice.play([answer,p.hint]);return}
  voice.play([intro,p.prompt,'잠깐 멈추고 대답해 보세요.',pause.seconds,reveal,'답을 확인해요.',answer,p.hint])
 }
 return <section className="sn-panel sn-turn" ref={selected} aria-label="핵심 말하기" data-point={p.key}>
  <div className="sn-tickrow"><b>{unit.subject}</b><span>{index+1} / {run.keys.length}</span></div>
  <div className="sn-ticks" aria-hidden="true">{run.keys.map((k,i)=><i key={k} className={i===index?'this':i<index?'done':''}/>)}</div>
  <div className="sn-question">
   <div className="sn-meta">{retry?'다시 말해요 · ':''}{status(p)} · {p.issue?'같은 쟁점':'단원'} {p.years.length}/13회</div>
   <h2>{moneyText(p.prompt)}</h2>
   <span className="sn-small">{ruleNote(p)}{p.issue?' · 당시 기준은 해설에서 확인':''}</span>
  </div>
  <div className="sn-voice-actions">
   <button type="button" onClick={listen} className={voice.busy?'on':''} aria-pressed={voice.busy}>
    <SoundIcon playing={voice.busy}/>{voice.busy?'안내 멈춤':practice?'답 다시 듣기':'듣고 말하기'}
   </button>
   <SpeedSelect/>{!practice&&pause.choice}
  </div>
  {voice.notice}
  {!practice&&<>
   {voice.left>0?<div className="sn-counting" role="status"><b>{voice.left}</b><span>먼저 말해 보세요</span></div>:
     <p className="sn-small">바로 말해도, 속으로 떠올려도 돼요. 듣기를 누르면 질문 뒤 {pause.seconds}초를 쉬고 답을 읽어요.</p>}
   <div className="sn-actions">
    <button type="button" className="sn-primary" onClick={()=>{voice.stop();reveal()}}>답 확인하기</button>
    {supports&&<button type="button" onClick={()=>toggle(!hint)} aria-expanded={hint}>{hint?'단서 가리기':'단서 하나'}</button>}
   </div>
   {hint&&<p className="sn-guide">{moneyText(supports||'')}</p>}
  </>}
  {practice&&<>
   <div className="sn-model" role="region" aria-label="외울 핵심 문장">
    <div className="sn-meta">{p.issue?'이 말은 꼭 넣어요':'내 답과 비교해요'}</div>
    <p><AnswerLine text={p.answer}/></p>
   </div>
   {p.hint&&<p className="sn-guide">{moneyText(p.hint)}</p>}
   <div className="sn-voice-actions">
    <button type="button" onClick={()=>{silence();toggle(false);show(false);set({...run,revealed:false});top()}}>가리고 다시 말하기</button>
   </div>
   <div className="sn-small">필요한 말을 빠뜨리지 않았나요? 직접 체크하면 복습할 때를 정해 드려요.</div>
   <div className="sn-mark-talk" role="group" aria-label="말한 뒤 내가 체크">
    {(['unknown','learning','know'] as const).map((m,i)=><button key={m} type="button" onClick={()=>rate(m)}>
     <b>{words[m]}</b><small>{['오늘 다시','내일 다시','간격 복습'][i]}</small>
    </button>)}
   </div>
  </>}
  <Echo/>
  {practice&&<div className="sn-extra">
    {p.issue&&sample&&<button type="button" className="sn-link" onClick={()=>go('paper:'+p.anchor)}>근거와 해설 · {sample.round}회 {sample.number}번 ›</button>}
    <details className="sn-source" open={open} onToggle={e=>show(e.currentTarget.open)}>
     <summary>단원 그림 · {unit.title}</summary>
     {open&&<UnitFigure unit={unit} compact index={frame} select={select}/>}
    </details>
    {!p.issue&&<UnitSources unit={unit}/>}
    <Evidence point={p}/>
    <button type="button" className="sn-link" onClick={()=>go('read:'+unit.id)}>관련 이론서 열기 ›</button>
  </div>}
  {!solo&&temporary&&<p role="alert">저장 공간이 부족해요. 지금 연습은 이 창에서만 이어져요.</p>}
  {!solo&&<button type="button" className="sn-talk-pause" onClick={()=>go('picks')}>{temporary?'잠깐 쉬기':'여기까지 저장 · 잠깐 쉬기'}</button>}
 </section>
}
// 재생 목록만 들을 때에는 자기평가나 복습 간격이 바뀌지 않는다.
function Replay({list}:{list:PocketPoint[]}){
 const voice=useVoice()
 const pause=usePause()
 const [caption,write]=useState('')
 function start(){
   if(voice.busy){voice.stop();return}
   voice.play(list.flatMap((p,i)=>{
    const stem=(i+1)+' / '+list.length+' · '+p.prompt
    return [()=>write(stem),ruleNote(p)+'. '+p.prompt,pause.seconds,()=>write(plainAnswer(p.answer)),'답을 확인해요. '+plainAnswer(p.answer),3]
   }),{then:()=>write('모두 들었어요.'),cancel:()=>write('')})
 }
 return <>
  <div className="sn-voice-actions"><button type="button" onClick={start} aria-pressed={voice.busy} className={voice.busy?'on':''}><SoundIcon playing={voice.busy}/>{voice.busy?'연속 듣기 멈춤':'질문과 답 연속 듣기'}</button><SpeedSelect/>{pause.choice}</div>
  {voice.notice}
  {caption&&<div className="sn-guide">{moneyText(caption)}{voice.left>0&&<span> · {voice.left}초</span>}</div>}
 </>
}
function Finish({run,set,solo,after}:{run:Run;set:SetRun;solo:boolean;after?:string}){
 const {go,back}=useReader()
 const items=run.keys.map(key=>promptFor(key)!)
 const again=items.filter((_,i)=>run.marks[i]!=='know')
 const fresh=rankings().filter(x=>!run.keys.includes(x.p.key))
 const misses=run.marks.filter(x=>x==='unknown').length
 const [visible,change]=useState('')
 return <section className="sn-panel sn-turn">
   <div className="sn-meta">짧은 연습 완료 · {items.length}개</div>
   <h2>{again.length?misses?'막힌 말부터 다시 해요':'내일 한 번 더 떠올려요':'핵심을 내 말로 설명했어요'}</h2>
   <p>스스로 체크한 결과예요. {items.length-again.length}개를 말했고 {again.length}개는 다시 연습해요.</p>
   {items.map((p,i)=>{
    const delay=book()[pocketKey(p.key)]?.due-kday()
    const when=delay>1?delay+'일 뒤':delay===1?'내일':'오늘 다시'
    return <div key={p.key}>
     <button type="button" aria-expanded={visible===p.key} className="sn-entry" onClick={()=>change(visible===p.key?'':p.key)}>
      <span><small>{words[run.marks[i]]} · {when}</small>{p.title}</span><i>{visible===p.key?'⌃':'⌄'}</i>
     </button>
     {visible===p.key&&<div className="sn-model"><p><AnswerLine text={p.answer}/></p><ReadButton title="다시 듣기" text={plainAnswer(p.answer)}/></div>}
    </div>
   })}
   <div className="sn-actions">
    <button type="button" className="sn-primary" onClick={()=>{
      silence()
      set({keys:again.length?again.map(p=>p.key):run.keys,marks:[],revealed:false})
      top()
    }}>{again.length?'막힌 '+again.length+'개 다시':'한 번 더'}</button>
    {after?<button type="button" onClick={()=>go('read:'+after)}>다음 장 시작 ›</button>:solo?<button type="button" onClick={back}>돌아가기</button>:fresh.length>0&&<button type="button" onClick={()=>{silence();set(plan(fresh,run.keys.length));top()}}>다음 묶음 →</button>}
   </div>
   <Replay list={items}/>
   <button type="button" className="sn-link" onClick={()=>go('picks')}>쟁점 고르기 ›</button>
 </section>
}
export function Pocket({single}:{single?:string}){
 const active=useRun()
 const [local,assign]=useState<Run>({keys:single?[single]:[],marks:[],revealed:false})
 const run=single?local:active
 if(!run||!isRun(run,TRACK))return <PocketShelf/>
 const set=single?assign:save
 const point=promptFor(run.keys[run.marks.length])
 return point?<Turn key={point.key} p={point} run={run} set={set} solo={!!single}/>:<Finish run={run} set={set} solo={!!single}/>
}

// 장을 통째로 떠올리는 연습은 1·3·5분 연습을 덮어쓰지 않는다.
export function RecapLink({id}:{id:string}){
 const {go}=useReader(),c=chapterAt[id],first=c.ids[0]
 const saved=readStored<Run|undefined>(recapKey(first),undefined,(v):v is Run=>validRecap(first,TRACK,v))
 const state=saved?(
  saved.marks.length===saved.keys.length?'결과와 다시 연습':(saved.marks.length+1)+' / '+saved.keys.length+' 이어서'
 ):c.ids.length+'문장'
 return <button type="button" className="sn-pocket-slim sn-recap-start" onClick={()=>go('recap:'+first)}>
  <SoundIcon/><span>{c.index}장 말하기 · {state}</span><i>›</i>
 </button>
}

export function ChapterRecap({first}:{first:string}){
 const c=chapterAt[first]
 const list=table[first[0]],after=list[c.index]?.ids[0]
 const fresh=():Run=>({keys:c.ids,marks:[],revealed:false})
 const [run,set]=usePersistentState<Run>(recapKey(first),fresh(),(v):v is Run=>validRecap(first,TRACK,v))
 const point=promptFor(run.keys[run.marks.length])
 const restart=()=>{silence();set(fresh());top()}
 return <div className="sn-readback" data-first={first}>
  <div className="sn-readback-top">
   <div className="sn-meta">{units[first].subject} · {c.index}장 말하기</div>
   <b>{c.title}</b>
   {point&&<details className="sn-source" onToggle={e=>{if(!e.currentTarget.open)silence()}}>
    <summary>먼저 이 장 전체 듣기 · {c.ids.length}문장</summary>
    <div className="sn-small">질문을 듣고 잠시 생각한 뒤 답을 들어요. 듣기만 할 때는 복습 기록이 바뀌지 않아요.</div>
    <Replay list={c.ids.map(id=>promptFor(id)!)}/>
   </details>}
  </div>
  {point?<Turn key={point.key} run={run} set={set} p={point} solo/>:<Finish run={run} set={set} solo after={after}/>}
  {!point&&run.keys.length!==c.ids.length&&<button type="button" className="sn-link" onClick={restart}>이 장 전체 {c.ids.length}개 다시 말하기</button>}
 </div>
}
