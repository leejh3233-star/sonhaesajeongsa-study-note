import rows from './factGuide.json'
import links from './factReferences.json'
import {allBlanks,blankId} from '../lib/factBlanks'

export type MemoryCard = {
 key:string; title:string; answer:string; easy:string; trap:string; source:string; url?:string
}
type Row=[unit:string,flow:string,why:Record<string,string>,icons:string]
const index=rows as unknown as Record<string,Row>
const references:Record<string,string[][]>=links
export function cardRows(key:string,answer?:string){
 return allBlanks.filter(b=>b.itemKey===key&&(answer==null||b.answer===answer))
  .flatMap(blank=>{
   const guide=index[blankId(blank)]
   if(!guide)return []
   const [id,flow,why,icons]=guide
   const labels=flow.split('>')
   const symbols=icons.split(' ')
   return [{blank,id,why,labels,symbols,links:references[blankId(blank)]??[]}]
  })
}
export function whyPicked(key:string,answer:string,picked:string){
 if(!picked||picked===answer)return ''
 const row=index[key+'|'+answer]
 return row&&Object.hasOwn(row[2],picked)?row[2][picked]:''
}
export function sourceRows(fact:MemoryCard,answer?:string){
 const listed=cardRows(fact.key,answer).flatMap(r=>r.links)
 if(fact.url)listed.push([fact.source.split(' · ')[0],fact.url])
 return listed.filter((row,i)=>listed.findIndex(a=>a[1]===row[1])===i)
}
