import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FIELDS } from "./fields";
import { api } from "./api";

import { useJobs } from "./jobs";
import type { StudyTab } from "./jobs";
import {
  isFiniteNumber,
  isOneOf,
  isString,
  usePersistentState,
} from "./persist";
import { splitModelAnswer } from "./lib/text";

// 신체손해사정사 2차 — 하루 4과목, 교시마다 90분 논문형(약술형·주관식
// 풀이형). 매 과목 40점 이상인 사람 중 총득점 순으로 선발예정인원
// (신체 340명) 안에서 합격자를 정하므로, 한 과목도 버리지 않고 네 과목
// 합계를 올리는 공부가 핵심이다. 이 화면은 과목별 핵심 목차(쟁점)와
// 계산 연습, 약술 쓰기+AI 첨삭을 한곳에 모았다. 용어는 카드·퀴즈·게임에도
// 같은 과목으로 들어가 있다.

export type SecondSubject = "의학이론" | "책임·근재" | "제3보험" | "자동차보험";

export interface SecondTerm {
  key: string;
  term: string;
  subject: string;
  status: "know" | "learning" | "unknown" | "unstudied";
}

// 첨삭 결과 글자 크기 — 보통 / 크게 / 아주 크게 3단계, 기록에 저장된다
type EssayFontSize = "normal" | "large" | "xlarge";
const ESSAY_FONT_CLASS: Record<EssayFontSize, string> = {
  normal: "text-[15px] leading-[1.9]",
  large: "text-[18px] leading-[2]",
  xlarge: "text-[21px] leading-[2.1]",
};
const ESSAY_FONT_LABEL: Record<EssayFontSize, string> = {
  normal: "보통",
  large: "크게",
  xlarge: "아주 크게",
};

const SUBJECT_META: {
  id: SecondSubject;
  label: string;
  full: string;
  time: string;
  color: string;
  bone: string;
}[] = [
  {
    id: "의학이론",
    label: "의학이론",
    full: "의학이론",
    time: "1교시 10:00~11:30",
    color: "#e03131",
    bone: "골절·신경·내과 질환의 정의와 장해평가(ROM·MMT·맥브라이드·AMA)가 뼈대예요. 비전공자가 가장 과락을 걱정하는 과목이라 용어부터 확실히 잡아야 해요.",
  },
  {
    id: "책임·근재",
    label: "책임·근재",
    full: "책임·근로자재해보상보험의 이론과 실무",
    time: "2교시 11:50~13:20",
    color: "#7c3aed",
    bone: "민법 배상책임(750·756·758조)과 산재·근재 계산(과실상계 선적용, 위자료 비공제)이 뼈대예요. 계산 순서를 몸에 익히는 게 점수예요.",
  },
  {
    id: "제3보험",
    label: "제3보험",
    full: "제3보험의 이론과 실무",
    time: "3교시 14:20~15:50",
    color: "#0b7285",
    bone: "상해 3요건, 질병·실손, 장해분류표 지급률 계산이 뼈대예요. 표준약관 정의 조항과 지급·면책 조항을 원문으로 읽는 과목이에요.",
  },
  {
    id: "자동차보험",
    label: "자동차보험",
    full: "자동차보험의 이론과 실무(대인배상 및 자기신체손해)",
    time: "4교시 16:10~17:40",
    color: "#e8590c",
    bone: "자배법 운행자책임과 표준약관 별표 지급기준(위자료·휴업손해 85%·상실수익) 계산이 뼈대예요. 괄호 안 '대인배상 및 자기신체손해'가 범위예요.",
  },
];

interface Topic {
  id: string;
  subject: SecondSubject;
  title: string;
  prompt: string;
  points: string[];
  trap: string;
}

const TOPICS: Topic[] = [
  // ── 의학이론 ────────────────────────────────────────────────
  { id: "med-t01", subject: "의학이론", title: "골절의 분류와 합병증",
    prompt: "골절의 분류와 주요 합병증(구획증후군·지방색전증·감염)에 대하여 약술하시오.",
    points: ["정의: 뼈의 연속성이 끊어진 상태. 개방성/폐쇄성, 완전/불완전, 모양(횡·사·나선·분쇄), 관절 내 골절로 분류", "개방성 골절은 감염·골수염 위험이 커 응급 처치와 항생제가 중요", "구획증후군: 근막 내 압력 상승, 극심한 통증·감각 저하·맥박 소실, 근막절개술", "지방색전증: 긴 뼈 골절 후 1~3일 호흡곤란·의식 저하·점상출혈", "그 밖의 합병증: 지연유합·불유합·부정유합, 관절 강직, 외상성 관절염"],
    trap: "피로 골절(반복 충격)과 병적 골절(골다공증·종양 등 약해진 뼈)을 일반 외상성 골절과 구별해서 써야 해요." },
  { id: "med-t02", subject: "의학이론", title: "척추 손상과 추간판탈출증",
    prompt: "추간판탈출증의 발생 기전, 증상, 진단과 사고 기여도 판단에 대하여 약술하시오.",
    points: ["추간판(디스크) 수핵이 섬유륜을 뚫고 나와 신경근을 압박", "증상: 요통, 하지 방사통·저림, 하지직거상검사 양성, 근력·감각 저하", "진단: MRI가 기본, 근전도로 신경근병증 객관화", "퇴행성 변화가 바탕에 있는 경우가 많아 기왕증·기여도가 핵심 쟁점", "장해분류표에서는 추간판탈출증 신경장해 지급률(심한 20%·뚜렷한 15%·약간 10%)로 평가"],
    trap: "척추관협착증(신경 길 좁아짐, 걸으면 저리고 쉬면 호전)과 증상·기전을 섞으면 안 돼요." },
  { id: "med-t03", subject: "의학이론", title: "두부 외상과 두개내 출혈",
    prompt: "뇌진탕, 뇌좌상, 경막외혈종, 경막하혈종, 지주막하출혈을 구별하여 약술하시오.",
    points: ["뇌진탕: 기능의 일시적 장애, 영상에서 뚜렷한 병변 없는 경우 많음", "뇌좌상: 뇌 조직 자체의 멍·출혈, CT·MRI 소견 확인", "경막외혈종: 경막 바깥 출혈, 명료기 후 급격 악화가 특징, 응급 수술", "경막하혈종: 경막 안쪽 출혈, 만성은 노인에게 서서히 발생해 인과관계 쟁점", "지주막하출혈: 동맥류 파열이 많아 외상성과 질병성 구별이 핵심"],
    trap: "출혈 위치(경막 밖/안, 거미막 아래)와 경과(명료기, 서서히)를 표로 구별해 쓰면 점수가 올라가요." },
  { id: "med-t04", subject: "의학이론", title: "척수손상과 마비의 평가",
    prompt: "척수손상의 분류와 마비 정도 평가, 합병증에 대하여 약술하시오.",
    points: ["손상 높이에 따라 사지마비(경수)와 하지마비(흉·요수)로 구분", "완전손상과 불완전손상 구별: 손상 부위 아래 감각·운동 보존 여부", "척수쇼크 시기에는 평가가 어려워 시기 선택이 중요", "합병증: 욕창, 요로감염, 경직, 자율신경 과반사, 호흡 부전", "개호 필요성과 노동능력상실률 산정의 의학적 근거가 됨"],
    trap: "말초신경손상(가지 신경, 해당 부위만 마비)과 척수손상(높이 아래 전체)을 구별해요." },
  { id: "med-t05", subject: "의학이론", title: "말초신경손상과 근전도검사",
    prompt: "말초신경손상의 분류와 근전도·신경전도검사의 의의에 대하여 약술하시오.",
    points: ["신경이 맡은 부위의 감각 저하·근력 약화·근위축이 나타남", "손상 정도에 따라 일시적 전도장애부터 신경 절단까지 분류", "근전도·신경전도검사로 손상 부위와 정도를 객관적으로 확인", "검사 시기가 너무 이르면 소견이 안 나올 수 있어 시기 고려", "회복 속도는 하루 약 1mm 수준으로 알려져 예후 판단에 참고"],
    trap: "주관적 저림 호소만으로는 장해를 인정하기 어려워요. 객관적 검사 근거를 강조해요." },
  { id: "med-t06", subject: "의학이론", title: "관절운동범위와 근력 평가",
    prompt: "관절운동범위(ROM) 측정과 도수근력검사(MMT)의 방법과 장해평가상 의의를 약술하시오.",
    points: ["ROM: 관절 각도를 재어 정상 범위·반대쪽과 비교, 능동·수동 운동 구별", "MMT: 0~5등급, 5 정상, 3 중력만 이김, 0 전혀 못 움직임", "측정 자세·방법의 표준화와 반복 측정으로 신뢰도 확보", "통증·노력 부족으로 결과가 흔들릴 수 있어 객관적 검사 병행", "장해분류표 운동장해와 노동능력상실률 산정의 기초 자료"],
    trap: "ROM은 각도, MMT는 힘. 두 검사를 섞어 쓰면 안 돼요." },
  { id: "med-t07", subject: "의학이론", title: "맥브라이드·AMA 장해평가",
    prompt: "맥브라이드 방식과 AMA 방식의 장해평가를 비교하고, 지급률과 노동능력상실률의 차이를 약술하시오.",
    points: ["맥브라이드: 직업별 노동능력상실률 표, 배상 실무에서 널리 사용", "AMA: 신체 손상률을 %로 평가, 판(edition)마다 기준이 달라 채택 근거 중요", "장해분류표 지급률(정액보험)과 노동능력상실률(배상)은 같은 숫자가 아님", "감정 결과는 참고자료이고 상실률은 나이·학력·직업 등을 고려해 법원이 정함", "CRPS처럼 통증 항목이 없는 표를 유추 적용한 감정은 위법하다는 판례"],
    trap: "자배법 후유장애 급수와 노동능력상실률이 반드시 일치하지 않는다는 점을 꼭 써요." },
  { id: "med-t08", subject: "의학이론", title: "복합부위통증증후군(CRPS)",
    prompt: "복합부위통증증후군의 진단 기준과 장해평가상 문제점을 약술하시오.",
    points: ["손상 정도에 비해 지나친 통증이 지속되고 감각·혈관운동·부종·운동 변화 동반", "진단은 임상 기준(수정 국제통증학회 기준 등)으로 엄격하게 판단", "객관적 소견 없이 통증 호소만으로 진단하면 다툼이 큼", "맥브라이드표에 통증 항목이 없어 유추 산정한 73% 감정이 위법하다는 판례", "진단 기준과 장애율 기준을 어긋나게 적용한 감정은 근거로 삼을 수 없음"],
    trap: "진단(완화된 기준)과 장애율(엄격한 기준)을 설명 없이 섞으면 안 된다는 판례 포인트예요." },
  { id: "med-t09", subject: "의학이론", title: "뇌졸중의 분류와 보험 쟁점",
    prompt: "뇌졸중의 분류(뇌경색·뇌출혈)와 상해·질병 구별 쟁점을 약술하시오.",
    points: ["뇌경색: 혈관이 막혀 뇌 조직이 죽음. 뇌출혈: 혈관이 터져 출혈", "갑작스러운 편마비·언어장애가 특징, CT·MRI로 구별", "고혈압·당뇨·고지혈증 등 위험인자가 바탕에 있는 질병이 원칙", "외상 후 뇌출혈은 사고 인과관계와 기왕증 기여도가 쟁점", "진단비 담보는 뇌졸중/뇌혈관질환 등 약관 정의 범위를 확인"],
    trap: "지주막하출혈(동맥류)과 외상성 뇌출혈을 같은 것으로 쓰면 안 돼요." },
  { id: "med-t10", subject: "의학이론", title: "심근경색과 협심증",
    prompt: "협심증과 심근경색의 병태, 증상, 진단 기준을 비교하여 약술하시오.",
    points: ["협심증: 관상동맥 협착으로 운동 시 흉통, 휴식·니트로글리세린으로 호전", "심근경색: 혈관 폐쇄로 심근 괴사, 30분 이상 지속 흉통", "진단: 심전도 변화, 트로포닌 등 심근효소 상승, 관상동맥조영", "급성심근경색 진단비 담보는 약관의 진단 확정 요건을 확인", "과로·스트레스와 발병의 인과관계는 업무상 재해·상해 구별 쟁점"],
    trap: "협심증은 괴사가 없고, 심근경색은 괴사가 있어요. 이 한 줄이 핵심 구별이에요." },
  { id: "med-t11", subject: "의학이론", title: "당뇨병·고혈압과 외상 치료",
    prompt: "당뇨병과 고혈압이 외상 치료와 장해 판단에 미치는 영향을 약술하시오.",
    points: ["당뇨: 상처 회복 지연, 감염 취약, 말초신경병증·혈관 합병증", "진단 기준: 공복혈당 126 이상, 당화혈색소 6.5% 이상 등", "고혈압: 뇌졸중·심근경색·신부전의 위험인자, 기왕증 판단 자료", "기왕증이 치료 기간을 늘렸으면 기여도를 따져 배상·보험금 조정", "사고 전 치료 기록과 검사 수치로 기왕증 존재를 객관화"],
    trap: "기왕증이 있다고 무조건 감액되는 게 아니에요. 사고와의 기여 정도를 따져요." },
  { id: "med-t12", subject: "의학이론", title: "화상의 분류와 평가",
    prompt: "화상의 깊이와 넓이 평가, 합병증과 보험 지급 기준을 약술하시오.",
    points: ["깊이: 1도(홍반), 2도(수포, 표재성·심재성), 3도(전층 괴사)", "넓이: 체표면적 %로 평가(9의 법칙 등)", "합병증: 감염·패혈증, 구축, 흉터, 관절 운동 제한", "화상진단비는 심재성 2도 이상, 중증화상은 체표면적 20% 이상 심재성 3도 등 기준", "흉터성형수술비는 길이와 부위별 단가로 산정"],
    trap: "깊이(도)와 넓이(%)를 섞으면 안 돼요. 지급 기준은 둘 다 봐요." },

  // ── 책임·근재 ───────────────────────────────────────────────
  { id: "liab-t01", subject: "책임·근재", title: "불법행위 책임의 성립 요건",
    prompt: "민법 제750조 불법행위 책임의 성립 요건과 위법성 조각사유를 약술하시오.",
    points: ["요건: 고의·과실, 위법성, 손해 발생, 인과관계, 책임능력", "과실은 주의의무 위반, 주의의 정도는 통상인의 기준", "위법성 조각: 정당방위, 긴급피난, 피해자 승낙 등", "손해는 적극적·소극적·정신적 손해로 나눠 산정", "배상책임보험은 이 법률상 배상책임을 담보하는 구조"],
    trap: "계약책임(채무불이행)과 불법행위책임을 구별하고, 청구권 경합을 언급하면 좋아요." },
  { id: "liab-t02", subject: "책임·근재", title: "사용자책임과 구상권",
    prompt: "민법 제756조 사용자책임의 요건과 효과, 구상권에 대하여 약술하시오.",
    points: ["요건: 사용관계, 사무집행 관련성, 피용자의 불법행위", "사용자는 선임·감독상 주의의무를 다했음을 증명하면 면책 가능하나 인정은 엄격", "피해자는 사용자와 피용자 모두에게 청구 가능(부진정연대)", "사용자는 피용자에게 구상할 수 있으나 신의칙상 제한될 수 있음", "근재·영업배상에서 사업주 책임의 근거로 연결"],
    trap: "사무집행 관련성은 외형상 직무 범위인지로 판단해요. 개인적 일탈과 구별해요." },
  { id: "liab-t03", subject: "책임·근재", title: "공작물책임과 시설 배상",
    prompt: "민법 제758조 공작물책임의 요건과 시설소유관리자 배상책임보험을 약술하시오.",
    points: ["공작물 설치·보존의 하자로 손해가 생기면 점유자가 1차 책임", "점유자가 주의의무를 다했음을 증명하면 소유자가 책임", "소유자 책임은 무과실에 가깝게 엄격", "시설소유관리자 담보는 시설 사고로 인한 배상책임을 보상", "하자 판단은 통상 갖추어야 할 안전성 결여 여부"],
    trap: "점유자 먼저, 소유자 다음. 순서를 뒤집으면 안 돼요." },
  { id: "liab-t04", subject: "책임·근재", title: "배상청구기준과 사고발생기준",
    prompt: "배상청구기준(Claims-Made) 약관과 사고발생기준(Occurrence) 약관을 비교 약술하시오.",
    points: ["사고발생기준: 보험기간 중 사고면 청구 시점과 무관하게 보상", "배상청구기준: 소급담보일 이후 사고 + 보험기간 내 청구 접수가 요건", "임원·전문인배상책임은 배상청구기준이 대표적", "보험을 갈아탈 때 담보 공백이 생길 수 있어 소급담보일 확인 필수", "청구 통지 의무와 보고 기간 조항을 함께 확인"],
    trap: "배상청구기준에서 사고만 보험기간 중이면 된다고 쓰면 틀려요. 청구 접수가 핵심이에요." },
  { id: "liab-t05", subject: "책임·근재", title: "영업배상책임보험의 면책조항",
    prompt: "일반배상책임보험의 주요 면책조항을 약술하시오.",
    points: ["고의 사고 면책", "계약상 가중책임: 법상 책임 없이 계약으로 떠안은 책임 면책", "자동차 면책: 자동차 사고는 자동차보험 영역", "피용자 재해 면책: 직원 재해는 산재·근재 영역", "피보험자 본인·가족 등 타인성 없는 손해 제외"],
    trap: "면책조항은 약관 해석 원칙(작성자 불이익 등)과 함께 쓰면 답안이 단단해져요." },
  { id: "liab-t06", subject: "책임·근재", title: "의무배상책임보험의 종류와 한도",
    prompt: "주요 의무배상책임보험의 종류와 보상한도를 비교 약술하시오.",
    points: ["재난배상책임: 재난 취약 시설, 대인 사망 1억5천만원 대표 숫자", "다중이용업소 화재배상, 가스사고배상, 체육시설 배상 등", "의무가입 대상과 미가입 시 과태료 제재", "법정 한도는 최소 기준, 초과 손해는 임의보험·본인 부담", "사고당 한도와 1인당 한도를 구별해 표로 정리"],
    trap: "숫자는 법령 개정으로 바뀔 수 있어요. 시험 직전 최신 한도를 확인하는 습관이 중요해요." },
  { id: "liab-t07", subject: "책임·근재", title: "산재보험 급여의 종류",
    prompt: "산업재해보상보험의 보험급여 종류와 지급 요건을 약술하시오.",
    points: ["요양급여(치료비), 휴업급여(평균임금 70%), 장해급여(1~14급)", "유족급여(연금 원칙, 일시금 1,300일분), 장례비(120일분)", "간병급여, 상병보상연금, 직업재활급여", "3일 이내 요양·휴업은 요양·휴업급여 제외", "무과실 보상, 보험료는 사업주 부담, 공단이 지급"],
    trap: "휴업급여 70%와 자동차 휴업손해 85%를 반드시 구별해요." },
  { id: "liab-t08", subject: "책임·근재", title: "업무상 재해의 판단 기준",
    prompt: "업무상 재해의 인정 기준(업무수행성·업무기인성)과 출퇴근 재해를 약술하시오.",
    points: ["업무수행성: 사업주 지배·관리 아래 업무 수행 중인지", "업무기인성: 업무와 재해 사이 상당인과관계가 있는지", "업무상 질병은 유해요인 노출과 발병의 인과관계가 쟁점", "출퇴근 재해는 통상적 경로·방법의 이동 중 사고를 일정 요건에서 인정", "근로자 과실이 있어도 산재급여는 원칙적으로 지급"],
    trap: "산재는 무과실이라 근로자 과실로 급여가 깎이지 않아요. 민사 과실상계와 구별해요." },
  { id: "liab-t09", subject: "책임·근재", title: "근재보험의 구조",
    prompt: "근로자재해보상책임보험의 재해보상확장담보와 사용자배상책임담보를 비교 약술하시오.",
    points: ["재해보상확장담보: 근로기준법상 재해보상 책임을 확장해 보상", "사용자배상책임담보(UB): 산재급여를 넘는 민사 배상책임을 보상", "사업주 안전배려의무 위반 등 배상책임 성립이 전제", "보상한도(1인당·1사고당)와 자기부담금 확인", "산재보험과의 관계: 산재 선행, 초과분 보상 구조"],
    trap: "두 담보의 보상 대상이 달라요. 확장담보는 재해보상, UB는 민사 배상 초과분이에요." },
  { id: "liab-t10", subject: "책임·근재", title: "근재 손해액 산정 순서",
    prompt: "사용자배상책임담보의 손해액 산정 순서를 사례 계산과 함께 약술하시오.",
    points: ["1단계: 사업주 배상책임 성립 여부(안전배려의무 등) 검토", "2단계: 산재급여 확인(요양·휴업·장해·유족급여)", "3단계: 민사 손해액 산정(적극·소극·위자료, 호프만 공제)", "4단계: 과실상계 먼저 적용 후 산재급여 공제, 위자료는 비공제", "5단계: 산재 초과 손해액과 보상한도 중 적은 금액 지급"],
    trap: "과실상계와 산재 공제의 순서를 바꾸면 금액이 달라져요. 이게 계산 문제의 핵심이에요." },
  { id: "liab-t11", subject: "책임·근재", title: "손익상계와 이중청구 금지",
    prompt: "손익상계의 의의와 산재급여·위자료의 상계 관계를 약술하시오.",
    points: ["손익상계: 손해로 얻은 이익을 배상액에서 빼는 것", "산재급여는 재산 손해와 동질성이 있어 민사 손해에서 공제", "위자료는 정신적 손해라 산재급여와 상계하지 않음", "같은 손해를 두 번 받는 이중청구는 금지", "제3자 가해 시 공단의 구상권으로 조정"],
    trap: "위자료 비공제 원칙을 빠뜨리면 계산이 틀려요." },
  { id: "liab-t12", subject: "책임·근재", title: "호프만식과 라이프니츠식",
    prompt: "중간이자공제의 호프만식과 라이프니츠식을 비교 약술하시오.",
    points: ["중간이자공제: 장래 손해를 현재 일시금으로 받으니 이자를 빼는 것", "호프만식: 단리 공제, 약관 지급기준에서 사용, 계수 합계 240 한도", "라이프니츠식: 복리 공제, 법원 실무에서 주로 사용", "같은 기간이면 라이프니츠 공제가 더 커 금액이 작아짐", "일실수입·상실수익액 계산에 적용"],
    trap: "약관 기준(호프만)과 판결 기준(라이프니츠)을 구별해 써요." },

  // ── 제3보험 ─────────────────────────────────────────────────
  { id: "third-t01", subject: "제3보험", title: "상해의 3요건",
    prompt: "상해보험에서 상해의 요건(급격성·우연성·외래성)과 그 판단 기준을 약술하시오.",
    points: ["급격성: 짧은 시간에 갑자기 발생한 사고", "우연성: 본인이 의도·예상하지 않은 사고, 고의는 제외", "외래성: 원인이 신체 외부에서 온 것, 질병과 구별", "세 요건을 모두 갖춰야 상해, 하나라도 빠지면 질병·면책 검토", "입증책임과 사고 경위·의무기록으로 판단"],
    trap: "뇌졸중·심근경색은 내부 원인이 중심이라 상해로 보기 어려워요." },
  { id: "third-t02", subject: "제3보험", title: "장해분류표의 구조와 지급률",
    prompt: "장해분류표의 구조와 후유장해보험금 산정 방법을 약술하시오.",
    points: ["몸을 13개 부위로 나눠 상태별 지급률을 정함", "장해는 치유 후 남은 영구적 훼손·기능상실이 원칙", "후유장해보험금 = 가입금액 × 지급률, 합산하되 가입금액 한도", "최저 지급률 칸에 못 미치면 지급하지 않음", "한시장해 5년 이상이면 해당 지급률의 20% 적용"],
    trap: "지급률 합산과 한도를 함께 써야 계산 답안이 완성돼요." },
  { id: "third-t03", subject: "제3보험", title: "후유장해 판정 시기와 진단서",
    prompt: "후유장해의 판정 시기(180일 규칙 등)와 장해진단서 필수 항목을 약술하시오.",
    points: ["180일 안에 지급률이 확정되지 않으면 180일째 진단으로 판정", "신경계 장해는 12개월 치료 후, 정신행동 장해는 원칙 18개월 후 판정", "장해진단서 필수: 진단명·발생시기, 내용·정도, 인과관계·관여도, 향후 치료·호전도", "지급률 다툼 시 제3자 전문의 판정 절차, 비용은 회사 부담", "객관적 검사 근거가 판정의 기초"],
    trap: "180일·12개월·18개월 숫자를 과목별로 섞으면 안 돼요." },
  { id: "third-t04", subject: "제3보험", title: "실손의료보험의 보상 구조",
    prompt: "실손의료보험의 급여·비급여 보상과 자기부담금 구조를 약술하시오.",
    points: ["실제 의료비에서 자기부담금을 빼고 보상하는 실손보상 구조", "4세대 기준 급여 20%, 비급여 30% 자기부담", "통원은 비율과 최소공제금액(급여 1만~2만원, 비급여 3만원) 중 큰 쪽 공제", "연간 한도·통원 회당 한도 등 약관 한도 확인", "중복가입 시 비례보상, 정액담보와 구별"],
    trap: "가입 세대에 따라 자기부담률이 달라요. 증권·약관 확인을 전제로 써요." },
  { id: "third-t05", subject: "제3보험", title: "암 진단비와 진단확정",
    prompt: "암 진단비 담보에서 진단확정의 의미와 면책·감액기간을 약술하시오.",
    points: ["암은 조직검사 등 병리학적 진단으로 확정되는 것이 원칙", "진단확정 시점이 면책기간·보장개시 판단 기준", "가입 후 일정 기간 면책, 이후 감액기간을 두는 상품이 많음", "질병분류코드(KCD)가 약관 보장 범위에 드는지 확인", "상피내암·경계성종양 등 유사암은 별도 금액인 경우 많음"],
    trap: "'암 의심'이나 영상 소견만으로는 진단확정이 아니에요." },
  { id: "third-t06", subject: "제3보험", title: "뇌혈관·허혈성심장질환 담보 범위",
    prompt: "뇌혈관질환·허혈성심장질환 진단비 담보의 보장 범위와 약관 정의 확인 방법을 약술하시오.",
    points: ["뇌졸중(뇌경색·뇌출혈)보다 뇌혈관질환이 넓은 범위", "허혈성심장질환은 협심증·심근경색 등을 포함하는 넓은 개념", "약관이 질병분류코드 범위로 보장 대상을 정하는 경우 많음", "진단서 코드와 약관 코드 대조가 지급 판단의 핵심", "중대한 뇌졸중 등 CI 담보는 별도 중증 요건 확인"],
    trap: "담보 이름만 보고 판단하면 안 돼요. 약관 정의와 코드 범위가 기준이에요." },
  { id: "third-t07", subject: "제3보험", title: "수술비 담보와 수술의 정의",
    prompt: "수술비 담보에서 수술의 정의와 종 분류, 지급 쟁점을 약술하시오.",
    points: ["약관이 정한 수술 정의에 해당해야 지급", "수술분류표 1~5종 등 종별 금액 구조", "절개·절제 등 수술 행위와 마취·치료 목적 여부 확인", "같은 날 여러 수술, 같은 부위 수술의 지급 횟수 제한 확인", "흉터성형·골절수술 등 별도 담보와 중복 여부 검토"],
    trap: "시술과 수술을 구별해요. 약관 수술 정의에 드는지가 기준이에요." },
  { id: "third-t08", subject: "제3보험", title: "간병보험과 치매 판정",
    prompt: "간병보험의 보장 구조와 치매·일상생활장해 판정 기준을 약술하시오.",
    points: ["치매나 일상생활수행능력(ADL) 장해로 간병이 필요할 때 지급", "ADL 5가지 기본동작(이동·식사·옷 입기·목욕·화장실) 제한 정도 평가", "치매는 인지검사와 등급(CDR 등) 약관 기준 이상이어야 지급", "장기요양등급을 기준으로 하는 상품도 있음", "판정 시기와 객관적 검사 근거가 쟁점"],
    trap: "가벼운 건망증은 치매 기준에 못 미칠 수 있어요. 등급 기준을 써요." },
  { id: "third-t09", subject: "제3보험", title: "고지의무 위반과 보험금 지급",
    prompt: "제3보험에서 고지의무 위반의 효과와 해지권 제한을 약술하시오.",
    points: ["중요한 사항을 알리지 않거나 사실과 다르게 알리면 해지 사유", "회사가 안 날부터 1개월, 계약 성립 후 3년이 지나면 해지 불가", "고지 위반과 보험사고 사이 인과관계가 없으면 보험금 지급 문제 검토", "질문표에 없는 사항은 고지 대상 판단이 달라짐", "기왕증 은폐와 진단비·실손 지급 거절이 대표 분쟁"],
    trap: "1개월·3년 제한 숫자를 빠뜨리면 안 돼요." },
  { id: "third-t10", subject: "제3보험", title: "정액담보와 실손담보의 중복",
    prompt: "정액담보와 실손담보의 중복가입 시 보상 방식을 비교 약술하시오.",
    points: ["정액담보(진단비·수술비): 가입한 보험마다 각각 지급", "실손담보: 실제 의료비 한도 안에서 비례보상", "실손보상원칙과 이득금지원칙이 근거", "후유장해 정액담보도 담보별로 각각 산정", "타보험 조항과 비례보상 산식 확인"],
    trap: "실손은 나눠 받고 정액은 각각 받아요. 이 대비가 핵심이에요." },
  { id: "third-t11", subject: "제3보험", title: "담보별 보험금 산정 사례",
    prompt: "후유장해 지급률 산정과 담보별(20%·50% 이상, 골절·화상·흉터) 보험금 계산 방법을 약술하시오.",
    points: ["부위별 지급률을 정하고 서로 다른 부위는 합산", "상해후유장해: 가입금액 × 지급률", "20% 이상 담보: 지급률 20% 이상일 때 지급률만큼, 50% 이상 담보: 가입금액 전액 구조", "골절·5대골절·화상·수술 담보는 진단·수술 요건 충족 시 정액", "강력범죄피해 등 면책 조항(배우자·직계존비속) 확인 후 합계 산출"],
    trap: "담보마다 지급 조건이 달라요. 조건 충족 여부를 하나씩 표로 검토해요." },
  { id: "third-t12", subject: "제3보험", title: "면책사유와 보험금 청구",
    prompt: "제3보험의 주요 면책사유와 보험금청구권 소멸시효를 약술하시오.",
    points: ["고의·자해·범죄 행위 등 면책사유는 담보마다 범위 확인", "자살 면책과 가입 후 기간 경과 시 지급 약관 구별", "보험금청구권 소멸시효는 3년", "청구 서류: 진단서, 의무기록, 사고 증명 등", "지급 거절 시 분쟁조정·소송 등 구제 절차"],
    trap: "면책은 담보별로 달라요. '전부 면책'이라고 단정하면 안 돼요." },

  // ── 자동차보험 ──────────────────────────────────────────────
  { id: "auto-t01", subject: "자동차보험", title: "운행자책임과 면책 요건",
    prompt: "자동차손해배상 보장법상 운행자책임의 성립 요건과 면책 요건을 약술하시오.",
    points: ["자기를 위해 자동차를 운행하는 자가 운행으로 타인을 사상하게 하면 배상책임", "운행은 용법에 따른 사용·관리, 주차·승하차 중 사고도 포함 가능", "승객이 아닌 피해자는 운행자가 면책 요건 3가지를 모두 증명해야 면책", "면책 요건: 주의의무 이행, 피해자·제3자 고의·과실, 차량 결함 없음", "승객 피해는 운행자 책임이 더 엄격하게 인정"],
    trap: "민법 불법행위책임과 자배법 운행자책임을 구별해요. 자배법이 특별법으로 우선해요." },
  { id: "auto-t02", subject: "자동차보험", title: "대인배상Ⅰ과 대인배상Ⅱ",
    prompt: "대인배상Ⅰ(책임보험)과 대인배상Ⅱ의 구조와 한도를 비교 약술하시오.",
    points: ["대인Ⅰ: 의무보험, 사망 1억5천만원·부상 최대 3천만원·후유 최대 1억5천만원", "한도 안에서 실제 손해액을 보상, 사망 최소 2천만원 보장", "대인Ⅱ: 대인Ⅰ 초과분을 보상하는 임의보험, 무한 가입 많음", "피보험자 범위와 가족·본인 손해 제한은 대인Ⅱ 약관 확인", "운전자·연령 한정 특약 위반 시 보상 제외"],
    trap: "한도는 받는 금액이 아니라 보상 상한이에요. 실제 손해가 기준이에요." },
  { id: "auto-t03", subject: "자동차보험", title: "부상 지급기준 계산",
    prompt: "자동차보험 부상 보험금(위자료·휴업손해·간병비·치료비)의 산정 방법을 약술하시오.",
    points: ["부상 위자료: 상해급수별 정액, 1급 200만원~12~14급 15만원", "휴업손해: 1일 수입감소액 × 휴업일수 × 85%, 서류 증명 필요", "간병비: 1~5급만, 1~2급 60일·3~4급 30일·5급 15일 한도", "치료관계비·향후치료비(1~11급)·통원 교통비(1일 8,000원)", "합계에 과실상계 적용, 치료비 우선 보장 예외 확인"],
    trap: "12~14급 향후치료비 없음, 간병비 1~5급만. 급수 제한을 빠뜨리면 안 돼요." },
  { id: "auto-t04", subject: "자동차보험", title: "후유장애 지급기준 계산",
    prompt: "후유장애 위자료와 상실수익액의 산정 방법을 약술하시오.",
    points: ["위자료: 상실률 50% 이상은 4,500만원(65세 미만) × 상실률 × 85%", "상실률 50% 미만은 구간별 정액 50만~400만원", "상실수익액: 월평균 현실소득 × 노동능력상실률 × 호프만계수", "취업가능연한 65세 원칙, 호프만계수 합계 240 한도", "부상 위자료가 더 많으면 그 금액을 후유 위자료로 지급"],
    trap: "후유장애 등급(자배법)과 노동능력상실률은 같은 숫자가 아니에요." },
  { id: "auto-t05", subject: "자동차보험", title: "사망 지급기준 계산",
    prompt: "사망 보험금(위자료·장례비·상실수익액)의 산정 방법을 약술하시오.",
    points: ["위자료: 65세 미만 8,000만원, 65세 이상 5,000만원", "장례비: 500만원", "상실수익액: (월평균 현실소득 - 생활비 1/3) × 호프만계수", "취업가능연한 65세, 농어업인 증명 시 70세, 취업시기 19세", "과실상계 후 대인Ⅰ 최소 보장 등 예외 확인"],
    trap: "생활비 공제는 사망에만 있어요. 후유장애 상실수익에는 생활비를 빼지 않아요." },
  { id: "auto-t06", subject: "자동차보험", title: "과실비율과 과실상계",
    prompt: "과실비율 인정기준과 과실상계의 적용, 치료비 우선 보장을 약술하시오.",
    points: ["과실은 손해보험협회 인정기준을 참고해 유형별 기본 과실 적용", "기준에 없는 유형은 판결례 참작, 소송 시 확정판결 과실 적용", "지급기준 합계에 피해자 과실비율만큼 상계", "과실상계 후 대인Ⅰ 보험금이 치료비·간병비보다 적으면 한도 내 치료비 보장", "동승자 감액, 기왕증 공제 등 조정 요소 별도 검토"],
    trap: "과실상계는 항목 합계에 적용해요. 항목마다 따로 빼는 게 아니에요." },
  { id: "auto-t07", subject: "자동차보험", title: "자기신체사고와 자동차상해",
    prompt: "자기신체사고와 자동차상해 담보를 비교 약술하시오.",
    points: ["자기신체사고: 급수별 한도 안에서 실제 손해 보상", "자동차상해: 대인배상 지급기준 방식으로 계산해 보상", "자동차상해는 본인 과실이 있어도 손해 전액 기준 산정", "무보험자동차에 의한 상해는 상대 무보험·뺑소니 시 내 보험 보상", "담보별 한도와 보험금 종류는 개별 약관 확인"],
    trap: "자기신체사고와 자동차상해는 계산 방식이 달라요. 이름이 비슷해 섞기 쉬워요." },
  { id: "auto-t08", subject: "자동차보험", title: "직접청구권과 가불금",
    prompt: "피해자의 직접청구권과 가불금 제도를 약술하시오.",
    points: ["피해자는 보험회사에 보험금을 직접 청구 가능(자배법·상법 근거)", "가불금은 합의·확정 전 치료비 등을 먼저 청구하는 제도", "가불금은 최종 보험금에서 공제해 정산", "보험회사의 항변 대항 범위와 시효 확인", "보험금청구권 소멸시효 3년"],
    trap: "가불금은 공짜 돈이 아니에요. 최종 정산에서 빼요." },
  { id: "auto-t09", subject: "자동차보험", title: "무보험·뺑소니와 보장사업",
    prompt: "무보험자동차에 의한 상해 담보와 자동차손해배상 보장사업을 비교 약술하시오.",
    points: ["무보험상해 담보: 내 보험이 대인배상처럼 보상", "보장사업: 뺑소니·무보험 피해자를 책임보험 한도에서 나라가 보상", "보장사업 보상 후 가해자에게 구상", "두 제도의 청구 순서와 중복 조정 확인", "상대 보험 가입 여부 확인이 실무 출발점"],
    trap: "내 담보(무보험상해)와 나라 제도(보장사업)를 구별해요." },
  { id: "auto-t10", subject: "자동차보험", title: "현실소득액과 휴업손해 증명",
    prompt: "현실소득액의 산정과 가사종사자·무직자 등의 소득 인정 기준을 약술하시오.",
    points: ["현실소득은 세법상 서류 등으로 증명하는 것이 원칙", "증명이 어려우면 일용근로자 임금 등 기준 적용", "가사종사자는 일용근로자 임금을 수입감소액으로 봄", "무직자·학생·연금생활자는 수입 감소가 없는 것으로 보는 지급기준", "사업소득은 필요경비 등을 따져 순소득 기준으로 산정"],
    trap: "소득 증명이 안 되면 휴업손해 자체가 인정 안 될 수 있어요." },
  { id: "auto-t11", subject: "자동차보험", title: "합의와 판결 기준의 차이",
    prompt: "자동차보험 합의금 산정과 소송 판결 기준의 차이를 약술하시오.",
    points: ["합의는 약관 별표 지급기준으로 산정", "소송 제기 시 확정판결 금액을 지급기준 금액으로 봄", "위자료·소득·상실률 인정에서 법원 기준이 높은 경우 많음", "부제소 합의 후에는 예상 못한 후유증 등 특별한 사정이 있어야 추가 청구 가능", "합의 전 후유장애·향후치료비 확정 여부 확인이 중요"],
    trap: "합의서에 서명하면 원칙적으로 끝이에요. 후유증 가능성을 먼저 확인해요." },
  { id: "auto-t12", subject: "자동차보험", title: "음주·무면허 사고와 사고부담금",
    prompt: "음주·무면허 사고 시 보험 보상과 사고부담금 구상을 약술하시오.",
    points: ["피해자 보호를 위해 보험회사가 먼저 보상하는 구조", "운전자에게 사고부담금을 구상해 음주·무면허를 제재", "대인·대물 부담금 한도는 법령 기준 확인", "피보험자 본인 손해와 대인Ⅱ 보상 범위는 약관 확인", "형사 책임과 보험 보상은 별개로 판단"],
    trap: "음주 사고라고 피해자 보상이 안 되는 게 아니에요. 운전자 부담이 늘어요." },
];

const won = (n: number) =>
  `${Math.round(n).toLocaleString("ko-KR")}원`;

function parseNum(v: string): number {
  const n = Number(v.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
}

/* ── 계산 연습 ─────────────────────────────────────────────── */
type CalcMode = "injury" | "disability" | "death" | "geunjae" | "third" | "silson";

const INJURY_WIJARYO: Record<number, number> = {
  1: 2000000, 2: 1760000, 3: 1520000, 4: 1280000, 5: 750000,
  6: 500000, 7: 400000, 8: 300000, 9: 250000, 10: 200000,
  11: 200000, 12: 150000, 13: 150000, 14: 150000,
};

function NumField({
  label,
  value,
  onChange,
  suffix,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  suffix?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-black">{label}</span>
      <span className="flex items-center gap-2">
        <input
          aria-label={label}
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 font-bold outline-none focus:border-[var(--accent)]"
        />
        {suffix && <span className="shrink-0 text-sm font-bold text-[var(--dim)]">{suffix}</span>}
      </span>
    </label>
  );
}

function CalcResult({ rows, total }: { rows: [string, string][]; total: string }) {
  return (
    <div className="mt-4 rounded-2xl bg-[var(--surface2)] p-4">
      {rows.map(([label, value]) => (
        <p key={label} className="flex items-baseline justify-between gap-3 py-1 text-sm">
          <span className="font-bold text-[var(--dim)]">{label}</span>
          <span className="text-right font-black">{value}</span>
        </p>
      ))}
      <p className="mt-2 flex items-baseline justify-between gap-3 border-t border-[var(--border)] pt-2">
        <span className="font-black">합계</span>
        <span className="text-lg font-black text-[var(--accent)]">{total}</span>
      </p>
    </div>
  );
}

function Calculators() {
  const [mode, setMode] = usePersistentState<CalcMode>(
    "second:calc",
    "injury",
    isOneOf<CalcMode>("injury", "disability", "death", "geunjae", "third", "silson"),
  );
  // 부상
  const [grade, setGrade] = useState("12");
  const [dailyIncome, setDailyIncome] = useState("100000");
  const [restDays, setRestDays] = useState("14");
  const [treatCost, setTreatCost] = useState("800000");
  const [visitDays, setVisitDays] = useState("10");
  const [fault, setFault] = useState("20");
  // 후유·사망
  const [monthly, setMonthly] = useState("3000000");
  const [lossRate, setLossRate] = useState("30");
  const [hoffman, setHoffman] = useState("100");
  const [age65, setAge65] = useState(false);
  // 근재
  const [activeLoss, setActiveLoss] = useState("20000000");
  const [passiveLoss, setPassiveLoss] = useState("80000000");
  const [wijaryo, setWijaryo] = useState("30000000");
  const [workerFault, setWorkerFault] = useState("20");
  const [sanjaePaid, setSanjaePaid] = useState("50000000");
  const [limit, setLimit] = useState("100000000");
  // 제3 장해
  const [joinAmount, setJoinAmount] = useState("100000000");
  const [rates, setRates] = useState("15,15,10");
  // 실손
  const [geupyeo, setGeupyeo] = useState("500000");
  const [bigeupyeo, setBigeupyeo] = useState("300000");
  const [outpatient, setOutpatient] = useState(true);
  const [bigHospital, setBigHospital] = useState(false);

  const modes: [CalcMode, string][] = [
    ["injury", "🚗 자동차 부상"],
    ["disability", "🚗 후유장애"],
    ["death", "🚗 사망"],
    ["geunjae", "🏭 근재 초과"],
    ["third", "🩺 제3 장해"],
    ["silson", "💊 실손"],
  ];

  let body: ReactNode = null;
  if (mode === "injury") {
    const g = Math.min(14, Math.max(1, Math.round(parseNum(grade) || 12)));
    const wijaryoAmt = INJURY_WIJARYO[g] ?? 150000;
    const hyueop = parseNum(dailyIncome) * parseNum(restDays) * 0.85;
    const treat = parseNum(treatCost);
    const transport = parseNum(visitDays) * 8000;
    const sum = wijaryoAmt + hyueop + treat + transport;
    const after = sum * (1 - parseNum(fault) / 100);
    body = (
      <>
        <p className="text-sm leading-relaxed text-[var(--dim)]">
          표준약관 별표 1 부상 지급기준이에요. 위자료는 상해급수별 정액,
          휴업손해는 수입감소액의 85%, 통원 교통비는 1일 8,000원이에요.
          12~14급은 향후치료비 대상이 아니고 간병비는 1~5급만 인정돼요.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <NumField label="상해급수 (1~14)" value={grade} onChange={setGrade} suffix="급" />
          <NumField label="내 과실비율" value={fault} onChange={setFault} suffix="%" />
          <NumField label="1일 수입감소액" value={dailyIncome} onChange={setDailyIncome} suffix="원" />
          <NumField label="휴업일수" value={restDays} onChange={setRestDays} suffix="일" />
          <NumField label="치료관계비" value={treatCost} onChange={setTreatCost} suffix="원" />
          <NumField label="통원일수" value={visitDays} onChange={setVisitDays} suffix="일" />
        </div>
        <CalcResult
          rows={[
            [`위자료 (${g}급)`, won(wijaryoAmt)],
            ["휴업손해 (85%)", won(hyueop)],
            ["치료관계비", won(treat)],
            ["통원 교통비", won(transport)],
            ["과실상계 전 합계", won(sum)],
          ]}
          total={`${won(after)} (과실 ${parseNum(fault)}% 뺀 뒤)`}
        />
      </>
    );
  } else if (mode === "disability") {
    const rate = parseNum(lossRate);
    const base = age65 ? 40000000 : 45000000;
    const wijaryoAmt =
      rate >= 50
        ? base * (rate / 100) * 0.85
        : rate >= 45 ? 4000000
        : rate >= 35 ? 2400000
        : rate >= 27 ? 2000000
        : rate >= 20 ? 1600000
        : rate >= 14 ? 1200000
        : rate >= 9 ? 1000000
        : rate >= 5 ? 800000
        : rate > 0 ? 500000
        : 0;
    const sangsil = parseNum(monthly) * (rate / 100) * parseNum(hoffman);
    body = (
      <>
        <p className="text-sm leading-relaxed text-[var(--dim)]">
          후유장애 위자료는 상실률 50% 이상이면 {age65 ? "4,000만원" : "4,500만원"} ×
          상실률 × 85%, 50% 미만이면 구간별 정액이에요. 상실수익액은
          월소득 × 상실률 × 호프만계수예요. 계수는 기간에 따라 표에서 찾아
          넣으세요(합계 240 한도).
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <NumField label="월평균 현실소득" value={monthly} onChange={setMonthly} suffix="원" />
          <NumField label="노동능력상실률" value={lossRate} onChange={setLossRate} suffix="%" />
          <NumField label="호프만계수" value={hoffman} onChange={setHoffman} />
          <label className="flex items-end gap-2 pb-2">
            <input type="checkbox" checked={age65} onChange={(e) => setAge65(e.target.checked)} className="h-5 w-5" />
            <span className="text-sm font-black">판정 당시 65세 이상</span>
          </label>
        </div>
        <CalcResult
          rows={[
            ["후유장애 위자료", won(wijaryoAmt)],
            ["상실수익액", won(sangsil)],
          ]}
          total={won(wijaryoAmt + sangsil)}
        />
      </>
    );
  } else if (mode === "death") {
    const wijaryoAmt = age65 ? 50000000 : 80000000;
    const sangsil =
      (parseNum(monthly) - parseNum(monthly) / 3) * parseNum(hoffman);
    body = (
      <>
        <p className="text-sm leading-relaxed text-[var(--dim)]">
          사망 위자료는 65세 미만 8,000만원·65세 이상 5,000만원, 장례비는
          500만원이에요. 상실수익액은 생활비 1/3을 빼고 호프만계수를
          곱해요. 취업가능연한은 원칙 65세예요.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <NumField label="월평균 현실소득" value={monthly} onChange={setMonthly} suffix="원" />
          <NumField label="호프만계수" value={hoffman} onChange={setHoffman} />
          <label className="flex items-end gap-2 pb-2">
            <input type="checkbox" checked={age65} onChange={(e) => setAge65(e.target.checked)} className="h-5 w-5" />
            <span className="text-sm font-black">사망 당시 65세 이상</span>
          </label>
        </div>
        <CalcResult
          rows={[
            ["사망 위자료", won(wijaryoAmt)],
            ["장례비", won(5000000)],
            ["상실수익액 (생활비 1/3 공제)", won(sangsil)],
          ]}
          total={won(wijaryoAmt + 5000000 + sangsil)}
        />
      </>
    );
  } else if (mode === "geunjae") {
    const property = parseNum(activeLoss) + parseNum(passiveLoss);
    const afterFaultProperty = property * (1 - parseNum(workerFault) / 100);
    const afterFaultWijaryo = parseNum(wijaryo) * (1 - parseNum(workerFault) / 100);
    const excess = Math.max(0, afterFaultProperty - parseNum(sanjaePaid)) + afterFaultWijaryo;
    const paid = Math.min(excess, parseNum(limit));
    body = (
      <>
        <p className="text-sm leading-relaxed text-[var(--dim)]">
          근재 사용자배상책임담보 계산이에요. <b>과실상계 먼저, 산재급여
          공제 나중</b>이 순서이고, <b>위자료에서는 산재급여를 빼지
          않아요.</b> 마지막에 보상한도와 비교해 적은 금액을 지급해요.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <NumField label="적극적 손해 (치료비 등)" value={activeLoss} onChange={setActiveLoss} suffix="원" />
          <NumField label="소극적 손해 (일실수입)" value={passiveLoss} onChange={setPassiveLoss} suffix="원" />
          <NumField label="위자료" value={wijaryo} onChange={setWijaryo} suffix="원" />
          <NumField label="근로자 과실비율" value={workerFault} onChange={setWorkerFault} suffix="%" />
          <NumField label="받은 산재급여" value={sanjaePaid} onChange={setSanjaePaid} suffix="원" />
          <NumField label="보상한도 (1인당)" value={limit} onChange={setLimit} suffix="원" />
        </div>
        <CalcResult
          rows={[
            ["재산손해 과실상계 후", won(afterFaultProperty)],
            ["산재급여 공제 후 재산손해", won(Math.max(0, afterFaultProperty - parseNum(sanjaePaid)))],
            ["위자료 과실상계 후 (공제 없음)", won(afterFaultWijaryo)],
            ["산재 초과 손해액", won(excess)],
          ]}
          total={`${won(paid)} (한도와 비교한 지급액)`}
        />
      </>
    );
  } else if (mode === "third") {
    const list = rates.split(/[,\s]+/).map(parseNum).filter((n) => n > 0);
    const totalRate = Math.min(100, list.reduce((a, b) => a + b, 0));
    const join = parseNum(joinAmount);
    body = (
      <>
        <p className="text-sm leading-relaxed text-[var(--dim)]">
          장해분류표 지급률을 부위별로 넣으면 합산해요. 하나의 상해·질병
          후유장해보험금은 가입금액이 한도예요. 20% 이상 담보는 지급률만큼,
          50% 이상 담보는 가입금액 전액 구조가 대표적이에요.
        </p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <NumField label="가입금액" value={joinAmount} onChange={setJoinAmount} suffix="원" />
          <NumField label="부위별 지급률 (쉼표로 구분)" value={rates} onChange={setRates} suffix="%" />
        </div>
        <CalcResult
          rows={[
            ["합산 지급률", `${totalRate}%`],
            ["상해후유장해 (가입금액 × 지급률)", won(join * totalRate / 100)],
            ["20% 이상 후유장해 담보", totalRate >= 20 ? won(join * totalRate / 100) : "지급 안 됨 (20% 미만)"],
            ["50% 이상 후유장해 담보", totalRate >= 50 ? won(join) : "지급 안 됨 (50% 미만)"],
          ]}
          total={won(join * totalRate / 100 + (totalRate >= 20 ? join * totalRate / 100 : 0) + (totalRate >= 50 ? join : 0))}
        />
      </>
    );
  } else {
    const g = parseNum(geupyeo);
    const b = parseNum(bigeupyeo);
    const gDeduct = outpatient
      ? Math.max(g * 0.2, bigHospital ? 20000 : 10000)
      : g * 0.2;
    const bDeduct = outpatient ? Math.max(b * 0.3, 30000) : b * 0.3;
    const paid = Math.max(0, g - Math.min(g, gDeduct)) + Math.max(0, b - Math.min(b, bDeduct));
    body = (
      <>
        <p className="text-sm leading-relaxed text-[var(--dim)]">
          4세대 실손 기준이에요. 급여 자기부담 20%, 비급여 30%이고 통원은
          최소공제금액과 비교해 큰 쪽을 빼요. 가입 세대가 다르면 비율이
          다르니 증권·약관을 확인하세요.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <NumField label="급여 본인부담금" value={geupyeo} onChange={setGeupyeo} suffix="원" />
          <NumField label="비급여 진료비" value={bigeupyeo} onChange={setBigeupyeo} suffix="원" />
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={outpatient} onChange={(e) => setOutpatient(e.target.checked)} className="h-5 w-5" />
            <span className="text-sm font-black">통원 진료</span>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={bigHospital} onChange={(e) => setBigHospital(e.target.checked)} className="h-5 w-5" />
            <span className="text-sm font-black">상급종합·종합병원</span>
          </label>
        </div>
        <CalcResult
          rows={[
            ["급여 자기부담금", won(Math.min(g, gDeduct))],
            ["비급여 자기부담금", won(Math.min(b, bDeduct))],
          ]}
          total={`${won(paid)} (예상 지급액)`}
        />
      </>
    );
  }

  return (
    <section aria-label="2차 계산 연습" className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
      <h3 className="text-lg font-black">🧮 계산 연습 — 숫자를 바꿔 가며 산식을 몸에 익혀요</h3>
      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="계산 종류 고르기">
        {modes.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={mode === id}
            onClick={() => setMode(id)}
            className={`rounded-full px-3.5 py-2 text-sm font-black shadow-sm ${
              mode === id
                ? "bg-[var(--accent)] text-[var(--on-accent)]"
                : "bg-[var(--surface2)] text-[var(--dim)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-3">{body}</div>
      <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">
        연습용 계산이에요. 실제 지급액은 약관·한도·과실·소득 증빙과 판결에
        따라 달라져요. 답안에는 산식과 적용 순서를 함께 쓰는 게 점수예요.
      </p>
    </section>
  );
}

/* ── 2차 탭 본체 ───────────────────────────────────────────── */
export function Second({
  terms,
  active,
  onNotice,
  onSubjectCards,
  onGoTab,
}: {
  terms: SecondTerm[];
  active: boolean;
  onNotice: (msg: string) => void;
  onSubjectCards: (subject: string) => void;
  onGoTab: (tab: StudyTab) => void;
}) {
  const queryClient = useQueryClient();
  const jobs = useJobs();
  const [subject, setSubject] = usePersistentState<SecondSubject>(
    "second:subject",
    "의학이론",
    isOneOf<SecondSubject>("의학이론", "책임·근재", "제3보험", "자동차보험"),
  );
  const [openTopic, setOpenTopic] = usePersistentState<string>(
    "second:open-topic",
    "",
    isString,
  );
  const [essayTopicId, setEssayTopicId] = usePersistentState<string>(
    "second:essay-topic",
    "med-t01",
    isString,
  );
  const [draft, setDraft] = usePersistentState<string>(
    "second:draft",
    "",
    isString,
  );
  const [timerMin, setTimerMin] = usePersistentState(
    "second:timer-min",
    25,
    isFiniteNumber,
  );
  const [essayFont, setEssayFont] = usePersistentState<EssayFontSize>(
    "second:essay-font",
    "normal",
    isOneOf<EssayFontSize>("normal", "large", "xlarge"),
  );
  const essayFontClass = ESSAY_FONT_CLASS[essayFont];
  const [remainSec, setRemainSec] = useState<number | null>(null);
  const [grading, setGrading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const progress = useQuery({
    queryKey: ["second-progress"],
    queryFn: () => api.getSecondProgress({}),
    staleTime: 30_000,
  });
  const attempts = useQuery({
    queryKey: ["second-attempts"],
    queryFn: () => api.listSecondAttempts({}),
    staleTime: 30_000,
  });
  const statusByKey = useMemo(() => {
    const m = new Map<string, string>();
    for (const r of progress.data?.items ?? []) m.set(r.key, r.status);
    return m;
  }, [progress.data]);

  const mark = useMutation({
    mutationFn: (args: { key: string; status: "know" | "learning" }) =>
      api.setStatus({ termKey: args.key, status: args.status }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["second-progress"] }),
    onError: () => onNotice("저장하지 못했어요. 다시 눌러 주세요."),
  });
  const deleteAttempt = useMutation({
    mutationFn: (id: number) => api.deleteSecondAttempt({ id }),
    onSuccess: () => {
      onNotice("약술 기록을 삭제했어요.");
      queryClient.invalidateQueries({ queryKey: ["second-attempts"] });
    },
    onError: () => onNotice("삭제하지 못했어요."),
  });

  // 타이머: 다른 탭으로 가면 멈췄다가 돌아오면 이어진다.
  useEffect(() => {
    if (remainSec === null || !active) return;
    timerRef.current = setInterval(() => {
      setRemainSec((s) => {
        if (s === null) return null;
        if (s <= 1) {
          onNotice("약술 연습 시간이 끝났어요. 목차와 빠진 쟁점을 확인해 보세요.");
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainSec !== null, active]);

  const meta = SUBJECT_META.find((s) => s.id === subject) ?? SUBJECT_META[0]!;
  const subjectTopics = TOPICS.filter((t) => t.subject === subject);
  const subjectTerms = terms.filter((t) => t.subject === subject);
  const knowTerms = subjectTerms.filter((t) => t.status === "know").length;
  const knowTopics = subjectTopics.filter(
    (t) => statusByKey.get(`s2-${t.id}`) === "know",
  ).length;
  const essayTopic =
    TOPICS.find((t) => t.id === essayTopicId) ?? TOPICS[0]!;

  const randomTopic = () => {
    const pool = TOPICS.filter((t) => t.subject === subject);
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) {
      setEssayTopicId(picked.id);
      onNotice(`랜덤 주제예요 · ${picked.title}`);
    }
  };

  const grade = async () => {
    if (draft.trim().length < 20) {
      onNotice("답안을 조금 더 써 주세요. 목차만이라도 적어 보세요.");
      return;
    }
    setGrading(true);
    try {
      await jobs.start(
        {
          kind: "essay",
          label: `${essayTopic.subject} 약술 · ${essayTopic.title}`,
          tab: "second",
        },
        () =>
          api.gradeSecondEssay({
            subject: essayTopic.subject,
            topic: essayTopic.title,
            prompt: essayTopic.prompt,
            answer: draft,
          }),
      );
      onNotice("첨삭이 끝났어요. 아래 기록에서 확인하세요.");
      queryClient.invalidateQueries({ queryKey: ["second-attempts"] });
    } catch (e) {
      onNotice(
        e instanceof Error && e.message
          ? `첨삭에 실패했어요. ${e.message}`
          : "첨삭에 실패했어요. 잠시 뒤 다시 눌러 주세요.",
      );
    } finally {
      setGrading(false);
    }
  };

  const fmtTime = (sec: number) =>
    `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

  return (
    <section aria-label="신체손해사정사 2차 공부" className="mt-4">
      {/* 시험 구조 */}
      <div className="rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
        <h2 className="text-xl font-black">🎓 신체손해사정사 2차, 하루 4과목 논문형</h2>
        <p className="mt-2 leading-relaxed text-[var(--dim)]">
          2차는 객관식이 아니라 답을 직접 쓰는 <b>논문형(약술형·주관식
          풀이형)</b>이에요. 교시마다 90분, 매 과목 <b>40점 이상</b>인 사람
          중 총득점 순으로 선발예정인원(신체 340명) 안에서 뽑아요. 제49회
          신체는 2,886명이 응시해 341명이 합격했어요(11.8%). 한 과목도
          버리지 않고 네 과목 합계를 올리는 게 전략이에요.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
          {SUBJECT_META.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSubject(s.id)}
              className="rounded-xl bg-[var(--surface2)] px-3 py-2.5 text-left"
            >
              <span className="block text-xs font-bold text-[var(--dim)]">{s.time}</span>
              <span className="block font-black" style={{ color: s.color }}>{s.full}</span>
            </button>
          ))}
        </div>
        <ul className="mt-3 space-y-1 text-sm leading-relaxed text-[var(--dim)]">
          <li>· 1차 합격은 그해와 다음 해 2차까지 유효해요. 과목별 부분합격은 없어서 떨어지면 네 과목 모두 다시 봐요.</li>
          <li>· 1차 발표부터 2차까지 약 8주뿐이라, 1차를 준비하면서 의학이론 같은 2차 과목을 조금씩 열어 두는 게 좋아요.</li>
          <li>· 답안은 흑색·청색 필기구 한 종류만, 정정은 두 줄로 긋고 다시 써요. 고사실에 시계가 없으니 일반 시계를 챙기세요.</li>
          <li>
            · 기출문제 원문은 보험개발원 보험전문인시험 자료실에서 회차별로 받을 수 있어요.{" "}
            <a
              href="https://certi.kidi.or.kr"
              target="_blank"
              rel="noreferrer"
              className="font-black text-[var(--accent)] underline"
            >
              보험개발원 시험 홈페이지
            </a>{" "}
            ·{" "}
            <a
              href="https://sonsain.com/knowledge/guide/2cha-study"
              target="_blank"
              rel="noreferrer"
              className="font-black text-[var(--accent)] underline"
            >
              2차 공부법 정리
            </a>
          </li>
        </ul>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onGoTab("exam")}
            className="rounded-2xl bg-[var(--surface2)] py-3 font-black text-[var(--accent)]"
          >
            📝 1차 기출 분해로
          </button>
          <button
            type="button"
            onClick={() => onGoTab("must")}
            className="rounded-2xl bg-[var(--surface2)] py-3 font-black text-[var(--accent)]"
          >
            🔢 숫자 필수 암기로
          </button>
        </div>
      </div>

      {/* 과목 고르기 */}
      <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="2차 과목 고르기">
        {SUBJECT_META.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={subject === s.id}
            onClick={() => setSubject(s.id)}
            className={`rounded-full px-4 py-2.5 font-black shadow-sm ${
              subject === s.id
                ? "text-white"
                : "bg-[var(--surface)] text-[var(--dim)]"
            }`}
            style={subject === s.id ? { background: s.color } : undefined}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="mt-3 rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
        <h3 className="text-lg font-black" style={{ color: meta.color }}>
          {meta.full}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">{meta.bone}</p>
        <div className="mt-3 grid grid-cols-2 gap-2 text-center text-sm">
          <div className="rounded-xl bg-[var(--surface2)] px-2 py-3">
            <p className="text-xs font-bold text-[var(--dim)]">핵심 목차 주제</p>
            <p className="mt-0.5 font-black">{knowTopics} / {subjectTopics.length}개 외움</p>
          </div>
          <div className="rounded-xl bg-[var(--surface2)] px-2 py-3">
            <p className="text-xs font-bold text-[var(--dim)]">과목 용어</p>
            <p className="mt-0.5 font-black">{knowTerms} / {subjectTerms.length}개 외움</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onSubjectCards(subject)}
          className="mt-3 w-full rounded-2xl py-3 font-black text-white"
          style={{ background: meta.color }}
        >
          🃏 {meta.label} 용어 카드로 외우기 ({subjectTerms.length}개)
        </button>
        <p className="mt-2 text-sm text-[var(--dim)]">
          용어는 퀴즈·빈칸·게임에도 같은 과목으로 나와요. 아래 주제를 눌러
          핵심 목차를 펼치고, 외웠으면 표시해 두세요.
        </p>
      </div>

      {/* 핵심 목차 주제 */}
      <h3 className="mt-5 text-lg font-black">📌 {meta.label} 핵심 목차 {subjectTopics.length}주제</h3>
      <div className="mt-2 space-y-2">
        {subjectTopics.map((t, i) => {
          const status = statusByKey.get(`s2-${t.id}`);
          const open = openTopic === t.id;
          return (
            <div key={t.id} className="rounded-[var(--radius)] bg-[var(--surface)] shadow-sm">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenTopic(open ? "" : t.id)}
                className="flex w-full items-center gap-2 px-4 py-3.5 text-left"
              >
                <span
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-black text-white"
                  style={{ background: status === "know" ? "var(--mint)" : meta.color }}
                >
                  {status === "know" ? "✓" : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-black">{t.title}</span>
                  <span className="block truncate text-sm text-[var(--dim)]">{t.prompt}</span>
                </span>
                <span aria-hidden className="shrink-0 font-black text-[var(--dim)]">
                  {open ? "▲" : "▼"}
                </span>
              </button>
              {open && (
                <div className="px-4 pb-4">
                  <p className="rounded-xl bg-[var(--surface2)] px-3.5 py-3 font-bold leading-relaxed">
                    {t.prompt}
                  </p>
                  <ol className="mt-3 list-decimal space-y-1.5 pl-5 leading-relaxed">
                    {t.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ol>
                  <p className="mt-3 rounded-xl px-3.5 py-3 text-sm font-bold leading-relaxed" style={{ background: "color-mix(in srgb, var(--amber) 18%, transparent)" }}>
                    ⚠️ 함정 · {t.trap}
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => mark.mutate({ key: `s2-${t.id}`, status: "learning" })}
                      className="rounded-2xl py-2.5 text-sm font-black text-[#5c3d00]"
                      style={{ background: "var(--amber)" }}
                    >
                      헷갈려요
                    </button>
                    <button
                      type="button"
                      onClick={() => mark.mutate({ key: `s2-${t.id}`, status: "know" })}
                      className="rounded-2xl py-2.5 text-sm font-black text-white"
                      style={{ background: "var(--mint)" }}
                    >
                      외웠어요
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEssayTopicId(t.id);
                        onNotice(`약술 연습 주제를 바꿨어요 · ${t.title}`);
                      }}
                      className="rounded-2xl bg-[var(--accent)] py-2.5 text-sm font-black text-[var(--on-accent)]"
                    >
                      ✍️ 이 주제로 쓰기
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <Calculators />

      {/* 약술 연습 */}
      <section aria-label="2차 약술 연습" className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
        <h3 className="text-lg font-black">✍️ 약술 쓰기 연습 + AI 첨삭</h3>
        <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
          목차부터 잡고, 시간을 재고 써 보세요. 첨삭하면 추정 점수(10점
          만점), 빠진 쟁점, 틀린 부분, 모범 목차와 모범 답안을 만들어
          저장해요. 다른 탭에 다녀와도 적어 둔 답안은 그대로 남아요.
        </p>
        <label className="mt-3 block">
          <span className="mb-1 block text-sm font-black">연습 주제</span>
          <select
            aria-label="약술 연습 주제 고르기"
            value={essayTopicId}
            onChange={(e) => setEssayTopicId(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-3 font-bold outline-none focus:border-[var(--accent)]"
          >
            {SUBJECT_META.map((s) => (
              <optgroup key={s.id} label={s.full}>
                {TOPICS.filter((t) => t.subject === s.id).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={randomTopic}
            className="rounded-2xl bg-[var(--surface2)] py-2.5 text-sm font-black text-[var(--accent)]"
          >
            🎲 {meta.label} 랜덤 주제
          </button>
          <button
            type="button"
            onClick={() => {
              const outline = essayTopic.points
                .map((point, i) => `${i + 1}. ${point.split(":")[0]}`)
                .join("\n");
              setDraft((prev) => (prev.trim() ? prev : `Ⅰ. 서론\nⅡ. 본론\n${outline}\nⅢ. 결론\n`));
              onNotice("목차 틀을 넣었어요. 각 항목 아래에 내용을 채워 보세요.");
            }}
            className="rounded-2xl bg-[var(--surface2)] py-2.5 text-sm font-black text-[var(--accent)]"
          >
            목차 틀 넣기
          </button>
        </div>
        <p className="mt-3 rounded-xl bg-[var(--surface2)] px-3.5 py-3 font-bold leading-relaxed">
          [{essayTopic.subject}] {essayTopic.prompt}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {[10, 25, 45, 90].map((min) => (
            <button
              key={min}
              type="button"
              aria-pressed={timerMin === min}
              onClick={() => setTimerMin(min)}
              className={`rounded-full px-3.5 py-2 text-sm font-black shadow-sm ${
                timerMin === min
                  ? "bg-[var(--accent)] text-[var(--on-accent)]"
                  : "bg-[var(--surface2)] text-[var(--dim)]"
              }`}
            >
              {min}분
            </button>
          ))}
          {remainSec === null ? (
            <button
              type="button"
              onClick={() => setRemainSec(timerMin * 60)}
              className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-black text-[var(--on-accent)]"
            >
              ▶ 타이머 시작
            </button>
          ) : (
            <>
              <span role="status" className="rounded-full bg-[var(--surface2)] px-4 py-2 font-black text-[var(--accent)]">
                ⏱ {fmtTime(remainSec)} 남음
              </span>
              <button
                type="button"
                onClick={() => setRemainSec(null)}
                className="rounded-full bg-[var(--surface2)] px-4 py-2 text-sm font-black text-[var(--dim)]"
              >
                타이머 끄기
              </button>
            </>
          )}
          <span className="ml-auto text-sm font-bold text-[var(--dim)]">
            {draft.trim().length.toLocaleString()}자
          </span>
        </div>

        <label className="mt-3 block">
          <span className="sr-only">약술 답안 쓰기</span>
          <textarea
            {...FIELDS.gradeSecondEssay.answer}
            aria-label="약술 답안 쓰기"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={12}
            placeholder={"Ⅰ. 서론 — 문제의 소재를 한두 줄로\nⅡ. 본론 — 요건·숫자·구별 포인트를 목차로\nⅢ. 결론 — 사안 적용과 정리"}
            className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 leading-relaxed outline-none focus:border-[var(--accent)]"
          />
        </label>
        <div className="mt-2 grid grid-cols-[1fr_auto] gap-2">
          <button
            type="button"
            onClick={grade}
            disabled={grading}
            className="rounded-2xl bg-[var(--accent)] py-3.5 font-black text-[var(--on-accent)] disabled:opacity-50"
          >
            {grading ? "첨삭 중이에요… 다른 탭에서 공부해도 돼요" : "AI 첨삭받기"}
          </button>
          <button
            type="button"
            onClick={() => setDraft("")}
            className="rounded-2xl bg-[var(--surface2)] px-4 py-3.5 font-black text-[var(--dim)]"
          >
            지우기
          </button>
        </div>
      </section>

      {/* 첨삭 기록 */}
      <section aria-label="약술 첨삭 기록" className="mt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-black">📚 첨삭 기록</h3>
          <div
            className="flex items-center gap-1 rounded-full bg-[var(--surface)] p-1 shadow-sm"
            role="group"
            aria-label="첨삭 결과 글자 크기"
          >
            <span className="px-1.5 text-sm font-black text-[var(--dim)]">
              글자
            </span>
            {(Object.keys(ESSAY_FONT_LABEL) as EssayFontSize[]).map(
              (size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setEssayFont(size)}
                  aria-pressed={essayFont === size}
                  className={`rounded-full px-3 py-1.5 text-sm font-black ${
                    essayFont === size
                      ? "bg-[var(--accent)] text-[var(--on-accent)]"
                      : "bg-[var(--surface2)] text-[var(--dim)]"
                  }`}
                >
                  {ESSAY_FONT_LABEL[size]}
                </button>
              ),
            )}
          </div>
        </div>
        {attempts.isPending && (
          <p className="mt-2 text-[var(--dim)]">기록을 불러오는 중이에요…</p>
        )}
        {attempts.data && attempts.data.attempts.length === 0 && (
          <p className="mt-2 rounded-[var(--radius)] bg-[var(--surface)] p-4 leading-relaxed text-[var(--dim)] shadow-sm">
            아직 첨삭 기록이 없어요. 위에서 주제를 골라 목차만이라도 써서
            첨삭받아 보세요. 빠진 쟁점이 바로 보여요.
          </p>
        )}
        <div className="mt-2 space-y-2">
          {(attempts.data?.attempts ?? []).map((a) => (
            <details key={a.id} className="rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
              <summary className="cursor-pointer font-black">
                [{a.subject}] {a.topic}{" "}
                <span className="text-[var(--accent)]">{(a.score / 10).toFixed(1)} / 10점</span>
                <span className="ml-2 text-sm font-bold text-[var(--dim)]">
                  {new Date(a.createdAt).toLocaleDateString("ko-KR")}
                </span>
              </summary>
              <p className={`mt-3 ${essayFontClass}`}>{a.feedback.verdict}</p>
              {a.feedback.strengths.length > 0 && (
                <>
                  <h4 className="mt-3 font-black text-[var(--mint)]">잘 쓴 부분</h4>
                  <ul className={`mt-1 list-disc space-y-1 pl-5 ${essayFontClass}`}>
                    {a.feedback.strengths.map((x) => <li key={x}>{x}</li>)}
                  </ul>
                </>
              )}
              {a.feedback.missing.length > 0 && (
                <>
                  <h4 className="mt-3 font-black" style={{ color: "var(--coral)" }}>빠진 쟁점</h4>
                  <ul className={`mt-1 list-disc space-y-1 pl-5 ${essayFontClass}`}>
                    {a.feedback.missing.map((x) => <li key={x}>{x}</li>)}
                  </ul>
                </>
              )}
              {a.feedback.wrong.length > 0 && (
                <>
                  <h4 className="mt-3 font-black" style={{ color: "var(--coral)" }}>틀린 부분</h4>
                  <ul className={`mt-1 list-disc space-y-1 pl-5 ${essayFontClass}`}>
                    {a.feedback.wrong.map((x) => <li key={x}>{x}</li>)}
                  </ul>
                </>
              )}
              <h4 className="mt-3 font-black">모범 목차</h4>
              <ol className={`mt-1 list-decimal space-y-1 pl-5 ${essayFontClass}`}>
                {a.feedback.modelOutline.map((x) => <li key={x}>{x}</li>)}
              </ol>
              <h4 className="mt-3 font-black">모범 답안</h4>
              <div
                className={`mt-1 space-y-3 rounded-xl bg-[var(--surface2)] px-3.5 py-3 ${essayFontClass}`}
              >
                {splitModelAnswer(
                  a.feedback.modelAnswer,
                  a.feedback.modelOutline,
                ).map((p, i) => (
                  <p key={i} className={p.heading ? "font-black" : undefined}>
                    {p.text}
                  </p>
                ))}
              </div>
              <p className={`mt-3 font-bold text-[var(--accent)] ${essayFontClass}`}>
                다음 연습 · {a.feedback.nextDrill}
              </p>
              <details className="mt-3">
                <summary className="cursor-pointer text-sm font-black text-[var(--dim)]">
                  내가 쓴 답안 보기
                </summary>
                <p
                  className={`mt-2 whitespace-pre-wrap rounded-xl bg-[var(--surface2)] px-3.5 py-3 ${essayFontClass}`}
                >
                  {a.answer}
                </p>
              </details>
              <button
                type="button"
                onClick={() => deleteAttempt.mutate(a.id)}
                className="mt-3 rounded-full bg-[var(--surface2)] px-4 py-2 text-sm font-black text-[var(--dim)]"
              >
                이 기록 삭제
              </button>
            </details>
          ))}
        </div>
      </section>

      {/* 공부 계획 */}
      <section aria-label="1차와 2차 공부 계획" className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
        <h3 className="text-lg font-black">🗓 1차·2차 같이 합격하는 공부 순서</h3>
        <ol className="mt-2 list-decimal space-y-2 pl-5 leading-relaxed">
          <li><b>1차 집중기:</b> 보험업법·보험계약법·손해사정이론 용어와 기출 240문제를 돌리고, 하루 끝 30분만 의학이론 용어를 열어 두세요. 2차에서 처음 접하는 과목이라 미리 익숙해지는 게 커요.</li>
          <li><b>1차 직후~발표 전:</b> 결과를 기다리지 말고 제3보험·자동차보험 지급기준 숫자와 계산 연습을 시작하세요. 발표 후 2차까지 약 8주뿐이에요.</li>
          <li><b>2차 집중기:</b> 네 과목 핵심 목차 48주제를 목차만 보고 말할 수 있을 때까지 돌리고, 하루 한 과목씩 90분 모의로 써 보세요. 계산 문제는 산식 순서를 소리 내어 외우세요.</li>
          <li><b>실전 모의:</b> 시험 순서(의학→책임근재→제3→자동차)와 같은 시간에 하루 네 과목을 이어서 써 보세요. 마지막 교시까지 손이 버티는 체력이 실력이에요.</li>
          <li><b>약한 과목 관리:</b> 매 과목 40점이 과락선이에요. 한 과목이 무너지면 합계와 상관없이 끝나요. 첨삭 점수가 낮은 과목부터 목차를 다시 돌리세요.</li>
        </ol>
        <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
          이 대시보드의 자료는 핵심 목차와 계산 틀을 잡기 위한 것이에요.
          최종 확인은 수험서와 표준약관·법령 원문, 보험개발원 기출문제로
          하세요. 숫자·한도는 개정될 수 있어 시험 직전 공고와 원문을 다시
          확인하는 게 안전해요.
        </p>
      </section>
    </section>
  );
}
