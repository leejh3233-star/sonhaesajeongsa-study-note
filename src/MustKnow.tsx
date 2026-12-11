import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import {
  AutoControls,
  useAutoTimer,
  type AutoSpeed,
} from "./AutoPlay";
import {
  isBoolean,
  isFiniteNumber,
  isNullableStringArray,
  isOneOf,
  isStringArray,
  usePersistentState,
} from "./persist";

import { eligible, TRACK } from "./course";
import extraFacts from "./extraFacts.json";

type Kind = "period" | "money" | "who" | "calc";
type Status = "know" | "learning" | "unknown" | "unstudied";

interface Item {
  key: string;
  kind: Kind;
  subject: string;
  title: string; // 묻는 것
  answer: string; // 외울 숫자·관계
  easy: string; // 쉬운 풀이
  trap: string; // 이렇게 바꿔 낸다
  source: string; // 기출 출처
}

const KINDS: { id: Kind | "all"; label: string }[] = [
  { id: "all", label: "전체" },
  { id: "period", label: "기간 숫자" },
  { id: "money", label: "돈·비율" },
  { id: "who", label: "주체·관계" },
  { id: "calc", label: "계산 관계" },
];

const baseFacts: Item[] = [
  // ── 기간 숫자 ──
  {
    key: "mk-capital",
    kind: "money",
    subject: "보험업법",
    title: "보험업을 시작할 때 자본금·기금의 원칙과 예외는?",
    answer: "제9조 제1항 본문은 300억원 이상 · 일부 종목만 취급하면 50억원 이상 범위에서 시행령으로 달리 정할 수 있음",
    easy: "일반 회사가 화재보험만 하면 100억원, 자동차보험만 하면 200억원이에요. 일부 종목이라고 모두 50억원은 아니에요.",
    trap: "통신판매전문은 제1항 기준의 3분의 2예요. 소액단기전문은 별도로 법에서 10억원 이상 범위를 정하고 시행령에서 20억원으로 정해요.",
    source: "보험업법 제9조 · 시행령 제12조·제13조의2 · 제48회 보험업법 3번",
  },
  {
    key: "mk-plan3",
    kind: "period",
    subject: "보험업법",
    title: "허가 신청 때 내는 사업계획서·추정재무제표는 몇 년치?",
    answer: "업무 시작 후 3년간",
    easy: "앞으로 3년 동안 어떻게 장사할지, 돈이 어떻게 될지를 미리 적어 내요.",
    trap: "보험종목 추가 허가를 신청할 때 정관은 생략할 수 있어요. 추정재무제표를 포함한 사업계획서는 내야 해요.",
    source: "보험업법 제5조 · 제48회 보험업법 2번",
  },
  {
    key: "mk-sidebiz7",
    kind: "period",
    subject: "보험업법",
    title: "신고 대상인 겸영·부수업무는 언제까지 신고하나?",
    answer: "시작하려는 날의 7일 전까지 금융위원회에 신고",
    easy: "시작한 뒤에 알리면 늦어요. 겸영업무 중에서는 법 제11조 제1호와 제3호가 이 신고 대상이에요.",
    trap: "다른 회사가 신고해 공고된 부수업무와 같으면 신고를 생략할 수 있어요. 다만 제한·시정명령을 받은 업무는 제외해요.",
    source: "보험업법 제11조·제11조의2 · 제48회 보험업법 5번",
  },
  {
    key: "mk-foreign30",
    kind: "period",
    subject: "보험업법",
    title: "외국보험회사 국내사무소 설치 신고는?",
    answer: "설치한 날부터 30일 이내에 금융위원회에 신고",
    easy: "국내사무소를 설치한 날부터 30일을 세요. 이 사무소에서는 보험을 팔 수 없어요.",
    trap: "달마다 날짜 수가 달라요. ‘30일’과 ‘1개월’을 구별해요.",
    source: "보험업법 제12조 · 제48회 보험업법 7번",
  },
  {
    key: "mk-notice2w",
    kind: "period",
    subject: "보험업법",
    title: "보험회사인 주식회사가 자본감소·조직변경을 결의하면 공고 기한은?",
    answer: "결의한 날부터 2주 이내에 공고",
    easy: "회사 모양을 바꾸기로 정하면 2주 안에 모두에게 알려야 해요.",
    trap: "보험계약 이전 결의도 결의일부터 2주 이내에 공고해요. 보험계약자의 이의 제기 기간은 따로 정해요.",
    source: "보험업법 제18조·제22조·제141조 · 제48회 보험업법 8·9번, 제49회 6·38번",
  },
  {
    key: "mk-objection1m",
    kind: "period",
    subject: "보험업법",
    title: "주식회사의 조직변경이나 보험계약 이전 때 보험계약자의 이의 제기 기간은?",
    answer: "1개월 이상의 기간을 정해 이의를 받음",
    easy: "회사 모양이 바뀌거나 내 계약이 다른 회사로 넘어가면, 싫다고 말할 시간을 한 달 이상 줘야 해요.",
    trap: "\"15일 이상\"이나 \"2주 이내로 정한다\"로 줄여서 내요. 이의 기간은 1개월 이상이에요.",
    source: "보험업법 제22조·제141조 · 제49회 보험업법 7·38번",
  },
  {
    key: "mk-mutual100",
    kind: "money",
    subject: "보험업법",
    title: "상호회사는 사원 몇 명 이상으로 만드나?",
    answer: "100명 이상",
    easy: "상호회사는 보험 든 사람들이 주인인 회사라, 처음부터 100명 이상 모여야 해요.",
    trap: "\"50명 이하\"라고 숫자도 방향도 뒤집어 냈어요. 100명 이상이에요.",
    source: "보험업법 제37조 · 제48회 보험업법 11번",
  },
  {
    key: "mk-designer-ban",
    kind: "period",
    subject: "보험업법",
    title: "보험설계사 등록 결격기간은 언제부터 얼마나 되나? (2026년 12월 기준)",
    answer: "보험업법·금융소비자보호법상 벌금 이상 형의 집행 종료·면제일부터 2년 · 등록취소 후 원칙 2년",
    easy: "벌금은 선고일을 기준으로 세지 않아요. 형 집행이 끝난 것으로 보는 경우도 포함해요. 등록취소 사유 중 제1·2호는 2년 제한에서 제외해요.",
    trap: "등록취소 처분이 2회 이상이면 최종 취소처분일부터 3년이에요. 모집과 관련해 받은 보험료·대출금·보험금을 다른 데 썼다면 그때부터 3년이에요.",
    source: "보험업법 제84조 제2항 제3·5·6·10호 · 2027년 3월 9일 결격 대상 법률 확대 예정 · 제48회 보험업법 14번",
  },
  {
    key: "mk-designer-edu",
    kind: "period",
    subject: "보험업법",
    title: "보험설계사 보수교육은 언제 받나?",
    answer: "최초 등록일(유효한 등록 기준)부터 매 2년이 된 날부터 6개월 이내",
    easy: "유효한 첫 등록일을 기준으로 2년이 될 때마다 그날부터 반년 안에 교육해요.",
    trap: "\"매 1년\"이나 \"3개월 이내\"로 바꿔 낼 수 있어요. 2년 주기 + 6개월 이내, 두 숫자를 같이 외워요.",
    source: "보험업법 시행령 제29조의2 제1항 · 제49회 보험업법 11번",
  },
  {
    key: "mk-suspension6",
    kind: "period",
    subject: "보험업법",
    title: "보험설계사가 모집 규정을 위반하면 업무정지는 최대 얼마인가?",
    answer: "금융위원회가 6개월 이내 업무정지 또는 등록취소 가능",
    easy: "모집 규정을 어기면 금융위원회는 최대 반년 동안 일을 멈추게 하거나 등록을 취소할 수 있어요.",
    trap: "거짓 등록이나 보험업법상 업무정지 처분을 2회 이상 받은 경우에는 등록을 반드시 취소해요.",
    source: "보험업법 제86조 · 제49회 보험업법 15번",
  },
  {
    key: "mk-articles7",
    kind: "period",
    subject: "보험업법",
    title: "정관을 바꾸면 언제까지 알려야 하나?",
    answer: "변경한 날부터 7일 이내에 금융위원회에 알림",
    easy: "회사 규칙책(정관)을 고치면 일주일 안에 알려야 해요.",
    trap: "10일·15일·20일 보기가 같이 나와요. 정관 변경은 7일이에요.",
    source: "보험업법 제126조 · 제48회 보험업법 31번",
  },
  {
    key: "mk-report5",
    kind: "period",
    subject: "보험업법",
    title: "보험회사가 금융위원회에 5일 이내에 보고해야 하는 사유는?",
    answer: "상호·명칭 변경, 본점 영업 중지·재개, 최대주주 변경, 대주주 보유 주식 수의 일정 규모 이상 변동 등",
    easy: "회사 이름이나 최대주주가 바뀌면 그 일이 생긴 날부터 5일 안에 보고해요. 본점 영업을 멈추거나 다시 시작할 때도 같아요.",
    trap: "대주주의 보유 주식 수가 의결권 있는 발행주식 총수의 1% 이상만큼 변해도 보고해요. 1천분의 1과 구별해요.",
    source: "보험업법 제130조 · 제49회 보험업법 34번",
  },
  {
    key: "mk-books",
    kind: "period",
    subject: "보험업법",
    title: "보험업법 제118조가 정한 연간·월간 서류의 제출처와 기한은?",
    answer: "모두 금융위원회 · 매년 12월 31일 장부 폐쇄일부터 3개월 이내 재무제표·사업보고서 제출 · 매월 업무보고서는 다음 달 말일까지",
    easy: "연말에 장부를 닫고 석 달 안에 재무제표와 사업보고서를 내요. 4월 업무보고서는 5월 말까지 내요.",
    trap: "법 제118조 제1항과 제2항은 모두 제출처를 금융위원회로 정해요. 매달 내는 서류라고 제출처가 바뀌지 않아요.",
    source: "보험업법 제118조 · 시행령 제61조 · 제48회 보험업법 23번, 제49회 27번",
  },
  {
    key: "mk-adjuster",
    kind: "who",
    subject: "보험업법",
    title: "손해사정사 시험·실무수습·등록의 원칙은?",
    answer: "금융감독원장이 실시하는 시험 합격 → 해당 분야 6개월 실무수습 → 금융위원회 등록",
    easy: "시험을 치른 뒤 반년 동안 일을 배우고 등록하는 게 기본이에요. 시험을 맡는 곳과 등록하는 곳을 구분해요.",
    trap: "금융위원회가 인정하는 외국 자격이 있거나 정해진 기관에서 해당 분야 손해사정 관련 업무를 2년 이상 했다면 수습이 면제돼요.",
    source: "보험업법 제186조 · 시행규칙 제54조 · 제48회 보험업법 39번",
  },
  {
    key: "mk-terms-cancel",
    kind: "period",
    subject: "보험계약법",
    title: "보험자가 약관 교부 또는 중요 내용 설명 의무를 어기면 계약자의 취소 기한은?",
    answer: "계약이 성립한 날부터 3개월 이내",
    easy: "규칙을 적은 약관을 줬어도 중요한 내용을 설명하지 않았다면 계약자가 취소할 수 있어요.",
    trap: "계약이 성립한 날부터 세요. 위반을 뒤늦게 알아도 그때부터 새로 세지 않아요.",
    source: "상법 제638조의3 · 제48회 보험계약법 3번",
  },
  {
    key: "mk-policy-objection",
    kind: "period",
    subject: "보험계약법",
    title: "보험증권 내용에 이의할 수 있는 기간을 약정할 때 최단기간은?",
    answer: "보험증권 교부일부터 1개월 이상",
    easy: "증권이 약속대로 적혔는지 따질 시간을 정한다면 적어도 한 달은 줘야 해요.",
    trap: "기간을 약정했을 때의 최솟값이에요. 모든 계약에서 한 달이 지나면 이의를 못 한다는 뜻은 아니에요.",
    source: "상법 제641조 · 제49회 보험계약법 12번",
  },
  {
    key: "mk-premium2m",
    kind: "period",
    subject: "보험계약법",
    title: "자기를 위한 보험에서 보험료 전부 또는 제1회 보험료를 내지 않으면?",
    answer: "다른 약정이 없으면 계약 성립 후 2개월이 지나면 해제된 것으로 봄",
    easy: "첫 보험료를 내지 않았다면 계약이 성립한 날부터 두 달을 세요. 두 번째부터 내는 보험료는 처리 방법이 달라요.",
    trap: "특정한 타인을 위한 보험에서는 그 사람에게도 상당한 기간을 정해 납부를 요구해야 해제·해지할 수 있어요.",
    source: "상법 제650조 · 제49회 보험계약법 12번",
  },
  {
    key: "mk-payout10",
    kind: "period",
    subject: "보험계약법",
    title: "보험금은 언제까지 줘야 하나? (약정 없을 때)",
    answer: "금액을 정한 날부터 10일 이내 지급",
    easy: "지급 기간을 정하지 않았다면 사고 통지를 받은 뒤 지체 없이 보험금을 정하고, 금액을 정한 날부터 열흘 안에 줘야 해요.",
    trap: "\"사고 통지를 받은 날부터 10일\"로 시작점을 바꿔요. 금액을 정한 날부터 10일이에요.",
    source: "상법 제658조 · 제49회 보험계약법 12번",
  },
  {
    key: "mk-limitation",
    kind: "period",
    subject: "보험계약법",
    title: "보험 관련 청구권 소멸시효 관계는?",
    answer: "보험금청구권과 보험료·적립금 반환청구권은 3년 · 보험료청구권은 2년",
    easy: "회사가 보험료를 달라는 청구와 가입자가 보험료를 돌려달라는 청구의 시효가 달라요.",
    trap: "책임보험에서 피해자의 직접청구권은 손해배상청구권이에요. 적용 법률과 시효의 시작점을 별도로 확인해요.",
    source: "상법 제662조·제724조 · 제48회 보험계약법 37번, 제49회 12번",
  },
  {
    key: "mk-disclosure",
    kind: "period",
    subject: "보험계약법",
    title: "고지의무를 어기면 회사는 언제까지 해지할 수 있나?",
    answer: "위반 사실을 안 날부터 1개월 이내이면서 계약 체결일부터 3년 이내",
    easy: "계약자나 피보험자가 계약 때 고의 또는 중대한 과실로 중요한 사항을 숨기거나 잘못 알린 경우예요. 보험자가 이미 알았거나 중대한 과실로 몰랐다면 해지할 수 없어요.",
    trap: "계약을 해지해도 고지의무 위반이 사고 발생에 영향을 주지 않았음이 증명되면 그 사고의 보험금은 지급해야 해요.",
    source: "상법 제651조·제655조",
  },
  {
    key: "mk-car-transfer",
    kind: "period",
    subject: "보험계약법",
    title: "상법상 자동차를 산 사람이 보험계약상 권리·의무를 넘겨받으려면?",
    answer: "보험자의 승낙 필요 · 양수인에게서 양수 사실을 통지받은 날부터 10일 이내 승낙·거절 통지가 없으면 승낙 간주",
    easy: "차를 산 사람이 보험사에 산 사실을 알려요. 보험사는 지체 없이 허락할지 답해야 해요.",
    trap: "차를 산 날과 보험사가 통지받은 날을 구별해요. 의무보험은 특별법상 승계 규정을 따로 살펴요.",
    source: "상법 제726조의4 · 제48회 보험계약법 29번, 제49회 29번",
  },

  // ── 돈·비율 ──
  {
    key: "mk-special-benefit",
    kind: "money",
    subject: "보험업법",
    title: "보험모집 시 특별이익 제공 금지에서 금품의 예외 한도는?",
    answer: "최초 1년간 보험료의 100분의 10과 3만원(위험감소 물품은 20만원) 중 적은 금액",
    easy: "처음 1년 보험료의 10%와 3만 원 중 더 작은 금액을 봐요. 보장 위험을 줄이는 물품은 3만 원 대신 20만 원을 넣어 비교해요.",
    trap: "최초 1년 보험료가 50만원이면 10%는 5만원이에요. 일반 금품 한도는 3만원, 보장 위험을 줄이는 물품은 5만원이에요.",
    source: "보험업법 제98조 제1호 · 시행령 제46조 · 제48회 보험업법 18번, 제49회 20번",
  },
  {
    key: "mk-subsidiary",
    kind: "money",
    subject: "보험업법",
    title: "자회사라고 부르는 기준은?",
    answer: "다른 회사의 의결권 있는 발행주식 총수의 15% 초과 소유",
    easy: "보험회사가 의결권 있는 주식 100주 중 16주를 갖고 있다면 15%를 넘어요. 출자지분도 포함해요.",
    trap: "보험업법 제2조 제18호 기준이에요. 정확히 15%라면 초과가 아니에요.",
    source: "보험업법 제2조 제18호 · 제49회 보험업법 1번",
  },
  {
    key: "mk-major-shareholder",
    kind: "who",
    subject: "보험업법",
    title: "대주주 신용공여에 사전 이사회 의결이 필요한 기준은?",
    answer: "단일거래금액이 자기자본의 1천분의 1과 10억원 중 적은 금액 이상이면 미리 재적이사 전원 찬성으로 의결",
    easy: "자기자본이 5천억원이면 그 1천분의 1은 5억원이에요. 10억원보다 작으니 한 번에 5억원 이상을 빌려줄 때 이 기준에 걸려요.",
    trap: "기준 이상 거래는 7일 이내 금융위원회 보고·공시 대상이에요. 분기별 현황 보고·공시는 각 분기 말이 지난 후 1개월 이내예요.",
    source: "보험업법 제111조 제2~4항 · 시행령 제57조 제3·4항 · 제48회 보험업법 22번",
  },
  {
    key: "mk-asset1t",
    kind: "money",
    subject: "보험업법",
    title: "책임준비금 적정성 검증을 받아야 하는 보험회사는?",
    answer: "직전 사업연도 말 재무상태표상 자산총액 1조원 이상 또는 지정된 6개 종목 중 하나 이상 취급",
    easy: "작년 말 자산이 1조원보다 적어도 자동차보험을 취급하면 검증 대상이에요.",
    trap: "생명·연금·자동차·상해·질병·간병보험을 확인해요. 회사 규모와 취급 종목 중 한 조건만 맞아도 돼요.",
    source: "보험업법 제120조의2 · 시행령 제63조의2 · 제48회 보험업법 23번",
  },
  {
    key: "mk-special-account",
    kind: "money",
    subject: "보험업법",
    title: "보험업법 제108조 제1항 제2호의 퇴직보험 등 특별계정에서 차입할 수 있는 한도는?",
    answer: "원칙적으로 차입 금지 · 허용된 방법에 한해 각 특별계정 자산의 10% 범위",
    easy: "따로 관리하는 돈이 1억원이면 정해진 방법으로 최대 1천만원을 빌릴 수 있어요.",
    trap: "은행 당좌차월이나 금융기관에서 만기 1개월 이내로 빌리는 경우 등이에요. 모든 특별계정에 같은 한도를 적용하지 않아요.",
    source: "보험업법 제108조 제1항 제2호 · 시행령 제53조 제2항 · 제49회 보험업법 24번",
  },
  {
    key: "mk-silso-committee",
    kind: "money",
    subject: "보험업법",
    title: "실손전산시스템운영위원회 위원 수와 임기는?",
    answer: "위원장 1명을 포함한 18명 · 임기는 원칙적으로 2년",
    easy: "위원 18명이 자신들 중에서 위원장을 뽑아요. 위원장을 따로 한 명 더 뽑는 게 아니에요.",
    trap: "보건복지부·금융위원회가 지명한 공무원과 금융감독원·전송대행기관이 지명한 임직원은 해당 직에 있는 동안 위원을 맡아요.",
    source: "보험업법 시행령 제48조의4 제2~4항 · 제49회 보험업법 22번",
  },
  {
    key: "mk-vote-ratios",
    kind: "money",
    subject: "보험업법",
    title: "주식회사의 상호회사 전환과 상호회사 창립총회의 결의 요건은?",
    answer: "조직변경은 출석 주주 의결권 3분의 2 이상이면서 발행주식총수 3분의 1 이상 찬성 · 창립총회는 사원 과반수 출석과 그 의결권 4분의 3 이상 찬성",
    easy: "상호회사 사원이 100명이라면 50명만 나온 창립총회에서는 모두 찬성해도 출석 인원이 부족해요.",
    trap: "주주총회의 조직변경 결의는 출석 주주 의결권과 발행주식총수 두 기준을 모두 충족해야 해요.",
    source: "보험업법 제21조·제39조 · 상법 제434조 · 제49회 보험업법 7·10번",
  },
  {
    key: "mk-one-vote",
    kind: "who",
    subject: "보험업법",
    title: "상호회사 사원총회에서 사원 한 사람의 의결권은?",
    answer: "정관에 특별한 규정이 없으면 1인 1의결권",
    easy: "회사의 기본 규칙인 정관에 따로 정한 게 없으면 한 사람이 한 표씩 행사해요.",
    trap: "원칙은 1인 1표지만 정관으로 달리 정할 수 있어요.",
    source: "보험업법 제55조 · 제49회 보험업법 10번",
  },

  // ── 주체·관계 ──
  {
    key: "mk-who-does-what",
    kind: "who",
    subject: "보험업법",
    title: "법 조문상 보험업 허가, 연간·월간 보고서 제출, 손해사정사 시험·등록은 누가 맡나?",
    answer: "금융위원회는 보험업 허가·손해사정사 등록 기관이자 연간·월간 보고서의 법정 제출처 · 금융감독원장은 손해사정사 시험 실시",
    easy: "보험업법에서 누가 시험을 실시하는지, 누구에게 서류를 내는지 나눠서 읽어요.",
    trap: "보험업법 제118조에서 재무제표·사업보고서와 매월 업무보고서의 제출처는 모두 금융위원회예요.",
    source: "보험업법 제4조·제118조·제186조 · 제48·49회 보험업법",
  },
  {
    key: "mk-approval-types",
    kind: "who",
    subject: "보험업법",
    title: "허가·인가·신고·등록, 어디에 붙나?",
    answer: "보험업은 허가 · 해산 결의·합병·보험계약 이전은 인가 · 부수업무는 원칙적으로 신고 · 외국보험회사 국내사무소 설치는 신고 · 설계사·손해사정사는 등록",
    easy: "보험업을 시작할 때는 허가를 받아요. 두 보험회사가 합쳐질 때는 인가를 받아요.",
    trap: "소속 설계사를 등록하는 주체는 보험회사·보험대리점·보험중개사예요. 손해사정사가 되려는 사람은 본인이 등록해요.",
    source: "보험업법 제4조·제11조의2·제12조·제84조·제139조·제186조 · 제48·49회 보험업법 전체",
  },
  {
    key: "mk-inclusive",
    kind: "who",
    subject: "공통",
    title: "이상·이내·미만·초과, 경계 숫자가 들어가나?",
    answer: "이상·이내=그 숫자 포함 · 미만·초과=그 숫자 불포함",
    easy: "\"100명 이상\"이면 100명도 돼요. \"50% 초과\"면 딱 50%는 안 돼요.",
    trap: "자회사 15% 초과, 사원 100명 이상처럼 경계에서 바꿔 내요. 숫자와 같이 방향 단어를 외워요.",
    source: "제48·49회 공통",
  },
  {
    key: "mk-end-types",
    kind: "who",
    subject: "보험계약법",
    title: "해지·해제·취소·무효 관계는?",
    answer: "해지는 장래에 효력 소멸 · 해제는 원칙적으로 소급하여 원상회복 · 취소하면 처음부터 무효로 봄 · 무효는 처음부터 효력 없음",
    easy: "해지는 앞으로 계약을 끝내는 거예요. 해제하면 원칙적으로 서로 받은 것을 돌려줘요.",
    trap: "해제하더라도 제3자의 권리를 해칠 수 없어요. 첫 보험료 미납에 따른 해제와 계속보험료 미납에 따른 해지를 구별해요.",
    source: "민법 제141조·제548조·제550조 · 상법 제650조 · 제49회 손해사정이론 33번 등",
  },
  {
    key: "mk-deemed",
    kind: "who",
    subject: "보험계약법",
    title: "상법상 자동차 양수 통지와 첫 보험료 미납의 간주 규정은?",
    answer: "양수인에게서 양수 사실을 통지받은 날부터 10일 이내 답이 없으면 승낙 간주 · 자기를 위한 보험에서 다른 약정 없이 첫 보험료 미납 시 계약 성립 후 2개월 경과로 해제 간주",
    easy: "차 보험은 보험사가 통지받은 날을, 첫 보험료는 계약이 성립한 날을 기준으로 세요.",
    trap: "특정한 타인을 위한 보험은 그 사람에게도 납부를 요구하는 절차를 거쳐야 해요.",
    source: "상법 제650조·제726조의4 · 제48·49회 보험계약법",
  },
  {
    key: "mk-subrogation-who",
    kind: "who",
    subject: "보험계약법",
    title: "가족이 낸 손해도 보험자가 대위할 수 있나?",
    answer: "계약자나 피보험자와 생계를 같이하는 가족에 대해서는 대위 제한 · 그 가족의 고의는 예외",
    easy: "보험사가 보험금을 주고 나서 대신 손해배상을 요구할 때의 규칙이에요. 함께 생계를 꾸리는 가족이 일부러 낸 손해라면 대위할 수 있어요.",
    trap: "중대한 과실은 고의와 달라요. 피용자나 운전자는 해당 담보에서 피보험자에 해당하는지 따로 살펴요.",
    source: "상법 제682조 제2항 · 제48회 보험계약법 18번",
  },
  {
    key: "mk-continuing-premium",
    kind: "who",
    subject: "보험계약법",
    title: "두 번째 이후 보험료가 밀리면 보험사는 바로 해지할 수 있나?",
    answer: "상당한 기간을 정해 보험계약자에게 납부를 최고하고 그 기간 안에도 미납하면 해지 가능",
    easy: "보험사는 먼저 돈을 낼 시간을 주고 납부를 요구해야 해요. 이렇게 재촉하는 것을 최고라고 해요.",
    trap: "특정한 타인을 위한 보험이라면 그 사람에게도 상당한 기간을 정해 납부를 요구해야 해요.",
    source: "상법 제650조 제2·3항",
  },

  // ── 계산 관계 ──
  {
    key: "mk-duplicate",
    kind: "calc",
    subject: "보험계약법",
    title: "중복보험 보상 관계는? (가액 20억, 금액 16·14·10억)",
    answer: "각 회사는 자기 보험금액 한도에서 연대책임 · 회사끼리 비율은 16:14:10 = 8:7:5",
    easy: "같은 집에 같은 사고를 보장하는 보험을 여럿 들어도 실제 손해보다 더 받을 수는 없어요. 각 회사는 약속한 보험금액까지 책임져요.",
    trap: "계약자가 한 보험사에 대한 권리를 포기해도 나머지 보험사의 권리·의무는 달라지지 않아요.",
    source: "상법 제672조·제673조 · 제48회 보험계약법 15번",
  },
  {
    key: "mk-coinsurance",
    kind: "calc",
    subject: "손해사정이론",
    title: "공동보험조항(요구부보비율 80%) 계산 관계는?",
    answer: "요구액 미달 시 손해액 × 보험금액 ÷ (보험가액 × 80%) · 충족 시 손해액 보상. 모두 보험금액 한도",
    easy: "보험가액 1억원, 요구액 8천만원, 가입금액 4천만원이면 자기부담금 없이 손해액의 절반을 계산하되 4천만원까지만 보상해요.",
    trap: "80%를 보험금액에 곱하거나, 한도를 빼먹게 만들어요. 분모는 \"가액×요구비율\"이에요.",
    source: "제49회 손해사정이론 22번",
  },
  {
    key: "mk-loss-ratio",
    kind: "calc",
    subject: "손해사정이론",
    title: "유형별 사고확률과 사고 시 평균 손해액이 주어질 때 기대손해율 100%의 보험료는?",
    answer: "각 유형의 비중 × 사고확률 × 사고 시 평균 손해액을 계산한 뒤 모든 유형의 값을 더함",
    easy: "사고 때 손해액을 모두 보상하고 한 기간에 사고가 한 번까지 난다고 가정해요. 사고확률이 1%이고 사고 때 평균 100만원을 준다면 평균 지급액은 1만원이에요.",
    trap: "사고가 나지 않을 때의 0원까지 포함해 이미 평균을 냈다면 사고확률을 또 곱하지 않아요.",
    source: "제48회 손해사정이론 26·27번",
  },
  {
    key: "mk-major-disaster",
    kind: "money",
    subject: "손해사정이론",
    title: "중대산업재해 기준 숫자는?",
    answer: "사망 1명 이상 · 같은 사고로 6개월 이상 치료가 필요한 부상자 2명 이상 · 같은 유해요인으로 1년 이내 법정 직업성 질병자 3명 이상",
    easy: "세 기준 중 한 가지라도 해당하는 산업재해를 말해요.",
    trap: "부상은 같은 사고를, 질병은 같은 유해요인과 기간을 확인해요.",
    source: "중대재해처벌법 제2조 제2호 · 제48회 손해사정이론 36번",
  },
  {
    key: "mk-withdrawal90",
    kind: "period",
    subject: "손해사정이론",
    title: "생명보험 표준약관에서 보험기간이 짧아 청약을 철회할 수 없는 기준은?",
    answer: "보험기간 90일 이내인 계약은 청약 철회 불가",
    easy: "보장받는 기간이 딱 90일이어도 해당해요. 철회 가능한 일반금융소비자의 대면 계약은 보험증권을 받은 날부터 15일 이내이면서 청약일부터 30일 이내여야 해요.",
    trap: "90일은 보장받는 기간이에요. 보험기간이 더 길어도 회사가 건강상태 진단을 지원한 계약이나 전문금융소비자가 체결한 계약은 철회할 수 없어요.",
    source: "생명보험 표준약관 제17조 · 제48회 손해사정이론 40번",
  },
  {
    key: "mk-cat-bond",
    kind: "who",
    subject: "손해사정이론",
    title: "대재해채권(cat bond) 관계는?",
    answer: "큰 재해가 나면 원금을 잃을 수 있는 사고연계 채권 · 단기채권만으로 운용하지 않음",
    easy: "지진·태풍 같은 큰 사고가 나면 투자자가 돈을 잃고, 그 돈으로 보험금을 줘요.",
    trap: "\"만기 1년 미만의 단기채권으로만 운용\"이라고 바꿔 냈어요. \"만으로\"가 붙으면 의심하세요.",
    source: "제48회 손해사정이론 19번",
  },
  // ── 2차 숫자·계산 관계 ──
  {
    key: "mk-s2-exam",
    kind: "who",
    subject: "2차 공통",
    title: "신체 2차는 몇 과목, 교시마다 몇 분?",
    answer: "의학이론·책임근재·제3보험·자동차보험 4과목 · 과목당 90분",
    easy: "제49회에는 네 과목을 하루에 봤어요. 약술과 주관식 풀이를 직접 써요.",
    trap: "원칙은 과목별 40점 이상 및 평균 60점 이상이에요. 선발예정인원을 미리 공고하면 각 과목 40점 이상인 응시자 중 총점순으로 선발할 수 있어요.",
    source: "제49회 공고 기준",
  },
  {
    key: "mk-s2-daein1",
    kind: "money",
    subject: "자동차보험",
    title: "대인배상Ⅰ 한도는?",
    answer: "사망 1억5천만원 · 부상 최대 3천만원 · 후유장애 최대 1억5천만원 (피해자 1인당)",
    easy: "책임보험은 법이 정한 한도 안에서 실제 손해를 보상해요. 한도 자체를 받는 게 아니에요.",
    trap: "사망 손해액이 2천만원에 못 미쳐도 최소 2천만원을 보장해요. 대물 의무한도는 사고당 2천만원이에요.",
    source: "자배법 시행령 제3조",
  },
  {
    key: "mk-s2-hyueop85",
    kind: "calc",
    subject: "자동차보험",
    title: "자동차 휴업손해 산식은?",
    answer: "1일 수입감소액 × 휴업일수 × 85/100",
    easy: "다쳐서 못 번 돈의 85%를 보상해요. 수입 감소를 서류로 증명해야 해요.",
    trap: "산재 휴업급여 70%와 섞으면 안 돼요. 자동차는 85%, 산재는 평균임금 70%예요.",
    source: "자동차보험 표준약관 별표 1",
  },
  {
    key: "mk-s2-busang-wijaryo",
    kind: "money",
    subject: "자동차보험",
    title: "부상 위자료 급수별 금액은?",
    answer: "1급 200만원 · 5급 75만원 · 9급 25만원 · 12~14급 15만원",
    easy: "같은 부상 위자료라도 1급과 5급은 금액이 달라요. 12~14급은 모두 같아요.",
    trap: "향후치료비는 상해 1~11급 중 장래 치료 필요성이 객관적으로 인정되는 경우예요. 실제 치료비와 구별해요.",
    source: "자동차보험 표준약관 별표 1",
  },
  {
    key: "mk-s2-ganbyeong",
    kind: "period",
    subject: "자동차보험",
    title: "자동차보험 부상 간병비는 며칠까지 인정되나?",
    answer: "1~2급 60일 · 3~4급 30일 · 5급 15일 한도",
    easy: "증빙한 실제 입원일에 대해 하루 1인 일용근로자 임금이 기준이에요. 같은 사고로 부모 중 한 명이 사망하거나 1~5급 상해를 입은 7세 미만 아동은 별도로 최대 60일을 검토해요.",
    trap: "두 기준이 겹치면 큰 금액만 지급해요. 보험사가 간호·간병통합서비스 비용을 부담하면 간병비를 인정하지 않아요.",
    source: "자동차보험 표준약관 별표 1",
  },
  {
    key: "mk-s2-samang",
    kind: "money",
    subject: "자동차보험",
    title: "사망 위자료·장례비는?",
    answer: "위자료 65세 미만 8,000만원 · 65세 이상 5,000만원 · 장례비 500만원",
    easy: "사망 지급기준의 대표 숫자예요. 상실수익액은 생활비 1/3을 빼고 호프만계수를 곱해요.",
    trap: "후유장애 위자료는 별도로 계산해요. 상실률 50% 이상이면 판정 당시 나이와 가정간호비 대상 여부에 따라 기준액이 달라져요.",
    source: "자동차보험 표준약관 별표 1",
  },
  {
    key: "mk-s2-hoffman240",
    kind: "calc",
    subject: "자동차보험",
    title: "자동차보험 약관상 월 호프만계수 한도와 취업가능연한은?",
    answer: "계수 합계 240 한도 · 취업가능연한 원칙 65세(농어업인 증명 시 70세)",
    easy: "나중에 받을 수입을 지금 한꺼번에 받을 때 이자를 미리 빼요. 호프만은 단리, 라이프니츠는 복리예요.",
    trap: "법원에서도 호프만식을 쓸 수 있어요. 소득이 없는 기간을 빼고 실제 소득이 생기는 기간의 계수에 한도를 적용해요.",
    source: "자동차보험 표준약관 별표 1 · 대법원 2022다211393",
  },
  {
    key: "mk-s2-sanjae-hyueop",
    kind: "money",
    subject: "책임·근재",
    title: "산재 휴업급여는 얼마?",
    answer: "평균임금의 70% · 취업 못한 기간 3일 이내면 지급 안 함",
    easy: "요양으로 일하지 못한 기간에 하루 평균임금의 70%를 줘요.",
    trap: "자동차 휴업손해 85%와 바꿔 내요. 산재 70%, 자동차 85%예요.",
    source: "산업재해보상보험법 제52조",
  },
  {
    key: "mk-s2-yujok",
    kind: "money",
    subject: "책임·근재",
    title: "산재 유족보상일시금과 장례비의 기준은?",
    answer: "평균임금 기준 유족보상일시금 1,300일분 · 장례비 원칙 120일분",
    easy: "사망 당시 연금 수급자격자가 없으면 일시금을 지급해요. 수급자격자가 원하면 일시금의 절반을 받고 연금도 절반씩 받을 수 있어요.",
    trap: "장례비는 고시 상·하한을 적용해요. 부득이하게 유족이 아닌 사람이 장례를 지냈다면 실제 비용과 법정 한도를 살펴요.",
    source: "산업재해보상보험법 제62조·제71조 및 별표 3",
  },
  {
    key: "mk-s2-geunjae-order",
    kind: "calc",
    subject: "책임·근재",
    title: "제3자 개입 없이 산재 가입 사업주와 근로자의 과실이 겹쳤다면 사업주에게 청구할 금액의 계산 순서는?",
    answer: "같은 기간·성질의 손해에서 산재급여를 먼저 공제 → 남은 손해에 과실상계",
    easy: "일실수입 1억 원에서 대응하는 장해급여 5천만 원을 빼요. 근로자 과실이 20%라면 나머지 5천만 원의 80%인 4천만 원이에요.",
    trap: "치료비와 일실수입을 구분해 대응하는 급여만 빼요. 위자료에서는 산재급여를 빼지 않아요.",
    source: "대법원 2025. 6. 26. 선고 2023다297141",
  },
  {
    key: "mk-s2-jaenan",
    kind: "money",
    subject: "책임·근재",
    title: "재난배상책임보험 대인 한도는?",
    answer: "1인당 사망 1억5천만원 (의무보험 대표 숫자)",
    easy: "음식점·숙박업소 등 재난 취약 시설이 의무로 드는 보험이에요.",
    trap: "의무보험은 종류마다 한도가 달라요. 재난·다중이용·가스·체육시설을 표로 비교해 외워요.",
    source: "재난 및 안전관리 기본법",
  },
  {
    key: "mk-s2-janghae180",
    kind: "period",
    subject: "제3보험",
    title: "후유장해 지급률 확정 규칙은?",
    answer: "별도 판정 시기가 없고 180일 내 미확정이면 180일째 의사 진단을 토대로 고정될 상태를 추정",
    easy: "180일째 잠시 아픈 정도보다 앞으로 계속 남을 장해가 얼마나 되는지 살펴요.",
    trap: "장해분류표에 부위별로 따로 정한 판정 시기가 있으면 그 기준을 먼저 적용해요.",
    source: "질병·상해보험 표준약관 장해분류표",
  },
  {
    key: "mk-s2-silson",
    kind: "money",
    subject: "제3보험",
    title: "4세대 실손 자기부담금은?",
    answer: "급여 20% · 비급여 30% · 통원은 최소공제금액과 비교해 큰 쪽",
    easy: "통원 시 급여 최소공제는 의료기관별 1만 또는 2만 원, 일반 비급여는 3만 원이에요. 공제 후 담보별 통원 1회 가입한도도 확인해요.",
    trap: "3대 비급여는 별도 기준을 봐요. 5세대의 급여 통원은 건강보험 본인부담률과 연동돼요.",
    source: "4세대 실손의료보험 약관 · 제49회 제3보험",
  },
  {
    key: "mk-s2-sanghae3",
    kind: "who",
    subject: "제3보험",
    title: "상해의 3요건은?",
    answer: "급격성 · 우연성 · 외래성",
    easy: "갑자기 뜻밖의 외부 사고가 일어나 몸을 다쳤는지 살펴요. 사고와 손상 사이의 인과관계도 필요해요.",
    trap: "상해 요건을 충족하지 못해도 질병보험금이 자동으로 나오지는 않아요. 질병 담보의 지급 조건을 따로 확인해요.",
    source: "질병·상해보험 표준약관",
  },
  {
    key: "mk-s2-cheokchu",
    kind: "money",
    subject: "제3보험",
    title: "척추 운동장해 지급률은?",
    answer: "심한 40% · 뚜렷한 30% · 약간의 10%",
    easy: "장해분류표 척추 칸의 대표 지급률이에요. 기형·신경장해는 별도 칸이에요.",
    trap: "지급률을 합산해도 하나의 상해·질병 후유장해보험금은 가입금액이 한도예요.",
    source: "장해분류표",
  },
  {
    key: "mk-s2-mmt",
    kind: "calc",
    subject: "의학이론",
    title: "도수근력검사(MMT) 등급은?",
    answer: "0~5등급 · 5가 정상, 0은 전혀 못 움직임, 3은 중력만 이김",
    easy: "손으로 저항을 주며 근육 힘을 재요. 주관적이라 근전도 같은 객관적 검사와 함께 봐요.",
    trap: "관절운동범위(ROM) 각도 측정과 구별해요. MMT는 힘, ROM은 각도예요.",
    source: "의학이론·장해평가",
  },
];

export const MUST_KNOW_ITEMS: Item[] = [...baseFacts, ...(extraFacts as Item[])].filter(
  (i) => eligible(i.subject) || (TRACK === "신체" && i.subject === "2차 공통"),
);
const ITEMS = MUST_KNOW_ITEMS;

function shuffleKeys(keys: string[]): string[] {
  const a = [...keys];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = a[i] as string;
    a[i] = a[j] as string;
    a[j] = tmp;
  }
  return a;
}

export function MustKnow({
  onNotice,
  active,
}: {
  onNotice: (msg: string) => void;
  active: boolean;
}) {
  const queryClient = useQueryClient();
  const [kind, setKind] = usePersistentState<Kind | "all">(
    "must:kind",
    "all",
    isOneOf<Kind | "all">("all", "period", "money", "who", "calc"),
  );
  const [hide, setHide] = usePersistentState("must:hide", false, isBoolean);
  const [revealed, setRevealed] = usePersistentState<string[]>(
    "must:revealed",
    [],
    isStringArray,
  );
  const [onlyWeak, setOnlyWeak] = usePersistentState(
    "must:only-weak",
    false,
    isBoolean,
  );
  // 자동 암기: 앞면 질문 → 뒤집어 답 → 다음 항목, 손대지 않고 넘어간다.
  // 새로고침 뒤에는 같은 항목에서 멈춰 있는 상태로 돌아온다.
  const [auto, setAuto] = usePersistentState("must:auto", false, isBoolean);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = usePersistentState<AutoSpeed>(
    "must:speed",
    "normal",
    isOneOf<AutoSpeed>("fast", "normal", "slow"),
  );
  const [repeat, setRepeat] = usePersistentState(
    "must:repeat",
    true,
    isBoolean,
  );
  const [round, setRound] = usePersistentState("must:round", 1, isFiniteNumber);
  const [autoIndex, setAutoIndex] = usePersistentState(
    "must:auto-index",
    0,
    isFiniteNumber,
  );
  const [autoFlipped, setAutoFlipped] = usePersistentState(
    "must:auto-flipped",
    false,
    isBoolean,
  );
  // 랜덤 순서: 고른 분류·상태 범위 안에서 섞어 본다.
  const [orderKeys, setOrderKeys] = usePersistentState<string[] | null>(
    "must:order",
    null,
    isNullableStringArray,
  );

  const progress = useQuery({
    queryKey: ["mustknow"],
    queryFn: () => api.getMustKnowProgress({}),
    staleTime: 30_000,
  });
  const statusByKey = useMemo(() => {
    const m = new Map<string, Status>();
    for (const r of progress.data?.items ?? []) m.set(r.key, r.status);
    return m;
  }, [progress.data]);

  const mark = useMutation({
    mutationFn: (args: { key: string; status: Status }) =>
      api.setStatus({ termKey: args.key, status: args.status }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["mustknow"] }),
    onError: () => onNotice("저장하지 못했어요. 다시 눌러 주세요."),
  });

  const knowCount = ITEMS.filter(
    (i) => statusByKey.get(i.key) === "know",
  ).length;

  const filteredItems = ITEMS.filter((i) => {
    if (kind !== "all" && i.kind !== kind) return false;
    if (onlyWeak && statusByKey.get(i.key) === "know") return false;
    return true;
  });
  const shown = orderKeys
    ? orderKeys
        .map((k) => filteredItems.find((i) => i.key === k))
        .filter((i): i is Item => Boolean(i))
    : filteredItems;

  const shuffleShown = () => {
    setOrderKeys(shuffleKeys(filteredItems.map((i) => i.key)));
    setAutoIndex(0);
    setAutoFlipped(false);
    setRound(1);
  };

  const toggleReveal = (key: string) =>
    setRevealed((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );

  const autoSafeIndex = shown.length
    ? Math.min(autoIndex, shown.length - 1)
    : 0;
  const autoItem = shown[autoSafeIndex];

  const autoNext = () => {
    if (!shown.length) return;
    if (autoSafeIndex + 1 >= shown.length) {
      if (!repeat) {
        setPlaying(false);
        onNotice("자동 암기가 끝났어요. 재생을 누르면 처음부터 다시 봐요.");
        setAutoIndex(0);
        setAutoFlipped(false);
        return;
      }
      setRound((r) => r + 1);
      if (orderKeys) {
        setOrderKeys(shuffleKeys(filteredItems.map((i) => i.key)));
      }
      setAutoIndex(0);
    } else {
      setAutoIndex(autoSafeIndex + 1);
    }
    setAutoFlipped(false);
  };

  const { remainingMs, totalMs } = useAutoTimer({
    enabled: auto && playing && active && Boolean(autoItem),
    phase: autoFlipped ? "back" : "front",
    speed,
    cycleKey: `${autoItem?.key ?? "none"}-${autoSafeIndex}-${round}`,
    onAdvance: () => {
      if (!autoFlipped) setAutoFlipped(true);
      else autoNext();
    },
  });

  const startAuto = () => {
    setAuto(true);
    setPlaying(true);
    setAutoIndex(0);
    setAutoFlipped(false);
    setRound(1);
  };

  const markAuto = (status: Status) => {
    if (!autoItem) return;
    mark.mutate({ key: autoItem.key, status });
    // "아직 못 외운 것만"에서는 외운 항목이 목록에서 빠져 다음 항목이
    // 같은 자리로 들어오므로, 자리를 옮기지 않아야 건너뛰지 않는다.
    if (onlyWeak && status === "know") {
      setAutoFlipped(false);
      return;
    }
    autoNext();
  };

  return (
    <section aria-label="필수 암기 숫자·관계" className="mt-4">
      <div className="rounded-[var(--radius)] bg-[var(--surface)] p-5 shadow-sm">
        <h2 className="text-xl font-black">숫자·관계 필수 암기</h2>
        <p className="mt-3 font-black text-[var(--accent)]">
          외운 항목 {knowCount} / {ITEMS.length}개
        </p>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--border)]">
          <div
            className="h-full rounded-full bg-[var(--mint)] transition-all"
            style={{ width: `${(knowCount / ITEMS.length) * 100}%` }}
          />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={hide}
            onClick={() => {
              setHide((h) => !h);
              setRevealed([]);
            }}
            className={`rounded-2xl py-3 font-black ${
              hide
                ? "bg-[var(--accent)] text-[var(--on-accent)]"
                : "bg-[var(--surface2)] text-[var(--dim)]"
            }`}
          >
            {hide ? "답 가리기 끄기" : "답 가리고 맞히기"}
          </button>
          <button
            type="button"
            aria-pressed={onlyWeak}
            onClick={() => {
              setOnlyWeak((w) => !w);
              setOrderKeys(null);
              setAutoIndex(0);
              setAutoFlipped(false);
            }}
            className={`rounded-2xl py-3 font-black ${
              onlyWeak
                ? "bg-[var(--accent)] text-[var(--on-accent)]"
                : "bg-[var(--surface2)] text-[var(--dim)]"
            }`}
          >
            아직 못 외운 것만
          </button>
        </div>
        <button
          type="button"
          aria-pressed={auto}
          onClick={() => {
            if (auto) {
              setAuto(false);
              setPlaying(false);
            } else {
              startAuto();
            }
          }}
          className={`mt-2 w-full rounded-2xl py-3.5 text-lg font-black ${
            auto
              ? "bg-[var(--surface2)] text-[var(--dim)]"
              : "bg-[var(--accent)] text-[var(--on-accent)]"
          }`}
        >
          {auto
            ? "자동 암기 끄고 목록 보기"
            : "▶ 자동으로 외우기 · 질문 → 답 → 다음"}
        </button>
        {!auto && (
          <p className="mt-2 text-sm text-[var(--dim)]">
            손대지 않아도 앞면 질문을 보여 주고, 뒤집어 답을 보여 주고,
            다음 항목으로 넘어가요. 분류와 “아직 못 외운 것만”을 먼저
            고르면 그 항목만 돌아요.
          </p>
        )}
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={shuffleShown}
            className="rounded-2xl bg-[var(--surface2)] py-3 font-black text-[var(--accent)]"
          >
            🎲 랜덤 순서로 섞기
          </button>
          <button
            type="button"
            onClick={() => {
              setOrderKeys(null);
              setAutoIndex(0);
              setAutoFlipped(false);
            }}
            disabled={!orderKeys}
            className="rounded-2xl bg-[var(--surface2)] py-3 font-black text-[var(--dim)] disabled:opacity-40"
          >
            {orderKeys ? "원래 순서로 보기" : "지금은 원래 순서"}
          </button>
        </div>
        {orderKeys && (
          <p className="mt-2 text-sm font-bold text-[var(--accent)]">
            🎲 랜덤 순서로 보고 있어요. 자동 암기도 이 순서로 돌아요.
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {KINDS.filter((k) => k.id === "all" || ITEMS.some((i) => i.kind === k.id)).map((k) => (
          <button
            key={k.id}
            type="button"
            aria-pressed={kind === k.id}
            onClick={() => {
              setKind(k.id);
              setOrderKeys(null);
              setAutoIndex(0);
              setAutoFlipped(false);
              setRound(1);
            }}
            className={`rounded-full px-3.5 py-1.5 text-sm font-bold shadow-sm ${
              kind === k.id
                ? "bg-[var(--accent)] text-[var(--on-accent)]"
                : "bg-[var(--surface)] text-[var(--dim)]"
            }`}
          >
            {k.label}
            {k.id !== "all" &&
              ` ${ITEMS.filter((i) => i.kind === k.id).length}`}
          </button>
        ))}
      </div>

      {auto && (
        <div className="mt-4">
          <AutoControls
            playing={playing}
            onTogglePlay={() => setPlaying((p) => !p)}
            speed={speed}
            onSpeed={setSpeed}
            repeat={repeat}
            onRepeat={setRepeat}
            phase={autoFlipped ? "back" : "front"}
            remainingMs={remainingMs}
            totalMs={totalMs}
            round={round}
          />
          {!autoItem ? (
            <p className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-8 text-center text-[var(--dim)] shadow-sm">
              이 분류는 다 외웠어요. 다른 분류를 골라 보세요.
            </p>
          ) : (
            <>
              <p className="mt-4 text-sm font-bold text-[var(--dim)]">
                {autoSafeIndex + 1} / {shown.length}개
              </p>
              <div className="flip-scene mt-2 h-[440px] sm:h-[470px]">
                <div
                  className={`flip-inner ${autoFlipped ? "flipped" : ""}`}
                >
                  <button
                    type="button"
                    aria-label={`${autoItem.title} 답 보기`}
                    onClick={() => setAutoFlipped(true)}
                    className="flip-face w-full rounded-[20px] bg-[var(--surface)] p-6 text-left shadow-md"
                    style={{
                      borderTop: "8px solid var(--accent)",
                      backgroundImage:
                        "repeating-linear-gradient(transparent, transparent 35px, var(--border) 36px)",
                    }}
                  >
                    <span className="inline-block rounded-full bg-[var(--surface2)] px-3 py-1 text-xs font-black text-[var(--accent)]">
                      {autoItem.subject}
                    </span>
                    <span className="ml-2 text-xs font-bold text-[var(--dim)]">
                      {autoItem.source}
                    </span>
                    <span className="mt-10 block text-center text-[26px] font-black leading-snug sm:text-3xl">
                      {autoItem.title}
                    </span>
                    <span className="mt-8 block text-center text-sm font-bold text-[var(--dim)]">
                      숫자·관계를 떠올려 보세요. 잠시 뒤 답이 나와요.
                    </span>
                  </button>
                  <div
                    className="flip-face flip-back rounded-[20px] bg-[var(--surface)] p-6 shadow-md"
                    style={{ borderTop: "8px solid var(--accent)" }}
                  >
                    <p className="text-sm font-bold text-[var(--dim)]">
                      {autoItem.title}
                    </p>
                    <p className="mt-3 text-[22px] font-black leading-relaxed text-[var(--accent)]">
                      {autoItem.answer}
                    </p>
                    <p className="mt-3 leading-relaxed">{autoItem.easy}</p>
                    <p
                      className="mt-3 rounded-xl px-4 py-3 leading-relaxed"
                      style={{
                        background:
                          "color-mix(in srgb, var(--coral) 12%, transparent)",
                      }}
                    >
                      <span
                        className="font-black"
                        style={{ color: "var(--coral)" }}
                      >
                        주의할 점 ·{" "}
                      </span>
                      {autoItem.trap}
                    </p>
                    <button
                      type="button"
                      onClick={() => setAutoFlipped(false)}
                      className="mt-4 rounded-full bg-[var(--surface2)] px-4 py-1.5 text-sm font-bold text-[var(--dim)]"
                    >
                      앞면으로
                    </button>
                  </div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => markAuto("learning")}
                  className="rounded-2xl py-3.5 font-black text-[#5c3d00]"
                  style={{ background: "var(--amber)" }}
                >
                  헷갈려요
                </button>
                <button
                  type="button"
                  onClick={() => markAuto("know")}
                  className="rounded-2xl py-3.5 font-black text-white"
                  style={{ background: "var(--mint)" }}
                >
                  외웠어요
                </button>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAutoFlipped(false);
                    setAutoIndex(
                      (autoSafeIndex - 1 + shown.length) % shown.length,
                    );
                  }}
                  className="rounded-2xl bg-[var(--surface)] py-3 font-bold shadow-sm"
                >
                  ← 이전 항목
                </button>
                <button
                  type="button"
                  onClick={autoNext}
                  className="rounded-2xl bg-[var(--surface)] py-3 font-bold shadow-sm"
                >
                  다음 항목 →
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {!auto && (
      <div className="mt-3 grid gap-3">
        {shown.map((item) => {
          const status = statusByKey.get(item.key) ?? "unstudied";
          const isHidden = hide && !revealed.includes(item.key);
          return (
            <article
              key={item.key}
              className="rounded-[var(--radius)] bg-[var(--surface)] p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1 text-xs font-black text-[var(--accent)]">
                  {item.subject}
                </span>
                <span className="text-xs font-bold text-[var(--dim)]">
                  {item.source}
                </span>
                {status === "know" && (
                  <span
                    className="ml-auto text-xs font-black"
                    style={{ color: "var(--mint)" }}
                  >
                    외웠어요 ✓
                  </span>
                )}
                {status === "learning" && (
                  <span
                    className="ml-auto text-xs font-black"
                    style={{ color: "var(--amber)" }}
                  >
                    헷갈려요
                  </span>
                )}
              </div>
              <h3 className="mt-2.5 text-lg font-black leading-snug">
                {item.title}
              </h3>
              <button
                type="button"
                aria-label={
                  isHidden
                    ? `${item.title} 답 보기`
                    : `${item.title} 답`
                }
                onClick={() => hide && toggleReveal(item.key)}
                className="mt-2 block w-full rounded-xl bg-[var(--surface2)] px-4 py-3 text-left"
              >
                <span
                  className={`block text-[17px] font-black leading-relaxed text-[var(--accent)] ${
                    isHidden ? "select-none blur-md" : ""
                  }`}
                  aria-hidden={isHidden}
                >
                  {item.answer}
                </span>
                {isHidden && (
                  <span className="mt-1 block text-sm font-bold text-[var(--dim)]">
                    숫자를 떠올려 보고 눌러서 확인하세요
                  </span>
                )}
              </button>
              {!isHidden && (
                <>
                  <p className="mt-3 leading-relaxed">{item.easy}</p>
                  <p className="mt-2 rounded-xl px-4 py-3 leading-relaxed" style={{ background: "color-mix(in srgb, var(--coral) 12%, transparent)" }}>
                    <span className="font-black" style={{ color: "var(--coral)" }}>
                      주의할 점 ·{" "}
                    </span>
                    {item.trap}
                  </p>
                </>
              )}
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-pressed={status === "learning"}
                  onClick={() => mark.mutate({ key: item.key, status: "learning" })}
                  className={`rounded-xl py-2.5 text-sm font-black ${
                    status === "learning"
                      ? "text-[#5c3d00]"
                      : "bg-[var(--surface2)] text-[var(--dim)]"
                  }`}
                  style={
                    status === "learning"
                      ? { background: "var(--amber)" }
                      : undefined
                  }
                >
                  헷갈려요
                </button>
                <button
                  type="button"
                  aria-pressed={status === "know"}
                  onClick={() => mark.mutate({ key: item.key, status: "know" })}
                  className={`rounded-xl py-2.5 text-sm font-black ${
                    status === "know"
                      ? "text-white"
                      : "bg-[var(--surface2)] text-[var(--dim)]"
                  }`}
                  style={
                    status === "know"
                      ? { background: "var(--mint)" }
                      : undefined
                  }
                >
                  외웠어요
                </button>
              </div>
            </article>
          );
        })}
        {shown.length === 0 && (
          <p className="rounded-[var(--radius)] bg-[var(--surface)] p-8 text-center text-[var(--dim)] shadow-sm">
            이 분류는 다 외웠어요. 다른 분류를 골라 보세요.
          </p>
        )}
      </div>
      )}
    </section>
  );
}
