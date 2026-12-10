// 로컬 API — 원본의 server/src/actions.ts 액션 19개와 같은 이름·같은
// 인자·같은 반환 모양으로, 브라우저 안에서 직접 동작한다.
// - 공부 기록: localStorage (src/lib/store.ts)
// - AI 기능(문장·사진 풀기, 기출 분해, 약술 첨삭): BYOK 프록시 /api/ai
//   (src/lib/aiTasks.ts). 키가 없으면 안내 에러만 던지고 앱은 계속 동작한다.
// - 콘텐츠(용어·기출): 번들에 들어 있는 데이터 파일에서 읽는다.
//
// 기존 화면 코드는 `api.<액션>(args)` 그대로 쓰고, ApiResponse 타입도
// 그대로 쓸 수 있게 제네릭 타입을 함께 둔다.
import {
  breakdownQuestionText,
  decodePassageText,
  decodePhotoImage,
  gradeEssay,
} from "./lib/aiTasks";
import {
  addCustomTerm,
  deleteCustomTerm,
  deletePassage,
  deleteSecondAttempt,
  getCachedBreakdown,
  getExamData,
  getMustKnowProgress,
  getSecondProgress,
  listPassages,
  listSecondAttempts,
  loadDashboard,
  recordExamAnswer,
  recordQuiz,
  resetExam,
  resetProgress,
  setStatus,
  type Status,
} from "./lib/store";

const CATEGORIES = [
  "contract",
  "people",
  "money",
  "accident",
  "ending",
  "system",
] as const;
const SUBJECTS = [
  "보험업법",
  "보험계약법",
  "손해사정이론",
  "공통",
  "의학이론",
  "책임·근재",
  "제3보험",
  "자동차보험",
] as const;
const SECOND_SUBJECTS = ["의학이론", "책임·근재", "제3보험", "자동차보험"] as const;

export const api = {
  getDashboard: async (_args: Record<string, never>): Promise<ReturnType<typeof loadDashboard>> =>
    loadDashboard(),

  setStatus: async (args: { termKey: string; status: Status }) => {
    if (!args.termKey || args.termKey.length > 80) {
      throw new Error("용어를 찾지 못했어요.");
    }
    setStatus(args.termKey, args.status);
    return { ok: true };
  },

  recordQuiz: async (args: { termKey: string; correct: boolean }) => {
    recordQuiz(args.termKey, args.correct);
    return { ok: true };
  },

  addTerm: async (args: {
    term: string;
    category: (typeof CATEGORIES)[number];
    subject?: (typeof SUBJECTS)[number];
    group?: string;
    easy: string;
    example?: string;
    memory?: string;
  }) => {
    const term = (args.term ?? "").trim();
    const easy = (args.easy ?? "").trim();
    if (!term) throw new Error("용어를 입력해 주세요.");
    if (term.length > 60) throw new Error("용어는 60자 안에서 적어 주세요.");
    if (!easy) throw new Error("쉬운 풀이를 입력해 주세요.");
    if (easy.length > 500) throw new Error("쉬운 풀이는 500자 안에서 적어 주세요.");
    const id = addCustomTerm({
      term,
      category: args.category,
      subject: args.subject ?? "공통",
      group: args.group ?? "내가 추가한 용어",
      easy,
      example: (args.example ?? "").trim(),
      memory: (args.memory ?? "").trim(),
    });
    return { id };
  },

  deleteTerm: async (args: { id: number }) => {
    deleteCustomTerm(args.id);
    return { ok: true };
  },

  decodePassage: async (args: { text: string; subject?: string }) =>
    decodePassageText(args.text, args.subject ?? ""),

  listPassages: async (_args: Record<string, never>) => ({
    passages: listPassages(),
  }),

  deletePassage: async (args: { id: number }) => {
    deletePassage(args.id);
    return { ok: true };
  },

  getExam: async (_args: Record<string, never>) => getExamData(),

  recordExamAnswer: async (args: { questionId: string; picked: number }) => ({
    correct: recordExamAnswer(args.questionId, args.picked),
  }),

  getCachedBreakdown: async (args: { questionId: string }) => ({
    breakdown: getCachedBreakdown(args.questionId),
  }),

  breakdownQuestion: async (args: {
    questionId: string;
    refresh?: boolean;
  }) => breakdownQuestionText(args.questionId, args.refresh ?? false),

  decodePhoto: async (args: {
    dataBase64: string;
    mimeType: string;
    subject?: string;
  }) =>
    decodePhotoImage({
      dataBase64: args.dataBase64,
      mimeType: args.mimeType,
      subject: args.subject ?? "",
    }),

  resetExam: async (_args: Record<string, never>) => {
    resetExam();
    return { ok: true };
  },

  getMustKnowProgress: async (_args: Record<string, never>) =>
    getMustKnowProgress(),

  gradeSecondEssay: async (args: {
    subject: (typeof SECOND_SUBJECTS)[number];
    topic: string;
    prompt?: string;
    answer: string;
  }) =>
    gradeEssay({
      subject: args.subject,
      topic: args.topic,
      prompt: args.prompt ?? "",
      answer: args.answer,
    }),

  listSecondAttempts: async (_args: Record<string, never>) => ({
    attempts: listSecondAttempts(),
  }),

  deleteSecondAttempt: async (args: { id: number }) => {
    deleteSecondAttempt(args.id);
    return { ok: true };
  },

  getSecondProgress: async (_args: Record<string, never>) =>
    getSecondProgress(),

  resetProgress: async (_args: Record<string, never>) => {
    resetProgress();
    return { ok: true };
  },
};

export type Api = typeof api;
export type ApiResponse<T, K extends keyof T> = T[K] extends (
  ...args: never[]
) => Promise<infer R>
  ? R
  : T[K] extends (...args: never[]) => infer R
    ? R
    : never;
export type ApiRequest<T, K extends keyof T> = T[K] extends (
  args: infer A,
) => unknown
  ? A
  : never;
