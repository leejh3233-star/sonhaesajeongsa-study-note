import {useMemo,useState} from 'react'
import {TRACK,courseName} from '../course'
import {checkedDate} from './amendments'
import {units,worked} from './library'
import {reviewInfo} from './lessonGuide'
import {firstSources} from '../lib/answerKeys'
import {isString,readStored,writeStored} from '../persist'
import './readingChapter.css'

const reasons=['정답·풀이','계산·단위','개정·출처','오타·화면','기타']
const issueBase='https://github.com/leejh3233-star/sonhaesajeongsa-study-note/issues/new'
export function issueAddress(unit:string,id?:string){
 const u=units[unit]
 const target=id?worked[id][1]:u.title
 return [courseName(TRACK),u.subject,(id?'문항 '+id:'단원 '+unit),target].join(' · ')
}
function Report({unit,id}:{unit:string;id?:string}){
 const name=issueAddress(unit,id),key='errata:local:'+(id||unit)
 const [open,show]=useState(false)
 const [message,setMessage]=useState(()=>readStored(key,'',isString))
 const [status,setStatus]=useState('')
 const [reason,pick]=useState(reasons[0])
 const title='['+reason+'] '+name
 const base=title+'\n자료 기준일 '+checkedDate+' · 교재 단원 '+unit
 const draft=base+'\n'+message.trim()
 const address=issueBase+'?title='+encodeURIComponent(title)+'&body='+encodeURIComponent(base+'\n\n확인이 필요한 내용과 참고 근거를 적어 주세요. 개인정보는 적지 마세요.')
 async function copy(){
  try{await navigator.clipboard.writeText(draft);setStatus('신고 내용을 복사했어요. 아직 전송되지 않았어요.')}
  catch{setStatus('복사를 허용하지 않는 환경이에요. 아래 내용을 선택해 직접 복사하세요.')}
 }
 function save(){
  writeStored(key,message)
  setStatus(readStored<string|null>(key,null)===message?(message?'이 기기에 초안을 저장했어요. 아직 전송되지 않았어요.':'이 기기에서 초안을 비웠어요.'):'저장 공간을 확인하세요. 초안은 복사해 둘 수 있어요.')
 }
 return <details className="rc-issue" onToggle={e=>show(e.currentTarget.open)}>
   <summary>오류 신고</summary>
   {open&&<><b>{name}</b>
   <p className="sn-small">개인 답안이나 사진, 이름과 연락처는 넣지 마세요. 초안은 이 기기에만 보관해요.</p>
   <label>오류 종류<select value={reason} onChange={e=>{pick(e.target.value);setStatus('')}}>{reasons.map(r=><option key={r}>{r}</option>)}</select></label>
   <label>확인할 내용<textarea rows={3} maxLength={1500} value={message} onChange={e=>{setMessage(e.target.value);setStatus('')}} placeholder="어느 문장이나 숫자를 확인하면 될까요?"/></label>
   <div className="rc-issue-actions">
    <button type="button" onClick={save}>{message?'초안 저장':'저장한 초안 비우기'}</button>
    <button type="button" onClick={copy}>신고 내용 복사</button>
   </div>
   {status&&<div role="status"><p>{status}</p>
    {status.startsWith('복사를')&&<textarea aria-label="복사용 신고 내용" value={draft} readOnly onFocus={e=>e.currentTarget.select()}/>}
   </div>}
   <p className="sn-small">GitHub에 접수하려면 로그인이 필요해요. 공개 양식에는 자료 위치와 종류만 채워져요. 필요한 설명을 직접 붙여 넣고 공개해도 되는지 확인한 뒤 제출하세요.</p>
   <a target="_blank" rel="noopener noreferrer" href={address}>GitHub 공개 신고 양식 열기 ↗</a></>}
 </details>
}

export function ReviewPanel({unit,id}:{unit:string;id?:string}){
 const [open,show]=useState(false)
 const doc=useMemo(()=>reviewInfo(unit,id),[unit,id])
 const first=id&&/^\d/.test(id)
 const notice=first&&id?firstSources(Number(id.split('-')[0])):undefined
 const label=id?(first?'1차 기출 · 학습 해설':'2차 기출 · 비공식 예시'):'이론 교재'
 const editions=doc.editions
 return <aside className="rc-review" data-review={id||unit} aria-label="출처와 검토">
  <small>{label}　·　자료 기준 {checkedDate}</small>
  {doc.limited&&<p className="rc-warning">검수 필요 · {doc.missing?'연결 근거를 확인할 수 없어요.':doc.note||'일부 조건을 원문으로 확정하지 못했어요. 풀이의 전제를 함께 보세요.'}</p>}
  <details onToggle={e=>show(e.currentTarget.open)}>
   <summary>출처 종류와 수정 이력{doc.changes.length?' · 관련 변경 '+doc.changes.length+'건':''}</summary>
   {open&&<div>
    <p><b>근거</b>　{doc.categories.join(' · ')||'확인 필요'}</p>
    {id&&<p>제{first?id.split('-')[0]:id.split('-').at(-2)}회 공식 기출을 기준으로 했어요. {first?'확정답안과 교재의 보기별 해설을 구분해요.':'시험지의 배점만 공식 자료예요. 2차 공식 답안과 세부 채점표는 확인하지 못했어요.'}</p>}
    {notice&&<a href={notice.notice} target="_blank" rel="noopener noreferrer">보험개발원 확정답안 공지 ↗</a>}
    <p>공부노트에서 작성한 학습 자료예요. AI가 작성에 참여했으며, 직접 쓴 답안과 선택한 AI의 개별 의견은 별도로 표시해요.</p>
    <p><b>검토 범위</b>　교재 자료 대조 {doc.since}{doc.checked?' · 관련 조문 추가 확인 '+doc.checked:''}</p>
    {!!editions.length&&<div data-law-editions={editions.length}>
     <b>{id?'기출 해설에서 참고한 법령':'법령 시행본 대조 · '+doc.revisionDay}</b>
     {editions.map(([name,url,t])=><a key={url} href={url} target="_blank" rel="noopener noreferrer">
      {name} · {t.slice(0,4)}.{t.slice(4,6)}.{t.slice(6)} {t>doc.revisionDay.replaceAll('-','')?'시행 예정':'시행본'} ↗
     </a>)}
     <p className="sn-small">법령 전체의 시행본 날짜예요. 조문마다 시행 시기와 경과조치가 다를 수 있어요.</p>
    </div>}
    <p className="sn-small">검토일과 적용일은 달라요. 시험 당시 기준, 계약·사고 날짜와 그때의 약관을 확인하세요. 자료는 실시간 갱신되지 않아요.</p>
    {doc.extra.length>0&&<div data-additional={doc.extra.length}>
     <b>더 읽기 · 용어와 원리</b>
     {doc.extra.map(([title,url])=><a key={url} href={url} rel="noopener noreferrer" target="_blank">{title} ↗</a>)}
     <p className="sn-small">개념을 익히는 참고 자료예요. 나라와 계약, 기준서 판본에 따라 세부 내용이 달라요. 시험 당시 기준은 해설의 원문에서 확인하세요.</p>
    </div>}
    <b>{doc.revisionDay} 수정</b>
    <ul>{doc.logs.map(s=><li key={s}>{s}</li>)}</ul>
    {doc.changes.length>0&&<p>개정·판례 항목에서 이전 기준과 적용 대상, 변경 이유를 확인할 수 있어요.</p>}
   </div>}
  </details>
  <Report key={id||unit} unit={unit} id={id}/>
 </aside>
}
