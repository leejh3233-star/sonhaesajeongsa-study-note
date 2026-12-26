import {useMemo,useState,useRef} from 'react'
import firstIndex from '../firstIndex.json'
import {firstAnswerKey} from '../lib/answerKeys'
import {TRACK} from '../course'
import {readStored,writeStored,usePersistentState,isBoolean,isString,isStringArray} from '../persist'
import {contents,courseContents,unitFor,units,worked} from './library'
import {questionById,practiceLabel} from './practice'
import {analyze,displayed,summarizeIssues,roundList,retrospective,scoreMean} from './scoring'
import {pointFor,promptFor,plainAnswer,paperPoint} from './pocketData'
import {TargetPractice} from './TargetPractice'
import {useReader} from './nav'
import {SymbolArt} from './Picture'
import {ChapterMapLink} from './ChapterPractice'
import {PatternShelf} from './Patterns'
import {ScoreHistory} from './ScoreHistory'
import {studyOnly,forPractice,preferred} from './coverage'

const first=TRACK==='공통'
const keys=courseContents[TRACK]
const empty=()=>keys.map(()=>'')
const all=[...questionById.values()]
type Example=typeof all[number]
const tagFor=(p:Example)=>worked[p.id]?.[8]||p.group||units[unitFor(p.id,p.group)||'']?.title||''
const subjectItems=(key:string)=>all.filter(p=>p.subject===contents[key][0])
const tagData=(items:Example[],marked:Set<string>)=>summarizeIssues(items,tagFor,marked)
type Stat=ReturnType<typeof tagData>[number]
function targetFor(part:string,weak:Set<string>){
 const topics=tagData(subjectItems(part),weak)
 const focus=topics.find(t=>t.top&&t.flagged.some(forPractice))||topics.find(t=>t.flagged.some(forPractice))||topics.find(t=>t.ordered.some(forPractice))
 const trial=focus?.flagged.find(forPractice)||focus?.ordered.find(forPractice)
 if(!focus||!trial)return
 return {focus,trial,tag:focus.tag,id:trial.id,missed:focus.flagged.includes(trial),say:paperPoint(trial.id)}
}

export function seriesFor(p:Example){
 return all.filter(other=>p.subject===other.subject&&tagFor(p)===tagFor(other)).sort((a,b)=>b.round-a.round||a.number-b.number)
}
export function seriesName(p:Example){return tagFor(p)}

// 한 회차의 제출을 마친 과목만 같이 불러온다. 연습 문항이나 전항 인정이 섞이면 추정하지 않는다.
function pastScores(round:number){
 return keys.map(key=>{
   const sheet=firstIndex.find(s=>s.round===round&&s.subject===contents[key][0])
   if(!sheet||sheet.count!==40)return ''
   const field=sheet.year+':'+sheet.subject
   const answers=readStored<{questionId:string;picked:number}[]>('first:answers:'+field,[],Array.isArray)
   if(answers.length!==40||!readStored('first:result:'+field,false,isBoolean))return ''
   let hits=0
   for(let i=1;i<=40;i++){
     const chosen=answers.find(a=>a?.questionId===String(i))?.picked
     const key=firstAnswerKey(round,sheet.subject,i)
     if(key.kind!=='graded'||!chosen||![1,2,3,4].includes(chosen))return ''
     if(key.answers.includes(chosen))hits++
   }
   return String(hits*2.5)
 })
}
function ScoreBox({weak,select}:{weak:Set<string>;select:(k:string)=>void}){
 const {go}=useReader()
 const [scores,update]=usePersistentState('book:scores',empty(),(v):v is string[]=>isStringArray(v)&&v.length===keys.length)
 const [source,describe]=usePersistentState('book:score-info','',isString)
 const saved=useMemo(()=>first?roundList.slice().reverse().map(round=>({round,values:pastScores(round)})).filter(x=>x.values.some(Boolean)):[],[])
 const [open,set]=usePersistentState('book:score-open',false,isBoolean)
 const {known,missing,values,invalid,total,meanGap,floorGap,needed,extra}=analyze(scores)
 const firstLow=known[0]?.i
 const weakest=firstLow==null||invalid?undefined:keys[firstLow]
 const name=weakest?contents[weakest][0]:''
 const {focus,trial}=weakest&&open?targetFor(weakest,weak)??{}:{}
 const mean=total===null?'':scoreMean(total,keys.length)
 const result=invalid?'입력값을 확인해 주세요':floorGap>0?'과락부터 보완해요':missing?'아직 '+missing+'과목이 비었어요':meanGap?'평균을 더 올려요':'연습 목표 두 가지를 채웠어요'
 function replace(values:string[],label:string){update(values);describe(label)}
 return <section aria-label="점수별 학습 전략" className="sn-panel sn-strategy">
   <div className="sn-meta">{first?'1차 세 과목':TRACK+' 2차 '+keys.length+'과목'} · 점수별 전략</div>
   <h3>어느 과목부터 올릴까요?</h3>
   <div className="sn-scores">
    <div><span>과목마다</span><b>40점 이상</b></div>
    <div><span>전 과목 평균</span><b>60점 이상</b></div>
   </div>
   <p className="sn-small">{first?'한 과목이라도 40점 미만이면 과락이에요. 재물 응시자의 영어는 공인시험으로 대체하며 평균에서 빼요.':'2차는 미리 선발예정인원을 공고한 경우, 과목마다 40점 이상인 사람 중에서 총점순으로 뽑을 수 있어요. 평균 60점만으로 합격을 단정할 수 없어요.'}</p>
   <button className="sn-primary sn-full" type="button" aria-expanded={open} onClick={()=>set(!open)}>{open?'점수표 접기':scores.some(Boolean)?'내 점수와 다음 공부 보기':'내 점수로 계산하기'}</button>
   {open&&<>
    <p className="sn-small">{first?'같은 회차의 연습 점수를 적어요.':'같은 회차의 과목별 점수를 직접 적어요. AI 첨삭 점수는 반영하지 않아요.'} 0~100점, 소수 둘째 자리까지 이 기기에 저장해요.</p>
    <div className="sn-import">
     <button type="button" onClick={()=>replace(keys.length===2?['35','85']:keys.length===4?['35','65','70','70']:['35','70','75'],'과락을 확인하는 예시')}>예시 넣기</button>
     <button type="button" onClick={()=>replace(empty(),'')}>입력 지우기</button>
    </div>
    {first&&<details><summary>제출한 기출에서 불러오기</summary>
      <p className="sn-small">기출 시험에서 40문항을 모두 풀고 결과까지 본 과목만 불러와요. 채점 제외 문항이 있으면 빈칸으로 두며 이론서 연습은 섞지 않아요.</p>
      {!saved.length&&<p>아직 불러올 점수가 없어요.</p>}
      {saved.map(({round,values})=><button type="button" className="sn-entry" key={round} onClick={()=>replace(values,'제'+round+'회 기출 연습')}>
        <span>제{round}회 · {values.filter(Boolean).length}과목</span><i>›</i></button>)}
    </details>}
    {source&&<b className="sn-meta">{source}</b>}
    {keys.map((key,i)=>{
     const value=values[i],bad=Number.isNaN(value)
     return <div className="sn-scorefield" key={key}>
      <label>{contents[key][0]}
       <input aria-label={contents[key][0]+' 점수'} aria-invalid={bad} value={scores[i]} placeholder="미입력" type="text" inputMode="decimal" maxLength={8}
        onChange={e=>replace(scores.map((s,j)=>j===i?e.currentTarget.value:s),'직접 입력한 연습 점수')}/>
      </label>
      {bad?<span role="alert">0~100점 안에서 소수 둘째 자리까지 적어 주세요.</span>:value!==null&&<>
       <div className="sn-bar" aria-hidden><i style={{width:value/100+'%',background:value<4000?'var(--sn-red)':'var(--sn-sea)'}}/></div>
       <span>{value<4000?'과락 · 40점까지 '+displayed(4000-value)+'점 더':value===4000?'정확히 40점 · 한 문제 더 챙겨요':'40점 기준보다 '+displayed(value-4000)+'점 높아요'}</span>
      </>}
     </div>
    })}
    <div className="sn-answer" aria-live="polite">
      <strong>{result}</strong>
      {total!==null?<p>평균 {mean}점 · 합계 {displayed(total)} / {keys.length*100}점</p>:!invalid&&<p>모두 입력한 뒤 평균을 계산해요.</p>}
      {!invalid&&floorGap>0&&<p>{known.filter(v=>v.toFloor>0).map(v=>contents[keys[v.i]][0]+' +'+displayed(v.toFloor)+'점').join(' · ')}</p>}
      {needed!==null&&needed>0&&<p>두 기준을 채우려면 합계 <b>{displayed(needed)}점</b>이 더 필요해요. {floorGap>0?'과락 보완에 '+displayed(floorGap)+'점'+(extra?', 그다음 평균을 위해 '+displayed(extra)+'점 더 올려요.':'을 쓰면 평균 기준도 채워요.'):'과락이 없으니 더 올리기 쉬운 과목도 활용하세요.'}</p>}
      {first&&needed!==null&&needed>0&&scores.every(s=>Number(s)%2.5===0)&&<p>문항당 2.5점으로 보면 최소 {Math.ceil(needed/250)}문제를 더 맞히는 양이에요.</p>}
    </div>
    {total!==null&&<TargetPractice scores={scores} recommend={k=>targetFor(k,weak)}/>}
    {weakest&&focus&&trial&&<div className="sn-suggest">
     <small>{missing?'입력한 과목 중 ':''}{floorGap?'과락 보완':'가장 낮은 연습 점수'} · {name}</small>
     <b>{focus.tag}</b>
     <p>{focus.flagged.includes(trial)?'다시 볼 문제 중 ':''}{focus.top?'반복 출제된 쟁점이에요.':'이 문제부터 풀어 보세요.'} 13회 중 {focus.years.size}회, 최근 5회 중 {focus.hits}회 나왔어요.</p>
     <button type="button" className="sn-primary sn-full" onClick={()=>go('series:'+trial.id)}>{practiceLabel(trial)} 풀기 ›</button>
     <button type="button" className="sn-link" onClick={()=>select(weakest)}>{name} 출제 기록 보기 ↓</button>
    </div>}
   </>}
   {TRACK!=='공통'&&<ScoreHistory track={TRACK}/>}
   <details className="sn-source"><summary>기준과 계산 방법</summary>
    <p>모든 과목이 40점 이상이고 합계가 {keys.length*60}점 이상인지 확인해요. 과락을 메운 점수도 합계에 들어가요. 평균은 소수 넷째 자리까지 보여 주고 판정에는 합계를 써요.</p>
    {first&&<p>한 과목 40문항이 같은 배점이면 1문제는 100 ÷ 40 = 2.5점이에요. 과목당 최소 16문제, 세 과목 합쳐 72문제 이상이 목표예요. 전항 인정 등은 별도로 확인해요.</p>}
    <p>연습용 계산이에요. 응시 연도의 시험 공고와 실제 채점 기준을 확인하세요.</p>
    <a href="https://www.law.go.kr/법령/보험업법시행규칙/제53조의2" target="_blank" rel="noopener noreferrer">보험업법 시행규칙 제53조의2 ↗</a>
    <a href="https://certi.kidi.or.kr:10443/exam/exam-guide/system/damage" target="_blank" rel="noopener noreferrer">보험개발원 · 손해사정사 시험제도 ↗</a>
   </details>
 </section>
}

function Issue({stat,expanded,toggle}:{stat:Stat;expanded:boolean;toggle:()=>void}){
 const {go}=useReader()
 const {tag,ordered,years,hits,flagged,top,points}=stat
 const practice=flagged.find(forPractice)||preferred(ordered)
 const main=unitFor(practice.id,practice.group)
 const key=pointFor(main?.[0]||'',tag)
 const point=key?promptFor(key):undefined
 return <div className="sn-issue">
  <button type="button" aria-expanded={expanded} className="sn-issue-toggle" onClick={toggle}>
   <span className="sn-yearlabel"><span>{top?'필수 반복':years.size>=2?'반복 확인':'한 회 출제'}{flagged.length?' · 다시 볼 '+flagged.length+'문제':''}</span>
    <b>{years.size} / 13회</b></span>
   <strong>{tag} {expanded?'⌃':'⌄'}</strong>
   <span className="sn-timeline" aria-hidden="true">{roundList.map(y=><i key={y} className={years.has(y)?'in':''}>{y}</i>)}</span>
   <span className="sn-small">최근 5회 중 {hits}회 · {ordered.length}문제{!first&&' · 합계 '+points.toLocaleString()+'점'}</span>
  </button>
  {expanded&&<div className="sn-examples">
    {point&&<><b>기출 핵심 · 제{questionById.get(point.anchor)?.round}회 기준</b>
     <p>{plainAnswer(point.answer)}</p>
     <button type="button" className="sn-pocket-slim" onClick={()=>go('say:'+point.key)}>이 문장 듣고 말하기 ›</button></>}
    <div className="sn-actions">
      <button type="button" className="sn-primary" onClick={()=>go('series:'+practice.id)}>{studyOnly(practice)?'개념 확인':flagged.includes(practice)?'다시 풀기':'이 쟁점 풀기'} ›</button>
      {main&&<button type="button" onClick={()=>go('read:'+main)}>관련 이론</button>}
    </div>
    <p className="sn-small">제37~49회 중 {years.size}회에 나왔어요. {first?'':'배점은 문항 전체의 합계예요. 부분 물음별 점수는 나누지 않았어요.'}</p>
    {ordered.map(p=><button key={p.id} type="button" className="sn-entry" onClick={()=>go('series:'+p.id)}>
      <span><small>{p.year}년 · 제{p.round}회 {p.number}번{first?'':' · '+p.points+'점'}{studyOnly(p)&&' · '+studyOnly(p)}{flagged.includes(p)?' · 다시 볼 문제':''}</small>{p.topic}</span><i>›</i></button>)}
   </div>}
 </div>
}
function IssueShelf({code,marked}:{code:string;marked:Set<string>}){
 const data=subjectItems(code),topics=tagData(data,marked)
 const top=topics.filter(t=>t.top)
 const [selected,show]=usePersistentState('book:active-issue:'+code,'',isString)
 const [amount,more]=usePersistentState('book:limit:'+code,6,(v):v is number=>Number.isInteger(v)&&Number(v)>0)
 const [query,search]=usePersistentState('book:search:'+code,'',isString)
 const [filter,choose]=usePersistentState('book:which:'+code,top.length?'필수 반복':'전체',isString)
 const [check,set]=useState(false)
 const shown=topics.filter(t=>{
  const q=query.replace(/\s/g,'').toLowerCase()
  if(q&&![t.tag,...t.ordered.map(x=>x.topic)].some(v=>v.replace(/\s/g,'').toLowerCase().includes(q)))return false
  if(filter==='필수 반복')return top.length?t.top:true
  if(filter==='내 복습')return !!t.flagged.length
  if(filter==='최근 5회')return !!t.hits
  return true
 })
 if(filter==='최근 5회')shown.sort((a,b)=>b.hits-a.hits)
 if(filter==='내 복습')shown.sort((a,b)=>Number(b.top)-Number(a.top)||b.flagged.length-a.flagged.length)
 const checks=check?retrospective(data,tagFor):[]
 const total=checks.reduce((n,x)=>n+x.total,0),matches=checks.reduce((n,x)=>n+x.matched,0)
 return <>
   <PatternShelf code={code} data={data} marked={marked}/>
   <h3>대표 쟁점별 기출</h3>
   <p className="sn-meta">{contents[code][0]} · {data.length}문제 · {topics.length}개 쟁점</p>
   {first&&<p className="sn-small">출제 기록에는 채점에서 뺀 {data.filter(studyOnly).length}문제도 포함해요. 점수 보완용 추천과 보기 유형 집계에선 빼요.</p>}
   <p className="sn-small">문제마다 대표 쟁점 하나를 골랐어요. 제37~49회 중 7회 이상 또는 최근 5회 중 3회 이상 나온 {top.length?top.length+'개가 필수 반복이에요.':'쟁점이 없어요. 위의 반복 유형부터 살펴보세요.'}</p>
   <details className="sn-source" onToggle={e=>set(e.currentTarget.open)}><summary>이것만 공부하면 얼마나 놓칠까요?</summary>
    {check&&<><div className="sn-answer">
      <strong>최근 다섯 회 {total}문제 중 {total-matches}문제는 범위 밖</strong>
      <p>해마다 그 전까지의 기출로만 고르면 {matches}문제의 대표 쟁점이 겹쳐요. 나머지는 목차에서 보충하세요.</p>
     </div>
     {checks.map(({round,topics,matched,total})=><p className="sn-history" key={round}><b>{round}회</b><span>{topics}개 선정</span><span>{matched} / {total}문제</span></p>)}
     <p className="sn-small">한 문제에 대표 쟁점 하나를 붙였어요. 같은 시험에서 여러 번 나와도 출제 회차는 한 번만 세요. 매년 제37회부터 직전 시험까지 절반 이상, 또는 직전 5회 중 3회 이상인 쟁점을 골랐어요. 쟁점 분류는 지금 붙인 것이며, 실제 정답률이나 합격 가능성을 뜻하지 않아요.</p>
    </>}
   </details>
   <div className="sn-filters" role="group" aria-label="출제 기록 고르기">
    {[...(top.length?['필수 반복']:[]),'최근 5회','내 복습','전체'].map(item=><button key={item} type="button" aria-pressed={item===filter} onClick={()=>{choose(item);show('');more(6)}}>{item}</button>)}
   </div>
   <input type="search" aria-label="쟁점과 기출 찾기" placeholder="쟁점 또는 문제 제목" value={query} onChange={e=>{const q=e.currentTarget.value;search(q);if(q)choose('전체');more(6)}}/>
   <div className="sn-small">총 {shown.length}개 · 색이 채워진 숫자가 출제 회차예요.</div>
   {!shown.length&&<button type="button" className="sn-link" onClick={()=>{choose('전체');search('')}}>해당 기록이 없어요. 전체 보기 ›</button>}
   {shown.slice(0,amount).map(t=><Issue key={t.tag} stat={t} expanded={selected===t.tag} toggle={()=>show(selected===t.tag?'':t.tag)}/>)}
   {shown.length>amount&&<button type="button" className="sn-secondary sn-full" onClick={()=>more(amount+6)}>쟁점 더 보기 · {amount} / {shown.length}</button>}
 </>
}

export function Strategy({chapter,select,weak}:{chapter:string;select:(k:string)=>void;weak:Set<string>}){
 const ref=useRef<HTMLElement>(null)
 function scrollTo(k:string){select(k);writeStored('book:search:'+k,'');writeStored('book:which:'+k,'전체');requestAnimationFrame(()=>ref.current?.scrollIntoView({block:'start'}))}
 return <>
  <ScoreBox weak={weak} select={scrollTo}/>
  <section ref={ref} className="sn-panel" aria-label="기출 쟁점 분석">
    <h3><SymbolArt name="chart"/> 자주 나온 쟁점</h3>
    <select aria-label="기출 빈도 과목" value={chapter} onChange={e=>select(e.currentTarget.value)}>{keys.map(k=><option value={k} key={k}>{contents[k][0]}</option>)}</select>
    <ChapterMapLink part={chapter}/>
    <IssueShelf code={chapter} marked={weak} key={chapter}/>
  </section>
 </>
}
