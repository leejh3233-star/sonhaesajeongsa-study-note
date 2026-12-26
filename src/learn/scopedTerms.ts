import data from './unitWords.json'
import {readPassage,normalizeWord} from '../lib/plain'
import type {Unit} from './library'

// 같은 낱말이 부품, 사고 조사, 법조문 등에서 서로 다른 뜻을 갖는다.
// 단원별 설명은 전체 문서의 자동 검색 사전에 넣지 않는다.
export const unitWords:Record<string,string[][]>=data
export function extraWords(unit:Unit){
 const found=readPassage([unit.title,unit.hook,...unit.steps.map(a=>a.label+' '+a.body),unit.answer].join(' '))
 const matching=(t:{subject:string})=>t.subject===unit.subject
 const names=new Set((unitWords[unit.id]??[]).map(([name])=>normalizeWord(name)))
 return [...found.keys()].filter(t=>{
  if(/^[MEK]/.test(unit.id)&&!matching(t))return false
  return !names.has(normalizeWord(t.term.replace(/\s*\(.*?\)/g,'')))
 }).sort((a,b)=>Number(matching(b))-Number(matching(a))).slice(0,9)
}
