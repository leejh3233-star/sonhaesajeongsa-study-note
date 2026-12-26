import chapterCases from './chapterCases.json'
import labels from './flows.json'
import vocabulary from './unitWords.json'
import refs from './citations.json'
import referenceOptions from './referenceOptions.json'
import editionIndex from './statuteEditions.json'
import {chapterAt,notes} from './outline'
import {contents,units,sources,worked,variations} from './library'
import {firstLesson,secondLesson} from '../lib/basicLessons'
import {firstAnswerKey} from '../lib/answerKeys'
import {demands,demandKinds,questionStyles} from './demands'
import {stepFor} from './answerParts'
import {lessons,relatedMath} from './maths'
import {checkedDate,relatedChanges} from './amendments'
import {updatesFor} from '../lib/verifiedRules'

const introductions:Record<string,string[]>=chapterCases
const captions:Record<string,string[]>=labels
const terms:Record<string,string[][]>=vocabulary
const refsByCode:Record<string,string[]>=refs
const revisionDay='2026-12-27'
const explanations=new Set(['B2','B3','B9','C7','C9','R3'])
const referenceChanges=new Set(['B2','B3','B5','B7','B8','B9','B25','D1','S2'])
const clarified=new Set(['C225','C243','R75','R214','M4'])
const legalChecked=new Set(['B1','B2','B3','B5','B7','B8','B9','C7','C9','C225','C243','R75','S49','B25','D1','S2'])
// 원문에서 빠진 조건 또는 서로 가능한 계산을 구분한다. 지문을 읽기 전에는 노출하지 않는다.
export const checkPoints:Record<string,string>={
 '신체-자동차보험-38-3':'사고일과 계약일이 없어 어떤 시기의 기준으로 계산했는지 먼저 확인하세요.',
 '신체-자동차보험-48-3':'발표일과 보험 책임이 시작되는 날이 달라요. 기준표를 고른 이유를 함께 적으세요.',
 '신체-제3보험-39-5':'문제에 나온 회사의 특약 전문을 확인할 수 없어요. 예시 상품의 면책을 그대로 외우지 마세요.',
 '신체-제3보험-41-5':'시운전을 제외하는지에 따라 답이 달라져요. 어떤 교통특약을 가정했는지 보세요.',
 '신체-제3보험-43-4':'투여 방법과 치료 목적이 분명하지 않아요. 주사 특약과 자기부담금 계산의 전제를 구분하세요.',
 '신체-제3보험-47-5':'지문에는 암사망 대기기간과 무효 조항이 없어요. 보장이 언제 시작되는지에 따라 결과가 달라져요.',
 '재물-책임·화재·기술-37-1':'당시 특약 전문이 없어요. 가입 비율이 어느 계산에 적용되는지 구분해 보세요.',
 '재물-책임·화재·기술-43-3':'지문에 계산 방식이 빠져 있어요. 가입 비율의 분모를 무엇으로 잡았는지 살펴보세요.',
 '재물-책임·화재·기술-49-1':'진동으로 생긴 균열을 어느 범위까지 보장하는지와 균열의 원인을 확인하세요.',
 '재물-책임·화재·기술-49-3':'가입 당시의 실제 증권이 없어요. 비교 약관의 임대주택과 가족 범위를 따로 보세요.',
 '재물-회계원리-49-4':'본문과 표의 금액 단위가 달라요. 어떤 단위를 썼는지 먼저 적고 계산하세요.',
 '재물-해상보험-47-6':'도장 비용을 몇 겹까지 인정할지에 따라 계산이 달라져요. 두 번째 도장의 처리 근거를 확인하세요.',
 '재물-해상보험-48-2':'특별어획물약관 A의 전문을 확인하지 못했어요. 비교한 다른 약관과 구별하세요.',
 '재물-해상보험-49-2':'화물 C의 정상가액을 평가한 전제를 먼저 적고, 전제별 금액을 구분하세요.',
 '재물-해상보험-49-3':'부족분의 원인이 입증된 범위와 선원의 이송 과실을 구분해 계산하세요.',
 '차량-대물·차량-42-4':'과거 규약에 나온 비율을 시험 당시나 현재 수치로 확인하지 못했어요. 비율은 암기에서 제외하세요.'
}
export function chapterOpening(id:string){
 const chapter=chapterAt[id]
 const first=chapter.ids[0]
 const [scene,approach]=introductions[first]
 return {first,scene,approach,chapter}
}
export function answerOutline(id:string){
 const [unit,title,,, ,route,rough,revision,issue,,,reason]=worked[id]
 const rows=demands[id]||[]
 const kinds=demandKinds[unit[0]]||{}
 const goals=[...new Set(rows.flatMap(([types])=>[...types].filter(k=>kinds[k])))]
 return {unit,title,issue,rough,revision,reason,path:route.split('>'),rows,
  cues:goals.map(code=>({code,label:kinds[code][0],guide:kinds[code][1]}))}
}
export function exampleFor(id:string){
 const [unit,title,,,,route,,,issue,,condition,mode]=worked[id]
 const first=/^\d+-/.test(id)
 const round=Number(id.split('-').at(first?0:-2)),number=Number(id.split('-').at(-1))
 const mark=first?firstAnswerKey(round,contents[unit[0]][0],number):undefined
 const topic=first?firstLesson(id):secondLesson({id,group:''})
 const [finding,analysis]=topic?.note||[]
 const item=first?undefined:stepFor(id,0)
 return {first,id,title,issue,round,number,mark,mode,analysis,condition,
  kind:first?questionStyles[mode]?.[0]||'채점 제외':item?.row[2]||title,
  route:route.split('>'),finding:item?.text||finding,hint:item?.hint}
}
export function readingLesson(id:string){
 const unit=units[id]
 const {first,chapter,scene,approach}=chapterOpening(id)
 const selected=notes[id].find(s=>worked[s.anchor][11]!=='a')||notes[id][0]
 const example=exampleFor(selected.anchor)
 const math=relatedMath(id)
 const table=unit.steps.map(({label,body},i)=>({label,body,short:captions[id][i].split(' ').slice(1).join(' ')}))
 const blank=variations(unit.blank),contrast=variations(unit.contrast)
 const linked=notes[id].flatMap(s=>s.ids)
 return {unit,chapter,first,scene,approach,table,blank,contrast,linked,example,terms:terms[id],
  math,formula:math?lessons[math](false):undefined}
}
export function refKeys(id:string){
 return (worked[id]?.[9]||'').split(' ').map(s=>s.replace(/^[+~]/,'').split(':')[0]).filter(Boolean)
}
// 추가 자료는 용어와 원리를 다시 찾아보기 위한 링크다. 원문과 개정 시점의 집계에 넣지 않는다.
const furtherReading:Record<string,string[]>=referenceOptions
export function additionalFor(id:string){
 const links=new Map<string,string[]>()
 for(const key of refKeys(id)){
  const [name,url]=refsByCode[key]||[]
  const code=url?.startsWith('https://eur-lex.europa.eu/')?name?.match(/^(?:IAS|IFRS) \d+\b/)?.[0]:key
  const row=code&&Object.hasOwn(furtherReading,code)&&furtherReading[code]
  if(row)links.set(row[1],row)
 }
 return [...links.values()]
}
export function referenceType([name='',url='']:string[]){
 if(/판결|결정례|대법원|고등법원|지방법원|헌법재판|판례|precInfo|판시/.test(name+url))return '판례'
 if(/약관|조항|협회적하|특약/.test(name))return '약관'
 if(/행정규칙|감독규정|시행세칙|고시|예규|지침/.test(name))return '규정·고시'
 if(/law\.go\.kr|legislation\.gov|법령|시행령|시행규칙/.test(url+name))return '법령'
 if(/질병관리|병원|의학|의료|보건|medlineplus|ncbi\.nlm|msdmanuals|aaos\.org/i.test(name+url))return '의학 자료'
 if(/교육|교재|학교|대학|openstax|수업|강의/i.test(name+url))return '교재·강의'
 if(/회계기준|ifrs.org|kasb.or.kr/i.test(name+url))return '회계기준'
 if(/기출|확정답|보험개발원 시험/.test(name)&&url.includes('certi.kidi.or.kr'))return '시험 공고'
 return '참고 자료'
}
// 교재의 현행 조문 주소에만 조회 시점의 판본을 추가한다.
// 과거 기출과 특정 날짜를 지정한 주소는 그 자료가 가리킨 판본을 보존한다.
const currentEditions:Record<string,string[]>=editionIndex
export function editionsFor(docs:string[][],question=false){
 const byUrl=new Map<string,string[]>()
 for(const doc of docs){
  if(!doc)continue
  const [name,url,date]=doc
  if(!/^https:\/\/(?:www\.)?law\.go\.kr\//.test(url||''))continue
  const day=date||url.match(/[?&]efYd=(\d{8})(?:&|#|$)/)?.[1]
  if(day&&/^\d{8}$/.test(day)){byUrl.set(url,[name,url,day]);continue}
  if(question)continue
  const code=decodeURI(url).match(/\/법령\/([^/?#]+)/)?.[1].replace(/\s/g,'')
  const edition=code&&currentEditions[code]
  if(edition)byUrl.set(edition[1],edition)
 }
 return [...byUrl.values()].sort((a,b)=>a[2].localeCompare(b[2])||a[0].localeCompare(b[0],'ko'))
}
export function reviewInfo(unitId:string,id?:string){
 const unit=units[unitId]
 const docs=id?refKeys(id).map(k=>refsByCode[k]):sources[unit.source]||[]
 const missing=!docs.length||docs.some(c=>!c?.[0]||!c[1]?.startsWith('https://'))
 const categories=[...new Set(docs.filter(Boolean).map(referenceType))]
 const caution=id?worked[id]?.[10]||'':''
 const note=id?checkPoints[id]:undefined
 const limited=missing||!!note||/확인하지 못|검증하지 못|근거가 부족|확인이 필요|확정할 수 없|자료가 부족|원문 미확인/.test(caution)
 const changes=id?relatedChanges(id):updatesFor(unitId)
 const since=changes.reduce((d,c)=>c.checked&&c.checked>d?c.checked:d,checkedDate)
 const extra=id?additionalFor(id):[]
 const logs:string[]=[]
 if(!id){
  if(explanations.has(unitId))logs.push('짧은 설명에 판단 기준과 예외를 더해, 어떤 조건에서 답이 달라지는지 밝혔어요.')
  if(unitId==='W12')logs.push('개호가 필요한 경우와 비용을 구분해 읽을 수 있도록 대법원 판결을 연결했어요.')
  if(unitId==='S49')logs.push('특별보상에 대한 지급의무와 법원이 감액하거나 인정하지 않을 수 있는 사유를 보완했어요.')
  if(['D20','R29'].includes(unitId))logs.push('본문이 열리지 않는 참고 링크를 학술지나 대학에서 공개한 PDF로 바꿨어요.')
  if(clarified.has(unitId))logs.push('제목의 일상 표현과 본문에서 쓰는 전문 용어를 연결했어요.')
  if(referenceChanges.has(unitId))logs.push('공통 자료만으로 적용 조문을 찾기 어려워 이 단원의 조문을 따로 연결했어요.')
  logs.push('각 장의 생활 사례를 새로 쓰고, 이 단원의 비교표와 기출 적용 과정을 한 화면에 모았어요.')
 }else logs.push(/^\d/.test(id)?'시험 당시의 답과 이후 자료를 구분하고, 틀린 문제를 다시 풀 날을 정할 수 있게 했어요.':'물음별 작성 기준과 자기채점표를 추가했어요. 시험 배점과 스스로 표시한 결과를 구별해요.')
 if(id&&refKeys(id).some(k=>['vcfM','domino38','dFreq','chillE'].includes(k)))logs.push('기존 자료의 접속 문제를 확인해 원문 링크 또는 열람 조건을 고쳤어요.')
 if(extra.length||!id&&['F38','R175','R211','R231'].includes(unitId))logs.push('원문과 함께 읽을 수 있도록 별도의 참고 자료를 연결했어요.')
 return {docs,extra,editions:editionsFor(docs,!!id),missing,limited,note,changes,categories,caution,since,logs,revisionDay,
  checked:!id&&legalChecked.has(unitId)?revisionDay:undefined}
}
