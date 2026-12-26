import extraFacts from '../extraFacts.json'
import {digits, moneyText} from './money'

export type FactBlank = {itemKey:string; sentence:string; answer:string; options:string[]}

// 숫자·관계 빈칸 — 문장은 필수 암기 항목의 답을 시험지 문장으로 바꾼 것.
// 저장한 문항도 현재 카드의 해설과 출처를 보여 준다.
const baseBlanks: FactBlank[] = [
  { itemKey: "mk-capital", sentence: "보험업법 제9조 제1항 본문상 보험업을 시작할 때 납입할 자본금 또는 기금은 (___) 이상이다.", answer: "300억원", options: ["100억원", "200억원", "300억원", "500억원"] },
  { itemKey: "mk-plan3", sentence: "보험업 허가 신청 시 제출하는 사업계획서에는 업무 시작 후 (___)간의 계획과 추정재무제표가 포함된다.", answer: "3년", options: ["1년", "2년", "3년", "5년"] },
  { itemKey: "mk-sidebiz7", sentence: "보험업법상 사전 신고 대상인 겸영·부수업무는 시작하려는 날의 (___) 전까지 금융위원회에 신고한다.", answer: "7일", options: ["3일", "7일", "14일", "30일"] },
  { itemKey: "mk-foreign30", sentence: "외국보험회사 국내사무소는 설치한 날부터 (___) 이내에 금융위원회에 신고한다.", answer: "30일", options: ["7일", "15일", "30일", "60일"] },
  { itemKey: "mk-notice2w", sentence: "보험회사인 주식회사가 자본감소나 조직변경을 결의하면 결의일부터 (___) 이내에 공고한다.", answer: "2주", options: ["1주", "2주", "3주", "4주"] },
  { itemKey: "mk-objection1m", sentence: "주식회사의 조직변경이나 보험계약 이전 시 보험계약자의 이의 제기 기간은 (___) 이상으로 정한다.", answer: "1개월", options: ["15일", "1개월", "2개월", "3개월"] },
  { itemKey: "mk-mutual100", sentence: "상호회사는 사원 (___) 이상으로 만든다.", answer: "100명", options: ["30명", "50명", "100명", "200명"] },
  { itemKey: "mk-designer-ban", sentence: "보험업법에 따라 벌금형을 선고받은 경우 그 집행이 끝나거나 면제된 날부터 (___)이 지나야 해당 설계사 등록 결격사유가 해소된다.", answer: "2년", options: ["1년", "2년", "3년", "5년"] },
  { itemKey: "mk-designer-edu", sentence: "보험설계사 정기교육은 유효한 최초 등록일 기준 매 (___)이 된 날부터 6개월 이내에 실시한다.", answer: "2년", options: ["1년", "2년", "3년", "5년"] },
  { itemKey: "mk-suspension6", sentence: "보험업법상 모집 규정을 위반한 보험설계사에게 금융위원회는 (___) 이내의 업무정지를 명할 수 있다.", answer: "6개월", options: ["3개월", "6개월", "9개월", "12개월"] },
  { itemKey: "mk-articles7", sentence: "정관을 바꾸면 변경한 날부터 (___) 이내에 금융위원회에 알린다.", answer: "7일", options: ["5일", "7일", "10일", "15일"] },
  { itemKey: "mk-report5", sentence: "보험회사는 최대주주 변경일부터 (___) 이내에 금융위원회에 보고한다.", answer: "5일", options: ["3일", "5일", "7일", "10일"] },
  { itemKey: "mk-books", sentence: "보험업법상 보험회사는 장부 폐쇄일부터 (___) 이내에 금융위원회에 재무제표와 사업보고서를 제출한다.", answer: "3개월", options: ["1개월", "2개월", "3개월", "6개월"] },
  { itemKey: "mk-adjuster", sentence: "보험업법 제186조가 손해사정사 시험 실시자로 정한 사람은 (___)이다.", answer: "금융감독원장", options: ["금융위원회", "금융감독원장", "보험개발원장", "보험협회장"] },
  { itemKey: "mk-adjuster", sentence: "수습 면제 대상이 아닌 손해사정사 시험 합격자는 해당 분야에서 (___) 동안 실무수습을 마친 후 금융위원회에 등록한다.", answer: "6개월", options: ["3개월", "6개월", "9개월", "12개월"] },
  { itemKey: "mk-terms-cancel", sentence: "보험자가 약관 교부 또는 중요 내용 설명 의무를 위반하면 보험계약자는 계약 성립일부터 (___) 이내에 계약을 취소할 수 있다.", answer: "3개월", options: ["1개월", "2개월", "3개월", "6개월"] },
  { itemKey: "mk-policy-objection", sentence: "보험증권 내용에 대한 이의 제기 기간을 약정할 때는 증권 교부일부터 최소 (___)을 보장해야 한다.", answer: "1개월", options: ["10일", "1개월", "2개월", "3개월"] },
  { itemKey: "mk-premium2m", sentence: "자기를 위한 보험에서 다른 약정 없이 첫 보험료를 내지 않고 계약 성립 후 (___)이 지나면 해제된 것으로 본다.", answer: "2개월", options: ["1개월", "2개월", "3개월", "6개월"] },
  { itemKey: "mk-premium2m", sentence: "자기를 위한 보험에서 다른 약정이 없고 계약 성립 후 두 달간 첫 보험료를 내지 않으면 계약은 (___)된 것으로 본다.", answer: "해제", options: ["해지", "해제", "취소", "무효"] },
  { itemKey: "mk-payout10", sentence: "상법상 지급 기간 약정이 없으면 보험자는 보험금액을 정한 날부터 (___) 이내에 지급한다.", answer: "10일", options: ["5일", "7일", "10일", "14일"] },
  { itemKey: "mk-limitation", sentence: "보험금청구권의 소멸시효는 (___)이다.", answer: "3년", options: ["1년", "2년", "3년", "5년"] },
  { itemKey: "mk-limitation", sentence: "보험료청구권의 소멸시효는 (___)이다.", answer: "2년", options: ["1년", "2년", "3년", "5년"] },
  { itemKey: "mk-disclosure", sentence: "고지의무 위반에 따른 해지권은 계약 체결일부터 3년 이내이면서 위반을 안 날부터 (___) 이내에 행사한다.", answer: "1개월", options: ["1개월", "3개월", "1년", "3년"] },
  { itemKey: "mk-subrogation-who", sentence: "계약자나 피보험자와 생계를 같이하는 가족의 (___) 때문에 손해가 생기면 상법상 가족 대위 제한의 예외가 된다.", answer: "고의", options: ["고의", "중대한 과실", "가벼운 과실", "단순 실수"] },
  { itemKey: "mk-car-transfer", sentence: "자동차 임의보험에서 보험자가 양수인에게서 양수 사실을 통지받은 날부터 (___) 이내에 승낙·거절을 알리지 않으면 승낙한 것으로 본다.", answer: "10일", options: ["3일", "5일", "10일", "30일"] },
  { itemKey: "mk-special-benefit", sentence: "일반 금품의 특별이익 예외 한도는 3만 원과 첫 1년간 보험료의 100분의 (___) 중 더 적은 금액이다. 위험을 줄이는 물품은 제외한다.", answer: "10", options: ["3", "5", "10", "20"] },
  { itemKey: "mk-subsidiary", sentence: "보험업법상 자회사 기준은 다른 회사의 의결권 있는 발행주식 총수의 100분의 (___) 초과 소유이다.", answer: "15", options: ["10", "15", "30", "50"] },
  { itemKey: "mk-asset1t", sentence: "책임준비금 적정성 검증 대상 중 자산 규모 요건은 직전 사업연도 말 재무상태표상 자산총액 (___) 이상이다.", answer: "1조원", options: ["1,000억원", "5,000억원", "1조원", "5조원"] },
  { itemKey: "mk-special-account", sentence: "보험업법 제108조 제1항 제2호의 퇴직보험 등 특별계정에서 은행 당좌차월 등 허용된 차입 한도는 각 특별계정 자산의 100분의 (___)이다.", answer: "10", options: ["5", "10", "20", "30"] },
  { itemKey: "mk-silso-committee", sentence: "실손전산시스템운영위원회 위원은 위원장 포함 (___)이다.", answer: "18명", options: ["10명", "15명", "18명", "20명"] },
  { itemKey: "mk-vote-ratios", sentence: "주식회사의 상호회사 전환에 필요한 주주총회 찬성은 출석 주주 의결권의 (___) 이상이면서 발행주식총수의 3분의 1 이상이다.", answer: "3분의 2", options: ["2분의 1", "3분의 2", "4분의 3", "5분의 4"] },
  { itemKey: "mk-vote-ratios", sentence: "상호회사 창립총회의 결의에는 사원 과반수의 출석과 그 의결권의 (___) 이상 찬성이 필요하다.", answer: "4분의 3", options: ["2분의 1", "3분의 2", "4분의 3", "5분의 4"] },
  { itemKey: "mk-one-vote", sentence: "정관에 특별한 규정이 없으면 상호회사 사원총회에서 각 사원이 갖는 의결권은 (___)이다.", answer: "1의결권", options: ["1의결권", "2의결권", "낸 보험료에 비례", "주식 수만큼"] },
  { itemKey: "mk-approval-types", sentence: "보험업을 시작하기 위해 금융위원회에 종목별로 신청할 절차는 (___)이다.", answer: "허가", options: ["허가", "인가", "신고", "등록"] },
  { itemKey: "mk-approval-types", sentence: "보험업법 제139조에서 해산 결의·합병·보험계약 이전에 요구하는 금융위원회의 절차는 (___)이다.", answer: "인가", options: ["허가", "인가", "신고", "등록"] },
  { itemKey: "mk-approval-types", sentence: "보험회사 등이 소속 보험설계사가 되려는 사람에 대하여 금융위원회에 해야 하는 절차는 (___)이다.", answer: "등록", options: ["허가", "인가", "신고", "등록"] },
  { itemKey: "mk-major-disaster", sentence: "중대산업재해의 사망자 수 기준은 (___) 이상이다.", answer: "1명", options: ["1명", "2명", "3명", "5명"] },
  { itemKey: "mk-withdrawal90", sentence: "생명보험 표준약관에서 짧은 보험기간을 이유로 청약 철회가 제한되는 기준은 보험기간 (___) 이내이다.", answer: "90일", options: ["30일", "60일", "90일", "180일"] },
  { itemKey: "mk-who-does-what", sentence: "보험업법 제118조 제2항에 명시된 매월 업무보고서 제출처는 (___)이다.", answer: "금융위원회", options: ["금융위원회", "금융감독원", "보험개발원", "보험협회"] },
  { itemKey: "mk-s2-exam", sentence: "제49회 신체 2차는 하루에 총 (___)과목을 한 과목당 90분씩 치렀다.", answer: "4", options: ["2", "3", "4", "5"] },
  { itemKey: "mk-s2-daein1", sentence: "자동차보험 대인배상 Ⅰ에서 사망만 발생한 경우 피해자 한 명당 한도는 (___)이다.", answer: "1억5천만원", options: ["1억원", "1억5천만원", "2억원", "3억원"] },
  { itemKey: "mk-s2-daein1", sentence: "자동차보험 대인배상 Ⅰ에서 부상 등급별 한도 중 가장 큰 금액은 (___)이다.", answer: "3천만원", options: ["1천만원", "2천만원", "3천만원", "5천만원"] },
  { itemKey: "mk-s2-hyueop85", sentence: "자동차보험 약관상 휴업손해는 증명된 수입감소액의 (___)를 보상한다.", answer: "85%", options: ["70%", "80%", "85%", "100%"] },
  { itemKey: "mk-s2-busang-wijaryo", sentence: "자동차보험 약관상 상해 12~14급의 부상 위자료 기준액은 (___)이다.", answer: "15만원", options: ["15만원", "20만원", "25만원", "40만원"] },
  { itemKey: "mk-s2-ganbyeong", sentence: "자동차보험 상해 1~2급의 간병비는 실제 입원기간 중 최대 (___)까지 인정한다.", answer: "60일", options: ["15일", "30일", "60일", "90일"] },
  { itemKey: "mk-s2-samang", sentence: "자동차보험 약관상 사망 당시 65세 미만이면 피해자 본인과 유족의 사망 위자료 기준액은 합계 (___)이다.", answer: "8,000만원", options: ["5,000만원", "8,000만원", "1억원", "1억5천만원"] },
  { itemKey: "mk-s2-hoffman240", sentence: "자동차보험 약관상 사망 상실수익액을 계산할 때 월 호프만계수 합계의 한도는 (___)이다.", answer: "240", options: ["120", "180", "240", "300"] },
  { itemKey: "mk-s2-sanjae-hyueop", sentence: "산재 휴업급여는 원칙적으로 하루 평균임금의 (___)이다.", answer: "70%", options: ["60%", "70%", "85%", "100%"] },
  { itemKey: "mk-s2-yujok", sentence: "유족이 장례를 지낸 경우 산재 장례비의 원칙적인 기준은 평균임금의 (___)분이다.", answer: "120일", options: ["90일", "120일", "180일", "365일"] },
  { itemKey: "mk-s2-geunjae-order", sentence: "산재에 가입한 사업주와 근로자에게만 과실이 있다. 사업주에게 청구할 금액은 같은 손해의 산재급여를 먼저 뺀 뒤 (___) 단계로 계산한다.", answer: "과실상계", options: ["손익상계", "과실상계", "위자료", "생활비 공제"] },
  { itemKey: "mk-s2-janghae180", sentence: "질병·상해보험 표준약관에서 상해 후 장해지급률이 정해지지 않았다. 별도 판정 시기가 없으면 사고 발생일부터 (___)이 되는 날의 의사 진단으로 고정될 상태를 추정한다.", answer: "180일", options: ["90일", "120일", "180일", "365일"] },
  { itemKey: "mk-s2-silson", sentence: "4세대 실손 일반 비급여의 정률 자기부담은 (___)이다.", answer: "30%", options: ["10%", "20%", "30%", "50%"] },
  { itemKey: "mk-s2-cheokchu", sentence: "질병·상해보험 표준약관 장해분류표에서 척추에 ‘약간의 운동장해’가 남은 경우의 지급률은 (___)이다.", answer: "10%", options: ["5%", "10%", "15%", "30%"] },
  { itemKey: "mk-s2-mmt", sentence: "도수근력검사(MMT)는 (___)등급으로 나눈다.", answer: "0~5", options: ["0~3", "0~5", "1~10", "1~14"] },
  { itemKey: "mk-major-shareholder", sentence: "자기자본이 5,000억 원인 보험회사가 대주주에게 5억 원을 한 번에 빌려주려면 미리 재적이사 (___)의 찬성이 필요하다.", answer: "전원", options: ["과반수", "3분의 2 이상", "4분의 3 이상", "전원"] },
  { itemKey: "mk-inclusive", sentence: "찬성률이 딱 50%인 경우와 그보다 높은 경우를 모두 가리키는 표현은 ‘50% (___)’이다.", answer: "이상", options: ["미만", "초과", "이상", "이하"] },
  { itemKey: "mk-end-types", sentence: "계약이 유효했던 과거의 효력은 남기고 앞으로의 효력만 없애는 것은 (___)이다.", answer: "해지", options: ["해제", "무효", "취소", "해지"] },
  { itemKey: "mk-deemed", sentence: "자동차 임의보험에서 보험자가 양수인의 양수 통지를 받고 10일 안에 승낙·거절 통지를 하지 않으면 상법상 (___)한 것으로 본다.", answer: "승낙", options: ["승낙", "거절", "해제", "해지"] },
  { itemKey: "mk-continuing-premium", sentence: "자기를 위한 보험에서 계속보험료가 밀리면 상당한 기간을 정해 계약자에게 납부를 요구한다. 이 절차를 (___)라고 한다.", answer: "최고", options: ["취소", "최고", "해제", "압류"] },
  { itemKey: "mk-duplicate", sentence: "20억 원짜리 집을 같은 사고에 대해 16억·14억·10억 원씩 중복해 가입했다. 실제로 전손 20억 원이 났다면 보상받을 손해액의 합계는 최대 (___)이다.", answer: "20억원", options: ["8억원", "16억원", "20억원", "40억원"] },
  { itemKey: "mk-coinsurance", sentence: "보험가액이 1억 원이고 요구부보비율이 80%인 공동보험조항에서 비례 감액을 피할 수 있는 최소 가입액은 (___)이다.", answer: "8,000만원", options: ["2,000만원", "6,000만원", "8,000만원", "1억원"] },
  { itemKey: "mk-loss-ratio", sentence: "한 해 사고가 최대 한 번 나고 사고확률은 1%다. 사고가 났을 때 평균 100만 원을 지급한다. 기대손해율이 100%가 되는 연간 보험료는 (___)이다.", answer: "1만원", options: ["1,000원", "1만원", "10만원", "100만원"] },
  { itemKey: "mk-cat-bond", sentence: "약정한 재해 조건을 충족하면 대재해채권 투자자가 부담할 수 있는 대표적 위험은 (___)이다.", answer: "원금 손실", options: ["보험료 추가 납입", "원금 손실", "보험금 이중 지급", "피해자에 대한 배상책임"] },
  { itemKey: "mk-s2-jaenan", sentence: "재난배상책임보험에서 사망자 한 사람당 보상 한도는 (___)이다.", answer: "1억5천만원", options: ["3천만원", "1억원", "1억5천만원", "10억원"] },
  { itemKey: "mk-s2-sanghae3", sentence: "질병·상해보험 표준약관에서 상해에 해당하려면 급격성, 우연성, (___)을 갖춘 사고로 몸을 다쳐야 한다.", answer: "외래성", options: ["반복성", "고의성", "외래성", "지속성"] },
];


export const allBlanks:FactBlank[] = [
  ...baseBlanks,
  ...extraFacts.map(({key,sentence,options,answer})=>({itemKey:key,sentence,options,answer})),
]
export const blankId=(b:Pick<FactBlank,'itemKey'|'answer'>)=>b.itemKey+'|'+b.answer
const bank=new Map(allBlanks.map(b=>[blankId(b),b]))
export const findBlank=(key:string,answer:string)=>bank.get(key+'|'+answer)

// 저장된 답·보기와 채점은 원문 그대로 둔다. 화면에서만 ‘1억5천만원’을 ‘1억 5,000만 원’으로 읽기 쉽게 한다.
export function factText(raw:string){
 return moneyText(raw)
   .replace(/(\d[조억])\s*(?=\d+(?:천)?[억만] 원)/g,'$1 ')
   .replace(/(?<![\d,])(\d)만\s*(\d)천\s*원/g,(_,a:string,b:string)=>digits(Number(a)*10000+Number(b)*1000)+'원')
   .replace(/(?<![\d,])(\d)천([만억]?)\s*원/g,(_,n:string,unit:string)=>digits(Number(n)*1000)+(unit?unit+' 원':'원'))
}

export function blankParts(b:FactBlank){
 const [before,after]=b.sentence.split('(___)')
 return {before:factText(before),after:factText(after??'')}
}
export function promptFor(b:FactBlank){
 const {before,after}=blankParts(b)
 return before+'(　　)'+after
}
