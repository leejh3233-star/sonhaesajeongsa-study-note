import {contents,courseContents,units,unitIds,worked} from './library'
import {chapters} from './chapters'
import {pointFor,promptFor,checkRun,type Run} from './pocketData'

// 각 부의 첫 단원 키와 과목별 길잡이. 편집 순서를 바꿔도 저장된 단원 키는 그대로 쓴다.
type Section=[string,string,string]
const plan:Record<string,Section[]>={
 B:[
  ['B10','보험회사의 출발','회사는 허가, 판매자는 등록. 누가 어떤 자격으로 일하는지부터 봐요.'],
  ['B3','판매와 보험료 관리','가입자를 만난 순간부터 받은 돈을 운용하고 쌓아 두는 과정까지 따라가요.'],
  ['B7','감독과 전문가의 일','회사가 바뀌거나 사고가 나면 누가 누구에게 무엇을 해야 할까요?']
 ],
 C:[
  ['C1','계약이 만들어질 때','이름을 네 칸에 쓰고 청약·승낙·보장 시작을 시간순으로 놓아요.'],
  ['C4','유지와 보험금 청구','계약 전과 후에 알릴 일을 나눈 뒤 연체나 사고가 나면 어느 날짜부터 셀지 봐요.'],
  ['C7','보험 종류에 따른 차이','물건값과 사람의 약정금액을 구분하고 돈을 준 뒤 남는 권리를 따라가요.']
 ],
 R:[
  ['R1','위험을 눈으로 보기','사고의 원인, 발생 횟수, 한 번의 손해 크기를 나눠요.'],
  ['R4','보험료와 보상액','가입할 때의 정보 차이부터 사고 뒤 여러 회사가 나누는 몫까지 연결해요.'],
  ['R8','사고가 난 뒤','조사한 손해가 누구의 책임인지 확인하고 나중에 받을 돈을 오늘 금액으로 바꿔요.']
 ],
 M:[
  ['M3','몸의 지도부터','몸통과 팔다리를 짚고 어깨·손목·무릎·발목을 거쳐 척추까지 살펴요.'],
  ['M6','성장과 손상, 신경과 감각','자라는 뼈부터 골절의 위험, 감각과 힘을 전달하는 신경까지 살펴요.'],
  ['M8','혈액의 길과 질병','피가 도는 길을 따라 장기의 기능과 검사 수치, 질병의 분류를 정리해요.']
 ],
 W:[
  ['W2','누가 어느 손해를 갚나','피해를 항목별로 나누고 책임을 질 사람과 보험을 찾아요.'],
  ['W8','제품·직업·화재','사고 원인을 짚고 어떤 담보에서 누구에게 지급할지 순서대로 봐요.'],
  ['W3','일터에서 난 사고','근로자에게 지급된 급여와 남은 손해를 나눠 선원·해외 근로자까지 넓혀요.']
 ],
 D:[
  ['D1','계약과 시간','계약일·진단일·청구일을 선 위에 찍고 언제부터 권리가 생기는지 봐요.'],
  ['D4','받을 사람과 금액','사망한 사람과 보험금을 받는 사람을 나눈 뒤 사고 원인과 실제 지출을 살펴요.'],
  ['D7','진단과 후유장해','진단이 확정된 날과 장해를 판단할 때를 찾아 약관의 문장과 표에 대입해요.']
 ],
 A:[
  ['A7','차를 지배한 사람','차주·운전자·운행자를 먼저 구별하고 사고일에 적용할 계약을 펼쳐요.'],
  ['A2','과실에서 소득손해까지','무엇을 잘못했고 얼마를 벌지 못하게 됐는지 따로 계산해요.'],
  ['A5','겹치는 보장과 빈자리','다른 보험에서 이미 받은 돈을 찾고 가해 차가 불분명한 경우까지 확인해요.']
 ],
 K:[
  ['K2','한 회사의 장부 읽기','들어온 돈이 빚인지 주인의 몫인지 나눠요. 팔린 물건과 남은 재고까지 맞춰 봐요.'],
  ['K26','시간을 두고 나누는 돈','기계·권리·금융상품의 값을 언제 얼마씩 손익에 반영하는지 살펴요.'],
  ['K11','지급·현금·원가','앞으로 나갈 돈과 이미 움직인 현금을 나눈 뒤 제품 하나의 원가까지 구해요.']
 ],
 S:[
  ['S6','배와 화물의 약속','먼저 무엇의 가치를 지키는지 나눈 뒤 화물 약관에서 사고 원인을 찾아요.'],
  ['S5','특수위험과 선박 손해','전쟁위험이 시작되는 선을 긋고 배의 수리비와 전손 기준을 비교해요.'],
  ['S1','함께 부담할 금액','배와 짐을 함께 구한 비용과 운송인이 따로 질 책임을 구별해요.']
 ],
 F:[
  ['F5','재산 가치와 화재','사고 직전 물건값을 정하고 불이 번지거나 물건이 옮겨졌을 때의 보장을 봐요.'],
  ['F4','배상책임의 판단과 한도','물건과 사람, 거래에 생긴 피해를 나누고 책임·비용·한도를 계산해요.'],
  ['F1','공사부터 공장 가동과 휴업까지','짓는 중과 가동 이후를 나눠요. 물적 손해가 영업이익에 주는 영향까지 계산해요.']
 ],
 E:[
  ['E1','힘을 만들고 전달하기','엔진부터 출발해 바퀴가 돌고 멈출 때까지 힘이 이동하는 길을 따라가요.'],
  ['E3','판단과 전력','센서가 본 값이 제어 명령으로 바뀌는 과정과 전기차 안의 에너지 변환을 봐요.'],
  ['E7','열과 차체의 변화','냉매가 열을 옮기는 길과 충격이 차체에 남기는 흔적을 따라가요.']
 ],
 V:[
  ['V10','사고 직후의 순서','사고 뒤 해야 할 일부터 피해자 청구, 내 차와 상대 차의 담보를 나눠요.'],
  ['V3','과실과 수리비','차가 움직인 방향을 그린 뒤 어디까지 고치고 얼마를 인정할지 살펴요.'],
  ['V5','남은 가치와 비용','전손 뒤 남은 물건, 세금, 차를 못 쓴 손해를 따로 정산하고 증거를 확인해요.']
 ]
}
export type Volume={part:string;index:number;title:string;guide:string;ids:string[]}
export const volumes:Record<string,Volume[]>=Object.create(null)
export const volumeAt:Record<string,Volume>=Object.create(null)
for(const [part,sections]of Object.entries(plan)){
 const ids=unitIds(part)
 volumes[part]=sections.map(([start,title,guide],i)=>{
  const range=ids.slice(ids.indexOf(start),i+1<sections.length?ids.indexOf(sections[i+1][0]):undefined)
  const vol={part,index:i+1,title,guide,ids:range}
  range.forEach(id=>volumeAt[id]=vol)
  return vol
 })
}
export type Chapter={index:number;title:string;ids:string[];volume:Volume;start:number}
export const table:Record<string,Chapter[]>=Object.create(null)
export const chapterAt:Record<string,Chapter>=Object.create(null)
for(const [part,sections]of Object.entries(chapters)){
 const order=unitIds(part)
 table[part]=sections.map(([first,title],i)=>{
  const start=order.indexOf(first)
  const ids=order.slice(start,i+1<sections.length?order.indexOf(sections[i+1][0]):undefined)
  const chapter={index:i+1,ids,title,volume:volumeAt[first],start:start+1}
  for(const key of ids)chapterAt[key]=chapter
  return chapter
 })
}

export function validRecap(first:string,track:string,data:unknown):data is Run{
 const ch=chapterAt[first]
 if(!ch||ch.ids[0]!==first||!checkRun(data,track,ch.ids.length))return false
 let prior=-1
 for(const id of data.keys){
  const i=ch.ids.indexOf(id)
  if(i<=prior)return false
  prior=i
 }
 return true
}
export const recapKey=(first:string)=>'book:recap:'+first
export function checkpointKey(part:string){return 'book:route:'+part}
export function position(page:unknown,track:string,part?:string):string|undefined{
 if(typeof page!=='string'||!Object.hasOwn(courseContents,track))return
 const [view,value,...extra]=page.split(':')
 if(!value||extra.length||!['read','drill','notes','lesson','examples','paper','recap','twin'].includes(view))return
 const id=view==='lesson'||view==='paper'?worked[value]?.[0]:value
 if(!id||!Object.hasOwn(units,id)||!courseContents[track].includes(id[0])||(part!==undefined&&id[0]!==part))return
 if((view==='recap'||view==='twin')&&chapterAt[id].ids[0]!==id)return
 if(view==='lesson'&&topicAt[value]?.anchor!==value)return
 return id
}
export type Subtopic={chapter:string;title:string;anchor:string;ids:string[];rounds:number[];point?:string}
export const topicAt:Record<string,Subtopic>=Object.create(null)
export const notes:Record<string,Subtopic[]>=Object.create(null)
const chapterPapers=new Map<string,string[]>()
for(const [id,[chapter]]of Object.entries(worked)){
 if(!chapterPapers.has(chapter))chapterPapers.set(chapter,[])
 chapterPapers.get(chapter)!.push(id)
}
for(const key of Object.keys(contents)){
 for(const chapter of unitIds(key)){
  const groups=new Map<string,Subtopic>()
  for(const id of chapterPapers.get(chapter)||[]){
   const title=worked[id][8]
   if(!groups.has(title))groups.set(title,{chapter,title,anchor:'',ids:[],rounds:[],point:pointFor(key,title)})
   const group=groups.get(title)!
   group.ids.push(id)
   topicAt[id]=group
  }
  const round=(s:string)=>Number(s.split('-')['BCR'.includes(key)?0:2])
  for(const group of groups.values()){
   group.ids.sort((a,b)=>round(b)-round(a)||Number(a.split('-').at(-1))-Number(b.split('-').at(-1)))
   group.rounds=[...new Set(group.ids.map(round))]
   const primary=group.point&&promptFor(group.point)?.anchor
   group.anchor=primary&&group.ids.includes(primary)?primary:group.ids.find(id=>worked[id][11]!=='a')||group.ids[0]
  }
  notes[chapter]=[...groups.values()].sort((a,b)=>b.rounds.length-a.rounds.length||b.ids.length-a.ids.length||a.title.localeCompare(b.title,'ko'))
 }
}

export function topicReview(item:Subtopic){
 const fields=item.anchor.split('-')
 return 'mk-lesson-'+item.chapter[0]+'-'+(fields.length===3?fields[0]:fields.at(-2))+'-'+fields.at(-1)
}
export function resumeFor(part:string,track:string,last:unknown,passed:string[]){
 const id=position(last,track,part)
 const order=unitIds(part)
 const first=order.find(key=>!passed.includes(key))
 if(!id||typeof last!=='string')return {page:'read:'+(first??order[0]),id:first??order[0],label:first===order[0]?'첫 단원 시작':first?'다음 단원':'처음부터 복습'}
 if(last.startsWith('drill:')&&passed.includes(id)){
   const next=order.slice(order.indexOf(id)+1).find(k=>!passed.includes(k))||first
   if(next)return {page:'read:'+next,id:next,label:'다음 단원'}
   return {page:'read:'+order[0],id:order[0],label:'한 바퀴 완료 · 처음부터 복습'}
 }
 const label:Record<string,string>={twin:'기출 구별 연습',recap:'장별 말하기',read:'그림과 개념',drill:'단원 확인',lesson:'기출 요점',notes:'세부 목차',paper:'문제 풀이',examples:'기출 목록'}
 return {page:last,id,label:label[last.split(':')[0]]+' 이어서'}
}
