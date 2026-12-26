import firstIndex from '../firstIndex.json'
import papers from '../papers.json'
import {TRACK} from '../course'
import {unitFor,worked} from './library'

// 용어에서 기출로 갈 때 PDF 뷰어와 답안 화면을 불러올 필요가 없다.
type Paper=typeof papers[number]
export const linked:Record<string,Paper[]>={}
export const questionById=new Map<string,Paper>()
function link(p:Paper){
 const unit=unitFor(p.id,p.group)
 if(!unit)return
 ;(linked[unit]??=[]).push(p)
 questionById.set(p.id,p)
}
if(TRACK==='공통'){
 for(const {year,round,subject,url,count} of firstIndex){
  for(let number=1;number<=count;number++){
   const id=[round,subject,number].join('-')
   link({year,round,subject,url,number,id,topic:worked[id]?.[1]||'기출 문제',skill:'객관식',points:0,group:'',track:TRACK})
  }
 }
}else for(const p of papers)if(p.track===TRACK)link(p)
for(const group of Object.values(linked))group.sort((a,b)=>b.round-a.round||a.number-b.number)
