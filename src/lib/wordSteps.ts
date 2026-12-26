import steps from '../learn/termSteps.json'
import {byId,plainMeaning,normalizeWord} from './plain'

type WordStep = [unit:string,compare:string,icons:string,start:string,clue:string]
const table=steps as Record<string,string[]>
export const wordStep=(key:string):WordStep|undefined=>Object.hasOwn(table,key)?table[key] as WordStep:undefined
export const matchFor=(key:string)=>wordStep(key)?.[1]
export interface WordOption{key:string;term:string;easy:string}

export function wordHint(key:string){
 const row=wordStep(key)
 return row?row[3]+' → '+row[4]:''
}

// 원문 카드는 그대로 둔다. 퀴즈 앞면에서는 용어 이름을 이미 적어 놓은 보충 설명 대신 짧은 뜻을 쓴다.
export function quizMeaning(t:WordOption){
 const word=byId.get(t.key)
 return word?plainMeaning(word):t.easy
}

const short=(s:string)=>normalizeWord(s.split(/\s*[（(]/)[0].trim()||s)
const overlaps=[
 '보험료|계속보험료|영업보험료',
 '약관 명시·설명의무|설명의무',
 '설계사|중개',
 '대리점|보험대리상|체약대리상|대리',
 '보험중개사|중개',
 '일실수입|소극적 손해',
 '개호비|적극적 손해',
 '치료비|적극적 손해|향후치료비',
 '면책|고의 면책|자살 면책',
 '보험자대위|청구권대위|대위권',
 '보험자대위|잔존물대위',
 '구상|구상권',
 '해지|해지권',
 '인보험|생명보험|사망보험',
 '인보험|상해보험',
 '인보험|질병보험',
 '손해보험|화재보험',
 '손해보험|적하보험',
 '손해보험|보증보험',
 '손해보험|책임보험',
 '모집|중개',
 '모집|대리',
 '소급|소급보험',
 '청구|보험금청구권',
 '청구|직접청구권',
 '청구|손해배상청구권',
 '청구|보험료 증액청구',
 '청구|최고',
 '기초서류|약관',
 '기초서류|사업방법서',
 '보험계리사|선임계리사',
 '변액보험|특별계정',
 '제3보험|상해보험',
 '제3보험|질병보험',
 '생명보험|사망보험',
 '보험요율|예정위험률',
 '자산운용|신용공여',
 '대주주|자회사',
 '대주주|계열회사',
 '재무건전성|지급여력',
 '자기계약|모집',
 '손해액|발생손해액',
 '위험|순수위험|보험가능위험',
 '위험|위험의 현저한 변경·증가|역선택',
 '도덕적 해이|위태',
 '부가보험료|사업비율',
 '지급준비금|미보고발생손해',
 '비비례재보험|초과손해액재보험',
 '불법행위|공동불법행위',
 '현장조사|손해사정',
 '골절|개방성 골절',
 '골절|피로 골절',
 '골절|척추 압박골절',
 '개방성 골절|척추 압박골절',
 '척추 압박골절|피로 골절',
 '장해의 정의|영구장해',
 '장해의 정의|한시장해',
 '민법 제758조|시설소유관리자 배상책임',
 '민법 제758조|체육시설 배상책임',
 '타인성|자배법상 타인성|공동운행자의 타인성',
 '시설소유관리자 배상책임|체육시설 배상책임',
 '근로자재해보상책임보험|사용자배상책임담보',
 '근로자재해보상책임보험|재해보상확장담보',
 '손익상계|근재 손해배상 계산 순서|산재 초과 손해액|이중청구 금지|산재급여 공제 후 과실상계',
 '근재 손해배상 계산 순서|산재급여 공제 후 과실상계',
 '상해의 정의|급격성',
 '상해의 정의|외래성',
 '상해의 정의|우연성',
 '진단확정|치매 진단 기준',
 '실손 자기부담금|통원 최소공제금액',
 '실손 중복가입 비례보상|비례보상과 타보험 조항',
 '자배법상 타인성|공동운행자의 타인성',
 '피해자 직접청구권|책임보험 피해자 직접청구',
 '사망 위자료·장례비|유족급여·장례비',
 '공동해손|공동해손부담액',
 '배상책임보험|공사 중 제3자 배상책임'
]
// 같은 판결의 계산 순서, 상·하위 개념 등 하나의 단서에 두 답이 될 수 있는 경우.
const exclusions=new Map<string,Set<string>>()
for(const list of overlaps){
 const names=list.split('|').map(short)
 for(const key of names){
  const skip=exclusions.get(key)??new Set<string>()
  names.forEach(name=>skip.add(name))
  exclusions.set(key,skip)
 }
}
export function wordPairOK(a:WordOption,b:WordOption){
 const x=short(a.term),y=short(b.term)
 return a.key!==b.key&&x!==y&&!exclusions.get(x)?.has(y)
   &&normalizeWord(quizMeaning(a))!==normalizeWord(quizMeaning(b))
   &&normalizeWord(a.easy)!==normalizeWord(b.easy)
}
export function distinctWords<T extends WordOption>(pool:T[],max:number){
 const selected:T[]=[]
 for(const t of pool){
  if(!t.term.trim()||!quizMeaning(t).trim()||!selected.every(opt=>wordPairOK(opt,t)))continue
  selected.push(t)
  if(selected.length>=max)break
 }
 return selected
}
// 원래 과정의 후보 안에서만 한 쌍을 우선하고, 나머지는 단원·과목 순서를 유지한다.
export function distractorsFor<T extends WordOption>(term:T,ordered:T[]){
 const key=matchFor(term.key)
 const near=key&&ordered.find(o=>o.key===key)
 return distinctWords([term,...(near?[near]:[]),...ordered],4).slice(1)
}
export function unambiguous(target:WordOption,options:WordOption[]){
 return options.filter(x=>target.key===x.key).length===1&&options.every((x,i)=>options.slice(i+1).every(y=>wordPairOK(x,y)))
}

// 2.5의 저장 문항도 오답이 복수 정답처럼 읽히는 경우에만 보기 구성을 고친다.
// 채점 후에는 해당 위치와 선택, 누계를 바꾸지 않는다.
export function repairOptions<T extends WordOption>(target:T,options:T[],pool:T[],size=options.length){
 if(options.length===size&&unambiguous(target,options))return options
 const out=distractorsFor(target,[...options,...pool]).slice(0,Math.max(1,size-1))
 out.splice(Math.max(0,options.findIndex(o=>o.key===target.key)),0,target)
 return out
}
