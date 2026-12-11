import {TERMS as old, GROUP_DEFS as oldDefs, type TermDef} from '../data/terms'
import {TRACK,eligible,type CourseSubject} from '../course'
import {ERRATA} from '../errata'
import reviewedNotes from '../reviewedNotes.json'
const revised:Record<string,Pick<TermDef,'easy'|'example'|'memory'>>=reviewedNotes
import additions from '../newCards.json'
type Entry=Omit<TermDef,'subject'>&{subject:CourseSubject}
export const NEW_CARDS=additions.filter(c=>c.track===TRACK && eligible(c.subject))
const extras:Entry[]=additions.map(c=>({
 key:c.key,term:c.term,subject:c.subject as CourseSubject,category:'system',
 group:c.subject+' 핵심 개념', easy:c.easy, example:c.example, memory:c.memory
}))
// 검색만 전 과정을 열어 둔다. 카드·시험·진도는 기존 과정으로 한정한다.
export const ALL_TERMS:Entry[]=[...old.map(t=>({...t,...ERRATA[t.key],...revised[t.key]})),...extras]
export const TERMS=ALL_TERMS.filter(t=>eligible(t.subject))
export const GROUP_DEFS=oldDefs.filter(g=>eligible(g.subject))
export const details=new Map(additions.map(c=>[c.key,c]))
if(!TERMS.length||new Set(ALL_TERMS.map(t=>t.key)).size!==ALL_TERMS.length)throw Error('교재 키 확인 필요')
