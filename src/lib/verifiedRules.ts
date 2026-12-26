// 자료 기준일은 기기 시계나 AI 응답으로 갱신하지 않는다. 개정문과 적용례를 함께 대조한 항목만 넣는다.
import {checkedDate,comparison,changes,relatedChanges,questionRef,type Note,type Ref} from '../learn/amendments'
export const reviewDate = checkedDate;
export type {Ref} from '../learn/amendments';
const ordinaryWage:Note = {
  title:"통상임금 판단 기준 변경",date:"2024-12-19",event:"선고",
  scope:"선고일 이후의 연장근로 등부터 새 기준을 적용합니다. 해당 사건과 선고 당시 같은 쟁점으로 재판 중이던 병행사건에는 소급 적용합니다.",
  change:"통상임금의 독립된 요건에서 고정성이 빠졌습니다. 소정근로의 대가인지, 정기적이고 일률적으로 지급하기로 했는지 살핍니다. 지급일 재직 조건이 있다는 이유만으로 제외하지 않습니다.",
  sources:[["대법원 전원합의체 2020다247190 · 적용 시점과 예외","https://www.law.go.kr/LSW/precInfoP.do?precSeq=600537"]],
};
const beneficiary:Note = {
  title:"지정 보험수익자가 먼저 사망한 경우",date:"2025-02-20",event:"선고",
  scope:"지정 수익자가 사망한 후 계약자가 수익자를 다시 지정하기 전에 계약자가 사망하거나 보험사고가 발생한 경우의 판례입니다.",
  change:"그 시점에 생존해 있는 상속인과 순차 상속인을 확인합니다. 여러 명이면 법정상속분에 따라 각자의 보험금청구권을 취득합니다.",
  sources:[["대법원 2022다306048 등 · 상법 제733조","https://www.law.go.kr/LSW/precInfoP.do?precSeq=604041"]],
};
const invalidContract:Note = {
  title:"실손의료보험 표준약관의 계약 무효 조항",date:"2026-05-06",event:"개정",
  scope:"기본형 실손의료보험 표준약관 제19조를 확인했습니다. 표시는 대조한 약관 판본의 개정일입니다.",
  change:"타인을 위한 계약의 서면동의 요건과 예외, 가입 연령 미달·초과, 보험료 반환 및 이자 가산 사유를 구별합니다. 피보험자가 보험수익자인 경우에는 서면동의 예외를 확인합니다.",
  sources:[["보험업감독업무시행세칙 별표 15 · 232쪽","https://www.law.go.kr/LSW/flDownload.do?flSeq=168885301#page=232"]],
};
const medical:Note = {
  title:"5세대 실손의료보험 출시", date:"2026-05-06",
  scope:"통원일의 계약을 먼저 확인하세요. 5세대 출시만으로 기존 계약의 보장이 바뀌지는 않아요.",
  change:"5세대 급여 통원 공제액은 보장대상 의료비에 건강보험 본인부담률을 곱한 금액, 20%에 해당하는 금액, 의료기관별 최소 공제액 중 최댓값입니다. 비급여는 중증과 비중증 특약을 나눕니다.",
  sources:[
    ["금융위원회 · 세대별 보장과 공제 예시","https://www.fsc.go.kr/no010101/86831"],
    ["현대해상 · 4세대 담보별 약관 예시 69·76~77쪽","https://direct.hi.co.kr/dhNAS/terms/CM149D_20250701.pdf#page=69"],
  ],
};
const injury:Note = {
  title:"자동차보험 경상환자의 장기치료 확인", date:"2026-09-10",
  scope:"시행일 이후 발생한 사고 중 상해 12~14급의 치료 관련 절차입니다. 앞선 시험의 치료비나 과실 비율을 바꿔 계산하지 않습니다.",
  change:"8주 초과 치료에 필요한 자료를 보험회사 등이 요청하면 사고일부터 7주 안에 제출합니다. 자동차손해배상진흥원이 자료 수령 후 7일 안에 필요성과 기간을 검토해 통지합니다. 8주가 지나도 치료비가 일괄 중단되는 것은 아닙니다.",
  sources:[["자동차손해배상 보장법 시행령 제11조의2·3 및 부칙","https://www.law.go.kr/lsInfoP.do?lsiSeq=288559&viewCls=lsRvsDocInfoR"]],
};
const training:Note = {
  title:"손해사정사와 보조인 교육",date:"2024-08-07",
  scope:"2024년 8월 7일에 이미 등록일 또는 보조인이 된 날부터 2년이 지났다면 그 시행일부터 12개월 안에 먼저 교육을 받고, 시행일을 기준으로 매 2년이 되는 날부터 12개월 안에 다시 받아요.",
  change:"손해사정사는 유효한 최초 등록일, 보조인은 보조인이 된 날을 기준으로 매 2년이 되는 날부터 12개월 안에 교육을 받습니다. 시행령 별표 기준은 손해사정사 20시간, 자격 2개 이상인 경우 30시간, 보조인 15시간 이상입니다. 외부 교육 5시간 이상은 총시간에 포함됩니다.",
  sources:[
    ["보험업법 제186조의2·제189조","https://www.law.go.kr/lsInfoP.do?lsiSeq=265389"],
    ["보험업법 시행령 제96조의4·제99조","https://www.law.go.kr/LSW/lsInfoP.do?efYd=20261002&lsiSeq=290427"],
    ["시행령 부칙 제2조 · 2024년 8월 7일 교육시기 특례","https://www.law.go.kr/LSW/lsInfoR.do?ancYnChk=0&chrClsCd=010202&efYd=20261002&lsiSeq=290427"],
    ["시행령 별표 7의2 · 교육 기준 PDF","https://www.law.go.kr/flDownload.do?bylClsCd=110201&flSeq=157298679&gubun="],
  ],
};
const eligibility:Note = {
  title:"보험설계사 등록 결격사유의 범위 확대", date:"2027-03-09",
  scope:"제48회 보험업법 14번은 당시 조문으로 풉니다. 이 개정으로 벌금 이상 형의 집행 종료·면제 후 2년이라는 기간이 늘어나지 않습니다.",
  change:"결격사유와 관련된 법률의 범위가 보험사기방지 특별법 등을 포함한 금융관계법률로 확대됩니다. 시행 전 사유가 있는 기존 등록자·신청자와 재임 임원 등은 부칙 제3조의 경과조치를 확인하세요.",
  sources:[
    ["보험업법 제84조 · 시험 당시 조문","https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1030322067"],
    ["법률 제21907호 개정문과 부칙","https://www.law.go.kr/lsInfoP.do?lsiSeq=289409&viewCls=lsRvsDocInfoR"],
  ],
};
const commission:Note = {
  title:"보험대리점의 모집수수료 한도 적용 확대",date:"2026-07-01",
  scope:"제48회가 묻는 지급 상대방과 중개사 보수는 당시 기준으로 판단합니다. 아래는 그 뒤 달라진 초년도 수수료 한도입니다.",
  change:"시행일부터 체결한 대상 계약은 보험대리점이 소속 설계사에게 첫해 수수료 등을 줄 때도 한도를 적용해요. 월납의 기본 예시는 월 보험료의 12배예요. 대상 상품과 예상 해약환급금 등의 반영 여부는 감독규정을 확인해요.",
  sources:[["금융위원회 · 판매수수료 개편","https://www.fsc.go.kr/no010101/87217"],["보험업감독규정 제4-11조·제4-32조와 제2026-3호 부칙","https://www.law.go.kr/LSW/admRulLsInfoP.do?admRulSeq=2100000288080"]],
};
export const byQuestion:Record<string,Note> = {
  "1-보험업법-2025-17": {
    "title": "승환계약 때 비교해 알려야 하는 항목",
    "date": "2026-04-21",
    "scope": "이날부터 새 보험계약을 청약한 경우에 적용합니다. 제48회가 묻는 제97조의 기간은 그대로여서 ②의 1·1·6·6·6개월로 풉니다.",
    "change": "이전에는 보험금액과 환급금액, 예정 이자율 중 공시이율을 비교했습니다. 개정 후에는 보험금액과 함께 납입보험료 대비 환급금액의 비율을 알리고, 이율은 예정 이자율을 비교합니다.",
    "sources": [
      [
        "보험업법 제97조 제3항 · 승환계약의 기간",
        "https://www.law.go.kr/LSW/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1030320049"
      ],
      [
        "보험업법 시행령 제44조 · 대통령령 제36275호 부칙 제1·3조",
        "https://www.law.go.kr/LSW/lsInfoP.do?efYd=20261002&lsiSeq=290427"
      ],
      [
        "대통령령 제36275호 개정문과 적용례",
        "https://law.go.kr/LSW/lsRvsDocListP.do?lsId=003654"
      ]
    ]
  },
  "1-보험업법-2025-19": {
    "title": "실손보험 청구 전산화의 적용 기관 확대",
    "date": "2025-10-25",
    "scope": "제48회 시험 당시에는 2024년 10월 25일부터 먼저 시행한 병원급 의료기관과 보건소가 대상이었습니다. 시험 후 의원급 의료기관과 약국까지 확대됐습니다.",
    "change": "보험계약자 등이 요청하면 청구에 필요한 서류를 요양기관이 보험회사로 전송합니다. 대상 기관이 늘어도 전산시스템의 구축·운영 비용은 보험회사가 부담합니다. ③의 공동 부담이 틀린 이유입니다.",
    "sources": [
      [
        "보험업법 제102조의6·7 및 법률 제19780호 부칙",
        "https://www.law.go.kr/lsInfoP.do?lsiSeq=265389"
      ],
      [
        "금융위원회 · 실손보험 청구 전산화 2단계 시행",
        "https://www.fsc.go.kr/no010101/85456"
      ]
    ]
  },
  "1-보험업법-2026-22": {
    "title": "실손보험 청구 전송 대상과 운영위원회 인원",
    "date": "2025-10-25",
    "scope": "제49회는 의원급 의료기관과 약국까지 서류 전송 대상에 포함된 뒤의 시험입니다. 기관별 실손24 연계 여부는 따로 확인해야 합니다.",
    "change": "대상 기관이 확대된 날과 위원회 규정의 시행일을 구분하세요. 2024년 10월 25일부터 실손전산시스템운영위원회는 위원장 1명을 포함해 18명으로 구성합니다. ③의 ‘10명 이내’가 틀렸습니다.",
    "sources": [
      [
        "보험업법 시행령 제48조의2~4 및 시행일",
        "https://www.law.go.kr/LSW/lsInfoP.do?efYd=20261002&lsiSeq=290427"
      ],
      [
        "실손전산시스템운영위원회 구성 · 제48조의4 제2항",
        "https://www.law.go.kr/LSW/lsLinkCommonInfo.do?lspttninfSeq=191187"
      ],
      [
        "금융위원회 · 전산화 시행과 실손24 연계 구분",
        "https://www.fsc.go.kr/no010101/85456"
      ]
    ]
  },
  "1-보험업법-2025-14": eligibility,
  "1-보험업법-2025-25": commission,
  "2-대물·차량-2025-4": training,
  "2-책임·근재-2026-6": ordinaryWage,
  "2-제3보험-2026-4": beneficiary,
  "2-제3보험-2026-1": invalidContract,
  "2-자동차보험-2024-4": injury, "2-자동차보험-2023-6": injury,
  "2-제3보험-2026-6": medical, "2-제3보험-2025-1": medical,
  "2-제3보험-2025-6": medical, "2-제3보험-2024-6": medical,
  "2-제3보험-2023-5": medical, "2-제3보험-2023-6": medical,
  "2-제3보험-2021-5": medical,
};
export const readingUpdates:Record<string,Note[]>={
 B9:[training], V7:[training], B4:[commission,byQuestion["1-보험업법-2025-19"]],
 D1:[invalidContract],D4:[beneficiary],C10:[beneficiary],D6:[medical,byQuestion["1-보험업법-2025-19"]],
 A4:[injury],W3:[ordinaryWage]
}
export function updatesFor(id:string){
 return [...changes.filter(e=>e.units.includes(id)),...(readingUpdates[id]||[])]
}
export function ruleFor(q:Ref): Note | undefined {
  return byQuestion[[q.stage,q.subject,q.year,q.number].join("-")]??comparison(q);
}
// 한 문항에 예외, 비교 조문, 후속 판례가 함께 붙을 수 있다.
export function rulesFor(q:Ref):Note[]{
  const old=byQuestion[[q.stage,q.subject,q.year,q.number].join("-")]
  const all=[old,comparison(q),...relatedChanges(questionRef(q))]
  return [...new Set(all.filter((r):r is Note=>!!r))]
}
export function essayRule(subject:string, topic:string):Note | undefined {
  if(subject==="책임·근재"&&/통상임금/.test(topic))return ordinaryWage;
  if(subject==="제3보험"&&/실손/.test(topic))return medical;
  if(subject==="자동차보험"&&/치료관계비|경상환자/.test(topic))return injury;
}
export function statusFor(note:Note) {
  if(note.event==="유효기간 말일")return note.event;
  if(note.date>reviewDate)return note.event==="적용"?"적용 예정":"시행 예정";
  return note.event??(note===medical?"출시":"시행");
}
export const answerStyle = "한글은 맞춤법과 띄어쓰기를 지키세요. 소문항마다 (1), (2)처럼 번호와 짧은 제목을 한 줄에 쓰고 본문은 다음 줄부터 두 문장 이내의 문단으로 나누세요. 항목 사이에는 빈 줄을 두고 계산식은 독립된 줄에 놓으세요. 연산자 양옆은 한 칸씩 띄우고 금액에는 세 자리마다 쉼표를 쓰고 원·달러 등 단위와 부호를 표시하세요. 길거나 복잡한 계산은 구할 값, 나눌 기준, 계산, 검산을 한 단계씩 보여 주세요. 표, HTML, 마크다운은 쓰지 마세요.";
export function ruleInstruction(note?:Note|Note[]) {
  const list=Array.isArray(note)?note:note?[note]:[]
  return [
    "공포일과 시행일을 구별하고 부칙의 적용례와 예외를 확인하세요. 문제에 명시된 계약·사고 시점과 약관 판본을 우선하고 당시 기준만 설명하세요. 별도 화면에 제공하는 후속 변경, 최신 규정, 시행·적용 예정 내용은 답안에 쓰거나 소급하지 마세요. 유효기간 말일은 효력이 시작되는 날이 아닙니다. 검증하지 못한 사항은 확인 필요로 남기세요.",
    list.length?list.map(n=>[n.checked??reviewDate,"대조",n.title,n.date,statusFor(n),n.scope,n.change,...n.sources.map(s=>s[0])].join(" · ")).join("\n")
      : "이 문제에는 따로 대조한 개정 자료가 없습니다. 변경 유무를 추정하지 마세요.",
  ].join("\n");
}
// AI가 출처 없는 최신성·공식성 주장을 만들어도 개정 안내로 재사용하지 않는다.
export function hasUnsupportedClaim(value:unknown) {
  return /(?:최신|현행(?!\s*원가)|개정법|시행일은|2027(?:년|[.\-/]).{0,28}(?:시행|적용|법률|개정)|현재\s*(?:시행|적용|기준)|개정(?:\s*(?:후|전|법|약관|사항|내용)|된|되어|됐)|(?:시행|적용)\s*예정|유효기간\s*말일|공식\s*(?:모범\s*)?(?:답안|정답|채점)|검증\s*완료|https?:\/\/)/.test(JSON.stringify(value).normalize("NFKC").replace(/[\u200b-\u200d\ufeff]/g,""));
}
export const reviewError = "AI가 출처나 개정 사항을 별도로 언급해 풀이를 보류했어요. 문제 원문과 자료 확인 범위를 대조하세요.";

// 확정된 지문 조건으로 검산할 수 있는 항목만 비교한다. 일반적인 보험금 계산기가 아니다.
const visits = [
  80000-Math.max(10000,80000*.2), 2*(50000-Math.max(30000,50000*.3)),
  80000-Math.max(10000,80000*.2,80000*80000/(80000+120000)), 50000-Math.max(50000,50000*.5),
];
const expected = [...visits, visits.reduce((sum,n)=>sum+n,0)];
export function checkVisits(q:Ref) {
  return q.stage===2 && q.year===2026 && q.subject==="제3보험" && q.number===6;
}
const won=(v:number)=>v.toLocaleString("en-US")+"원";
export const visitAnswer = ["① 5월 4일","급여 "+won(visits[0]),"비급여 "+won(visits[1]),
  "② 7월 3일","급여 "+won(visits[2]),"비급여 "+won(visits[3]),"합계 "+won(expected[4])].join("\n");
export const visitInstruction = "아래 금액과 지문이 일치하지 않으면 answer에 불일치라고 쓰세요. 일치하면 answer에 아래 일곱 줄을 그대로 쓰고 계산 과정은 explanation에서 항목별로 설명하세요. 금액은 원 단위로만 적으세요.\n"+visitAnswer;
export const calculationError = "AI가 제시한 통원일별 지급액이나 합계가 검산 기준과 달라 풀이를 보류했어요. 위 예시 답안의 급여·비급여 계산을 확인하세요.";
export function holdReason(q:Ref, result:{answer:string;explanation?:string;check?:string}) {
  if(hasUnsupportedClaim(result))return reviewError;
  if(checkVisits(q)){
    const clean=(s:string)=>s.normalize("NFKC").replace(/원,\s*비급여/g,"원비급여").replace(/,(?=\d{3}(?:,|원))/g,"").replace(/\s/g,"");
    if(clean(result.answer)!==clean(visitAnswer))return calculationError;
    const allowed=new Set([...expected,10000,15000,16000,25000,30000,32000,50000,80000,100000,104000,120000,200000]);
    for(const amount of ((result.explanation??"")+"\n"+(result.check??"")).normalize("NFKC").matchAll(/([\d,]+)\s*([억만천]?)\s*원/g)){
      if(amount[2]||!allowed.has(Number(amount[1].replaceAll(",",""))))return calculationError;
    }
  }
}
