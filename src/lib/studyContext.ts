import {ALL_TERMS} from './catalog'
import {EXAM_QUESTIONS} from './questions'
import {firstLesson,secondLesson} from './basicLessons'
import {reviewDate,ruleFor,statusFor} from './verifiedRules'
import archive from './archiveLessons.json'
import papers from '../papers.json'
import cases from '../cases.json'
import writing from '../writing.json'

type Concept={subject:string;title:string;body:string;source:string;weight:number}
type Rule=NonNullable<ReturnType<typeof ruleFor>>
const compact=(s:string)=>s.normalize('NFKC').toLowerCase().replace(/[^가-힣a-z0-9]/g,'')
const common=new Set('보험 보험계약 보험회사 약관 청구 지급 사고 손해 책임 계약 적용 기간 경우 과목 문제 해설 시험 정답 답안 계산 설명 대상 계약자 자료 공통 기준 범위 구분 제도 변경 보상 처리 원칙 사고발생 자동차보험 손해사정사 판단 확인 방법 주의 경우에는 요건'.split(' '))
const generic=new Set('보험금 보험료 보험자 피보험자 보험계약자 등록 청약 승낙 손해액 상법 판례 위험 손해사정'.split(' '))
const broadTopic=new Set('자동차 피보험자동차 제3자 피해자 가입자 운전자 자동차사고 배상책임 손해배상 보험사고 보험기간 보험가액 보험금액 보험수익자 보험계약상 교통사고 장해평가 재산상 입증책임 지급기준'.split(' '))
const useful=(s:string)=>s.length>=2&&!common.has(s)&&/[가-힣a-z]/.test(s)
const tokens=(s:string,all=false)=>[...new Set(s.normalize('NFKC').toLowerCase()
  .split(/[^가-힣a-z0-9]+/).map(w=>w.length>2?w.replace(/(?:에서|으로|하고|까지|에는|에게|의|은|는|을|를|이|가|와|과|에|도)$/,''):w)
  .filter(k=>all?k.length>=2:useful(k)))]
// 수치 예시를 포함한 용어는 독립된 첫 정의만 사용한다. 법조문과 '제3자'는 액수가 아니다.
const specific=/(?:[①-⑳ⓐ-ⓩ]|[₩￦$%]|[억만천]\s*원|https?:|문항|보기|정답|오답|회차|지문|이 문제|예를 들|개정|시행일|현행|최신)/
const unsafeConcept=(s:string)=>specific.test(s)||/\d/.test(s.normalize('NFKC').replace(/제3(?:자|보험)|제\d+조(?:의\d+)?|제\d+항/g,''))
function definition(body:string){
  const first=body.split(/(?<=[.!?])\s+/,1)[0]
  return unsafeConcept(body)&&first.length>=12&&!unsafeConcept(first)?first:body
}
const aliases:Record<string,string[]>={
  실손의료보험:['실손보험'],대인배상Ⅰ:['대인배상1','대인배상'],대인배상Ⅱ:['대인배상2','대인배상'],
  '실손 자기부담금':['실손보험자기부담금','실손의료보험자기부담금'],
}
type Term=typeof ALL_TERMS[number]
type Lookup<T>=Map<string,Map<string,T[]>>
function insert<T>(index:Lookup<T>,key:string,value:T){
  if(!index.has(key[0]))index.set(key[0],new Map())
  const group=index.get(key[0])!
  if(!group.has(key))group.set(key,[])
  group.get(key)!.push(value)
}
function longestFirst<T>(index:Lookup<T>){
  for(const [ch,group] of index)index.set(ch,new Map([...group].sort(([a],[b])=>b.length-a.length)))
  return index
}
let index:ReturnType<typeof buildIndex>|undefined
function buildIndex(){
  const byFirst:Lookup<Concept>=new Map(),terms:Lookup<Term>=new Map(),rules=new Set<Rule>()
  const topics:Lookup<{subject:string;group:string;clue:string}>=new Map()
  const add=(subject:string,title:string,body:string,source:string,weight:number,extras:string[]=[])=>{
    const name=compact(title)
    if(!useful(name)||!body||unsafeConcept(body)||body.length>360)return
    for(const key of new Set([name,...extras.map(compact)].filter(useful))){
      const list=byFirst.get(key[0])?.get(key)
      if(!list?.some(c=>c.subject===subject&&c.title===title&&c.source===source))
        insert(byFirst,key,{subject,title,body,source,weight})
    }
  }
  // 최근 기출은 용어의 관련성을 확인하는 데만 쓴다. 선택지와 개별 해설은 전달하지 않는다.
  const first=EXAM_QUESTIONS.map(q=>{
    const rule=ruleFor({stage:1,year:q.year,subject:q.subject,number:q.no})
    if(rule)rules.add(rule)
    return {subject:q.subject,stem:compact(q.stem),note:compact(firstLesson(q.id)?.note[0]??'')}
  })
  for(const t of ALL_TERMS){
    const bare=t.term.replace(/\([^()]*\)/g,'').trim().replace(/\s+\d+(?:%|세)$/,'')
    const name=compact(bare)
    const linked=first.some(q=>q.subject===t.subject&&q.stem.includes(name)&&q.note.includes(name))
    const extra=[bare,...(aliases[bare]??[]),...Array.from(t.term.matchAll(/\(([A-Za-z]{2,12}|근재보험|산재보험|입증책임)\)/g),m=>m[1])]
    for(const key of new Set([t.term,...extra].map(compact)))if(key.length>=2)insert(terms,key,t)
    const title=unsafeConcept(t.term)&&!t.term.includes('세대')?bare:t.term
    if(!unsafeConcept(title)||title.includes('세대'))add(t.subject,title,definition(t.easy),'용어',linked?5:4,extra)
  }
  for(const id of Object.keys(archive.byId)){
    const group=firstLesson(id)
    if(group&&!group.individual)add(id.split('-')[1],group.title,group.note[0],'기초 개념',5)
  }
  for(const p of papers){
    const rule=ruleFor({stage:2,year:p.year,number:p.number,subject:p.subject})
    if(rule)rules.add(rule)
    // 실전 자료의 주제가 통째로 일치하면 해당 단원을 찾는다. 같은 단원 안의 다른 사례는 끌어오지 않는다.
    const topic=compact(p.topic)
    const group=secondLesson({id:'',group:p.group})
    if(topic.length>=4&&useful(topic)&&!generic.has(topic)&&!broadTopic.has(topic)&&!unsafeConcept(p.group)){
      const words=tokens(p.topic).filter(k=>k.length>=3&&!generic.has(k)&&!broadTopic.has(k))
      const clue=group?.note.map(definition).find(s=>s.length<=240&&!unsafeConcept(s)&&words.some(w=>compact(s).includes(w)))??''
      insert(topics,topic,{subject:p.subject,group:p.group,clue})
    }
    if(!group||group.individual)continue
    const body=definition(group.note[0])
    // 단원이 넓어도 풀이 본문과 실제 출제 주제 양쪽에 등장한 구체적인 표현만 연결한다.
    const extra=tokens(p.topic).filter(t=>t.length>=3&&!generic.has(t)&&!broadTopic.has(t)&&t!==compact(p.subject)&&compact(body).includes(t))
    add(p.subject,p.group,body,'실무 개념',5,extra)
  }
  // 자체 약술 교재에서는 제목이나 독립 개념이 정확히 일치하는 단락만 사용한다.
  for(const lesson of writing){
    const title=compact(lesson.title)
    if(title.length<3||unsafeConcept(lesson.title)||['자기부담금','보험자대위','과실비율'].includes(title))continue
    add(lesson.subject,lesson.title,definition(lesson.parts[0][2]),'약술 개념',4)
    for(const [heading,,body] of lesson.parts){
      const k=compact(heading)
      if(k.length>=3&&compact(body).startsWith(k)&&!broadTopic.has(k)&&!generic.has(k)&&!unsafeConcept(heading))
        add(lesson.subject,heading,definition(body),'약술 개념',3)
    }
  }
  return {byFirst:longestFirst(byFirst),terms:longestFirst(terms),topics:longestFirst(topics),rules:[...rules]}
}

const normalize=(s:string)=>s.normalize('NFKC').toLowerCase()
const joinWords=(s:string)=>s.replace(/[\s·ᆞㆍ]/g,'')
function scan<T>(byFirst:Lookup<T>,normalized:string){
  const query=joinWords(normalized).replace(/[/%]/g,''),words=new Set(tokens(normalized,true))
  // 가장 긴 표제어를 먼저 소비한다. ‘화재보험’에 포함된 ‘재보험’은 별도 출현이 아니다.
  const matched=new Map<string,T[]>()
  for(let i=0;i<query.length;i++){
    const group=byFirst.get(query[i])
    if(!group)continue
    for(const [key,candidates] of group){
      if(!query.startsWith(key,i))continue
      if((key.length<3||generic.has(key)||common.has(key))&&key!=='공제'&&!words.has(key)&&query!==key)continue
      if(key==='공제'&&query!=='공제'&&!/(?:공제조합|공제계약|공제사업|공제제도|상호공제)/.test(query))continue
      if(key==='재보험'&&/[화산근]/.test(query[i-1]??''))continue
      if(key==='인보험'&&query[i-1]==='개')continue
      if(/^[a-z]+$/.test(key)&&(/[a-z]/.test(query[i-1]??'')||/[a-z]/.test(query[i+key.length]??'')))continue
      i+=key.length-1
      matched.set(key,candidates)
      break
    }
  }
  return matched
}

// 미리보기는 원래 용어 객체를 반환한다. 예시와 수치가 포함된 교재 원문은 AI 요청과 분리한다.
export function materialTerms(text:string,subject:string):Term[]{
  if(!text.trim())return []
  const {terms}=index??=buildIndex()
  const found=scan(terms,normalize(text))
  return [...new Set([...found.values()].flat())].sort((a,b)=>Number(b.subject===subject)-Number(a.subject===subject))
}

export function studyContext(text:string,subject:string):string{
  const normalized=normalize(text),query=joinWords(normalized)
  if(!useful(compact(query)))return ''
  const {byFirst,rules,topics}=index??=buildIndex()
  const dated=/(?:19|20)\d{2}(?:년|[./-]\d)|\d{1,3}회(?:차)?/.test(query)
  const generations=query.match(/\d{1,2}세대/g)??[]
  const hits:{score:number;key:string;line:string}[]=[]
  for(const [key,candidates] of scan(byFirst,normalized)){
    for(const c of candidates){
      if(c.title.includes('세대')&&(dated||generations.some(g=>!c.title.includes(g))))continue
      const bonus=c.subject===subject?3:0
      hits.push({score:Math.min(key.length,10)*2+c.weight+bonus-(generic.has(key)?5:0),key:c.source+(key==='대인배상'?c.title:key),
        line:'['+c.subject+' · '+c.source+'] '+c.title+' — '+c.body})
    }
  }
  for(const [,rows] of scan(topics,normalized)){
    if(new Set(rows.map(r=>r.subject)).size!==1)continue
    const {subject:field,group,clue}=rows[0]
    const usefulClue=clue&&!dated&&!generations.length
    hits.push({score:usefulClue?19:8,key:'단원'+field+group,
      line:'['+field+' · 기출 단원] '+group+(usefulClue?' — '+clue:' (분류만 일치, 문항의 정답 근거로 쓸 수 없음)')})
  }
  const matching=(s:string)=>{
    const keys=tokens(s).filter(k=>k.length>=3&&!generic.has(k))
    return keys.filter(k=>query.includes(k)).length>=2
  }
  // 날짜나 금액을 사건번호로 읽지 않고 더 긴 사건번호의 일부도 일치로 처리하지 않는다.
  const cited=new Set(Array.from(normalized.matchAll(/(?<!\d)(?:19|20)\d{2}\s*다\s*\d{4,}(?!\d)/g),m=>compact(m[0])))
  for(const r of rules){
    const medical=r.title.includes('5세대 실손')&&generations.length>0&&generations.every(g=>g==='5세대')&&query.includes('실손')
    const wage=r.title.includes('통상임금')&&(query.includes('통상임금')||cited.has('2020다247190'))
    if(dated||r.date>reviewDate||/제\d+회|[①-⑳]|문항/.test(r.scope+r.change))continue
    if(!medical&&(generations.length||unsafeConcept(r.change)||(!wage&&!matching(r.title))))continue
    hits.push({score:24,key:r.title,line:'[대조 자료 · '+r.sources[0][0]+' · '+r.date+' '+statusFor(r)+'] '+r.title+' — '+r.scope+' '+r.change})
  }
  for(const c of cases){
    const prefix=c.case.match(/^\d{4}다/)?.[0]??''
    const explicit=c.case.split('·').some(id=>cited.has(/^\d+$/.test(id)?prefix+id:id))
    if(!explicit&&(cited.size||dated||generations.length||!matching(c.issue)))continue
    if(c.date>reviewDate||/[①-⑳]|[₩￦$]|\d[\d,]*\s*[억만천]?\s*원|정답|문항/.test(c.holding+c.caveat))continue
    hits.push({score:explicit?40:c.subject===subject?23:19,key:c.case,
      line:'[대법원 '+c.case+' · '+c.date+'] '+c.issue+' — '+c.holding+' '+c.caveat})
  }
  if(!hits.length)return ''
  let context='내장 학습 자료에서 찾은 관련 개념입니다. 질문의 사실관계와 일치하는 부분만 참고하세요. 자료의 예외와 적용 시점을 확인하고 다른 시기의 약관·판례를 소급하지 마세요. 근거가 부족하면 확인이 필요하다고 밝혀 주세요.'
  const used=new Set<string>(),lines=new Set<string>()
  for(const hit of hits.sort((a,b)=>b.score-a.score)){
    if(used.has(hit.key)||lines.has(hit.line)||context.length+hit.line.length+1>2600)continue
    used.add(hit.key)
    lines.add(hit.line)
    context+='\n'+hit.line
    if(used.size===9)break
  }
  return used.size?context:''
}
