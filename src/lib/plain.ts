import firstLook from '../firstLook.json'
import {ALL_TERMS} from './catalog'
import {eligible} from '../course'
import {dictionary} from './glossary'

export type Word = Pick<typeof ALL_TERMS[number],'key'|'term'|'easy'|'example'|'memory'>
export const first:Record<string, string[]> = firstLook
export const byId = new Map(ALL_TERMS.map(t=>[t.key,t]))
export const plainMeaning = (t:Word)=> first[t.key]?.[0] || t.easy
export const scene = (t:Word)=> first[t.key]?.[1] || t.example
export const normalizeWord = (s:string)=>s.normalize('NFC').toLowerCase().replace(/[\s·ㆍ]/g,'')
const variants:Record<string, string[]>={
  'ganju':['으로 본다','로 본다','로 보며','으로 본 경우','로 본 경우'],
  'hayeo-ya':['하여야 한다','해야 한다','할 수 있다','하여야 하며'],
  'daman':['그러하지 아니하다','단서'],
  'daehang':['대항하지 못한다','대항할 수 없다','대항할 수 있다','대항하지','대항할'],
  'goyui-junggwa':['고의','중대한 과실','중과실'],
  'seonui-agui':['선의','악의'],
  'goji':['고지하지','고지한','고지의무'],
  'je3ja':['제삼자'], 'seolgyesa':['보험설계사'],'daerijeom':['보험대리점'],
  'silsom':['실비보험','실손보험'], 'auto-daein1':['대인배상1'], 'auto-daein2':['대인배상2'],
}
export const indexText = (t:Word)=>normalizeWord([t.term,plainMeaning(t),scene(t),t.easy,t.example,t.memory,first[t.key]?.[2],...(variants[t.key]??[])].join('|'))
const ordered = [...ALL_TERMS].sort((a,b)=>Number(eligible(b.subject))-Number(eligible(a.subject)))
const inSentence=dictionary(ordered,variants)
const index=ordered.map(t=>({t,title:normalizeWord(t.term),words:indexText(t),alias:(variants[t.key]||[]).map(normalizeWord)}))
export function searchGuide(input:string){
 const q=normalizeWord(input)
 if(!q) return []
 const hits=inSentence(input)
 return index.map(({t,title,words,alias})=>{
   const rank=title===q||title.split('(')[0]===q||alias.includes(q)?0:title.startsWith(q)?1:title.includes(q)?2:words.includes(q)?3:hits.has(t)?4:5
   return {t,rank}
 }).filter(row=>row.rank<5).sort((a,b)=>a.rank-b.rank).map(row=>row.t)
}
export const readPassage = inSentence
