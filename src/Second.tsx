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
import writing from "./writing.json";

// 신체 2차 전용. 시간표는 제49회 기준이며 선발 예정 인원은 매년 공고를 따른다.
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
    bone: "골절·신경 손상과 질병의 차이를 살펴요. 관절 각도와 근력, 신체장해율과 노동능력상실률을 구별해 보세요.",
  },
  {
    id: "책임·근재",
    label: "책임·근재",
    full: "책임·근로자재해보상보험의 이론과 실무",
    time: "2교시 11:50~13:20",
    color: "#7c3aed",
    bone: "사업주가 질 책임부터 따져요. 산재보험에 가입한 사업주와 근로자의 과실이 겹친 사례에서는 같은 손해를 메운 급여를 먼저 빼고 과실을 반영해요.",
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
  points: {heading: string; sentence: string}[];
  trap: string;
}

// 목차와 논문형 연습이 동일한 문장 및 소제목을 읽는다. 진행 기록의 기존 id는 유지한다.
const topicIndex: Pick<Topic, "id" | "subject" | "title" | "trap">[] = [
  { id: "med-t01", subject: "의학이론", title: "골절의 분류와 합병증",
    trap: "피로 골절(반복 충격)과 병적 골절(골다공증·종양 등 약해진 뼈)을 일반 외상성 골절과 구별해서 써야 해요." },
  { id: "med-t02", subject: "의학이론", title: "척추 손상과 추간판탈출증",
    trap: "영상에서 디스크가 보여도 사고 때문에 생겼다고 바로 판단하지 않아요. 사고 전 증상과 신경 증상이 나타난 위치를 대조해요." },
  { id: "med-t03", subject: "의학이론", title: "두부 외상과 두개내 출혈",
    trap: "출혈이 경막의 어느 쪽에 있는지부터 써요. 명료기는 모든 경막외혈종에서 나타나는 증상이 아니에요." },
  { id: "med-t04", subject: "의학이론", title: "척수손상과 마비의 평가",
    trap: "손상 아래에 일부 감각이 남았다는 설명만으로 완전성을 정하지 않아요. 가장 아래 천수분절의 기능을 확인해요." },
  { id: "med-t05", subject: "의학이론", title: "말초신경손상과 근전도검사",
    trap: "손상이 생긴 때와 검사일을 나란히 적어요. 초기 검사만으로 회복 여부나 장해를 단정하기 어려워요." },
  { id: "med-t06", subject: "의학이론", title: "관절운동범위와 근력 평가",
    trap: "움직이지 않아도 근수축이 보이거나 만져지면 일반적인 0~5등급 평가에서 1등급이에요. 0등급은 근수축이 없어요." },
  { id: "med-t07", subject: "의학이론", title: "맥브라이드·AMA 장해평가",
    trap: "자배법 후유장애 급수와 노동능력상실률이 반드시 일치하지 않는다는 점을 꼭 써요." },
  { id: "med-t08", subject: "의학이론", title: "복합부위통증증후군(CRPS)",
    trap: "진단과 장해율 평가에 쓴 기준을 각각 밝혀요. 근거 없이 다른 장해 항목의 수치를 옮겨 쓰지 않아요." },
  { id: "med-t09", subject: "의학이론", title: "뇌졸중의 분류와 보험 쟁점",
    trap: "지주막하출혈은 외상으로도 생길 수 있어요. 출혈 위치와 원인을 나눠 보세요." },
  { id: "med-t10", subject: "의학이론", title: "심근경색과 협심증",
    trap: "흉통이 몇 분간 이어졌는지만으로 병명을 가리지 않아요. 심근 손상과 허혈의 근거를 함께 확인해요." },
  { id: "med-t11", subject: "의학이론", title: "당뇨병·고혈압과 외상 치료",
    trap: "기왕증이 있다고 무조건 감액되는 게 아니에요. 사고와의 기여 정도를 따져요." },
  { id: "med-t12", subject: "의학이론", title: "화상의 분류와 평가",
    trap: "화상의 깊이, 면적, 보험금 지급 조건은 각각 따져요. 진단비와 흉터성형수술비의 요건도 달라요." },
  { id: "liab-t01", subject: "책임·근재", title: "불법행위 책임의 성립 요건",
    trap: "계약책임(채무불이행)과 불법행위책임을 구별하고, 청구권 경합을 언급하면 좋아요." },
  { id: "liab-t02", subject: "책임·근재", title: "사용자책임과 구상권",
    trap: "사무집행 관련성은 외형상 직무 범위인지로 판단해요. 개인적 일탈과 구별해요." },
  { id: "liab-t03", subject: "책임·근재", title: "공작물책임과 시설 배상",
    trap: "점유자 먼저, 소유자 다음. 순서를 뒤집으면 안 돼요." },
  { id: "liab-t04", subject: "책임·근재", title: "배상청구기준과 사고발생기준",
    trap: "피해자가 처음 배상을 요구한 날과 피보험자가 보험회사에 알린 날을 나눠 적으세요." },
  { id: "liab-t05", subject: "책임·근재", title: "영업배상책임보험의 면책조항",
    trap: "가족이나 직원이라는 이유만으로 보상 여부를 단정하지 말고 해당 약관의 피보험자·면책 범위와 예외를 확인해요." },
  { id: "liab-t06", subject: "책임·근재", title: "의무배상책임보험의 종류와 한도",
    trap: "숫자는 법령 개정으로 바뀔 수 있어요. 시험 직전 최신 한도를 확인하는 습관이 중요해요." },
  { id: "liab-t07", subject: "책임·근재", title: "산재보험 급여의 종류",
    trap: "휴업급여는 산재보험상 평균임금의 70%가 원칙이에요. 자동차보험의 휴업손해는 인정된 수입 감소액의 85%를 적용하는 예예요." },
  { id: "liab-t08", subject: "책임·근재", title: "업무상 재해의 판단 기준",
    trap: "근로자의 단순 부주의와 법에서 따로 정한 지급 제외 사유를 구분해요. 산재급여와 민사상 과실상계는 따로 검토해요." },
  { id: "liab-t09", subject: "책임·근재", title: "근재보험의 구조",
    trap: "재해보상확장담보는 보상 범위를 넓히는 특약이에요. 사용자배상책임담보에서는 사용자가 질 민사상 배상책임부터 따져요." },
  { id: "liab-t10", subject: "책임·근재", title: "근재 손해액 산정 순서",
    trap: "예시는 제3자 개입 없이 산재보험에 든 사업주와 근로자의 과실이 겹친 경우예요. 대법원 2023다297141 판결의 전제를 확인하세요." },
  { id: "liab-t11", subject: "책임·근재", title: "손익상계와 이중청구 금지",
    trap: "공단의 대위 상대를 판단할 때는 같은 사업주의 지휘 아래 업무상 위험을 함께 부담했는지 확인해요. 대법원 2022다214040 전원합의체 판결을 참고하세요." },
  { id: "liab-t12", subject: "책임·근재", title: "호프만식과 라이프니츠식",
    trap: "소송에서도 호프만식을 쓸 수 있어요. 가동기간과 소득이 없는 기간을 구분하세요. 대법원 2022다211393" },
  { id: "third-t01", subject: "제3보험", title: "상해의 3요건",
    trap: "병명만 보고 사고 원인을 단정하지 않아요. 사고와 증상이 발생한 순서, 외부 원인의 작용을 확인해요." },
  { id: "third-t02", subject: "제3보험", title: "장해분류표의 구조와 지급률",
    trap: "생명보험 표준약관 장해분류표를 적용하면 치료 종료 후 5년 이상인 한시장해는 해당 장해지급률의 20%를 적용해요. 계약의 약관을 먼저 확인하세요." },
  { id: "third-t03", subject: "제3보험", title: "후유장해 판정 시기와 진단서",
    trap: "180일은 모든 장해의 의무 대기기간이 아니에요. 해당 장해의 별도 판정 시기와 예외를 먼저 확인해요." },
  { id: "third-t04", subject: "제3보험", title: "실손의료보험의 보상 구조",
    trap: "제49회 제3보험 6번처럼 전환일 전후에 진료를 받았다면, 진료일별로 적용할 약관을 먼저 고르세요." },
  { id: "third-t05", subject: "제3보험", title: "암 진단비와 진단확정",
    trap: "암이 의심된다는 말과 약관상 진단확정은 달라요. 병리학적 진단이 어려운 경우 인정하는 증거도 계약마다 확인해요." },
  { id: "third-t06", subject: "제3보험", title: "뇌혈관·허혈성심장질환 담보 범위",
    trap: "담보 이름만 보고 판단하면 안 돼요. 약관 정의와 코드 범위가 기준이에요." },
  { id: "third-t07", subject: "제3보험", title: "수술비 담보와 수술의 정의",
    trap: "시술과 수술을 구별해요. 약관 수술 정의에 드는지가 기준이에요." },
  { id: "third-t08", subject: "제3보험", title: "간병보험과 치매 판정",
    trap: "가벼운 건망증은 치매 기준에 못 미칠 수 있어요. 등급 기준을 써요." },
  { id: "third-t09", subject: "제3보험", title: "고지의무 위반과 보험금 지급",
    trap: "가입 전부터 같은 직업이었다면, 가입 시 잘못 알린 사실을 계약 후 직업 변경으로 볼 수 없어요. 상법 제651조·제652조·제655조" },
  { id: "third-t10", subject: "제3보험", title: "정액담보와 실손담보의 중복",
    trap: "실손은 보상 범위가 겹치는지부터, 정액은 계약마다 지급사유를 충족하는지부터 살펴요." },
  { id: "third-t11", subject: "제3보험", title: "담보별 보험금 산정 사례",
    trap: "담보마다 지급 조건이 달라요. 조건 충족 여부를 하나씩 표로 검토해요." },
  { id: "third-t12", subject: "제3보험", title: "면책사유와 보험금 청구",
    trap: "면책은 담보별로 달라요. '전부 면책'이라고 단정하면 안 돼요." },
  { id: "auto-t01", subject: "자동차보험", title: "운행자책임과 면책 요건",
    trap: "민법 불법행위책임과 자배법 운행자책임을 구별해요. 자배법이 특별법으로 우선해요." },
  { id: "auto-t02", subject: "자동차보험", title: "대인배상Ⅰ과 대인배상Ⅱ",
    trap: "대인배상Ⅰ의 사망 최저액과 부상 진료비 관련 특례를 확인해요. 등급별 한도 전액이 자동 지급되지는 않아요." },
  { id: "auto-t03", subject: "자동차보험", title: "부상 지급기준 계산",
    trap: "2026년 개정된 향후치료비 기준은 10월 25일 이후 책임이 개시되는 계약에 적용해요. 실제 치료비와 향후치료비를 구별하세요." },
  { id: "auto-t04", subject: "자동차보험", title: "후유장애 지급기준 계산",
    trap: "후유장애 등급(자배법)과 노동능력상실률은 같은 숫자가 아니에요." },
  { id: "auto-t05", subject: "자동차보험", title: "사망 지급기준 계산",
    trap: "사망일에서 지급일까지의 월수와 지급일 이후 취업가능연한까지의 월 호프만계수를 더해요. 합계는 240이 한도예요." },
  { id: "auto-t06", subject: "자동차보험", title: "과실비율과 과실상계",
    trap: "과실상계 전 합계, 과실상계 후 금액, 치료관계비·간병비 특례와 보상한도를 차례로 표시해요." },
  { id: "auto-t07", subject: "자동차보험", title: "자기신체사고와 자동차상해",
    trap: "자기신체사고와 자동차상해는 계산 방식이 달라요. 이름이 비슷해 섞기 쉬워요." },
  { id: "auto-t08", subject: "자동차보험", title: "직접청구권과 가불금",
    trap: "가불금은 공짜 돈이 아니에요. 최종 정산에서 빼요." },
  { id: "auto-t09", subject: "자동차보험", title: "무보험·뺑소니와 보장사업",
    trap: "내 담보(무보험상해)와 나라 제도(보장사업)를 구별해요." },
  { id: "auto-t10", subject: "자동차보험", title: "현실소득액과 휴업손해 증명",
    trap: "부상으로 쉬는 동안의 수입 감소와 장래 상실수익액의 소득 기준을 구별해요." },
  { id: "auto-t11", subject: "자동차보험", title: "합의와 판결 기준의 차이",
    trap: "합의 범위와 합의할 때 손해를 예상할 수 있었는지부터 살펴요. 소송을 하면 금액이 늘어난다고 단정할 수 없어요." },
  { id: "auto-t12", subject: "자동차보험", title: "음주·무면허 사고와 사고부담금",
    trap: "피해자에게 지급할 금액과 지급 뒤 누가 부담해야 하는 금액을 구분해요. 위반 종류와 승낙 관계를 확인해요." },
];

export const TOPICS: Topic[] = topicIndex.map(topic => {
  const lesson = writing.find(item => item.subject === topic.subject && item.title === topic.title);
  if (!lesson) throw new Error("논문형 목차 누락 · " + topic.id);
  return {
    ...topic,
    prompt: lesson.prompt,
    points: lesson.parts.map(([heading, , sentence]) => ({heading, sentence})),
  };
});

const won = (n: number) =>
  `${Math.round(n).toLocaleString("ko-KR")}원`;

// Do not silently strip minus signs or turn an invalid amount into a zero.
function parseNum(value: string): number {
  const v = value.trim();
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(v)) return NaN;
  const n = Number(v.replaceAll(",", ""));
  return Number.isFinite(n) && n <= Number.MAX_SAFE_INTEGER ? n : NaN;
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

function CalcResult({ rows, total, error, label = "합계" }: { rows: [string, string][]; total: string; error?: string; label?: string }) {
  if (error) return <p role="alert" className="mt-3 rounded-xl bg-[var(--surface2)] p-3 text-sm font-bold">{error}</p>;
  return (
    <div aria-live="polite" className="mt-4 rounded-2xl bg-[var(--surface2)] p-4">
      {rows.map(([label, value]) => (
        <p key={label} className="flex flex-wrap items-baseline justify-between gap-x-3 py-1 text-sm">
          <span className="font-bold text-[var(--dim)]">{label}</span>
          <span className="text-right font-black">{value}</span>
        </p>
      ))}
      <p className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3 border-t border-[var(--border)] pt-2">
        <span className="font-black">{label}</span>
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
  const [elapsedMonths, setElapsedMonths] = useState("0");
  const [age65, setAge65] = useState(false);
  const [homeNursing, setHomeNursing] = useState(false);
  const [injuryAward, setInjuryAward] = useState("0");
  // 근재
  const [activeLoss, setActiveLoss] = useState("20000000");
  const [passiveLoss, setPassiveLoss] = useState("80000000");
  const [wijaryo, setWijaryo] = useState("30000000");
  const [workerFault, setWorkerFault] = useState("20");
  const [medicalPaid, setMedicalPaid] = useState("10000000");
  const [incomePaid, setIncomePaid] = useState("40000000");
  const [limit, setLimit] = useState("100000000");
  // 제3 장해
  const [joinAmount, setJoinAmount] = useState("100000000");
  const [rates, setRates] = useState("15,15,10");
  const [basicCover, setBasicCover] = useState(true);
  const [twentyCover, setTwentyCover] = useState(false);
  const [fiftyCover, setFiftyCover] = useState(false);
  // 실손
  const [expenseCap, setExpenseCap] = useState("200000");
  const [nonCoveredCap, setNonCoveredCap] = useState("200000");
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

  let error = "";
  const read = (value: string, label: string, max = Number.MAX_SAFE_INTEGER, whole = true, min = 0) => {
    const n = parseNum(value);
    if (!Number.isFinite(n) || n < min || n > max || (whole && !Number.isInteger(n))) {
      const range = max === Number.MAX_SAFE_INTEGER ? "0 이상" : min + "~" + max;
      error ||= label + "에 " + range + "의 " + (whole ? "정수" : "숫자") + "를 입력하세요.";
      return 0;
    }
    return n;
  };
  // 지급일까지 이미 지난 월수에는 장래기간의 중간이자 할인계수를 곱하지 않는다.
  const incomeFactor = () => Math.min(240,
    read(elapsedMonths, "지급일까지 경과월수") + read(hoffman, "지급일 이후 호프만계수", Number.MAX_SAFE_INTEGER, false)
  );
  const factorFields = (
    <>
      <NumField label="지급일까지 경과월수" value={elapsedMonths} onChange={setElapsedMonths} suffix="월" />
      <NumField label="지급일 이후 호프만계수" value={hoffman} onChange={setHoffman} />
    </>
  );
  let body: ReactNode = null;
  if (mode === "injury") {
    const g = read(grade, "상해급수", 14, true, 1);
    const wijaryoAmt = INJURY_WIJARYO[g] ?? 0;
    const hyueop = read(dailyIncome, "1일 수입감소액") * read(restDays, "휴업일수") * 0.85;
    const treat = read(treatCost, "치료관계비");
    const transport = read(visitDays, "통원일수") * 8000;
    const sum = wijaryoAmt + hyueop + treat + transport;
    const fraction = read(fault, "피해자 과실비율", 100, false);
    const after = sum * (1 - fraction / 100);
    body = (
      <>
        <p className="text-sm leading-relaxed text-[var(--dim)]">
          예시에서 휴업손해는 입증된 수입 감소액의 85%, 통원일별 그 밖의 손해배상금은 하루 8,000원이에요.
          간병비·향후치료비·별도 입원비용 등은 제외한 연습이에요. 대인배상Ⅰ의 과실상계 후 부상보험금이 치료관계비와 간병비의 합계보다 적으면 상해급별 한도에서 해당 합계를 보상해요. 아래 계산은 이 특례를 반영하기 전이에요.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <NumField label="상해급수 (1~14)" value={grade} onChange={setGrade} suffix="급" />
          <NumField label="피해자 과실비율" value={fault} onChange={setFault} suffix="%" />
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
            ["통원일별 그 밖의 손해배상금", won(transport)],
            ["과실상계 전 합계", won(sum)],
          ]}
          error={error} label="과실 반영액 · 특례와 한도 적용 전" total={won(after)}
        />
      </>
    );
  } else if (mode === "disability") {
    const rate = read(lossRate, "노동능력상실률", 100, false);
    const nursing = rate === 100 && homeNursing;
    const base = nursing ? (age65 ? 50000000 : 80000000) : (age65 ? 40000000 : 45000000);
    const disabilityAward =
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
    const factor = incomeFactor();
    const sangsil = read(monthly, "월평균 현실소득") * (rate / 100) * factor;
    const injuryAmount = read(injuryAward, "부상 위자료");
    const wijaryoAmt = sangsil > 0 ? Math.max(disabilityAward, injuryAmount) : 0;
    body = (
      <>
        <p className="text-sm leading-relaxed text-[var(--dim)]">
          후유장애 위자료는 상실률 50% 이상이면 기준액 {won(base)} × 상실률 × 85%, 0% 초과 50% 미만이면 구간별 정액이에요.
          상실수익액이 지급되면 부상 위자료와 비교해 더 큰 금액을 적용해요. 노동능력상실일부터 지급일까지 지난 월수와 지급일 이후 남은 기간의 호프만계수를 더해요. 합계의 상한은 240이에요.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <NumField label="월평균 현실소득" value={monthly} onChange={setMonthly} suffix="원" />
          <NumField label="노동능력상실률" value={lossRate} onChange={(value) => { setLossRate(value); if (parseNum(value) !== 100) setHomeNursing(false); }} suffix="%" />
          {factorFields}
          <label className="flex items-end gap-2 pb-2">
            <input type="checkbox" checked={age65} onChange={(e) => setAge65(e.target.checked)} className="h-5 w-5" />
            <span className="text-sm font-black">판정 당시 65세 이상</span>
          </label>
          <NumField label="부상 위자료" value={injuryAward} onChange={setInjuryAward} suffix="원" />
          <label className="flex items-center gap-2 text-sm font-bold">
            <input type="checkbox" checked={nursing} disabled={rate !== 100} onChange={e => setHomeNursing(e.target.checked)} className="h-5 w-5 shrink-0" />
            가정간호비 지급 대상
          </label>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">상실률 100%이고 상시 개호 등 약관 요건을 충족할 때만 선택해요. 간호비 자체는 별도예요.</p>
        <CalcResult
          rows={[
            ["적용계수 (최대 240)", String(factor)],
            ["위자료 비교 전 기준액", won(disabilityAward)],
            ["적용 위자료", won(wijaryoAmt)],
            ["상실수익액", won(sangsil)],
          ]}
          error={error} label="후유장애 연습액 · 과실과 한도 적용 전" total={won(wijaryoAmt + sangsil)}
        />
      </>
    );
  } else if (mode === "death") {
    const wijaryoAmt = age65 ? 50000000 : 80000000;
    const factor = incomeFactor();
    const sangsil = read(monthly, "월평균 현실소득") * (2 / 3) * factor;
    body = (
      <>
        <p className="text-sm leading-relaxed text-[var(--dim)]">
          사망 위자료는 65세 미만 8,000만원·65세 이상 5,000만원, 장례비는
          500만원이에요. 월평균 현실소득에서 생활비 1/3을 빼고 적용계수를 곱해요.
          사망일부터 지급일까지 지난 월수와 지급일 이후 취업가능기간의 호프만계수를 더하되 240을 넘지 않아요. 정년·고령자 등의 특례는 문제 조건으로 먼저 판단해요.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <NumField label="월평균 현실소득" value={monthly} onChange={setMonthly} suffix="원" />
          {factorFields}
          <label className="flex items-end gap-2 pb-2">
            <input type="checkbox" checked={age65} onChange={(e) => setAge65(e.target.checked)} className="h-5 w-5" />
            <span className="text-sm font-black">사망 당시 65세 이상</span>
          </label>
        </div>
        <CalcResult
          rows={[
            ["적용계수 (최대 240)", String(factor)],
            ["사망 위자료", won(wijaryoAmt)],
            ["장례비", won(5000000)],
            ["상실수익액 (생활비 1/3 공제)", won(sangsil)],
          ]}
          error={error} label="사망 연습액 · 과실과 한도 적용 전" total={won(wijaryoAmt + 5000000 + sangsil)}
        />
      </>
    );
  } else if (mode === "geunjae") {
    const medical = read(activeLoss, "치료비");
    const medicalBenefit = read(medicalPaid, "요양급여");
    const income = read(passiveLoss, "일실수입");
    const incomeBenefit = read(incomePaid, "해당 기간 소득 보전 급여");
    const liability = 1 - read(workerFault, "근로자 과실비율", 100, false) / 100;
    const residualMedical = Math.max(0, medical - medicalBenefit);
    const residualIncome = Math.max(0, income - incomeBenefit);
    const remaining = (residualMedical + residualIncome) * liability;
    const mental = read(wijaryo, "확정 위자료");
    const excess = remaining + mental;
    const paid = Math.min(excess, read(limit, "보상한도"));
    body = (
      <>
        <p className="text-sm leading-relaxed text-[var(--dim)]">
          제3자 개입 없이 산재보험 가입 사업주의 잘못과 근로자 과실이 겹친 예시예요. <b>같은 손해에 받은 산재급여를 먼저 빼고 남은 금액에 과실을 반영해요.</b>
          위자료는 이미 과실을 고려해 정한 액수를 넣어요. 자기부담금은 없는 예시예요.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <NumField label="치료비" value={activeLoss} onChange={setActiveLoss} suffix="원" />
          <NumField label="요양급여" value={medicalPaid} onChange={setMedicalPaid} suffix="원" />
          <NumField label="일실수입" value={passiveLoss} onChange={setPassiveLoss} suffix="원" />
          <NumField label="같은 기간 휴업·장해급여" value={incomePaid} onChange={setIncomePaid} suffix="원" />
          <NumField label="근로자 과실비율" value={workerFault} onChange={setWorkerFault} suffix="%" />
          <NumField label="확정 위자료" value={wijaryo} onChange={setWijaryo} suffix="원" />
          <NumField label="보상한도 (1인당)" value={limit} onChange={setLimit} suffix="원" />
        </div>
        <CalcResult error={error} label="한도 적용 후"
          rows={[
            ["치료비 − 요양급여", won(residualMedical)],
            ["일실수입 − 대응 급여", won(residualIncome)],
            ["남은 재산손해에 과실 반영", won(remaining)],
            ["확정 위자료", won(mental)],
            ["보상한도 적용 전", won(excess)],
          ]}
          total={won(paid)}
        />
        <a href="https://www.law.go.kr/precInfoP.do?precSeq=607205" className="mt-2 inline-block text-xs font-bold underline" target="_blank" rel="noreferrer">대법원 2025. 6. 26. 선고 2023다297141</a>
      </>
    );
  } else if (mode === "third") {
    const join = read(joinAmount, "선택 담보별 가입금액");
    const parts = rates.trim().split(/\s*,\s*|\s+/);
    const list = parts.map(v => read(v, "개별 지급률", 100, false));
    const totalRate = Math.min(100, Math.round(list.reduce((a, b) => a + b, 0) * 1e8) / 1e8);
    const amount = join * totalRate / 100;
    const payouts: [string, string][] = [["적용 지급률", totalRate + "%"]];
    let total = 0;
    if (basicCover) { total += amount; payouts.push(["기본 비례형", won(amount)]); }
    if (twentyCover) {
      total += totalRate >= 20 ? amount : 0;
      payouts.push(["20% 이상 비례형", totalRate >= 20 ? won(amount) : "기준 미달"]);
    }
    if (fiftyCover) {
      total += totalRate >= 50 ? join : 0;
      payouts.push(["50% 이상 정액형", totalRate >= 50 ? won(join) : "기준 미달"]);
    }
    if (!basicCover && !twentyCover && !fiftyCover) error ||= "가입한 담보를 하나 이상 골라 주세요.";
    body = (
      <>
        <p className="text-sm leading-relaxed text-[var(--dim)]">
          같은 사고로 합산이 허용된 장해만 입력해요. 적용 지급률은 최대 100%예요.
          선택한 담보의 가입금액이 모두 같고, 각 담보의 지급 조건과 한도는 아래에 표시한 대로 가정해요. 실제 계약에서는 같은 부위·파생 장해, 이미 있던 장해와 최저 지급률부터 확인하세요.
        </p>
        <div className="mt-3 grid gap-3">
          <NumField label="선택 담보별 가입금액" value={joinAmount} onChange={setJoinAmount} suffix="원" />
          <NumField label="부위별 지급률 (쉼표로 구분)" value={rates} onChange={setRates} suffix="%" />
        </div>
        <fieldset className="mt-3 grid gap-2 text-sm">
          <legend className="mb-2 font-black">가입한 담보만 선택</legend>
          <label className="flex items-center gap-2"><input type="checkbox" checked={basicCover} onChange={e => setBasicCover(e.target.checked)} />기본 비례형 · 가입금액 × 지급률</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={twentyCover} onChange={e => setTwentyCover(e.target.checked)} />20% 이상 비례형 · 가입금액 × 지급률</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={fiftyCover} onChange={e => setFiftyCover(e.target.checked)} />50% 이상 정액형 · 가입금액 전액</label>
        </fieldset>
        <CalcResult rows={payouts} label="선택한 담보 합계" error={error} total={won(total)} />
      </>
    );
  } else {
    const g = read(geupyeo, "급여 본인부담금");
    const b = read(bigeupyeo, "일반 비급여 진료비");
    const gDeduct = Math.min(g, Math.max(g * 0.2, outpatient ? (bigHospital ? 20000 : 10000) : 0));
    const bDeduct = Math.min(b, Math.max(b * 0.3, outpatient ? 30000 : 0));
    const gPaid = Math.min(g - gDeduct, outpatient ? read(expenseCap, "급여 통원 한도") : g);
    const bPaid = Math.min(b - bDeduct, outpatient ? read(nonCoveredCap, "비급여 통원 한도") : b);
    body = (
      <>
        <h4 className="font-black">4세대 실손 · 한 번의 진료</h4>
        <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
          환급금을 뺀 보장 대상 비용을 넣어요. 급여 20%, 일반 비급여 30%를 공제해요.
          통원은 최소공제액과 비교해 큰 쪽을 빼고 각각의 한도를 적용해요.
          일반 비급여 특약에 가입했고 3대 비급여 항목과 상급병실료 차액 등 별도 산식은 제외해요. 연간 한도와 횟수는 충분하고 급여 자기부담 상한에는 닿지 않는 예시예요.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <NumField label="급여 본인부담금" value={geupyeo} onChange={setGeupyeo} suffix="원" />
          <NumField label="일반 비급여 진료비" value={bigeupyeo} onChange={setBigeupyeo} suffix="원" />
          <label className="flex items-center gap-2 text-sm font-bold">
            <input type="checkbox" checked={outpatient} onChange={e => setOutpatient(e.target.checked)} className="h-5 w-5" />
            통원 진료
          </label>
          {outpatient && <>
            <label className="flex items-center gap-2 text-sm font-bold">
              <input type="checkbox" checked={bigHospital} onChange={e => setBigHospital(e.target.checked)} className="h-5 w-5" />
              상급종합·종합병원
            </label>
            <NumField label="급여 통원 1회 한도" value={expenseCap} onChange={setExpenseCap} suffix="원" />
            <NumField label="비급여 통원 1회 한도" value={nonCoveredCap} onChange={setNonCoveredCap} suffix="원" />
          </>}
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[var(--dim)]">
          {outpatient ? "급여 최소공제액은 병·의원 1만 원, 종합·상급종합병원 2만 원이에요. 일반 비급여는 3만 원이에요. 한도는 문제의 조건에 맞춰요." : "입원 예시에서는 급여 자기부담 상한에 아직 이르지 않은 경우를 계산해요."}
        </p>
        <CalcResult error={error} label="4세대 예시 보상액"
          rows={[
            ["급여 공제액", won(gDeduct)],
            ["일반 비급여 공제액", won(bDeduct)],
            ["급여 보상액", won(gPaid)],
            ["일반 비급여 보상액", won(bPaid)],
          ]}
          total={won(gPaid + bPaid)}
        />
        <details className="mt-3 rounded-xl bg-[var(--surface2)] p-3 text-sm leading-relaxed">
          <summary className="cursor-pointer font-black">제49회 제3보험 6번 · 4세대와 5세대 통원 비교</summary>
          <p className="mt-2">전환일과 진료일을 먼저 표시해요. 5세대 급여 통원은 건강보험 본인부담률 적용액, 20% 적용액, 병원별 최소공제액 중 가장 큰 금액을 빼요.</p>
          <p className="mt-2"><b>비교 연습</b> · 병원에서 급여 본인부담금 20만 원을 내고 건강보험 본인부담률이 40%라면, 한도가 충분할 때 4세대는 4만 원을 빼서 16만 원, 5세대는 8만 원을 빼서 12만 원이에요.</p>
          <p className="mt-2">5세대 비급여 통원은 특약을 구분해요. 중증은 30%와 3만 원 중 큰 금액, 비중증은 50%와 5만 원 중 큰 금액을 공제해요. 보장 제외 항목과 회당·일당 한도도 확인하세요.</p>
          <div className="mt-2 flex flex-wrap gap-3 font-bold underline">
            <a href="https://www.fsc.go.kr/no010101/86831" target="_blank" rel="noreferrer">금융위원회 세대별 비교</a>
            <a href="https://gichulkok.com/sonhae-sajeongsa-2cha-sinche/49/30" target="_blank" rel="noreferrer">기출 문제 보기</a>
          </div>
        </details>
      </>
    );
  }

  return (
    <section aria-label="2차 계산 연습" className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
      <h3 className="text-lg font-black">🧮 계산 연습</h3>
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
        문제의 기준일과 계약일·사고일에 맞는 법령, 약관과 한도를 확인하세요. 연습액은 중간값을 유지하고 표시할 때만 원 단위로 반올림해요.
        {["injury", "disability", "death"].includes(mode) && (
          <a href="https://www.law.go.kr/LSW/flDownload.do?flSeq=168885301#page=128" target="_blank" rel="noreferrer" className="ml-1 font-bold underline">자동차보험 지급기준</a>
        )}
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
      <details className="rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
        <summary className="cursor-pointer font-black">신체 2차 시험 안내 · 시간표와 합격 기준</summary>
        <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
          제49회(2026년)는 하루 네 과목을 각 90분씩 논문형으로 치렀어요.
          원칙은 각 과목 40점 이상, 평균 60점 이상이에요. 선발예정인원을 미리 공고하면
          각 과목 40점 이상인 응시자 중 총점순으로 뽑을 수 있어요. 합격선 동점자는 모두 합격해요.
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
          <li>· 1차 합격 뒤 다음 회 같은 종목의 1차가 면제돼요. 신체 2차는 네 과목을 모두 봐요.</li>
          <li>· 제49회 신체 시험에서는 계산기를 쓸 수 없었어요. 실전처럼 손으로 풀고 아래 계산기로 확인하세요.</li>
          <li>· 답안은 흑색·청색 필기구 한 종류만, 정정은 두 줄로 긋고 다시 써요. 준비물은 해당 회차 공고를 따르세요.</li>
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
            📝 신체 2차 기출로
          </button>
          <button
            type="button"
            onClick={() => onGoTab("must")}
            className="rounded-2xl bg-[var(--surface2)] py-3 font-black text-[var(--accent)]"
          >
            🔢 숫자 필수 암기로
          </button>
        </div>
      </details>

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
                      <li key={point.heading}><b>{point.heading}</b><p>{point.sentence}</p></li>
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
              if (draft.trim()) { onNotice("작성 중인 답안을 보존했어요. 빈 답안에서 목차 틀을 넣을 수 있어요."); return; }
              const outline = essayTopic.points
                .map((point, i) => `${i + 1}. ${point.heading}`)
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
      <details aria-label="1차와 2차 공부 계획" className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
        <summary className="cursor-pointer font-black">1차와 신체 2차를 함께 공부하는 방법</summary>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed">
          <li>1차 기출을 풀고 남은 시간에 의학 용어를 익혀요.</li>
          <li>1차 직후부터 제3보험과 자동차보험 계산을 손으로 풀어요.</li>
          <li>네 과목의 핵심 주제 48개를 목차만 보고 설명해 봐요.</li>
          <li>의학이론부터 자동차보험까지 실제 교시 순서로 90분씩 써 봐요.</li>
          <li>과목별 40점 기준을 의식해 어려운 과목부터 다시 풀어요.</li>
        </ol>
      </details>
    </section>
  );
}
