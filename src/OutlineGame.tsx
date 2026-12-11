import {useEffect, useRef, useState} from "react"
import {TOPICS} from "./Second"
import {lessons} from "./Practical"
import {TRACK, eligible, label} from "./course"
import {usePersistentState} from "./persist"

// 같은 과목 안에서 각 질문의 목차와 거리가 먼 항목을 하나씩 지정한다.
// 제목과 질문은 본 학습 화면과 공유하며, 긴 설명을 기계적으로 자르지 않는다.
const body:Record<string,string> = {
 "med-t01":"골절선의 모양|구획증후군|지방색전증|관상동맥 협착",
 "med-t02":"수핵과 신경근|하지 방사통|퇴행성 변화의 기여|화상 면적 산정",
 "med-t03":"일시적 뇌기능 장애|경막 안팎의 출혈|지주막하 출혈 원인|골절의 부정유합",
 "med-t04":"척수 손상 높이|감각·운동 보존|욕창과 경직|심근효소 검사",
 "med-t05":"신경 손상 단계|신경 전도 속도|검사 시점|두개내 출혈 위치",
 "med-t06":"능동·수동 운동 각도|중력과 근력 등급|측정 자세|공복 혈당 기준",
 "med-t07":"직업별 노동능력|신체 손상률|약관상 지급률|열 손상의 깊이",
 "med-t08":"지속되는 심한 통증|감각·피부색 변화|장해율 산정 근거|관상동맥조영 소견",
 "med-t09":"혈관 폐색과 파열|뇌 영상검사|외상과의 관련성|긴 뼈의 유합 상태",
 "med-t10":"심장 근육의 괴사|흉통의 양상|심전도와 트로포닌|척수 손상 높이",
 "med-t11":"상처 회복 지연|혈관 합병증|사고 전 진료 기록|경막외혈종의 명료기",
 "med-t12":"피부 손상 깊이|체표면적 비율|구축과 흉터|추간판 수핵의 탈출",
 "liab-t01":"고의와 과실|위법행위와 손해|상당인과관계|산재 장례비 상한",
 "liab-t02":"사용 관계|사무집행 관련성|피용자에 대한 구상|중간이자의 복리 계산",
 "liab-t03":"설치·보존상 하자|점유자와 소유자|시설 관리 위험|출퇴근 경로 이탈",
 "liab-t04":"손해 발생 시점|배상청구 접수 시점|소급담보일|산재 장해등급",
 "liab-t05":"피보험자의 고의|자동차 관련 위험|피용자의 업무상 재해|호프만식 단리 계산",
 "liab-t06":"의무가입 대상 시설|보험별 가입 근거|인당·사고당 한도|근로자 평균임금",
 "liab-t07":"요양급여와 휴업급여|장해급여|유족급여와 장례비|배상청구 소급담보일",
 "liab-t08":"사업주의 지배 관리|업무와의 인과관계|통상적인 출퇴근 경로|복리 할인계수",
 "liab-t09":"법정 재해보상|사업주의 민사책임|보상 범위와 한도|다중이용업소 가입 기준",
 "liab-t10":"손해 항목별 계산|동질 급여 공제 후 과실상계|위자료와 보상 한도|공작물 점유자 면책",
 "liab-t11":"같은 성질의 급여|중복 보상 방지|정신적 손해의 구별|배상청구 소급담보일",
 "liab-t12":"장래 소득의 현재가치|단리와 복리|적용 기간별 계수|통상적인 출퇴근 경로",
 "third-t01":"사고의 갑작스러움|예상하지 못한 사건|몸 밖에서 작용한 원인|미용수술의 종 분류",
 "third-t02":"신체 부위별 기준|장해 지급률 합산 제한|담보별 지급액|실손 통원 최소공제액",
 "third-t03":"증상 고정 여부|약관상 판정 시점|장해 내용과 검사 근거|중복 실손 비례분담",
 "third-t04":"급여와 비급여 구분|가입 세대와 특약|통원 시 최소공제액|후유장해 지급률 합산",
 "third-t05":"병리검사와 진단 근거|암 보장 개시일|기간별 감액 조건|일상생활 동작 평가",
 "third-t06":"질환별 정의|질병분류표의 범위|진단확정 요건|실손 자기부담금",
 "third-t07":"치료 목적과 처치 내용|수술분류표|동시 수술 지급 조건|치매 중증도 척도",
 "third-t08":"인지 기능 평가|일상생활 수행능력|약관상 상태 지속 기간|골절 부위별 분류",
 "third-t09":"중요사항과 고의·중과실|해지권 행사 기간|사고 발생에 미친 영향|통원 최소공제액",
 "third-t10":"정액 약정과 지급 조건|실제 부담한 비용|실손 계약 간 분담|치매 중증도 척도",
 "third-t11":"장해 지급률의 문턱|담보별 정액·비율 산식|골절과 화상 인정 기준|실손 통원 공제액",
 "third-t12":"약관상 면책과 예외|시효의 시작일|시효중단 사유|수술비 종별 배수",
 "auto-t01":"운행지배와 운행이익|타인의 사망·부상|승객 여부별 면책|휴업손해 소득 증빙",
 "auto-t02":"책임보험 한도|초과 손해의 보장|담보별 면책 범위|자기신체사고 부상표",
 "auto-t03":"부상급수별 위자료|치료비·간병비|휴업 중 수입 감소|사망 시 생활비 공제",
 "auto-t04":"노동능력상실률|위자료 기준액|장래 소득의 현재가치|사망 장례비 기준",
 "auto-t05":"사망 위자료|장례비 기준|생활비 공제 후 상실수익|통원일수 산정",
 "auto-t06":"사고 유형별 기본 비율|사고 정황과 수정 요소|과실상계 후 치료비|가불금 신청 서류",
 "auto-t07":"보장받는 사람|부상 한도와 산정 방식|공제액과 지급 범위|정부 보장사업 신청",
 "auto-t08":"피해자의 청구 근거|가불금 지급 범위|최종 배상액 정산|운전자 연령별 보험료",
 "auto-t09":"무보험차 담보 요건|정부 보장사업 대상|다른 보상과의 조정|운전자 연령별 보험료",
 "auto-t10":"사고 전 소득 자료|집안일 대체 필요성|실제 수입 감소|사고부담금 구상",
 "auto-t11":"약관의 지급기준|판결에 따른 배상액|합의의 효력 범위|보험료 분할 납입일",
 "auto-t12":"위반행위와 책임 주체|피해자에 대한 보상|담보별 사고부담금|후유장애 위자료 계산",
}
const odd:Record<string,string> = {
 "원가의 흐름":"사채의 표시이자율","손익분기점":"매출채권 연체일수","특별주문":"사채 할인발행차금",
 "변동원가와 전부원가":"매출채권 기대손실률","재고 감모와 평가":"사채 이자 지급일","감가상각":"재고자산 회전율",
 "자산 손상":"재고의 실사수량","사채 이자":"기계의 잔존가치","거래가격 배분":"재고의 실사수량",
 "영업현금흐름":"손익분기 판매량","매출채권 손실":"기계의 내용연수","재고 회전율":"사채의 유효이자율",
 "선박 충돌":"선하증권 발행 주체","적하보험 조건":"선원 임금표","공동해손":"선박 시운전 범위",
 "구조비와 손해방지비":"선하증권 발행 유형","전손과 위부":"포장당 운송인 책임한도","피난항":"선박건조 시운전 범위",
 "불가동손실":"화물 인도 서류","선박건조보험":"화물 포장당 책임제한","선하증권":"선박의 면책수리일수",
 "운송인 책임제한":"선박의 시운전 범위","전쟁위험":"화물 중량별 책임한도","미수리 손상":"화물 인도 서류",
 "화재와 인접 건물":"정보 유출 위기관리비","목적물별 손해":"고객정보 유출 경위","가재도구 평가":"기계 시운전 기간",
 "영업배상책임":"영업중단 매출 감소율","임대주택 누수":"기계조립 시운전","생산물과 시공":"정보 유출 위기관리비",
 "공사장 진동":"가재도구 간이평가","기업휴지":"가재도구 세대별 평가","조립보험":"정보 유출 위기관리비",
 "풍수재":"개인정보 방어 비용","재산종합보험":"세대별 가재도구 추정","정보 유출":"화재 잔존물 제거",
 "대물과 자기차량":"점포 재고 실사","전손과 잔존물":"교차로 우선순위","과실비율":"부품 단가와 공임",
 "수리 견적":"교차로 우선순위","휴차료":"점포 재고 실사","대차료":"교차로 신호 순서",
 "자기부담금":"점포 재고 실사","시세하락":"교차로 신호 순서","보험자대위":"점포 재고 실사",
 "단독사고":"교차로 우선순위","부가가치세":"교차로 신호 순서","적재물과 시설물":"렌터카 대차 요금",
 "충돌과 차체":"연료 분사 시기","외판과 도장":"변속기 기어비","휠 얼라인먼트":"연료 분사 시기",
 "전자제어 현가":"변속기 기어비","전기차 충전":"배기가스 과급","저전압 전원":"바퀴의 캠버각",
 "난방 방식":"바퀴의 토 각도","하이브리드 동력":"도막의 부식 방지","과급 방식":"차체 기준점 치수",
 "커먼레일":"휠의 캠버각","운전자 보조 센서":"클러치 전환","이중클러치 변속기":"도막의 방청 성능",
}

type Item={id:string;subject:string;title:string;prompt:string;parts:string[]}
const pool:Item[]=[
 ...TOPICS.map(t=>({...t,parts:(body[t.id]||"").split("|")})),
 ...Object.entries(lessons).flatMap(([subject,list])=>list.map(([title,prompt,outline])=>({
  id:subject+"/"+title,subject,title,prompt,parts:[...outline.split("|"),odd[title]]
 })))
].filter(t=>eligible(t.subject)&&t.parts.every(Boolean)&&new Set(t.parts).size===t.parts.length&&t.parts.length>=4)
const bank=new Map(pool.map(t=>[t.id,t]))
function shuffled<T>(items:T[]){
 const a=[...items]
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
function draw(t:Item){
 const end=t.parts.length-1
 return {id:t.id,order:shuffled([...shuffled(t.parts.slice(0,end).map((_,i)=>i)).slice(0,3),end]),pick:null as number|null}
}
type Run={cards:ReturnType<typeof draw>[];at:number;open:boolean;left:number}
function valid(v:unknown):v is Run|null{
 if(v===null)return true
 const r=v as Run
 if(!r||!Array.isArray(r.cards)||r.cards.length<3||r.cards.length>6||!Number.isInteger(r.at)||r.at<0||r.at>r.cards.length||
  !Number.isInteger(r.left)||r.left<0||r.left>20||typeof r.open!=="boolean")return false
 return r.cards.every((c,i)=>{
  const t=bank.get(c?.id)
  return t&&Array.isArray(c.order)&&c.order.length===4&&new Set(c.order).size===4&&
   c.order.every(n=>Number.isInteger(n)&&!!t.parts[n])&&c.order.includes(t.parts.length-1)&&
   ((c.pick===null&&i>=r.at)||((c.pick!==null&&(c.pick===-1||c.order.includes(c.pick)))&&i<=r.at))
 })
}
const box="rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm space-y-3"
const note="text-sm leading-relaxed text-[var(--dim)]"
const main="w-full rounded-xl min-h-12 p-3 text-base font-bold bg-[var(--accent)] text-[var(--on-accent)]"
const small="min-h-11 px-3 rounded-xl bg-[var(--surface2)] text-sm font-bold"
export function OutlineGame(){
 const [r,save]=usePersistentState<Run|null>("outline:1",null,valid)
 const [paused,pause]=useState(true)
 const root=useRef<HTMLElement>(null)
 const c=r?.cards[r.at],t=c&&bank.get(c.id)
 const live=!!c&&c.pick===null&&!paused
 const right=(q:ReturnType<typeof draw>)=>q.pick===bank.get(q.id)!.parts.length-1
 function start(){
  save({cards:shuffled(pool).slice(0,3).map(draw),at:0,open:false,left:20})
  pause(false)
 }
 // 피드백을 읽을 때는 시간을 쓰지 않는다. 탭 이동과 새로고침도 일시정지한다.
 useEffect(()=>{
  if(!live)return
  function hide(){
   if(document.hidden||root.current?.closest("[hidden]"))pause(true)
  }
  hide()
  const observer=new MutationObserver(hide)
  for(let node=root.current?.parentElement;node;node=node.parentElement)
   observer.observe(node,{attributes:true,attributeFilter:["hidden"]})
  document.addEventListener("visibilitychange",hide)
  const timer=window.setInterval(()=>{
   save(prev=>{
    if(!prev||prev.cards[prev.at]?.pick!==null)return prev
    if(prev.left>1)return {...prev,left:prev.left-1}
    return {...prev,left:0,cards:prev.cards.map((q,i)=>i===prev.at?{...q,pick:-1}:q)}
   })
  },1000)
  return ()=>{
   clearInterval(timer)
   observer.disconnect()
   document.removeEventListener("visibilitychange",hide)
  }
 },[live,save])
 if(pool.length<3)return null
 if(!r)return <section className={box}>
  <div className={note}>{TRACK} 2차 · {pool.length}개 약술 주제</div>
  <h2 className="text-xl font-black">1분 목차 게임</h2>
  <p>약술 문제를 읽고 목차를 먼저 떠올려요. 보기 네 개 중 문제와 가장 먼 항목을 하나 골라요.</p>
  <p className={note}>한 문제에 20초씩 세 문제예요. 틀리거나 놓친 문제는 한 번 더 풀어요. 해설을 읽는 동안에는 시간이 멈춰요.</p>
  <button className={main} onClick={start}>세 문제 시작</button>
 </section>
 const wins=r.cards.slice(0,3).filter(right).length
 const misses=r.cards.slice(0,3).filter(q=>!right(q))
 if(!c||!t){
  const retry=misses.length>0&&r.cards.length===3
  return <section className={box}>
   <h2 className="text-xl font-black">첫 도전 {wins} / 3</h2>
   {r.cards.length>3&&<p>다시 맞힌 문제 {r.cards.slice(3).filter(right).length} / {misses.length}</p>}
   {r.cards.slice(0,3).map(q=>{
    const topic=bank.get(q.id)!
    const redo=r.cards.slice(3).find(x=>x.id===q.id)
    return <details key={q.id} className="rounded-xl bg-[var(--surface2)] p-3">
     <summary className="cursor-pointer font-bold">{right(q)?"정답":redo?right(redo)?"재도전 성공":"다시 보기":q.pick===-1?"시간 초과":"오답"} · {topic.title}</summary>
     <p className={note}>{topic.parts.slice(0,-1).join(" → ")}</p>
    </details>
   })}
   {retry?<button className={main} onClick={()=>{save({...r,left:20,open:false,cards:[...r.cards,...misses.map(q=>draw(bank.get(q.id)!))]});pause(false)}}>놓친 {misses.length}문제 다시 풀기</button>:
   <button className={main} onClick={start}>새로운 세 문제</button>}
   <button className={small} onClick={()=>save(null)}>게임 처음으로</button>
  </section>
 }
 const answered=c.pick!==null
 const oddIndex=t.parts.length-1
 return <section ref={root} className={box}>
  <div className="flex items-center justify-between gap-2">
   <b>{r.at<3?"약술 "+(r.at+1)+" / 3":"재도전 "+(r.at-2)+" / "+(r.cards.length-3)}</b>
   <span className={note}>{label(t.subject)}</span>
   {live&&<button className={small} onClick={()=>pause(true)}>일시정지</button>}
  </div>
  {!answered&&paused?<><p>문제와 남은 시간 {r.left}초를 저장했어요.</p>
   <button className={main} onClick={()=>pause(false)}>이어서 풀기</button>
   <button className={small} onClick={()=>save(null)}>이번 게임 끝내기</button></>:<>
   {live&&<div className="flex items-center gap-3"><progress className="min-w-0 flex-1 accent-[var(--accent)]" value={r.left} max={20} aria-label="남은 시간"/><b className="tabular-nums">{r.left}초</b></div>}
   <p className="font-bold leading-relaxed">{t.prompt}</p>
   {answered?<div role="status" className="space-y-2">
    <h3 className="font-black text-[var(--accent)]">{right(c)?"정답이에요":c.pick===-1?"시간이 다 됐어요":"다시 짚어 볼까요?"}</h3>
    <p>가장 먼 항목은 <b>{t.parts[oddIndex]}</b>예요.</p>
    {c.pick!==-1&&!right(c)&&<p className={note}>고른 항목 ‘{t.parts[c.pick!]}’은 아래 목차에 들어가요.</p>}
    <div className="rounded-xl bg-[var(--surface2)] p-3">
     <b>{t.title} · 예시 목차</b>
     <ol className="mt-1 list-decimal pl-5 leading-relaxed">{t.parts.slice(0,-1).map(p=><li key={p}>{p}</li>)}</ol>
    </div>
    <button className={main} onClick={()=>{save({...r,at:r.at+1,left:20,open:false});pause(false)}}>{r.at+1===r.cards.length?"결과 보기":"다음 문제"}</button>
   </div>:r.open?<div className="space-y-2">
    <b>이 문제와 가장 먼 목차는?</b>
    {c.order.map((n,i)=><button key={n} className="flex items-center w-full text-left gap-3 min-h-12 rounded-xl bg-[var(--surface2)] p-3 font-bold" onClick={()=>save({...r,cards:r.cards.map((q,j)=>j===r.at?{...q,pick:n}:q)})}>
     <span className="text-[var(--accent)]">{i+1}</span>{t.parts[n]}
    </button>)}
   </div>:<><p className={note}>답안에 쓸 핵심어를 세 가지 떠올려 보세요.</p>
    <button className={main} onClick={()=>save({...r,open:true})}>보기 펼치기</button></>}
  </>}
 </section>
}
