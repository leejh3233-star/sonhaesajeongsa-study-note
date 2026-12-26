import {legacyLabel,sectionNumber} from './lawPeriods'
import {actNames,caseDates,dateText,historicAct} from './caseDates'
import {SourceClue} from './SourceClue'
import refs from './citations.json'

const records:Record<string,string[]>=refs
export function PaperSources({id,codes}:{id?:string;codes:string}){
 const periods=id?caseDates[id]:undefined
 return <>
  {periods&&<div className="sn-periods">
   <b>문제에 나온 날짜의 조문</b>
   <p>{periods[0]||'시험일보다 앞선 사례예요. 아래 날짜에 시행 중이던 관련 조문을 확인할 수 있어요. 적용할 때는 지문과 부칙도 함께 보세요.'}</p>
   {periods[1].map(([kind,date,ref,effective,seq],i,list)=>{
    const [code,sections]=ref.split(':')
    const name=actNames[code.slice(0,-8)]
    return <div key={date+ref} data-event-day={date}>
     {date!==list[i-1]?.[1]&&<strong>{kind} · {dateText(date)}</strong>}
     <a href={historicAct(effective,seq)} target="_blank" rel="noopener noreferrer">
      {name} {sections.split(',').map(sectionNumber).join('·')} ↗
      <span className="sn-small">{dateText(effective)} 시행본</span>
     </a>
    </div>
   })}
   <b>출제 당시와 비교 자료</b>
  </div>}
  {codes.split(' ').map(sourceLink)}
 </>
}
export function sourceLink(raw:string){
 const [ref,articles]=raw.replace(/^[+~]/,'').split(':')
 const [title,url,date]=records[ref]||[]
 if(!url)return null
 const label=raw.startsWith('+')?'비교':raw.startsWith('~')?'시행 예정':articles&&date?'출제 당시':'참고'
 const warning=date&&articles?legacyLabel(title,articles,raw.startsWith('+')):''
 const numbers=articles?.split(',').map(sectionNumber).join('·')
 return <a href={url} target="_blank" rel="noopener noreferrer" key={raw}>
   {label} · {title} {numbers} ↗
   <SourceClue url={url}/>
   {warning&&<strong className="sn-was-law">{warning}</strong>}
   {date&&<span className="sn-small">{date.slice(0,4)}. {Number(date.slice(4,6))}. {Number(date.slice(6))}. 시행본</span>}
 </a>
}
