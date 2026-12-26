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
import {ExamCaution} from "./components/ExamCaution";
import {FactBridge} from "./learn/FactBridge";
import {factText} from "./lib/factBlanks";

type Kind = "period" | "money" | "who" | "calc";
type Status = "know" | "learning" | "unknown" | "unstudied";

interface Item {
  key: string;
  kind: Kind;
  subject: string;
  title: string; // 묻는 것
  answer: string; // 외울 숫자·관계
  easy: string; // 쉬운 풀이
  trap: string; // 정답에 덧붙이는 기억할 점
  source: string; // 기출 출처
  url?: string;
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
    title: "보험업을 시작하려면 자본금이나 기금을 얼마나 내야 할까요?",
    answer: "원칙은 300억 원 이상. 일부 종목만 취급하면 시행령에서 50억 원 이상으로 달리 정할 수 있음",
    easy: "일반 보험회사가 화재보험만 팔려면 100억 원, 자동차보험만 팔려면 200억 원이 필요해요.",
    trap: "통신판매전문은 제9조 제1항 기준의 3분의 2예요. 소액단기전문은 법이 정한 10억 원 이상 범위에서 시행령이 20억 원으로 정했어요.",
    source: "보험업법 제9조 · 시행령 제12조·제13조의2 · 제48회 보험업법 3번",
  },
  {
    key: "mk-plan3",
    kind: "period",
    subject: "보험업법",
    title: "보험업 허가를 신청할 때 사업계획서와 추정재무제표는 몇 년 치를 낼까요?",
    answer: "업무 시작 후 3년간",
    easy: "업무를 시작한 뒤 3년간 할 일을 사업계획서에 적어요. 앞으로 돈이 얼마나 들어오고 나갈지 등도 추정재무제표에 담아요.",
    trap: "보험종목을 추가할 때는 회사의 기본 규칙인 정관을 생략할 수 있어요.",
    source: "보험업법 제5조 · 제48회 보험업법 2번",
  },
  {
    key: "mk-sidebiz7",
    kind: "period",
    subject: "보험업법",
    title: "신고가 필요한 겸영업무와 부수업무는 언제까지 신고할까요?",
    answer: "시작하려는 날의 7일 전까지 금융위원회에 신고",
    easy: "보험과 함께 하는 다른 사업을 겸영업무, 보험에 딸린 일을 부수업무라고 해요. 겸영업무 중 제11조 제1호와 제3호는 미리 신고해요.",
    trap: "다른 회사가 신고해 공고된 부수업무와 같으면 신고를 생략할 수 있어요. 그 업무가 제한·시정명령을 받았다면 신고해야 해요.",
    source: "보험업법 제11조·제11조의2 · 제48회 보험업법 5번",
  },
  {
    key: "mk-foreign30",
    kind: "period",
    subject: "보험업법",
    title: "외국보험회사가 국내사무소를 열면 언제까지 어디에 신고할까요?",
    answer: "설치한 날부터 30일 이내에 금융위원회에 신고",
    easy: "국내사무소를 먼저 열고 그 사실을 금융위원회에 알려요. 이 사무소에서는 보험을 팔 수 없어요.",
    trap: "한 달은 달마다 길이가 달라요. 이 신고 기한은 일수로 정해져 있어요.",
    source: "보험업법 제12조 · 제48회 보험업법 7번",
  },
  {
    key: "mk-notice2w",
    kind: "period",
    subject: "보험업법",
    title: "주식회사인 보험회사가 자본감소나 조직변경을 결의하면 언제까지 공고할까요?",
    answer: "결의한 날부터 2주 이내에 공고",
    easy: "회사가 자본금을 줄이거나 회사 형태를 바꾸기로 정한 날이 결의일이에요. 이날부터 2주 안에 결정 내용을 널리 알려요.",
    trap: "보험계약을 다른 회사에 넘기기로 결의한 때도 2주 안에 공고해요.",
    source: "보험업법 제18조·제22조·제141조 · 제48회 보험업법 8·9번, 제49회 6·38번",
  },
  {
    key: "mk-objection1m",
    kind: "period",
    subject: "보험업법",
    title: "주식회사의 조직변경이나 보험계약 이전에 반대할 수 있는 이의 제기 기간은 얼마일까요?",
    answer: "보험계약자의 이의 제기 기간은 1개월 이상",
    easy: "내 보험계약이 다른 회사로 넘어가는 데 반대한다면 의견을 낼 수 있어요. 회사는 이 시간을 한 달 이상 줘야 해요.",
    trap: "회사가 결정 내용을 알리는 공고 기한은 결의일부터 2주 이내예요.",
    source: "보험업법 제22조·제141조 · 제49회 보험업법 7·38번",
  },
  {
    key: "mk-mutual100",
    kind: "money",
    subject: "보험업법",
    title: "상호회사를 세우려면 사원이 몇 명 이상 필요할까요?",
    answer: "100명 이상",
    easy: "상호회사는 보험에 든 사람들이 주인인 회사예요. 여기서 사원은 회사의 주인인 회원을 말해요.",
    trap: "‘이상’에는 그 숫자도 들어가요. 사원이 딱 100명이어도 인원 조건을 채워요.",
    source: "보험업법 제37조 · 제48회 보험업법 11번",
  },
  {
    key: "mk-designer-ban",
    kind: "period",
    subject: "보험업법",
    title: "보험설계사 등록이 제한되는 결격기간은 언제부터 셀까요? (2026년 12월 기준)",
    answer: "보험업법·금융소비자보호법상 벌금 이상 형은 집행 종료·면제일부터 2년. 등록취소는 원칙적으로 취소 후 2년",
    easy: "형의 집행이 끝난 것으로 보는 경우도 포함해요. 제84조 제2항 제1·2호 사유로 등록이 취소되면 취소에 따른 2년 제한은 없어요.",
    trap: "등록취소가 2회 이상이면 최종 취소처분일부터 3년이에요. 모집 때 받은 보험료·대출금·보험금을 다른 데 쓰면 그때부터 3년이에요.",
    source: "보험업법 제84조 제2항 제3·5·6·10호 · 2027년 3월 9일 결격 대상 법률 확대 예정 · 제48회 보험업법 14번",
  },
  {
    key: "mk-designer-edu",
    kind: "period",
    subject: "보험업법",
    title: "보험설계사는 보수교육을 얼마나 자주, 언제까지 받을까요?",
    answer: "유효한 최초 등록일 기준으로 2년마다 교육. 매 2년이 되는 날부터 6개월 이내에 이수",
    easy: "첫 등록이 계속 유효하다면 등록한 지 2년, 4년, 6년이 될 때마다 교육을 받아요.",
    trap: "2년은 교육을 받는 간격이에요. 6개월은 그때마다 교육을 마칠 수 있는 시간이에요.",
    source: "보험업법 시행령 제29조의2 제1항 · 제49회 보험업법 11번",
  },
  {
    key: "mk-suspension6",
    kind: "period",
    subject: "보험업법",
    title: "보험설계사가 모집 규정을 어기면 업무를 얼마나 오래 정지시킬 수 있을까요?",
    answer: "금융위원회가 6개월 이내 업무정지 또는 등록취소 가능",
    easy: "금융위원회가 업무정지를 택하면 가장 긴 기간은 6개월이에요. 위반했다고 꼭 6개월을 다 쉬어야 하는 건 아니에요.",
    trap: "거짓으로 등록했거나 보험업법에 따른 업무정지 처분을 2회 이상 받으면 금융위원회가 반드시 등록을 취소해요.",
    source: "보험업법 제86조 · 제49회 보험업법 15번",
  },
  {
    key: "mk-articles7",
    kind: "period",
    subject: "보험업법",
    title: "보험회사가 정관을 바꾸면 언제까지 어디에 알려야 할까요?",
    answer: "변경한 날부터 7일 이내에 금융위원회에 알림",
    easy: "정관은 회사가 지켜야 할 기본 규칙이에요. 고친 날부터 일주일 안에 금융위원회에 알려요.",
    trap: "정관은 회사의 규칙이고 상호는 회사 이름이에요. 이름을 바꾼 사실을 보고할 때는 5일 이내예요.",
    source: "보험업법 제126조 · 제48회 보험업법 31번",
  },
  {
    key: "mk-report5",
    kind: "period",
    subject: "보험업법",
    title: "보험회사는 어떤 일이 생기면 5일 안에 금융위원회에 보고할까요?",
    answer: "상호·명칭 변경, 본점 영업 중지·재개, 최대주주 변경, 대주주 보유 주식 수가 정해진 기준 이상 변한 경우 등",
    easy: "회사 이름이나 최대주주가 바뀐 날부터 5일 안에 보고해요. 본점 영업을 멈출 때와 다시 시작할 때도 각각 보고해요.",
    trap: "대주주가 가진 주식 수가 의결권 있는 발행주식 총수의 1% 이상만큼 늘거나 줄어도 보고해요.",
    source: "보험업법 제130조 · 제49회 보험업법 34번",
  },
  {
    key: "mk-books",
    kind: "period",
    subject: "보험업법",
    title: "보험업법 제118조에 따르면 연간·월간 보고서는 어디에 언제까지 낼까요?",
    answer: "모두 금융위원회에 제출. 재무제표·사업보고서는 매년 12월 31일 장부 폐쇄일부터 3개월 이내, 업무보고서는 다음 달 말일까지",
    easy: "한 해의 돈과 사업을 정리한 서류는 연말에 장부를 닫고 석 달 안에 내요. 한 달의 일을 담은 서류는 다음 달 말까지 내요.",
    trap: "4월 업무보고서의 기한은 5월 말일이에요. 법에 적힌 제출처는 금융위원회, 접수를 맡은 사람은 금융감독원장이에요.",
    source: "보험업법 제118조 · 시행령 제61·100조, 별표 8 제26호 · 제48회 보험업법 23번, 제49회 27번",
  },
  {
    key: "mk-adjuster",
    kind: "who",
    subject: "보험업법",
    title: "손해사정사가 되려면 보통 시험과 수습, 등록을 어떤 순서로 할까요?",
    answer: "금융감독원장이 실시하는 시험 합격 → 해당 분야 6개월 실무수습 → 금융위원회 등록",
    easy: "시험에 합격하면 일할 분야에서 6개월 동안 실제 일을 배워요. 이 과정이 실무수습이에요. 그 뒤 금융위원회에 등록해요.",
    trap: "금융위원회가 인정하는 외국 자격이 있거나 정해진 기관에서 해당 분야 손해사정 관련 업무를 2년 이상 했다면 수습이 면제돼요.",
    source: "보험업법 제186조 · 시행규칙 제54조 · 제48회 보험업법 39번",
  },
  {
    key: "mk-terms-cancel",
    kind: "period",
    subject: "보험계약법",
    title: "보험사가 약관을 주지 않거나 중요한 내용을 설명하지 않으면 계약자는 언제까지 취소할 수 있을까요?",
    answer: "계약이 성립한 날부터 3개월 이내",
    easy: "약관은 보험의 약속을 적은 문서예요. 보험사는 계약할 때 약관을 주고 중요한 내용도 설명해야 해요.",
    trap: "취소할 수 있는 3개월은 계약이 성립한 날부터 세요. 위반을 뒤늦게 알아도 기간이 늘어나지 않아요.",
    source: "상법 제638조의3 · 제48회 보험계약법 3번",
  },
  {
    key: "mk-policy-objection",
    kind: "period",
    subject: "보험계약법",
    title: "보험증권 내용에 이의를 제기할 기간을 정한다면 적어도 얼마를 줘야 할까요?",
    answer: "보험증권 교부일부터 1개월 이상",
    easy: "보험증권은 가입한 보험의 내용을 적은 문서예요. 약속과 다르게 적힌 곳을 찾아 알릴 기간을 정한다면 적어도 한 달을 줘야 해요.",
    trap: "이의를 제기할 기간을 따로 약속할 때 적용하는 기준이에요.",
    source: "상법 제641조 · 제49회 보험계약법 12번",
  },
  {
    key: "mk-premium2m",
    kind: "period",
    subject: "보험계약법",
    title: "자기를 위한 보험에서 한꺼번에 낼 보험료나 첫 보험료를 내지 않으면 어떻게 될까요?",
    answer: "다른 약정이 없으면 계약 성립 후 2개월이 지나 해제된 것으로 봄",
    easy: "한 번에 내기로 한 보험료 전부나 나눠 내는 제1회 보험료가 밀렸을 때예요. 두 달은 계약이 성립한 날부터 세요.",
    trap: "특정한 타인을 위한 보험이라면 그 사람에게도 상당한 기간을 주고 납부를 요구한 뒤에야 해제·해지할 수 있어요.",
    source: "상법 제650조 · 제49회 보험계약법 12번",
  },
  {
    key: "mk-payout10",
    kind: "period",
    subject: "보험계약법",
    title: "보험금을 줄 기한을 따로 약속하지 않았다면 언제까지 줘야 할까요?",
    answer: "금액을 정한 날부터 10일 이내 지급",
    easy: "보험사는 사고 소식을 받으면 미루지 말고 줄 돈을 정해야 해요. 그 금액을 정한 날부터 열흘 안에 돈을 줘요.",
    trap: "보험금 지급 기한을 따로 약속했다면 약속한 기간 안에 지급해요.",
    source: "상법 제658조 · 제49회 보험계약법 12번",
  },
  {
    key: "mk-limitation",
    kind: "period",
    subject: "보험계약법",
    title: "보험금·보험료를 청구하거나 보험료를 돌려받을 권리의 소멸시효는 몇 년일까요?",
    answer: "보험금청구권과 보험료·적립금 반환청구권은 3년 · 보험료청구권은 2년",
    easy: "권리를 쓰지 않고 오래 두면 권리가 사라질 수 있어요. 보험사가 보험료를 달라고 할 때는 2년, 가입자가 낸 보험료를 돌려달라고 할 때는 3년이에요.",
    trap: "책임보험에서 피해자가 보험사에 직접 청구하는 권리는 손해배상청구권이에요. 적용할 법과 시효가 시작되는 날을 따로 확인해요.",
    source: "상법 제662조·제724조 · 제48회 보험계약법 37번, 제49회 12번",
  },
  {
    key: "mk-disclosure",
    kind: "period",
    subject: "보험계약법",
    title: "고지의무를 어기면 보험사는 언제까지 계약을 해지할 수 있을까요?",
    answer: "위반 사실을 안 날부터 1개월 이내이면서 계약 체결일부터 3년 이내",
    easy: "계약할 때 계약자나 피보험자가 일부러 또는 큰 잘못으로 중요한 사실을 빼거나 틀리게 말한 경우예요. 보험사가 이미 알았거나 중대한 과실로 몰랐다면 해지할 수 없어요.",
    trap: "고지의무 위반이 사고에 영향을 주지 않았다고 증명되면 계약을 해지해도 그 사고의 보험금은 줘야 해요.",
    source: "상법 제651조·제655조",
  },
  {
    key: "mk-car-transfer",
    kind: "period",
    subject: "보험계약법",
    title: "상법상 차를 산 사람이 자동차보험의 권리와 의무를 넘겨받으려면 무엇이 필요할까요?",
    answer: "보험자의 승낙 필요 · 양수인에게서 양수 사실을 통지받은 날부터 10일 이내 승낙·거절 통지가 없으면 승낙 간주",
    easy: "차를 산 사람을 양수인이라고 해요. 양수인이 차를 샀다고 알리면 보험사는 계약을 넘겨받아도 되는지 지체 없이 답해야 해요.",
    trap: "보험사가 답하지 않은 기간은 양수인의 통지를 받은 날부터 세요. 의무보험에는 승계에 관한 특별법 규정도 있어요.",
    source: "상법 제726조의4 · 제48회 보험계약법 29번, 제49회 29번",
  },

  // ── 돈·비율 ──
  {
    key: "mk-special-benefit",
    kind: "money",
    subject: "보험업법",
    title: "보험을 권할 때 특별이익 제공 금지의 예외로 금품을 얼마까지 줄 수 있을까요?",
    answer: "최초 1년간 보험료의 100분의 10과 3만 원 중 적은 금액. 보장 위험을 줄이는 물품은 3만 원 대신 20만 원과 비교",
    easy: "첫해 보험료가 50만 원이면 10%는 5만 원이에요. 일반 금품은 5만 원과 3만 원 중 작은 3만 원까지예요.",
    trap: "보장 위험을 줄이는 물품도 두 금액 중 작은 쪽을 골라요. 위 예에서는 5만 원과 20만 원 중 5만 원이에요.",
    source: "보험업법 제98조 제1호 · 시행령 제46조 · 제48회 보험업법 18번, 제49회 20번",
  },
  {
    key: "mk-subsidiary",
    kind: "money",
    subject: "보험업법",
    title: "보험업법상 다른 회사의 주식을 얼마나 가져야 그 회사를 자회사라고 할까요?",
    answer: "다른 회사의 의결권 있는 발행주식 총수의 15% 초과 소유",
    easy: "의결권은 회사의 결정에 표를 던질 권리예요. 표를 던질 수 있는 주식 100주 중 16주를 보험회사가 가지면 15%를 넘어요.",
    trap: "주식 수를 셀 때는 의결권이 있는 주식을 기준으로 해요. 출자지분도 포함해요.",
    source: "보험업법 제2조 제18호 · 제49회 보험업법 1번",
  },
  {
    key: "mk-major-shareholder",
    kind: "who",
    subject: "보험업법",
    title: "대주주에게 돈을 빌려주는 등 신용공여를 할 때 언제 미리 이사회 의결을 받아야 할까요?",
    answer: "단일거래금액이 자기자본의 1천분의 1과 10억 원 중 적은 금액 이상이면 미리 재적이사 전원 찬성으로 의결",
    easy: "보험회사의 자기자본이 5천억 원이면 1천분의 1은 5억 원이에요. 10억 원보다 작으니 한 번에 5억 원 이상을 빌려주려면 모든 이사가 미리 찬성해야 해요.",
    trap: "기준 이상 거래는 7일 이내, 분기별 현황은 분기가 끝난 뒤 1개월 이내에 금융위원회에 보고하고 공시해요.",
    source: "보험업법 제111조 제2~4항 · 시행령 제57조 제3·4항 · 제48회 보험업법 22번",
  },
  {
    key: "mk-asset1t",
    kind: "money",
    subject: "보험업법",
    title: "어떤 보험회사가 책임준비금 적정성 검증을 받아야 할까요?",
    answer: "직전 사업연도 말 재무상태표의 자산총액이 1조 원 이상이거나, 지정된 6개 보험종목 중 하나 이상을 취급하는 회사",
    easy: "보험회사는 나중에 줄 보험금 등을 계산해 장부에 적어 둬요. 이 돈을 알맞게 계산했는지 확인하는 게 책임준비금 적정성 검증이에요.",
    trap: "여섯 가지는 생명보험, 연금보험, 자동차보험, 상해보험, 질병보험, 간병보험이에요.",
    source: "보험업법 제120조의2 · 시행령 제63조의2 · 제48회 보험업법 23번",
  },
  {
    key: "mk-special-account",
    kind: "money",
    subject: "보험업법",
    title: "보험업법 제108조 제1항 제2호의 퇴직보험 등 특별계정은 얼마까지 돈을 빌릴 수 있을까요?",
    answer: "원칙적으로 차입 금지 · 허용된 방법에 한해 각 특별계정 자산의 10% 범위",
    easy: "돈을 따로 관리하는 장부가 특별계정이에요. 이 계정에 든 자산이 1억 원이라면 정해진 방법으로만 최대 1천만 원을 빌릴 수 있어요.",
    trap: "허용된 방법에는 은행 당좌차월과 금융기관에서 만기 1개월 이내로 빌리는 방법 등이 있어요.",
    source: "보험업법 제108조 제1항 제2호 · 시행령 제53조 제2항 · 제49회 보험업법 24번",
  },
  {
    key: "mk-silso-committee",
    kind: "money",
    subject: "보험업법",
    title: "실손전산시스템운영위원회는 모두 몇 명이고 임기는 얼마나 될까요?",
    answer: "위원장 1명을 포함한 18명 · 임기는 원칙적으로 2년",
    easy: "위원 18명이 그중 한 명을 위원장으로 뽑아요. 그래서 위원장 1명과 나머지 위원 17명을 합해 18명이에요.",
    trap: "보건복지부·금융위원회가 지명한 공무원과 금융감독원·전송대행기관이 지명한 임직원은 그 직책을 맡는 동안 위원으로 일해요.",
    source: "보험업법 시행령 제48조의4 제2~4항 · 제49회 보험업법 22번",
  },
  {
    key: "mk-vote-ratios",
    kind: "money",
    subject: "보험업법",
    title: "주식회사가 상호회사로 바뀔 때와 상호회사 창립총회에서 각각 얼마나 찬성해야 할까요?",
    answer: "조직변경은 출석 주주 의결권의 3분의 2 이상이면서 발행주식총수의 3분의 1 이상 찬성. 창립총회는 사원 과반수 출석과 그 의결권의 4분의 3 이상 찬성",
    easy: "상호회사 창립총회는 사원의 절반보다 많이 나와야 해요. 사원이 100명이면 최소 51명이 나와야 표를 세 볼 수 있어요.",
    trap: "주식회사의 조직변경은 찬성표를 출석 주주의 의결권과 발행주식총수에 각각 비교해 두 기준을 모두 채워야 해요.",
    source: "보험업법 제21조·제39조 · 상법 제434조 · 제49회 보험업법 7·10번",
  },
  {
    key: "mk-one-vote",
    kind: "who",
    subject: "보험업법",
    title: "상호회사 사원총회에서 사원 한 사람은 몇 표를 행사할까요?",
    answer: "정관에 특별한 규정이 없으면 1인 1의결권",
    easy: "상호회사의 회원을 사원이라고 해요. 기본 규칙인 정관에 특별한 내용이 없으면 사원마다 한 표씩 행사해요.",
    trap: "의결권은 회사의 일을 결정할 때 표를 던지는 권리예요.",
    source: "보험업법 제55조 · 제49회 보험업법 10번",
  },

  // ── 주체·관계 ──
  {
    key: "mk-who-does-what",
    kind: "who",
    subject: "보험업법",
    title: "보험업법상 보험업 허가, 보고서 제출처, 손해사정사 시험과 등록은 어떻게 나뉠까요?",
    answer: "금융위원회는 보험업 허가·손해사정사 등록 기관이자 연간·월간 보고서의 법정 제출처. 금융감독원장은 손해사정사 시험 실시",
    easy: "손해사정사가 되려면 금융감독원장이 실시하는 시험에 합격하고 수습을 거쳐 금융위원회에 등록하는 게 기본이에요.",
    trap: "보험업법 제118조의 제출처를 물으면 금융위원회, 시행령에 따라 접수 업무를 위탁받은 사람을 물으면 금융감독원장이에요.",
    source: "보험업법 제4조·제118조·제186조 · 시행령 제100조, 별표 8 제26호 · 제48·49회 보험업법",
  },
  {
    key: "mk-approval-types",
    kind: "who",
    subject: "보험업법",
    title: "보험업법에서 허가·인가·신고·등록은 각각 언제 필요할까요?",
    answer: "보험업은 허가 · 해산 결의·합병·보험계약 이전은 인가 · 부수업무는 원칙적으로 신고 · 외국보험회사 국내사무소 설치는 신고 · 설계사·손해사정사는 등록",
    easy: "처음 보험업을 시작하려면 허가를 받아요. 이미 있는 두 보험회사가 하나로 합쳐지는 합병에는 인가를 받아요.",
    trap: "보험회사·보험대리점·보험중개사가 소속 설계사를 등록해요. 손해사정사가 되려는 사람은 본인이 등록해요.",
    source: "보험업법 제4조·제11조의2·제12조·제84조·제139조·제186조 · 제48·49회 보험업법 전체",
  },
  {
    key: "mk-inclusive",
    kind: "who",
    subject: "공통",
    title: "이상·이내·미만·초과 중 어느 말이 기준 숫자를 포함할까요?",
    answer: "이상·이내는 기준 포함. 미만·초과는 기준 제외",
    easy: "‘100명 이상’에는 100명이 들어가요. ‘100명 미만’은 99명까지예요. ‘7일 이내’에는 마지막 날인 7일째도 들어가요.",
    trap: "보험업법의 자회사 기준은 의결권 있는 발행주식 총수의 15% 초과예요. 정확히 15%면 기준에 못 미쳐요.",
    source: "제48·49회 공통",
  },
  {
    key: "mk-end-types",
    kind: "who",
    subject: "보험계약법",
    title: "해지·해제·취소·무효는 계약의 효력이 언제부터 없어질까요?",
    answer: "해지는 장래에 효력 소멸 · 해제는 원칙적으로 소급하여 원상회복 · 취소하면 처음부터 무효로 봄 · 무효는 처음부터 효력 없음",
    easy: "해지는 앞으로의 계약을 끝내요. 해제하면 원칙적으로 서로 받은 것을 돌려줘요. 취소하면 처음부터 효력이 없던 것으로 보고, 무효인 계약은 취소하지 않아도 처음부터 효력이 없어요.",
    trap: "해제해도 다른 사람인 제3자의 권리를 해칠 수 없어요. 첫 보험료가 밀리면 해제를, 이후 보험료가 밀리면 해지를 살펴요.",
    source: "민법 제141조·제548조·제550조 · 상법 제650조 · 제49회 손해사정이론 33번 등",
  },
  {
    key: "mk-deemed",
    kind: "who",
    subject: "보험계약법",
    title: "상법상 자동차 양수와 첫 보험료 미납에서 각각 언제 승낙 또는 해제로 간주할까요?",
    answer: "자동차는 양수인의 통지를 받고 10일 이내 답이 없으면 승낙 간주. 자기를 위한 보험에서 다른 약정 없이 첫 보험료를 내지 않으면 계약 성립 후 2개월이 지나 해제 간주",
    easy: "‘간주’는 실제로 답을 하거나 계약을 끝내겠다고 말하지 않아도 법에서 그렇게 처리한다는 뜻이에요.",
    trap: "특정한 타인을 위한 보험에서는 그 사람에게도 상당한 기간을 주고 납부를 요구해야 해요.",
    source: "상법 제650조·제726조의4 · 제48·49회 보험계약법",
  },
  {
    key: "mk-subrogation-who",
    kind: "who",
    subject: "보험계약법",
    title: "같이 생계를 꾸리는 가족이 손해를 냈을 때 보험사가 대신 손해배상을 요구할 수 있을까요?",
    answer: "계약자나 피보험자와 생계를 같이하는 가족에 대해서는 대위 제한 · 그 가족의 고의는 예외",
    easy: "보험금을 준 보험사가 피해자의 권리를 넘겨받아 대신 손해배상을 요구하는 것을 대위라고 해요. 생계를 함께 꾸리는 가족이 일부러 손해를 냈다면 대위할 수 있어요.",
    trap: "근로자나 운전자가 손해를 냈다면 그 보험에서 보장받는 사람인 피보험자에 해당하는지 따로 확인해요.",
    source: "상법 제682조 제2항 · 제48회 보험계약법 18번",
  },
  {
    key: "mk-continuing-premium",
    kind: "who",
    subject: "보험계약법",
    title: "두 번째부터 내는 보험료가 밀리면 보험사는 바로 해지할 수 있을까요?",
    answer: "바로 해지할 수 없음. 보험계약자에게 상당한 기간을 정해 납부를 최고하고 그 안에도 미납하면 해지 가능",
    easy: "두 번째부터 내는 돈은 계속보험료예요. 보험사는 돈을 낼 시간을 충분히 주고 그때까지 내 달라고 알려야 해요. 이를 ‘최고’라고 해요.",
    trap: "특정한 타인을 위한 보험은 그 사람에게도 상당한 기간을 정해 납부를 요구해야 해요.",
    source: "상법 제650조 제2·3항",
  },

  // ── 계산 관계 ──
  {
    key: "mk-duplicate",
    kind: "calc",
    subject: "보험계약법",
    title: "20억 원짜리 집에 같은 사고를 보장하는 보험을 16억·14억·10억 원씩 들었다면 보상은 어떻게 나눌까요?",
    answer: "각 보험사는 자기 보험금액 한도에서 연대책임. 보험사끼리 나누는 비율은 16:14:10 = 8:7:5",
    easy: "집의 가치인 보험가액은 20억 원이고 보험금액의 합은 40억 원이에요. 보상할 손해가 20억 원이면 보험사끼리 최종적으로 8억 원, 7억 원, 5억 원씩 부담해요.",
    trap: "계약자가 한 보험사에 대한 권리를 포기해도 다른 보험사의 권리와 의무는 그대로예요.",
    source: "상법 제672조·제673조 · 제48회 보험계약법 15번",
  },
  {
    key: "mk-coinsurance",
    kind: "calc",
    subject: "손해사정이론",
    title: "공동보험조항에서 요구부보비율이 80%일 때 보험금은 어떻게 계산할까요?",
    answer: "요구액 미달 시 손해액 × 보험금액 ÷ (보험가액 × 80%) · 충족 시 손해액 보상. 모두 보험금액 한도",
    easy: "자기부담금이 없고 물건값인 보험가액이 1억 원이면 필요한 가입금액은 8천만 원이에요. 4천만 원만 가입했다면 필요한 금액의 절반이니 손해액의 절반을 계산해요.",
    trap: "위 예에서 손해액이 1억 원이면 절반은 5천만 원이에요. 가입한 금액이 한도라서 4천만 원까지만 받아요.",
    source: "제49회 손해사정이론 22번",
  },
  {
    key: "mk-loss-ratio",
    kind: "calc",
    subject: "손해사정이론",
    title: "유형별 사고확률과 사고 시 평균 손해액으로 기대손해율 100%의 보험료를 어떻게 구할까요?",
    answer: "각 유형의 비중 × 사고확률 × 사고 시 평균 손해액을 계산한 뒤 모든 유형의 값을 더함",
    easy: "한 기간에 사고가 최대 한 번 나고 손해를 전부 보상한다고 해 봐요. 사고확률이 1%이고 사고 때 평균 100만 원을 준다면 전체 평균 지급액은 1만 원이에요.",
    trap: "기대손해율이 100%라면 예상하는 평균 지급액과 보험료가 같아요.",
    source: "제48회 손해사정이론 26·27번",
  },
  {
    key: "mk-major-disaster",
    kind: "money",
    subject: "손해사정이론",
    title: "어떤 산업재해가 중대산업재해에 해당할까요?",
    answer: "사망 1명 이상 · 같은 사고로 6개월 이상 치료가 필요한 부상자 2명 이상 · 같은 유해요인으로 1년 이내 법정 직업성 질병자 3명 이상",
    easy: "세 가지 중 하나만 맞아도 돼요. 예를 들어 같은 사고로 두 사람이 다쳐 각자 6개월 이상 치료가 필요하면 부상 기준을 채워요.",
    trap: "부상은 같은 사고인지, 직업성 질병은 같은 유해요인으로 1년 안에 생겼는지 확인해요.",
    source: "중대재해처벌법 제2조 제2호 · 제48회 손해사정이론 36번",
  },
  {
    key: "mk-withdrawal90",
    kind: "period",
    subject: "손해사정이론",
    title: "생명보험 표준약관상 보장 기간이 얼마나 짧으면 청약을 철회할 수 없을까요?",
    answer: "보험기간 90일 이내인 계약은 청약 철회 불가",
    easy: "청약 철회는 보험에 가입하겠다는 신청을 거두는 일이에요. 90일은 보장받는 기간이에요. 회사가 건강상태 진단을 지원한 계약이나 전문금융소비자의 계약도 철회할 수 없어요.",
    trap: "철회 가능한 일반금융소비자의 대면 계약은 보험증권을 받은 날부터 15일 이내이면서 청약일부터 30일 이내여야 해요.",
    source: "생명보험 표준약관 제17조 · 제48회 손해사정이론 40번",
  },
  {
    key: "mk-cat-bond",
    kind: "who",
    subject: "손해사정이론",
    title: "대재해채권(cat bond)에 투자하면 언제 원금을 잃을 수 있을까요?",
    answer: "미리 정한 재해 조건을 충족하면 투자 원금의 일부 또는 전부를 잃을 수 있는 사고연계 채권",
    easy: "예를 들어 태풍이 얼마나 강해야 하는지 미리 정해요. 그 조건에 맞는 태풍이 오면 재해에 대응할 돈을 투자 원금에서 꺼내 쓸 수 있어요.",
    trap: "대재해채권에는 여러 해 동안 재해에 대비하도록 만기가 1년 이상인 채권도 있어요.",
    source: "제48회 손해사정이론 19번",
  },
  // ── 2차 숫자·계산 관계 ──
  {
    key: "mk-s2-exam",
    kind: "who",
    subject: "2차 공통",
    title: "제49회 신체 2차 시험은 몇 과목이고, 한 과목에 몇 분이 주어졌을까요?",
    answer: "4과목, 과목마다 90분씩",
    easy: "의학이론, 책임·근재, 제3보험, 자동차보험을 하루에 봤어요. 약술과 주관식 풀이를 직접 적었어요.",
    trap: "합격 기준은 각 과목 40점 이상, 평균 60점 이상이 원칙이에요. 선발 인원을 미리 공고하면 과목마다 40점 이상인 사람 중 총점순으로 뽑을 수 있어요.",
    source: "제49회 공고 기준",
  },
  {
    key: "mk-s2-daein1",
    kind: "money",
    subject: "자동차보험",
    title: "대인배상Ⅰ에서 다치거나 숨진 사람 한 명당 보상 한도는 얼마일까요?",
    answer: "사망 최대 1억 5천만 원 · 부상 최대 3천만 원 · 후유장애 최대 1억 5천만 원",
    easy: "한도는 받을 수 있는 가장 큰 금액이에요. 부상과 후유장애는 등급에 따라 한도가 달라져요.",
    trap: "사망 손해액이 2천만 원보다 작아도 2천만 원을 보장해요. 의무 대물배상은 사고 한 건당 2천만 원이 한도예요.",
    source: "자배법 시행령 제3조",
  },
  {
    key: "mk-s2-hyueop85",
    kind: "calc",
    subject: "자동차보험",
    title: "자동차 사고로 다쳐 일을 쉬었을 때 휴업손해는 어떻게 계산할까요?",
    answer: "하루 수입감소액 × 인정된 휴업일수 × 85% (85/100)",
    easy: "하루에 10만 원씩 이틀간 수입이 줄었다면 20만 원의 85%인 17만 원이에요.",
    trap: "실제로 줄어든 수입을 서류로 증명해야 해요. 산재보험의 휴업급여는 하루 평균임금의 70%가 원칙이에요.",
    source: "자동차보험 표준약관 별표 1",
  },
  {
    key: "mk-s2-busang-wijaryo",
    kind: "money",
    subject: "자동차보험",
    title: "자동차보험에서 부상 1급, 5급, 9급, 12~14급의 위자료는 각각 얼마일까요?",
    answer: "1급 200만 원 · 5급 75만 원 · 9급 25만 원 · 12~14급 15만 원",
    easy: "다쳐서 겪은 고통을 돈으로 보상하는 게 위자료예요. 12급, 13급, 14급은 각각 15만 원이에요.",
    trap: "향후치료비는 위자료와 달라요. 2026년 10월 25일 이후 보장이 시작된 계약에서는 상해 1~11급의 장래 치료에 객관적으로 필요한 금액을 봐요.",
    source: "자동차보험 표준약관 별표 1",
  },
  {
    key: "mk-s2-ganbyeong",
    kind: "period",
    subject: "자동차보험",
    title: "자동차보험에서 부상 등급별 간병비는 입원 며칠까지 인정할까요?",
    answer: "1~2급 최대 60일 · 3~4급 최대 30일 · 5급 최대 15일",
    easy: "실제 입원한 날을 증명하면 하루에 일용근로자 한 명의 임금을 기준으로 해요. 7세 미만 아동은 같은 사고로 부모 중 한 명이 숨지거나 1~5급으로 다쳤다면 최대 60일까지 인정할 수 있어요.",
    trap: "두 기준에 모두 해당하면 더 큰 금액만 줘요. 보험사가 간호·간병통합서비스 비용을 부담하면 간병비는 따로 주지 않아요.",
    source: "자동차보험 표준약관 별표 1",
  },
  {
    key: "mk-s2-samang",
    kind: "money",
    subject: "자동차보험",
    title: "자동차보험에서 사망 위자료와 장례비는 얼마일까요?",
    answer: "사망 위자료는 65세 미만 8천만 원, 65세 이상 5천만 원이에요. 장례비는 500만 원이에요.",
    easy: "사망 당시 나이를 기준으로 본인과 유족의 위자료 총액을 정해요. 사망으로 잃은 수입인 상실수익액은 월 소득에서 생활비 1/3을 빼고 호프만계수를 적용해요.",
    trap: "후유장애 위자료는 따로 계산해요. 노동능력상실률이 50% 이상이면 판정 당시 나이와 가정간호비 대상 여부도 봐요.",
    source: "자동차보험 표준약관 별표 1",
  },
  {
    key: "mk-s2-hoffman240",
    kind: "calc",
    subject: "자동차보험",
    title: "자동차보험에서 월 호프만계수 합계의 한도는 얼마이고, 몇 살까지 일한다고 볼까요?",
    answer: "합계 한도는 240이에요. 통상 65세, 약관상 농어업인임을 증명하면 70세를 봐요. 62세 이상은 별도의 취업가능월수 표도 확인해요.",
    easy: "앞으로 벌 돈을 지금 한꺼번에 받아서 생기는 이자를 미리 빼요. 호프만은 원금에만 이자가 붙는 단리, 라이프니츠는 이자에도 이자가 붙는 복리로 계산해요.",
    trap: "법원도 호프만식을 쓸 수 있어요. 소득이 없는 기간은 빼고 소득이 생기는 기간의 계수에 한도를 적용해요.",
    source: "자동차보험 표준약관 별표 1 · 대법원 2022다211393",
  },
  {
    key: "mk-s2-sanjae-hyueop",
    kind: "money",
    subject: "책임·근재",
    title: "산재로 치료받느라 일을 못 했다면 하루 휴업급여는 얼마일까요?",
    answer: "하루 평균임금의 70%가 원칙이에요. 일하지 못한 기간이 3일 이내면 지급하지 않아요.",
    easy: "2026년, 다른 특례가 없고 요양으로 5일 내내 일하지 못했어요. 하루 100,000원 × 70% = 70,000원. 저소득 특례 비교선인 66,048원보다 커요. 5일분은 350,000원이에요.",
    trap: "산재보험은 평균임금을 봐요. 자동차보험 휴업손해는 실제로 줄어든 수입의 85%를 계산해요.",
    source: "산업재해보상보험법 제52조",
  },
  {
    key: "mk-s2-yujok",
    kind: "money",
    subject: "책임·근재",
    title: "산재로 근로자가 숨지면 유족보상일시금과 장례비는 평균임금 며칠분일까요?",
    answer: "유족보상일시금 1,300일분 · 장례비 원칙 120일분",
    easy: "사망 당시 연금을 받을 자격이 있는 사람이 없으면 일시금으로 줘요. 자격이 있는 사람이 원하면 일시금의 절반과 연금의 절반을 함께 받을 수도 있어요.",
    trap: "장례비는 고시로 정한 최소·최대 금액이 있어요. 부득이하게 유족 외의 사람이 장례를 치르면 실제 비용과 법정 한도를 봐요.",
    source: "산업재해보상보험법 제62조·제71조 및 별표 3",
  },
  {
    key: "mk-s2-geunjae-order",
    kind: "calc",
    subject: "책임·근재",
    title: "산재보험에 가입한 사업주와 근로자 모두에게 잘못이 있고 제3자는 없어요. 사업주에게 청구할 돈은 어떤 순서로 계산할까요?",
    answer: "같은 기간과 같은 종류의 손해에서 산재급여를 먼저 빼요. 남은 금액에서 근로자의 잘못만큼 줄여요(과실상계).",
    easy: "못 벌게 된 수입(일실수입) 1억 원에서 해당 장해급여 5천만 원을 빼요. 근로자 과실이 20%라면 남은 5천만 원의 80%인 4천만 원을 청구해요.",
    trap: "치료비와 일실수입은 각각에 해당하는 급여만 빼요. 위자료에서는 산재급여를 빼지 않아요.",
    source: "대법원 2025. 6. 26. 선고 2023다297141",
  },
  {
    key: "mk-s2-jaenan",
    kind: "money",
    subject: "책임·근재",
    title: "재난배상책임보험에서 사람이 숨지면 한 명당 보상 한도는 얼마일까요?",
    answer: "사망자 한 명당 최대 1억 5천만 원",
    easy: "일정한 음식점이나 숙박업소 등은 화재 같은 재난으로 다른 사람이 입은 피해를 보상하려고 이 보험에 꼭 들어야 해요.",
    trap: "재물 피해는 사고 한 건당 최대 10억 원이에요. 사망은 사람마다, 재물은 사고마다 한도를 적용해요.",
    source: "재난 및 안전관리 기본법 제76조의5 · 시행령 제84조의6 · 자동차손해배상 보장법 시행령 제3조",
    url: "https://www.mois.go.kr/frt/sub/a06/b11/disasterGuarantee/screen.do",
  },
  {
    key: "mk-s2-janghae180",
    kind: "period",
    subject: "제3보험",
    title: "후유장해 지급률이 180일 안에 정해지지 않으면 어떻게 판정할까요?",
    answer: "별도 판정 시기가 없으면 180일째 의사의 진단으로 앞으로 고정될 장해 상태를 추정해요.",
    easy: "상해는 사고가 난 날, 질병은 진단이 확정된 날부터 세요. 치료 뒤에도 어떤 불편이 계속 남을지 판단해요.",
    trap: "장해분류표에서 해당 부위의 판정 시기를 따로 정했다면 그 기준을 먼저 따라요.",
    source: "질병·상해보험 표준약관 보험금 지급 세부규정 및 장해분류표",
  },
  {
    key: "mk-s2-silson",
    kind: "money",
    subject: "제3보험",
    title: "4세대 실손보험에서 내가 부담하는 돈은 어떻게 정할까요?",
    answer: "급여는 20%, 일반 비급여는 30%예요. 통원은 비율로 계산한 돈과 최소공제금액 중 큰 금액을 빼요.",
    easy: "최소공제금액은 통원할 때 적어도 내가 내는 돈이에요. 급여는 병원에 따라 1만 원 또는 2만 원, 일반 비급여는 3만 원이에요. 뺀 뒤에는 담보별 통원 1회 한도도 확인해요.",
    trap: "3대 비급여는 별도 기준을 적용해요. 5세대 급여 통원은 건강보험 본인부담률과 연결돼요.",
    source: "4세대 실손의료보험 약관 · 제49회 제3보험",
  },
  {
    key: "mk-s2-sanghae3",
    kind: "who",
    subject: "제3보험",
    title: "보험에서 상해로 보는 사고의 세 가지 조건은 무엇일까요?",
    answer: "급격성(갑자기) · 우연성(뜻밖에) · 외래성(몸 밖의 원인)",
    easy: "예를 들어 길에서 갑자기 발이 미끄러져 넘어졌어요. 그 사고 때문에 몸을 다쳤다는 연결 고리(인과관계)도 있어야 해요.",
    trap: "질병보험금을 받으려면 가입한 질병 담보의 지급 조건을 따로 충족해야 해요.",
    source: "질병·상해보험 표준약관",
  },
  {
    key: "mk-s2-cheokchu",
    kind: "money",
    subject: "제3보험",
    title: "척추를 움직이기 어려운 정도에 따라 운동장해 지급률은 어떻게 달라질까요?",
    answer: "심한 운동장해 40% · 뚜렷한 운동장해 30% · 약간의 운동장해 10%",
    easy: "장해분류표의 척추(등뼈) 항목에서 운동장해를 찾아요. 뼈 모양이 변한 기형이나 신경장해는 다른 기준으로 봐요.",
    trap: "하나의 상해나 질병으로 생긴 후유장해보험금은 지급률을 더해도 가입금액이 한도예요.",
    source: "장해분류표",
  },
  {
    key: "mk-s2-mmt",
    kind: "calc",
    subject: "의학이론",
    title: "도수근력검사(MMT)에서 0, 3, 5등급은 어떤 상태일까요?",
    answer: "0~5등급으로 나눠요. 0은 근육 수축이 없고, 3은 중력만 이겨 움직이며, 5는 정상 근력이에요.",
    easy: "검사자가 손으로 눌러 보며 근육의 힘을 확인해요. 사람마다 판단이 다를 수 있어 근전도 같은 검사도 함께 봐요.",
    trap: "MMT는 근육의 힘을 재요. 관절운동범위(ROM)는 관절이 움직이는 각도를 재요.",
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
                    aria-label={`${factText(autoItem.title)} 답 보기`}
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
                      {factText(autoItem.title)}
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
                      {factText(autoItem.title)}
                    </p>
                    <p className="mt-3 text-[22px] font-black leading-relaxed text-[var(--accent)]">
                      <span className="block text-sm">정답</span>{factText(autoItem.answer)}
                    </p>
                    <p className="mt-3 leading-relaxed"><strong>쉽게 말하면</strong> {factText(autoItem.easy)}</p>
                    <FactBridge key={'diagram-'+autoItem.key} fact={autoItem} onExpand={()=>setPlaying(false)}/>
                    <ExamCaution key={autoItem.key} itemKey={autoItem.key} tip={autoItem.trap} collapsible onExpand={()=>setPlaying(false)}/>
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
                  style={{ background: "var(--mint)", color: "var(--on-accent)" }}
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
                    style={{ color: "var(--amber-label)" }}
                  >
                    헷갈려요
                  </span>
                )}
              </div>
              <h3 className="mt-2.5 text-lg font-black leading-snug">
                {factText(item.title)}
              </h3>
              <button
                type="button"
                aria-label={
                  isHidden
                    ? `${factText(item.title)} 답 보기`
                    : `${factText(item.title)} 답`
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
                  <span className="block text-sm">정답</span>{factText(item.answer)}
                </span>
                {isHidden && (
                  <span className="mt-1 block text-sm font-bold text-[var(--dim)]">
                    숫자를 떠올려 보고 눌러서 확인하세요
                  </span>
                )}
              </button>
              {!isHidden && (
                <>
                  <p className="mt-3 leading-relaxed"><strong>쉽게 말하면</strong> {factText(item.easy)}</p>
                  <FactBridge fact={item}/>
                  <ExamCaution itemKey={item.key} tip={item.trap} collapsible/>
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
                      ? { background: "var(--mint)", color: "var(--on-accent)" }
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
