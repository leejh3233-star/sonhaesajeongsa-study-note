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

// 필수 암기 — 제48회(2025)·제49회(2026) 기출 240문제를 분석해 뽑은
// 숫자·기간·비율·주체 관계. 숫자가 등장한 문제는 48개(보험업법 28,
// 보험계약법 12, 손해사정이론 8)였고, 대부분 숫자 하나나 주체 하나를
// 살짝 바꿔 틀린 보기를 만드는 방식이었다. 각 항목의 "이렇게 바꿔 내요"는
// 실제 기출 보기에서 확인한 말장난이다.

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

export const MUST_KNOW_ITEMS: Item[] = [
  // ── 기간 숫자 ──
  {
    key: "mk-capital",
    kind: "money",
    subject: "보험업법",
    title: "보험회사 자본금·기금은 얼마 이상?",
    answer: "300억원 이상 · 일부 종목만 하면 50억원 이상 범위에서 대통령령으로 다르게",
    easy: "보험회사를 시작하려면 기본 300억이 있어야 해요. 종목 몇 개만 하는 작은 회사는 50억 이상 범위 안에서 대통령령이 정해요.",
    trap: "100억·200억·500억으로 바꾸거나, 뒤쪽을 \"50억원\"으로 딱 잘라 말하면 틀려요. \"50억원 이상 범위에서 다르게\"가 핵심이에요.",
    source: "제48회 보험업법 3번",
  },
  {
    key: "mk-plan3",
    kind: "period",
    subject: "보험업법",
    title: "허가 신청 때 내는 사업계획서·추정재무제표는 몇 년치?",
    answer: "업무 시작 후 3년간",
    easy: "앞으로 3년 동안 어떻게 장사할지, 돈이 어떻게 될지를 미리 적어 내요.",
    trap: "종목을 추가할 때는 정관은 안 내도 되지만, 3년치 계획서와 추정재무제표는 내야 해요. \"정관도 안 낸다\"와 섞어 내요.",
    source: "제48회 보험업법 2번",
  },
  {
    key: "mk-sidebiz7",
    kind: "period",
    subject: "보험업법",
    title: "겸영·부수업무를 시작하려면 언제 신고?",
    answer: "시작하려는 날의 7일 전까지 금융위원회에 신고",
    easy: "보험 말고 다른 금융 일을 하려면, 시작하기 일주일 전까지 미리 알려야 해요.",
    trap: "\"시작한 날부터 7일 이내\"처럼 방향을 뒤집어 내요. \"7일 전까지\"예요. 또 인가·허가가 따로 필요한 업무는 이 신고 대상이 아니에요.",
    source: "제48회 보험업법 5번",
  },
  {
    key: "mk-foreign30",
    kind: "period",
    subject: "보험업법",
    title: "외국보험회사 국내사무소 설치 신고는?",
    answer: "설치한 날부터 30일 이내에 금융위원회에 신고",
    easy: "외국 보험회사가 한국에 조사용 사무소를 차리면 한 달 안에 신고해요. 이 사무소는 보험을 팔 수 없어요.",
    trap: "\"60일이 지난 후에 신고\"라고 숫자와 방향을 같이 바꿔 냈어요. 30일 이내예요.",
    source: "제48회 보험업법 7번",
  },
  {
    key: "mk-notice2w",
    kind: "period",
    subject: "보험업법",
    title: "자본감소·조직변경 결의 공고는 언제까지?",
    answer: "결의한 날부터 2주 이내에 공고",
    easy: "회사 모양을 바꾸기로 정하면 2주 안에 모두에게 알려야 해요.",
    trap: "49회에서는 \"3주 이내\"로 바꿔 냈어요. 자본감소도, 조직변경도, 계약 이전 공고도 전부 2주예요.",
    source: "제48회 보험업법 8·9번, 제49회 6·38번",
  },
  {
    key: "mk-objection1m",
    kind: "period",
    subject: "보험업법",
    title: "조직변경·계약 이전에 이의 있는 사람은 얼마 동안 말할 수 있나?",
    answer: "1개월 이상의 기간을 정해 이의를 받음",
    easy: "회사 모양이 바뀌거나 내 계약이 다른 회사로 넘어가면, 싫다고 말할 시간을 한 달 이상 줘야 해요.",
    trap: "\"15일 이상\"이나 \"2주 이내로 정한다\"로 줄여서 내요. 이의 기간은 1개월 이상이에요.",
    source: "제49회 보험업법 7·38번",
  },
  {
    key: "mk-mutual100",
    kind: "money",
    subject: "보험업법",
    title: "상호회사는 사원 몇 명 이상으로 만드나?",
    answer: "100명 이상",
    easy: "상호회사는 보험 든 사람들이 주인인 회사라, 처음부터 100명 이상 모여야 해요.",
    trap: "\"50명 이하\"라고 숫자도 방향도 뒤집어 냈어요. 100명 이상이에요.",
    source: "제48회 보험업법 11번",
  },
  {
    key: "mk-designer-ban",
    kind: "period",
    subject: "보험업법",
    title: "보험설계사가 될 수 없는 기간, 숫자 관계는?",
    answer: "벌금형·등록취소 2년 · 등록취소 2회 이상이면 3년 · 보험료 유용 3년",
    easy: "기본은 2년 못 해요. 그런데 취소가 두 번 이상이거나 남의 보험료를 딴 데 썼으면 3년으로 늘어나요.",
    trap: "48회에서는 벌금형 부분을 \"3년\"으로 바꿔 냈어요. 벌금형은 2년, 유용과 2회 취소만 3년이에요.",
    source: "제48회 보험업법 14번",
  },
  {
    key: "mk-designer-edu",
    kind: "period",
    subject: "보험업법",
    title: "보험설계사 보수교육은 언제 받나?",
    answer: "등록한 날 기준 매 2년이 된 날부터 6개월 이내",
    easy: "2년마다, 그날부터 반년 안에 교육을 받아야 해요.",
    trap: "\"매 1년\"이나 \"3개월 이내\"로 바꿔 낼 수 있어요. 2년 주기 + 6개월 이내, 두 숫자를 같이 외워요.",
    source: "제49회 보험업법 11번",
  },
  {
    key: "mk-suspension6",
    kind: "period",
    subject: "보험업법",
    title: "보험설계사 업무정지는 최대 얼마?",
    answer: "6개월 이내의 기간을 정해 정지 또는 등록취소",
    easy: "잘못하면 반년까지 일을 못 하거나, 아예 등록이 취소돼요.",
    trap: "거짓 등록과 업무정지 2회 이상은 \"정지 또는 취소\"가 아니라 취소 쪽 사유예요. 사유를 섞어 내요.",
    source: "제49회 보험업법 15번",
  },
  {
    key: "mk-articles7",
    kind: "period",
    subject: "보험업법",
    title: "정관을 바꾸면 언제까지 알려야 하나?",
    answer: "변경한 날부터 7일 이내에 금융위원회에 알림",
    easy: "회사 규칙책(정관)을 고치면 일주일 안에 알려야 해요.",
    trap: "10일·15일·20일 보기가 같이 나와요. 정관 변경은 7일이에요.",
    source: "제48회 보험업법 31번",
  },
  {
    key: "mk-report5",
    kind: "period",
    subject: "보험업법",
    title: "사유가 생긴 날부터 5일 이내에 보고하는 것은?",
    answer: "상호·명칭 변경, 본점 영업 중지·재개, 최대주주 변경",
    easy: "회사 이름이 바뀌거나, 본점이 문을 닫거나, 제일 큰 주인이 바뀌면 5일 안에 보고해요.",
    trap: "대주주 주식 변동을 \"1,000분의 1 이상\"으로 바꿔 냈어요. 5일 보고 목록 세 가지를 묶어 외워요.",
    source: "제49회 보험업법 34번",
  },
  {
    key: "mk-books",
    kind: "period",
    subject: "보험업법",
    title: "장부 폐쇄와 재무제표 제출, 월 보고서는?",
    answer: "12월 31일 폐쇄 · 폐쇄부터 3개월 이내 금융위원회 제출 · 월 보고서는 다음 달 말일까지 금융감독원",
    easy: "연말에 장부를 닫고, 3개월 안에 성적표를 금융위원회에 내요. 매달 보고서는 다음 달 말일까지 금융감독원에 내요.",
    trap: "제출처를 금융감독원으로 바꾸거나, 월 보고서를 \"다음 달 15일까지\"로 바꿔 냈어요. 연 1회 큰 서류는 위원회, 매달 보고서는 감독원이에요.",
    source: "제48회 보험업법 23번, 제49회 27번",
  },
  {
    key: "mk-adjuster",
    kind: "who",
    subject: "보험업법",
    title: "손해사정사가 되는 순서와 주체는?",
    answer: "금융감독원장 시험 합격 → 6개월 실무수습 → 금융위원회 등록",
    easy: "시험은 금융감독원장이 보고, 반년 실습하고, 등록은 금융위원회에 해요.",
    trap: "보험개발원장과 금융감독원을 바꿔 넣는 게 대표 말장난이에요. 시험=감독원장, 등록=위원회, 수습=6개월이에요.",
    source: "제48회 보험업법 39번",
  },
  {
    key: "mk-terms-cancel",
    kind: "period",
    subject: "보험계약법",
    title: "약관을 안 주고 설명도 안 했으면 언제까지 취소할 수 있나?",
    answer: "계약이 성립한 날부터 3개월 이내",
    easy: "규칙책을 안 받았으면 계약한 날부터 석 달 안에 취소할 수 있어요.",
    trap: "\"위반 사실을 안 날로부터 3개월\"로 시작점을 바꿔 냈어요. 안 날이 아니라 계약 성립일부터예요.",
    source: "제48회 보험계약법 3번",
  },
  {
    key: "mk-policy-objection",
    kind: "period",
    subject: "보험계약법",
    title: "보험증권 내용이 틀렸다고 말할 수 있는 기간 약정은?",
    answer: "증권 교부일부터 1월을 내리지 못함 (1개월 이상으로 정해야 함)",
    easy: "증권 내용이 약속과 다르면 따질 시간을 최소 한 달은 줘야 해요.",
    trap: "기간 숫자들을 더하게 만드는 문제로 나와요. 증권 이의 1월, 보험료 미납 해제 2월, 보험금 지급 10일, 적립금 시효 3년 — 합이 16이었어요.",
    source: "제49회 보험계약법 12번",
  },
  {
    key: "mk-premium2m",
    kind: "period",
    subject: "보험계약법",
    title: "첫 보험료를 안 내면 계약은 어떻게 되나?",
    answer: "계약 성립 후 2월이 지나면 해제된 것으로 봄",
    easy: "계약하고 두 달이 지나도 첫 돈을 안 내면, 처음부터 없었던 계약으로 봐요.",
    trap: "\"해지\"라고 바꿔 내요. 해지가 아니라 해제예요. 49회 이론 문제에서도 이걸 물었어요.",
    source: "제49회 보험계약법 12번, 손해사정이론 33번",
  },
  {
    key: "mk-payout10",
    kind: "period",
    subject: "보험계약법",
    title: "보험금은 언제까지 줘야 하나? (약정 없을 때)",
    answer: "금액을 정한 날부터 10일 이내 지급",
    easy: "사고 신고를 받으면 줄 돈을 빨리 정하고, 정한 날부터 열흘 안에 줘야 해요.",
    trap: "\"사고 통지를 받은 날부터 10일\"로 시작점을 바꿔요. 금액을 정한 날부터 10일이에요.",
    source: "제49회 보험계약법 12번",
  },
  {
    key: "mk-limitation",
    kind: "period",
    subject: "보험계약법",
    title: "보험 관련 청구권 소멸시효 관계는?",
    answer: "보험금청구권·직접청구권·보험료적립금 반환 3년 · 보험료청구권 2년",
    easy: "내가 받을 돈은 3년 안에 달라고 해야 해요. 회사가 보험료를 달라고 할 수 있는 건 2년이에요.",
    trap: "직접청구권을 \"2년\"으로 바꿔 냈어요. 받는 쪽은 전부 3년, 내는 쪽(보험료)만 2년이에요.",
    source: "제48회 보험계약법 37번, 제49회 12번",
  },
  {
    key: "mk-disclosure",
    kind: "period",
    subject: "보험계약법",
    title: "고지의무를 어기면 회사는 언제까지 해지할 수 있나?",
    answer: "안 날부터 1개월 이내 · 계약 체결일부터 3년 이내",
    easy: "중요한 사실을 숨긴 걸 알면 한 달 안에, 그래도 계약한 지 3년이 지나면 해지 못 해요.",
    trap: "두 숫자를 서로 바꿔 \"안 날부터 3년, 체결일부터 1개월\"처럼 내요. 안 날=1개월, 체결일=3년이에요.",
    source: "상법 기본 숫자 (고지의무)",
  },
  {
    key: "mk-car-transfer",
    kind: "period",
    subject: "보험계약법",
    title: "자동차를 팔면 보험은 자동으로 넘어가나?",
    answer: "양수인이 승낙을 받아야 승계 · 통지받고 10일 안에 답 없으면 승낙한 것으로 봄",
    easy: "차 보험은 산 사람이 회사 허락을 받아야 넘어가요. 회사가 열흘 동안 답이 없으면 허락한 걸로 봐요.",
    trap: "\"승낙 여부와 무관하게 승계\"라고 일반 보험목적 양도 규칙과 섞어 냈어요. 자동차는 승낙이 필요해요.",
    source: "제48회 보험계약법 29번, 제49회 29번",
  },

  // ── 돈·비율 ──
  {
    key: "mk-special-benefit",
    kind: "money",
    subject: "보험업법",
    title: "특별이익 제공 금지의 예외 금액은?",
    answer: "최초 1년간 보험료의 100분의 10과 3만원(위험감소 물품은 20만원) 중 적은 금액",
    easy: "보험 팔면서 주는 선물은 첫 1년 보험료의 10%와 3만원 중 적은 쪽까지만 돼요. 안전 물품이면 20만원까지예요.",
    trap: "49회에서는 100분의 3, 10만원으로 바꿔 냈어요. 10% · 3만원 · 물품 20만원 세 숫자를 묶어 외워요.",
    source: "제48회 보험업법 18번, 제49회 20번",
  },
  {
    key: "mk-subsidiary",
    kind: "money",
    subject: "보험업법",
    title: "자회사라고 부르는 기준은?",
    answer: "의결권 있는 주식 총수의 100분의 50을 초과해 소유",
    easy: "다른 회사 주식의 절반 넘게 가지면 그 회사는 자회사예요.",
    trap: "\"100분의 10을 초과\"로 바꿔 냈어요. 10%는 대주주 쪽 숫자고, 자회사는 50% 초과예요.",
    source: "제49회 보험업법 1번",
  },
  {
    key: "mk-major-shareholder",
    kind: "who",
    subject: "보험업법",
    title: "대주주에게 신용공여할 때 이사회 의결은?",
    answer: "미리 이사회 의결, 재적이사 전원의 찬성 · 분기별로 금융위원회 보고·공시",
    easy: "큰 주인에게 돈을 빌려주는 건 이사 전원이 찬성해야 하고, 석 달마다 보고하고 공개해요.",
    trap: "\"재적이사 3분의 2 이상 찬성\"으로 바꿔 냈어요. 대주주 거래는 전원 찬성이에요.",
    source: "제48회 보험업법 22번",
  },
  {
    key: "mk-asset1t",
    kind: "money",
    subject: "보험업법",
    title: "책임준비금 검증을 받아야 하는 회사 크기는?",
    answer: "직전 사업연도 말 자산총액 1조원 이상",
    easy: "자산이 1조원이 넘는 큰 회사는 준비금이 맞는지 밖의 전문가에게 검증받아야 해요.",
    trap: "\"1,000억원 이상\"처럼 자릿수를 바꿔 낼 수 있어요. 1조원이에요.",
    source: "제48회 보험업법 23번",
  },
  {
    key: "mk-special-account",
    kind: "money",
    subject: "보험업법",
    title: "특별계정(퇴직보험) 차입 한도는?",
    answer: "각 특별계정 자산의 100분의 10 범위에서 당좌차월 등 가능",
    easy: "퇴직보험 특별계정은 원칙적으로 빚을 못 지지만, 자산의 10%까지는 짧게 빌릴 수 있어요.",
    trap: "\"100분의 20\"으로 바꿔 냈어요. 특별계정 차입은 10%예요.",
    source: "제49회 보험업법 24번",
  },
  {
    key: "mk-silso-committee",
    kind: "money",
    subject: "보험업법",
    title: "실손전산시스템운영위원회 위원은 몇 명?",
    answer: "위원장 포함 18명 · 임기 2년",
    easy: "실손보험 청구 전산화를 정하는 회의체는 18명이에요.",
    trap: "\"10명 이내\"로 바꿔 냈어요. 18명으로 딱 정해져 있어요.",
    source: "제49회 보험업법 22번",
  },
  {
    key: "mk-vote-ratios",
    kind: "money",
    subject: "보험업법",
    title: "조직변경 결의와 창립총회 결의 비율은?",
    answer: "조직변경: 출석 의결권 3분의 2 + 발행주식 3분의 1 · 창립총회: 사원 과반수 출석 + 의결권 4분의 3 찬성",
    easy: "회사 모양을 바꾸는 건 아주 중요한 일이라 찬성 기준이 높아요. 상호회사 창립총회는 4분의 3 찬성이에요.",
    trap: "3분의 2와 4분의 3을 서로 바꿔 내요. 조직변경=3분의 2, 창립총회=4분의 3이에요.",
    source: "제49회 보험업법 7·10번",
  },
  {
    key: "mk-one-vote",
    kind: "who",
    subject: "보험업법",
    title: "상호회사 사원의 의결권은?",
    answer: "1인이 1의결권 (주식 수와 무관)",
    easy: "상호회사는 보험 든 사람이 주인이에요. 돈을 많이 냈어도 한 사람 한 표예요.",
    trap: "주식회사처럼 \"낸 돈에 비례\"라고 바꿔 내요. 상호회사는 1인 1표예요.",
    source: "제49회 보험업법 10번",
  },

  // ── 주체·관계 ──
  {
    key: "mk-who-does-what",
    kind: "who",
    subject: "보험업법",
    title: "금융위원회 vs 금융감독원 vs 보험개발원, 누가 뭘 하나?",
    answer: "위원회=허가·인가·등록·제재 · 감독원=시험 실시·월 보고서·검사 · 개발원=요율산출기관",
    easy: "결정하고 허락하는 건 금융위원회, 시험 보고 검사하는 건 금융감독원, 보험료 계산 자료를 만드는 건 보험개발원이에요. 기출 240문제 중 금융위원회가 48문제에 나왔어요.",
    trap: "주체를 서로 바꿔 넣는 게 가장 흔한 말장난이에요. 문장에서 \"누가\"를 먼저 동그라미 치세요.",
    source: "제48·49회 전체 분석",
  },
  {
    key: "mk-approval-types",
    kind: "who",
    subject: "보험업법",
    title: "허가·인가·신고·등록, 어디에 붙나?",
    answer: "보험업 시작=허가 · 해산·합병·계약이전=인가 · 부수업무·국내사무소=신고 · 설계사·손해사정사=등록",
    easy: "사업을 시작하는 건 허가, 회사 운명을 바꾸는 건 인가, 가벼운 건 신고, 사람은 등록이에요.",
    trap: "해산 결의를 \"신고\"라고 하거나 부수업무를 \"인가\"라고 바꿔 내요. 단어 쌍으로 외워요.",
    source: "제48·49회 보험업법 전체",
  },
  {
    key: "mk-inclusive",
    kind: "who",
    subject: "공통",
    title: "이상·이내·미만·초과, 경계 숫자가 들어가나?",
    answer: "이상·이내=그 숫자 포함 · 미만·초과=그 숫자 불포함",
    easy: "\"100명 이상\"이면 100명도 돼요. \"50% 초과\"면 딱 50%는 안 돼요.",
    trap: "자회사 50% 초과, 사원 100명 이상처럼 경계에서 바꿔 내요. 숫자와 같이 방향 단어를 외워요.",
    source: "제48·49회 전체 (이상 17문제·초과 19문제 등장)",
  },
  {
    key: "mk-end-types",
    kind: "who",
    subject: "보험계약법",
    title: "해지·해제·취소·무효 관계는?",
    answer: "해지=앞으로 끝냄 · 해제=처음부터 없었던 일 · 취소=취소하면 처음부터 무효 · 무효=처음부터 효력 없음",
    easy: "해지는 오늘부터 그만, 해제는 없던 일로, 무효는 처음부터 안 된 거예요.",
    trap: "첫 보험료 미납은 해제인데 해지라고 바꿔 냈어요. \"처음부터\"가 붙으면 해제·무효 쪽이에요.",
    source: "제49회 손해사정이론 33번 등",
  },
  {
    key: "mk-deemed",
    kind: "who",
    subject: "보험계약법",
    title: "\"~한 것으로 본다\" 간주 관계 두 가지는?",
    answer: "자동차 양도 통지 후 10일 무답변=승낙 간주 · 첫 보험료 2월 미납=해제 간주",
    easy: "답이 없거나 돈을 안 내면, 법이 알아서 그렇게 정한 걸로 봐요.",
    trap: "숫자를 서로 바꿔 \"2월 무답변 승낙, 10일 미납 해제\"처럼 내요. 자동차=10일, 보험료=2월이에요.",
    source: "제48·49회 보험계약법",
  },
  {
    key: "mk-subrogation-who",
    kind: "who",
    subject: "보험계약법",
    title: "보험회사가 구상(대위)할 수 없는 사람은?",
    answer: "피보험자의 피용자·승낙피보험자·생계를 같이 하는 가족 등은 제3자가 아님",
    easy: "보험회사가 돈을 주고 잘못한 사람에게 받아올 때, 내 식구나 내 허락받고 운전한 사람에게는 못 받아요.",
    trap: "건물 임차인처럼 남인 사람을 섞어 \"몇 명인가\"로 물어요. 식구·피용자·승낙받은 사람은 빼고 세세요.",
    source: "제48회 보험계약법 18번",
  },
  {
    key: "mk-continuing-premium",
    kind: "who",
    subject: "보험계약법",
    title: "계속보험료를 안 내서 해지되면, 이미 준 보험금은?",
    answer: "연체 전에 생긴 사고로 준 보험금은 돌려달라고 할 수 없음",
    easy: "돈을 안 내기 전에 난 사고는 이미 지켜준 거라, 준 돈을 도로 뺏을 수 없어요.",
    trap: "\"보험금 반환을 청구할 수 있다\"로 뒤집어 내요. 연체 전 사고는 반환 불가예요.",
    source: "제48회 보험계약법 10번",
  },

  // ── 계산 관계 ──
  {
    key: "mk-duplicate",
    kind: "calc",
    subject: "보험계약법",
    title: "중복보험 보상 관계는? (가액 20억, 금액 16·14·10억)",
    answer: "각 회사는 자기 보험금액 한도에서 연대책임 · 회사끼리 비율은 16:14:10 = 8:7:5",
    easy: "집값보다 보험을 많이 들어도 집값까지만 받아요. 회사는 각자 약속한 금액까지 책임지고, 회사끼리는 금액 비율로 나눠요.",
    trap: "한 회사 권리를 포기하면 나머지가 더 내는 것처럼 바꿔 냈어요. 포기해도 다른 회사 책임은 안 늘어나요.",
    source: "제48회 보험계약법 15번",
  },
  {
    key: "mk-coinsurance",
    kind: "calc",
    subject: "손해사정이론",
    title: "공동보험조항(요구부보비율 80%) 계산 관계는?",
    answer: "지급보험금 = 손해액 × 보험금액 ÷ (보험가액×80%), 단 보험금액이 한도",
    easy: "집값의 80%까지는 보험을 들라고 정해 놓고, 적게 들었으면 그 비율만큼만 줘요.",
    trap: "80%를 보험금액에 곱하거나, 한도를 빼먹게 만들어요. 분모는 \"가액×요구비율\"이에요.",
    source: "제49회 손해사정이론 22번",
  },
  {
    key: "mk-loss-ratio",
    kind: "calc",
    subject: "손해사정이론",
    title: "손해율 100%가 되는 보험료 관계는?",
    answer: "보험료 = 사고확률 × 손해액의 기대값 (유형별 비중으로 가중평균)",
    easy: "받는 돈과 주는 돈이 같아지는 보험료는, 사고 날 확률에 손해액을 곱한 평균값이에요.",
    trap: "유형 비중(40%·60%)을 빼먹거나 확률을 단순평균하게 만들어요. 비중을 꼭 곱하세요.",
    source: "제48회 손해사정이론 26·27번",
  },
  {
    key: "mk-major-disaster",
    kind: "money",
    subject: "손해사정이론",
    title: "중대산업재해 기준 숫자는?",
    answer: "사망 1명 이상 · 6개월 이상 치료 부상 2명 이상 (같은 사고)",
    easy: "한 명이라도 죽거나, 반년 넘게 치료할 만큼 다친 사람이 같은 사고로 두 명 이상이면 중대재해예요.",
    trap: "\"사망 2명, 부상 10명\"처럼 키워서 냈어요. 사망 1, 부상 2예요.",
    source: "제48회 손해사정이론 36번",
  },
  {
    key: "mk-withdrawal90",
    kind: "period",
    subject: "손해사정이론",
    title: "청약 철회가 제한되는 보험기간은?",
    answer: "보험기간 90일 이하인 계약은 철회 제한 사유",
    easy: "아주 짧은 보험은 청약을 물릴 수 없어요. 기준은 90일이에요.",
    trap: "\"보험기간 180일\"을 제한 사유처럼 넣었어요. 180일은 제한이 아니에요.",
    source: "제48회 손해사정이론 40번",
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
    answer: "4과목(의학이론·책임근재·제3보험·자동차보험) · 교시마다 90분 논문형",
    easy: "하루에 네 과목을 모두 봐요. 객관식이 아니라 답을 직접 쓰는 논문형이에요.",
    trap: "평균 60점만 넘으면 붙는 게 아니에요. 매 과목 40점 이상인 사람 중 총득점 순으로 선발예정인원(신체 340명) 안에서 뽑아요.",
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
    easy: "상해급수별 정액이에요. 급수가 낮을수록(가벼울수록) 금액이 작아져요.",
    trap: "12~14급은 향후치료비 대상이 아니에요(1~11급만). 간병비는 1~5급만 인정돼요.",
    source: "자동차보험 표준약관 별표 1",
  },
  {
    key: "mk-s2-ganbyeong",
    kind: "period",
    subject: "자동차보험",
    title: "간병비 인정일수는?",
    answer: "1~2급 60일 · 3~4급 30일 · 5급 15일 한도",
    easy: "상해 1~5급에만 간병비를 인정하고, 1일 1인 일용근로자 임금을 기준으로 해요.",
    trap: "6급 이하 부상에는 간병비가 없어요. 급수와 일수를 바꿔 내기 쉬워요.",
    source: "자동차보험 표준약관 별표 1",
  },
  {
    key: "mk-s2-samang",
    kind: "money",
    subject: "자동차보험",
    title: "사망 위자료·장례비는?",
    answer: "위자료 65세 미만 8,000만원 · 65세 이상 5,000만원 · 장례비 500만원",
    easy: "사망 지급기준의 대표 숫자예요. 상실수익액은 생활비 1/3을 빼고 호프만계수를 곱해요.",
    trap: "후유장애 위자료 기준(4,500만원 × 상실률 × 85%)과 섞으면 안 돼요.",
    source: "자동차보험 표준약관 별표 1",
  },
  {
    key: "mk-s2-hoffman240",
    kind: "calc",
    subject: "자동차보험",
    title: "호프만계수 합계 한도와 취업가능연한은?",
    answer: "계수 합계 240 한도 · 취업가능연한 원칙 65세(농어업인 증명 시 70세)",
    easy: "앞으로 받을 돈을 지금 받으니 중간이자를 빼는 단리 방식이에요.",
    trap: "법원 실무의 라이프니츠(복리)와 구별해요. 약관 지급기준은 호프만식이에요.",
    source: "자동차보험 표준약관 별표 1",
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
    title: "산재 유족일시금·장례비는?",
    answer: "유족일시금 평균임금 1,300일분 · 장례비 평균임금 120일분",
    easy: "업무상 사망 시 유족에게 주는 대표 숫자예요. 장해 1급 일시금은 1,474일분이에요.",
    trap: "유족급여는 연금이 원칙이고, 일시금은 연금 수급자격자가 없을 때예요.",
    source: "산업재해보상보험법",
  },
  {
    key: "mk-s2-geunjae-order",
    kind: "calc",
    subject: "책임·근재",
    title: "근재 사용자배상 계산 순서는?",
    answer: "민사 손해액에 과실상계 먼저 → 산재급여 공제 나중 · 위자료는 공제 안 함",
    easy: "순서를 바꾸면 금액이 달라지는 계산 문제의 핵심 함정이에요.",
    trap: "위자료에서 산재급여를 빼면 틀려요. 산재는 재산 손해 보상이라 위자료와 상계하지 않아요.",
    source: "근재보험 실무·판례",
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
    answer: "180일 안에 확정 안 되면 180일이 되는 날의 의사 진단으로 판정",
    easy: "치료가 길어져도 180일째 상태로 지급률을 정해요. 한시장해 5년 이상이면 지급률의 20%예요.",
    trap: "신경계 12개월, 정신행동 18개월 판정 시기와 섞으면 안 돼요.",
    source: "질병·상해보험 표준약관 장해분류표",
  },
  {
    key: "mk-s2-silson",
    kind: "money",
    subject: "제3보험",
    title: "4세대 실손 자기부담금은?",
    answer: "급여 20% · 비급여 30% · 통원은 최소공제금액과 비교해 큰 쪽",
    easy: "통원 최소공제는 급여 1만~2만원, 비급여 3만원이 기준이에요.",
    trap: "가입 세대가 다르면 비율이 달라요. 증권 가입일과 약관을 먼저 확인해요.",
    source: "실손의료보험 표준약관",
  },
  {
    key: "mk-s2-sanghae3",
    kind: "who",
    subject: "제3보험",
    title: "상해의 3요건은?",
    answer: "급격성 · 우연성 · 외래성",
    easy: "급격하고도 우연한 외래의 사고로 입은 신체 손상이 상해예요. 하나라도 빠지면 질병 쪽으로 봐요.",
    trap: "뇌졸중·심근경색은 몸 안 원인이 많아 상해가 아니라 질병 담보 문제예요.",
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
        <p className="mt-2 leading-relaxed text-[var(--dim)]">
          제48회·제49회 기출 240문제를 분석했어요. 숫자가 나온 문제는
          48개였고, 보험업법이 28개로 제일 많았어요. 대부분 숫자 하나,
          주체 하나, 방향(이상·이내) 하나를 살짝 바꿔 틀린 보기를
          만들었어요. 아래 {ITEMS.length}개만 확실히 외우면 그 말장난이
          보여요.
        </p>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          {[
            ["보험업법", "80문제 중 28"],
            ["보험계약법", "80문제 중 12"],
            ["손해사정이론", "80문제 중 8"],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl bg-[var(--surface2)] px-2 py-3"
            >
              <p className="text-xs font-bold text-[var(--dim)]">{label}</p>
              <p className="mt-0.5 font-black">{value}</p>
              <p className="text-xs text-[var(--dim)]">숫자 출제</p>
            </div>
          ))}
        </div>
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
        {KINDS.map((k) => (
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
                        이렇게 바꿔 내요 ·{" "}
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
                      이렇게 바꿔 내요 ·{" "}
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
