import refs from './wordSources.json'
import {details} from '../lib/catalog'
import {byId} from '../lib/plain'
import {SourceClue} from './SourceClue'

const direct:Record<string,string[][]>=refs
const publishers:Record<string,string>={
 'ifrs.org':'국제회계기준재단','law.go.kr':'국가법령정보센터','assets.lloyds.com':'Lloyd’s',
 'chubb.com':'Chubb','biz.meritzfire.com':'메리츠화재','easylaw.go.kr':'찾기쉬운 생활법령정보',
 'kidi.or.kr':'보험개발원','hyundaimotorgroup.com':'현대자동차그룹','heart.org':'미국심장협회',
 'pubmed.ncbi.nlm.nih.gov':'미국 국립의학도서관','glasgowcomascale.org':'글래스고 혼수척도',
 'cdc.gov':'미국 질병통제예방센터','fsc.go.kr':'금융위원회'
}
export function wordReferences(id:string){
 const base=Object.hasOwn(direct,id)?direct[id]:[]
 const extra=details.get(id)
 if(!extra||base.some(([,href])=>href===extra.url))return base
 const host=new URL(extra.url).hostname.replace(/^www\./,'')
 return [...base,[`${publishers[host]||host} · ${extra.term} 참고 자료`,extra.url]]
}
export function TermSources({id}:{id:string}){
 const list=wordReferences(id)
 if(!list.length)return null
 return <details className="sn-source" data-term-source={id}>
  <summary>{byId.get(id)?.term} · 참고 자료</summary>
  {list.map(([title,url])=><a key={url} href={url} target="_blank" rel="noopener noreferrer">{title} ↗<SourceClue url={url}/></a>)}
 </details>
}
