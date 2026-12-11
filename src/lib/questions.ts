// 원본은 보관하고, 화면·검색·문제 분해에는 같은 보완본을 사용한다.
import { EXAM_QUESTIONS as original, type ExamQuestion } from "../data/exams";

// 제49회 확정답안의 손해사정사 3개 열. 대조 경로와 근거는 docs/REVIEW-EXAMS.md.
export const corrections: Record<string,number>={
 "49-보험업법-14":1,"49-보험업법-27":3,"49-보험업법-32":2,
 "49-보험계약법-40":3,"49-손해사정이론-35":3,"49-손해사정이론-37":3
}
export function isConceptPractice(id: string) {
  return id === "48-손해사정이론-37";
}

export function isAllAccepted(id: string) {
  return id === "49-손해사정이론-32";
}

type QuestionTable = {
  head: string[];
  rows: string[][];
  before?: string;
  after?: string;
};

const commonRisk: QuestionTable = {
  before: original.find(q => q.id === "48-손해사정이론-26")?.passage.split("\n")[0],
  head: ["유형", "A 유형", "B 유형"],
  rows: [
    ["효용함수 U(w)", "√w", "√w"],
    ["사고 발생확률", "0.2", "0.4"],
    ["초기 자산", "90,000원", "90,000원"],
    ["사고 후의 자산", "10,000원", "10,000원"],
  ],
};

// 제48회 이론 3~4쪽, 제49회 이론 3쪽. 긴 가로 표는 확률과 금액을 짝지어 세로로 놓는다.
export const questionTables: Partial<Record<string, QuestionTable>> = {
  "48-손해사정이론-26": commonRisk,
  "48-손해사정이론-27": commonRisk,
  "48-손해사정이론-30": {
    head: ["구분", "보험가입금액", "지급보험금"],
    rows: [
      ["갑 보험사", "1억 5천만 원", "7천만 원"],
      ["을 보험사", "4천만 원", "4천만 원"],
      ["병 보험사", "1천만 원", "1천만 원"],
    ],
    after: "ㆍ홍길동의 최종 배상책임액 1억 2천만 원",
  },
  "48-손해사정이론-37": {
    head: ["사고 발생확률", "손해액"],
    rows: [["0.5", "0원"], ["0.3", "100만 원"], ["0.2", "500만 원"], ["0.1", "800만 원"]],
  },
  "49-손해사정이론-22": {
    before: original.find(q => q.id === "49-손해사정이론-22")?.passage.split("\n손해액")[0],
    head: ["손해액(만 원)", "확률"],
    rows: [["0", "0.78"], ["1,200", "0.10"], ["5,000", "0.06"], ["6,000", "0.05"], ["8,000", "0.01"]],
  },
};

export const EXAM_QUESTIONS: ExamQuestion[] = original.map(q => {
  const table = questionTables[q.id];
  const passage = table
    ? [table.before, table.head.join(" | "), ...table.rows.map(r => r.join(" | ")), table.after].filter(Boolean).join("\n")
    : q.passage.replaceAll("\\sqrt{x}", "√x");
  const stem = q.stem.replaceAll("\\cdot", "·");
  const choices = q.id === "49-손해사정이론-5" && q.choices[3] === "운송용구인"
    ? [...q.choices.slice(0, 3), "운송용구인 자동차"]
    : q.choices;
  return { ...q, passage, stem, choices, answers: isConceptPractice(q.id) ? [] : corrections[q.id] ? [corrections[q.id]] : q.answers };
});
