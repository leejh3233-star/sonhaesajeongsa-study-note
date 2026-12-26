import {OfflineStudy} from './components/OfflineStudy'
import {BookEntry} from './learn/StudyBook'
import {AiStudyHistory} from "./components/AiStudyHistory"
import {ReviewSummary} from "./components/ReviewSummary"
import {StudyBackup} from "./components/StudyBackup"
import {TRACK, choices} from "./course"
import {type StudyTab} from "./jobs"
import {PocketEntry} from './learn/Pocket'
import {book, kday, type Mark} from "./lib/review"
import {PlainMeaning} from "./components/PlainMeaning"
import {WordGuide} from "./components/WordGuide"
import {plainMeaning} from "./lib/plain"
import type {Term} from "./lib/schemas"
import {isBoolean,isStringArray, usePersistentState} from "./persist"
import {Reference} from "./Reference"

type Tabs={onGo:(t:StudyTab)=>void}
type Run={queue:string[];at:number;count:number;open:boolean;wins:number;reverse:boolean}
function valid(r:unknown):r is Run|null{
 if(r===null)return true
 const a=r as Run
 return !!a&&isStringArray(a.queue)&&a.queue.length<=10&&Number.isInteger(a.count)&&a.count>0&&a.count<=5&&Number.isInteger(a.at)&&a.at>=0&&a.at<=a.queue.length&&typeof a.open==="boolean"&&typeof a.reverse==="boolean"&&Number.isInteger(a.wins)
}
const glyphs={
 game:"M13 2 4 14H11L10 22 20 9H13Z",
 card:"M4 6H16V21H4ZM8 3H20V17M8 11H12M8 15H11",
 quiz:"M3 4H21V20H3ZM7 12L10 15 17 8",
 duel:"M2 4H10V20H2ZM14 4H22V20H14ZM5 12H7M17 12H19M18 11V13",
 list:"M8 5H21M8 12H21M8 19H21M3 5H4M3 12H4M3 19H4",
 must:"M6 3H18V21L12 17 6 21Z",
 decode:"M4 7H7L9 4H15L17 7H20A2 2 0 0 1 22 9V18A2 2 0 0 1 20 20H4A2 2 0 0 1 2 18V9A2 2 0 0 1 4 7ZM16 13A4 4 0 1 1 8 13 4 4 0 1 1 16 13",
 add:"M12 4V20M4 12H20",
 second:"M3 21 8 20 21 7 17 3 4 16ZM14 6 18 10M13 21H21",
 exam:"M4 3H20V21H4ZM8 8H16M8 12H16M8 16H12"
}
type Tile=[keyof typeof glyphs,string,string]
const options:Tile[]=[
 ["duel","비교 · 단서","두 보기와 초성 힌트"],
 ["game","스피드 · 짝 맞추기","60초 도전과 생존전"],
 ["card","용어 카드","뒤집기와 자동 넘김"],
 ["quiz","퀴즈 · 빈칸","약한 개념부터 풀기"],
 ["must","필수 암기","숫자와 조건 구별"],
 ["list","용어 찾기","쉬운 뜻과 생활 예시"],
 ["add","내 용어 추가","나만의 암기장"],
 ["decode","문장 · 사진 풀기","카메라 · 사진첩 · PDF 풀이"],
 ["exam","기출 연습",TRACK==="공통"?"회차별 문제와 풀이":"주제와 배점별 연습"],
 ["second","실전 연습","목차 · 계산 · 약술"]
]
function Grid({onGo,all=false}:Tabs&{all?:boolean}){
 return <div className="studyGrid">{options.slice(0,all?(TRACK==="공통"?9:10):4).map(([t,title,sub])=><button type="button" key={t} onClick={()=>onGo(t)}><svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d={glyphs[t]}/></svg><strong>{title}</strong><small>{sub}</small></button>)}</div>
}
function Stack(){
 return <svg className="stack" viewBox="0 0 160 165" aria-hidden="true">
 <circle cx="83" cy="81" r="69" fill="#FFFFFF" opacity=".07"/>
 <g transform="rotate(-18 76 85)"><rect x="29" y="28" width="80" height="107" rx="13" fill="#84b8ff"/><path d="M40 45H73M40 56H61" fill="none" stroke="#4274d4" strokeWidth="5" strokeLinecap="round"/></g>
 <g transform="rotate(13 90 91)"><rect x="52" y="32" width="81" height="107" rx="13" fill="#b4daff"/><rect x="51" y="26" width="82" height="107" rx="13" fill="#f8fbff"/><circle cx="92" cy="65" r="23" fill="#19b58a"/><path d="M81 65 89 73 104 56" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" strokeWidth="6"/><path d="M72 101H111M72 112H98" stroke="#bfd1ed" strokeWidth="5" strokeLinecap="round"/></g>
 <path fill="#ffdf76" d="M28 94Q30 109 45 111Q30 113 28 128Q26 113 11 111Q26 109 28 94M124 5Q125 15 135 16Q125 18 124 28Q122 18 112 16Q122 15 124 5"/><circle cx="50" cy="15" r="4" fill="#ffdf76"/>
 </svg>
}
function Guide(){
 return <details className="outlineGuide"><summary>{TRACK==="공통"?"1차 공통":TRACK+" 2차"} 시험 방식</summary><p>제49회(2026년) 기준</p>
 {TRACK==="공통"?<><p>객관식 4지선다형이에요. 1교시 보험업법과 보험계약법은 합쳐서 80분, 2교시 손해사정이론은 40분이에요.</p><p>과목마다 40점 이상, 평균 60점 이상이 기준이에요. 재물 응시자는 공인영어 성적 요건도 챙기세요.</p></>:<>
 <p>{choices.map(c=>c.label).join(" · ")}</p>
 <p>논문형으로 {choices.length}과목을 치러요. 과목당 90분이라 10점에 약 9분을 배분할 수 있어요.</p>
 <p>과목마다 40점 이상, 평균 60점 이상이 원칙이에요. 선발예정인원을 공고한 경우 과목별 40점 이상인 응시자 중 총점 순으로 선발할 수 있어요.</p>
 <p>{TRACK==="재물"?"회계원리만 저장 기능이 없는 단순 계산기를 쓸 수 있었어요.":"실전처럼 계산기 없이 풀이 과정을 적어 보세요."}</p>
 {TRACK==="재물"&&<p>1차의 영어 과목은 공인영어 성적으로 대체돼요. 인정 기간과 제출 기한을 챙기세요.</p>}
 </>}
 <a href="https://certi.kidi.or.kr/" target="_blank" rel="noopener noreferrer">보험개발원 시험 공고 ↗</a></details>
}
export function More({onGo}:Tabs){
 return <><h2 className="sectionTitle">학습 도구</h2>{TRACK!=="공통"&&<button type="button" className="quickDuel" onClick={()=>onGo("outline")}><b>목차 게임</b>주제와 먼 항목 찾기 ›</button>}<Grid onGo={onGo} all/><OfflineStudy/><Guide/><AiStudyHistory/><StudyBackup/><Reference/><details className="outlineGuide"><summary>자료 검토 범위 · 2.6.0</summary><p>2026. 12. 26. 기준</p><p>12과목 1,022단원에 기출 2,514문항의 기본 풀이와 그림 연습을 연결했어요. 같은 주제는 그림을 함께 써요. 반복 횟수는 제37~49회 수록 자료에서 센 값이에요. 다음 출제를 예측하는 수치는 아니에요.</p><p>1차 제37~49회 확정답안 1,560개를 대조했습니다. 복수 정답 7개를 포함한 1,552문항을 채점해요. 전항 인정 7문항과 확률 합에 문제가 있는 1문항은 점수에서 제외해요.</p><p>2차 954문항의 답안과 첨삭 예시는 공부노트에서 만든 학습 자료예요. 공개 기출 압축파일에서 별도 공식 답안은 확인되지 않았어요. 근거가 부족한 수치나 조건은 해당 풀이에 따로 표시해요. 예시 답안·외부 해설·AI 풀이는 실제 채점 기준으로 쓰지 않아요.</p><p>개정 자료는 해당 문항에 확인일과 근거를 표시해요. 실시간으로 갱신되지 않아요. 계약일과 사고일, 해당 약관을 함께 확인하세요.</p><a href="https://certi.kidi.or.kr:10443/" target="_blank" rel="noopener noreferrer">시험 공고와 확정답안 확인 ↗</a></details></>
}
function atTop(){document.querySelector("[data-generated-space-root]")?.scrollTo(0,0)}
function say(term:Term,reverse:boolean){
 return reverse?plainMeaning(term).split(term.term).join("이 용어"):term.term
}
export function Today({terms,onGo,onMark}:Tabs&{terms:Term[];onMark:(key:string,status:Mark)=>void}){
 const [stored,save]=usePersistentState<Run|null>("recall:run",null,valid)
 const [paused,setPause]=usePersistentState("recall:paused",false,isBoolean)
 const run=stored?.queue.every(k=>terms.some(t=>t.key===k))?stored:null
 const term=terms.find(t=>t.key===run?.queue[run.at])
 const memory=book(),day=kday(),due=terms.filter(t=>memory[t.key]?.due<=day).length
 const intended=terms.filter(t=>memory[t.key]?.last===day).length
 function start(reverse=false){
   const candidates=terms.map(t=>({t,r:Math.random(),rank:memory[t.key]?.due<=day?0:!memory[t.key]?(t.status==="unknown"||t.status==="learning"?1:2):3}))
   candidates.sort((a,b)=>a.rank-b.rank||(a.rank===0?(memory[a.t.key].due-memory[b.t.key].due):0)||a.r-b.r)
   const queue=candidates.slice(0,5).map(x=>x.t.key)
   save({queue,at:0,count:queue.length,open:false,wins:0,reverse})
   setPause(false);atTop()
 }
 function respond(mark:Mark){
   if(!run||!term||!run.open)return
   onMark(term.key,mark)
   const retry=mark!=="know"&&run.at<run.count
   save({...run,open:false,at:run.at+1,queue:retry?[...run.queue,term.key]:run.queue,wins:run.wins+Number(mark==="know"&&run.at<run.count)})
   atTop()
 }
 if(!paused&&run&&term){
   const rev=run.reverse,redo=run.at>=run.count
   return <section className="round">
     <div className="row"><b>{redo?"다시 도전":"기억 꺼내기"}　{run.at+1-(redo?run.count:0)} / {redo?run.queue.length-run.count:run.count}</b><button type="button" onClick={()=>{setPause(true);atTop()}}>잠깐 쉬기</button></div>
     <div className="pips">{run.queue.map((k,i)=><i key={k+i} className={i<=run.at?"lit":""}/>)}</div>
     <div className="flipNote" aria-live="polite">
       <b>{term.subject}</b>
       {!run.open?<><h2 className={rev?"long":""}>{say(term,rev)}</h2>
       <p>{rev?"이 뜻에 맞는 용어는 무엇일까요?":"친구에게 한 문장으로 설명해 보세요."}</p></>:<>
       <h2>{term.term}</h2>
       <PlainMeaning term={term}/>
       </>}
     </div>
     {!run.open?<button type="button" className="launch" onClick={()=>save({...run,open:true})}>정답 보기</button>:<div className="rate">
     <button type="button" onClick={()=>respond("unknown")}>몰라요</button><button type="button" onClick={()=>respond("learning")}>헷갈려요</button><button type="button" onClick={()=>respond("know")}>알아요</button></div>}
   </section>
 }
 if(run&&!term&&!paused)return <section className="round"><div className="flipNote"><Stack/><h2>한 판 완료!</h2><h3>처음부터 떠올린 용어 {run.wins} / {run.count}</h3><p>{run.queue.length>run.count?"헷갈린 용어도 한 번 더 풀었어요.":"모든 용어를 한 번에 떠올렸어요."}</p></div><button type="button" className="launch" onClick={()=>{save({queue:run.queue.slice(0,run.count).reverse(),at:0,wins:0,count:run.count,open:false,reverse:!run.reverse});atTop()}}>같은 카드 거꾸로 풀기</button><button className="launch lightBtn" type="button" onClick={()=>{save(null);atTop()}}>오늘 화면으로</button></section>
 return <section>
   <PocketEntry/>
   <BookEntry/>
   <WordGuide/>
   {TRACK!=="공통"&&<button type="button" className="writeOpen" onClick={()=>onGo("write")}><b>약술 따라 쓰기</b>문단 연습 · 백지 쓰기　›</button>}
   <div className="hero sn-play"><Stack/><div className="heroText"><div className="heroTag">{TRACK==="공통"?"1차 공통":TRACK+" 2차"}　·　{due?("복습 "+due+"개"):"시간 제한 없음"}</div>
   <h2>{term?"이어서 한 판":"오늘의 5문제"}</h2><p>{term?"풀던 카드가 남아 있어요.":"뜻을 먼저 떠올려 보세요."}</p></div>
   <button type="button" onClick={()=>term?setPause(false):start()}>{term?"이어하기":"5문제 시작"} <span aria-hidden="true">→</span></button></div>
   <div className="dayRow"><span>오늘 본 용어 <b>{intended}개</b></span>{!term?<button type="button" onClick={()=>start(true)}>뜻 보고 맞히기 ›</button>:<button type="button" onClick={()=>{if(confirm("풀던 한 판을 끝내고 새로 시작할까요?"))start()}}>새로 시작 ›</button>}</div>
   <h2 className="sectionTitle">짧게 한 판</h2><Grid onGo={onGo}/>
   <div className="jump">{TRACK==="공통"?<button type="button" onClick={()=>onGo("exam")}>기출 연습 <span>›</span></button>:<button type="button" onClick={()=>onGo("outline")}>목차 게임 <span>›</span></button>}<button type="button" onClick={()=>onGo("list")}>용어 찾기 <span>›</span></button></div>
   <ReviewSummary terms={terms}/>
   <OfflineStudy/>
   <Guide/>
 </section>
}
