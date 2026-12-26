import {TwinLink,ChapterMapLink,ChapterFrequency} from './ChapterPractice'
import {UnitWords} from './UnitWords'
import {useState,type ReactNode} from 'react'
import {TRACK} from '../course'
import {firstLesson} from '../lib/basicLessons'
import {book,kday,schedule,type Mark} from '../lib/review'
import {readStored,isString} from '../persist'
import {moneyWords} from '../components/moneyWords'
import {contents,markKey,units,unitIds,worked} from './library'
import {useReader} from './nav'
import {notes,volumes,table,chapterAt,type Volume,type Chapter,position,topicAt,topicReview,checkpointKey,resumeFor,type Subtopic} from './outline'
import {RecapLink} from './Pocket'
import {promptFor,plainAnswer} from './pocketData'
import {practiceLabel,questionById} from './practice'
import {ReadButton,silence} from './Voice'
import {StudyFlow} from './StudyFlow'
import {PaperSources} from './PaperSources'
import {wording} from './wording'
import {choiceWords,spokenChoice} from './choiceWords'
import {ChoiceReview} from './ChoiceReview'
import {Revision} from './EssayCoach'
import './outline.css'

export function routeFor(part:string,last?:string){
 const saved=readStored(checkpointKey(part),'',isString)
 return position(saved,TRACK,part)?saved:last?.startsWith(part)?'read:'+last:''
}
type RoadProps={part:string;last?:string;finished:string[];due:string[];entry:(id:string)=>ReactNode}
export function Road({part,last,finished,due,entry}:RoadProps){
 const {go}=useReader()
 const resume=resumeFor(part,TRACK,routeFor(part,last),finished)
 const order=unitIds(part),titles=table[part]
 // 이 방문에서 직접 펼친 부와 장은 ‘보던 곳’으로 돌아올 때만 되살린다.
 const [saved]=useState(()=>{
  const state=history.state
  const row=state?.road
  if(state?.studyReader?.page!=='shelf'||row?.part!==part)return
  const volume=volumes[part].find(v=>v.index===row.volume)
  if(!volume)return
  const open=titles.find(ch=>ch.volume===volume&&ch.index===row.open)?.index
  return {volume,open}
 })
 const [volume,setVolume]=useState(()=>saved?.volume??chapterAt[resume.id].volume)
 const [open,toggle]=useState<number|undefined>(()=>saved?saved.open:chapterAt[resume.id].index)
 function remember(v:Volume,next?:number){
  toggle(next)
  try{history.replaceState({...history.state,road:{part,volume:v.index,open:next}},'')}catch{}
 }
 const here=titles.filter(ch=>ch.volume===volume)
 const same=volume.ids.includes(resume.id)
 const selected=same?resume.id:volume.ids.find(id=>!finished.includes(id))??volume.ids[0]
 const start=order.indexOf(selected)
 function choose(v:Volume){
  setVolume(v)
  const first=v.ids.includes(resume.id)?resume.id:(v.ids.find(id=>!finished.includes(id))??v.ids[0])
  remember(v,chapterAt[first].index)
 }
 function selectChapter(ch:Chapter){
  const id=ch.ids[0]
  if(ch.index===open){remember(volume);return}
  remember(volume,ch.index)
  requestAnimationFrame(()=>{
   const node=document.getElementById('sn-h-'+id)
   const top=node?.getBoundingClientRect().top
   if(top!==undefined&&(top<72||top>window.innerHeight*.55))node?.scrollIntoView({block:'start'})
  })
 }
 return <section aria-label={contents[part][0]+' 학습 순서'}>
  <ChapterMapLink small part={part}/>
  <div className="sn-road" data-subject={part} role="group" aria-label={contents[part][0]+' 차례'}>
   {volumes[part].map(v=><button type="button" key={v.index} data-volume={v.index} onClick={()=>choose(v)} aria-pressed={v===volume}>
    <i>{v.index}부</i><b>{v.title}</b>
    <small>{v.ids.filter(id=>finished.includes(id)).length} / {v.ids.length}</small>
   </button>)}
   <div className="sn-bridge">
    <p>{volume.guide}</p>
    <button type="button" className="sn-course-next" onClick={()=>go(same?resume.page:'read:'+selected)}>
      <span>{chapterAt[selected].index}장 · {start+1}단원 · {same?resume.label:finished.includes(selected)?'처음부터 복습':'여기서 시작'}</span><b>{units[selected].title} ›</b>
    </button>
   </div>
  </div>
  <div className="sn-volume-top">
    <h4 className="sn-volume-title"><i>{volume.index}부</i>{volume.title}</h4>
    <button type="button" className="sn-link" onClick={()=>go('read:'+volume.ids[0])}>{volume.index}부 처음부터 ›</button>
  </div>
  <div className="sn-small">장 제목을 누르면 단원별 진도와 기출을 볼 수 있어요.</div>
  {here.map(ch=>{
    const first=ch.ids[0],opened=ch.index===open
    const n=ch.ids.filter(k=>finished.includes(k)).length
    const review=ch.ids.filter(k=>due.includes(k)).length
    return <div key={first} className="sn-book-section" data-chapter={ch.index}>
      <button type="button" id={'sn-h-'+first} aria-expanded={opened} aria-controls={'sn-c-'+first} className="sn-chapter-toggle" onClick={()=>selectChapter(ch)}>
       <span>
        <small>{ch.index}장　{ch.start}~{ch.start+ch.ids.length-1}단원{review?' · 복습 '+review+'개':ch.ids.includes(last||'')?' · 읽던 장':''}</small>
        <b>{ch.title}</b>
        <ChapterFrequency first={first}/>
        <span className="sn-chapter-meter">
         <span aria-hidden="true">{ch.ids.map(k=><i key={k} className={finished.includes(k)?'on':''}/>)}</span>
         <small>{n===ch.ids.length?'✓ ':''}{n} / {ch.ids.length} 완료</small>
        </span>
       </span>
       <i aria-hidden="true">{opened?'−':'＋'}</i>
      </button>
      <div id={'sn-c-'+first} hidden={!opened}>
       {opened&&<><TwinLink first={first}/>{ch.ids.map(entry)}<RecapLink id={first}/></>}
      </div>
    </div>
  })}
  <div className="sn-actions sn-volume-pager">
   {volume.index>1&&<button type="button" onClick={()=>{
    choose(volumes[part][volume.index-2])
    requestAnimationFrame(()=>document.querySelector('.sn-road')?.scrollIntoView({block:'start'}))
   }}>‹ {volume.index-1}부 목차</button>}
   {volume.index<volumes[part].length&&<button type="button" onClick={()=>{
    choose(volumes[part][volume.index])
    requestAnimationFrame(()=>document.querySelector('.sn-road')?.scrollIntoView({block:'start'}))
   }}>{volume.index+1}부 목차 ›</button>}
  </div>
 </section>
}
export function ChapterTrail({id}:{id:string}){
 const {go}=useReader(),ch=chapterAt[id]
 const marks=book(),today=kday()
 return <details className="sn-trail">
  <summary>
   <span>{ch.volume.index}부 · {ch.index}장　{ch.title}</span>
   <span className="sn-trail-steps" aria-label={'이 장의 '+ch.ids.length+'단원 중 '+(ch.ids.indexOf(id)+1)+'번째'}>
    {ch.ids.map((unit,i)=><i key={unit} aria-current={unit===id?'step':undefined} className={marks[markKey(unit)]?.step?'pass':''}>
     {marks[markKey(unit)]?.step?'✓':i+1}
    </i>)}
   </span>
  </summary>
  {ch.ids.map((unit,i)=>{
    const mark=marks[markKey(unit)]
    return <button type="button" key={unit} className="sn-entry" aria-current={unit===id?'page':undefined} disabled={unit===id} onClick={()=>go('read:'+unit)}>
     <em>{i+ch.start}</em><span><b>{units[unit].title}</b>
      <small>{unit===id?'지금 보는 단원':mark?.due<=today?'복습할 날':mark?.step?'확인 완료':'단원 열기'}</small>
     </span>
    </button>
  })}
  <TwinLink first={ch.ids[0]}/>
  <RecapLink id={id}/>
 </details>
}

export function TopicIndex({chapter}:{chapter:string}){
 const {go}=useReader()
 const unit=units[chapter],pile=notes[chapter]
 const [view,choose]=useState('all')
 const [search,find]=useState('')
 const lower=search.trim().replace(/\s+/g,'').toLowerCase()
 const prior=book(),day=kday()
 const visible=pile.filter(s=>{
   const mark=prior[topicReview(s)]
   return (view==='all'||(view==='due'?mark?.due<=day:view==='fresh'?!mark:!!s.point))&&(!lower||
    [s.title,...s.ids.map(id=>worked[id][1])].join(' ').replace(/\s+/g,'').toLowerCase().includes(lower))
 })
 return <section className="sn-panel sn-index" aria-label="기출 요점 목차">
  <div className="sn-meta">{unit.subject} · {unit.title}</div>
  <h2>기출로 개념 다지기</h2>
  <p className="sn-small">이 단원 {pile.length}개 주제 중 {pile.filter(s=>prior[topicReview(s)]?.step>0).length}개를 스스로 설명했어요. 대표 문제로 핵심을 본 뒤 나머지 문제도 풀어 보세요.</p>
  <div className="sn-filters" role="group" aria-label="세부 주제">
    {[['all','차례대로'],['repeat','반복 쟁점'],['fresh','처음 보는 것'],['due','복습할 때']].map(([key,name])=>
    <button type="button" key={key} aria-pressed={view===key} onClick={()=>choose(key)}>{name}</button>)}
  </div>
  <input type="search" value={search} onChange={e=>find(e.currentTarget.value)} aria-label="단원 속 주제 찾기" placeholder="이 단원에서 찾기"/>
  {!visible.length&&<p>조건에 맞는 주제가 없어요.</p>}
  {visible.map(t=>{
   const mark=prior[topicReview(t)]
   return <button data-topic={t.anchor} className="sn-entry" key={t.anchor} type="button" onClick={()=>go('lesson:'+t.anchor)}>
    <em className={mark?.step>0?'pass':''}>{mark?.step>0?'✓':pile.indexOf(t)+1}</em>
    <span><b>{t.title}</b>
     <small>{mark?.due<=day?'복습할 때 · ':''}이 단원 {t.ids.length}문제{t.point?' · 과목 내 반복 쟁점':''}</small>
    </span><i>›</i></button>
  })}
 </section>
}

function ChapterCase({item}:{item:Subtopic}){
 const {go}=useReader(),p=questionById.get(item.anchor)!
 const id=p.id,row=worked[id]
 const first=firstLesson(id)
 const prompt=item.point?promptFor(item.point):undefined
 const keyPoint=prompt?.anchor===id?prompt:undefined
 const [show,toggle]=useState(false)
 const caution=wording[id]?.note
 const issue=row[11]==='a'?'채점에서 제외된 문항':first?'출제 당시 기준':'출제 당시 조건 · 학습용 예시'
 const main=keyPoint?plainAnswer(keyPoint.answer):row[7]
 return <div className="sn-unit-case">
   <div className="sn-meta">{practiceLabel(p)} · {issue}</div>
   <h2>{item.title}</h2>
   <p className="sn-hook">{keyPoint?moneyWords(keyPoint.prompt):moneyWords(row[1])}</p>
   <StudyFlow id={id}/>
   {caution&&<div className="sn-change"><b>문구를 확인해요</b><p>{moneyWords(caution)}</p></div>}
   <div className="sn-memory">
    <b>{keyPoint?'기억할 문장':'이 사례에서 기억할 점'}</b>
    <p><strong>{moneyWords(choiceWords(row[11],main))}</strong></p>
    {keyPoint&&<p>{moneyWords(keyPoint.hint)}</p>}
   </div>
   {row[10]&&<div className="sn-change"><b>기준과 적용 시점</b><p>{moneyWords(row[10])}</p></div>}
   <ReadButton title="요점 듣기" text={spokenChoice(row[11],[practiceLabel(p),issue,keyPoint?.prompt||row[1],caution,main,keyPoint?.hint,row[10]].filter(Boolean).join('\n'))}/>
   <details className="sn-source" onToggle={e=>{toggle(e.currentTarget.open);if(!e.currentTarget.open)silence()}}>
    <summary>{first?'틀리기 쉬운 부분과 이유':'약술에서 고칠 부분과 이유'}</summary>
    {show&&(first?<ChoiceReview id={id} idea={first.note[0]} application={first.note[1]}/>:<Revision rough={row[6]} reason={row[11]} polished={row[7]}/>)}
   </details>
   <UnitWords unit={units[item.chapter]}/>
   {row[9]&&<details className="sn-source"><summary>근거 자료</summary><PaperSources id={id} codes={row[9]}/></details>}
   <div className="sn-actions">
    <button type="button" onClick={()=>go('paper:'+id)}>대표 문제 풀기</button>
    {prompt&&<button type="button" onClick={()=>go('say:'+prompt.key)}>{keyPoint?'가리고 말하기':'관련 쟁점 말하기'}</button>}
   </div>
   {item.ids.length>1&&<details className="sn-source"><summary>같은 주제 기출 {item.ids.length-1}문제 더 보기</summary>
    {item.ids.filter(id=>id!==item.anchor).map(id=><button className="sn-entry" type="button" key={id} onClick={()=>go('paper:'+id)}>
      <span><small>{practiceLabel(questionById.get(id)!)}</small>{worked[id][1]}</span><i>›</i></button>)}
   </details>}
 </div>
}

export function Lesson({anchor}:{anchor:string}){
 const {go}=useReader()
 const item=topicAt[anchor],pile=notes[item.chapter],index=pile.indexOf(item)
 const [hidden,hide]=useState(false)
 const [result,set]=useState('')
 const [read,mark]=useState<Mark>()
 function answer(value:Mark){
   schedule(topicReview(item),value)
   mark(value)
   const record=book()[topicReview(item)]
   const delay=record?record.due-kday():null
   set(delay===null?'이 창에서 확인했어요.':(delay===0?'오늘':delay===1?'내일':delay+'일 뒤')+' 세부 목차의 복습 목록에서 다시 만나요.')
 }
 const turn=(i:number)=>go('lesson:'+pile[i].anchor)
 return <section className="sn-lesson" aria-label="기출로 개념 다지기" data-topic={item.anchor}>
  <div className="sn-panel">
    <button type="button" className="sn-link" onClick={()=>go('notes:'+item.chapter)}>‹ 세부 목차 · {index+1} / {pile.length}</button>
    {hidden?<div className="sn-retry-memory">
      <h2>{item.title}</h2>
      <p>{item.point&&promptFor(item.point)?.anchor===anchor?moneyWords(promptFor(item.point)!.prompt):'어떤 조건을 살피고, 무엇을 결론으로 쓸까요?'}</p>
    </div>:<ChapterCase item={item}/>}
    <button className="sn-full sn-primary" type="button" onClick={()=>{silence();hide(!hidden)}}>
     {hidden?'다시 펼쳐서 내 말과 비교하기':'가리고 한 번 설명해 보기'}
    </button>
    {!hidden&&<div className="sn-mark-talk" role="group" aria-label="요점 이해도">
      {(['unknown','learning','know'] as const).map((s,i)=><button type="button" key={s} onClick={()=>answer(s)} aria-pressed={read===s}>
       <b>{['다시','헷갈려요','설명했어요'][i]}</b><small>{['오늘 다시','내일 다시','간격 복습'][i]}</small>
      </button>)}
    </div>}
    <span className="sn-small" role="status">{result}</span>
  </div>
  <div className="sn-actions">
   {index>0&&<button type="button" onClick={()=>turn(index-1)}>‹ 앞 주제</button>}
   {index+1<pile.length?<button type="button" className="sn-primary" onClick={()=>turn(index+1)}>다음 주제 ›</button>:
    <button className="sn-primary" type="button" onClick={()=>go('read:'+item.chapter)}>단원 정리로 ›</button>}
  </div>
 </section>
}
