import {SourceClue} from './SourceClue'
import {TimingLink} from './TimingLink'
import {timingFor,spokenDate} from './editionQuestions'
import {useState} from 'react'
import {ReadButton} from './Voice'
import {TRACK} from '../course'
import {relatedChanges,type Note} from './amendments'
import {updatesFor,reviewDate,statusFor} from '../lib/verifiedRules'
import {courseContents,unitIds} from './library'
import {moneyWords} from '../components/moneyWords'

function Card({note,restore}:{note:Note;restore:boolean}){
 const scheduled=note.date>reviewDate
 return <details className="sn-datecard" open={restore}>
  <summary><span className={scheduled?'sn-pending':'sn-applied'}>{note.date} {statusFor(note)}</span><b>{note.title}</b></summary>
  <ReadButton title="변경 내용 듣기" text={[note.title,spokenDate(note.date)+' '+statusFor(note),note.scope,note.change].join('\n')}/>
  <b>언제, 누구에게?</b><p>{moneyWords(note.scope)}</p>
  <b>{note.event==='유효기간 말일'?'기한이 붙은 예외':scheduled?'앞으로 적용할 내용':'확인할 내용'}</b><p>{moneyWords(note.change)}</p>
  <TimingLink note={note}/>
  <div className="sn-source">{note.sources.map(([title,url])=><a key={title} href={url} target="_blank" rel="noopener noreferrer">{title} ↗<SourceClue url={url}/></a>)}</div>
 </details>
}
export function Changes({id,query='',question}:{id?:string;query?:string;question?:string}){
 const ids=question?[]:id?[id]:courseContents[TRACK].flatMap(unitIds)
 const list=[...new Set(question?relatedChanges(question):ids.flatMap(updatesFor))]
   .filter(n=>!query||(n.title+n.change+n.scope+n.sources.map(s=>s[0]).join('')).replace(/\s/g,'').includes(query.trim().replace(/\s/g,'')))
   .sort((a,b)=>Number(a.date>reviewDate)-Number(b.date>reviewDate)||b.date.localeCompare(a.date))
 const [restore]=useState(()=>{
   const state=history.state?.studyReader
   return state?.track===TRACK&&state.change&&list.some(n=>timingFor(n)===state.change)?state.change:''
 })
 const [show,toggle]=useState(!!restore)
 if(!list.length)return null
 const upcoming=list.filter(n=>n.date>reviewDate)
 const pending=upcoming.length
 const label=upcoming.every(n=>statusFor(n)==='시행 예정')?'시행 예정':upcoming.every(n=>statusFor(n)==='적용 예정')?'적용 예정':upcoming.every(n=>n.event==='유효기간 말일')?'유효기간 말일':'다가오는 일정'
 return <details className="sn-quick sn-changebox" open={show} onToggle={e=>toggle(e.currentTarget.open)}>
   <summary>{question?'관련 개정·판례':'개정·판례 시점 확인'} {list.length}건{pending?' · '+label+' '+pending+'건':''}</summary>
   {show&&<>
     <p className="sn-small">{reviewDate} 자료 기준이에요. 시험 당시와 계약·사고의 날짜를 확인하세요. 이후 변경은 원문과 해당 연도 공고에서 확인해요.</p>
     {list.map(n=><Card key={n.title} note={n} restore={restore===timingFor(n)}/>)}
   </>}
 </details>
}
