// Zod 스키마 — 원본 server/src/actions.ts에 있던 정의와 같은 모양이다.
// 서버(DB) 대신 브라우저 localStorage에 저장하고, AI 응답(JSON)을 검증하는
// 데 쓴다. AI가 돌려준 JSON이 이 모양에 안 맞으면 다시 시도하거나 에러를 낸다.
import { z } from "zod";

export const categorySchema = z.enum([
  "contract",
  "people",
  "money",
  "accident",
  "ending",
  "system",
]);
export const statusSchema = z.enum(["unstudied", "know", "learning", "unknown"]);
export const subjectSchema = z.enum([
  "보험업법",
  "보험계약법",
  "손해사정이론",
  "공통",
  "의학이론",
  "책임·근재",
  "제3보험",
  "자동차보험", "회계원리","해상보험","책임·화재·기술","대물·차량","구조·정비",
]);
export const secondSubjectSchema = z.enum([
  "의학이론",
  "책임·근재",
  "제3보험",
  "자동차보험", "회계원리","해상보험","책임·화재·기술","대물·차량","구조·정비",
]);

export const termSchema = z.object({
  key: z.string(),
  term: z.string(),
  category: categorySchema,
  subject: subjectSchema,
  group: z.string(),
  easy: z.string(),
  example: z.string(),
  memory: z.string(),
  custom: z.boolean(),
  customId: z.number().nullable(),
  status: statusSchema,
  correct: z.number(),
  wrong: z.number(),
});
export type Term = z.infer<typeof termSchema>;

// ── 문장 풀기 결과 ──────────────────────────────────────────────
export const decodeResultSchema = z.object({
  oneLine: z.string(),
  easyRewrite: z.string(),
  parts: z
    .array(z.object({ original: z.string(), easy: z.string() }))
    .max(14),
  annotations: z
    .array(
      z.object({
        word: z.string(),
        easy: z.string(),
        here: z.string(),
        category: categorySchema,
      }),
    )
    .max(14),
  questionAsk: z.string(),
  choices: z
    .array(
      z.object({
        label: z.string(),
        original: z.string().default(""),
        easy: z.string(),
        note: z.string(),
      }),
    )
    .max(6),
  answerWhy: z.string().default(""),
  traps: z.array(z.string()).max(6),
  keywords: z.array(z.string()).max(8),
});
export type DecodeResult = z.infer<typeof decodeResultSchema>;

export const passageSchema = z.object({
  id: z.number(),
  original: z.string(),
  subject: z.string(),
  createdAt: z.string(),
  result: decodeResultSchema,
});
export type Passage = z.infer<typeof passageSchema>;

// ── 기출문제 · 분해 ─────────────────────────────────────────────
export const examQuestionSchema = z.object({
  id: z.string(),
  round: z.number(),
  year: z.number(),
  subject: z.enum(["보험업법", "보험계약법", "손해사정이론"]),
  no: z.number(),
  stem: z.string(),
  passage: z.string(),
  choices: z.array(z.string()),
  answers: z.array(z.number()),
  picked: z.number().nullable(),
  correct: z.boolean().nullable(),
  attempts: z.number(),
  hasBreakdown: z.boolean(),
  termKeys: z.array(z.string()),
});
export type ExamQuestion = z.infer<typeof examQuestionSchema>;

export const breakdownSchema = z.object({
  askEasy: z.string(),
  parts: z
    .array(z.object({ original: z.string(), easy: z.string() }))
    .min(1)
    .max(14),
  stemEasy: z.string(),
  choices: z
    .array(
      z.object({
        label: z.string(),
        original: z.string(),
        easy: z.string(),
        verdict: z.string(),
      }),
    )
    .max(4),
  answerWhy: z.string(),
  memoryPoint: z.string(),
  traps: z.array(z.string()).max(4),
});
export type Breakdown = z.infer<typeof breakdownSchema>;

// ── 2차 약술 첨삭 ───────────────────────────────────────────────
export const essayFeedbackSchema = z.object({
  score: z.number(),
  verdict: z.string(),
  strengths: z.array(z.string()).max(5),
  missing: z.array(z.string()).max(6),
  wrong: z.array(z.string()).max(5),
  modelOutline: z.array(z.string()).max(8),
  modelAnswer: z.string(),
  nextDrill: z.string(),
});
export type EssayFeedback = z.infer<typeof essayFeedbackSchema>;

export const secondAttemptSchema = z.object({
  id: z.number(),
  subject: z.string(),
  topic: z.string(),
  prompt: z.string(),
  answer: z.string(),
  score: z.number(),
  createdAt: z.string(),
  feedback: essayFeedbackSchema,
});
export type SecondAttempt = z.infer<typeof secondAttemptSchema>;

export const dashboardResponse = z.object({
  terms: z.array(termSchema),
  groupStats: z.array(
    z.object({
      subject: subjectSchema,
      group: z.string(),
      total: z.number(),
      know: z.number(),
      learning: z.number(),
      unknown: z.number(),
      unstudied: z.number(),
    }),
  ),
  stats: z.object({
    total: z.number(),
    know: z.number(),
    learning: z.number(),
    unknown: z.number(),
    unstudied: z.number(),
    quizCorrect: z.number(),
    quizWrong: z.number(),
    todayReviewed: z.number(),
    last7: z.array(z.object({ day: z.string(), reviewed: z.number() })),
  }),
});
export type DashboardResponse = z.infer<typeof dashboardResponse>;

// ── AI에게 시키는 가벼운 모양 (원문·보기 원문은 앱이 조립한다) ───────
export const partEasySchema = z
  .array(z.object({ n: z.number(), easy: z.string() }))
  .max(14);
export type PartEasy = z.infer<typeof partEasySchema>;

const annotationSchema = z.object({
  word: z.string(),
  easy: z.string(),
  here: z.string(),
  category: categorySchema,
});

export const decodeGenSchema = z.object({
  oneLine: z.string(),
  partEasy: partEasySchema,
  annotations: z.array(annotationSchema).max(10),
  questionAsk: z.string(),
  choices: z
    .array(
      z.object({
        label: z.string(),
        easy: z.string(),
        note: z.string(),
      }),
    )
    .max(6),
  answerWhy: z.string().default(""),
  traps: z.array(z.string()).max(4),
  keywords: z.array(z.string()).max(6),
});
export type DecodeGen = z.infer<typeof decodeGenSchema>;

export const breakdownGenSchema = z.object({
  askEasy: z.string(),
  partEasy: partEasySchema,
  choices: z
    .array(z.object({ easy: z.string(), verdict: z.string() }))
    .max(4),
  answerWhy: z.string(),
  memoryPoint: z.string(),
  traps: z.array(z.string()).max(3),
});
export type BreakdownGen = z.infer<typeof breakdownGenSchema>;

export const photoSchema = z.object({
  extractedText: z.string(),
  oneLine: z.string(),
  parts: z
    .array(z.object({ original: z.string(), easy: z.string() }))
    .max(12),
  annotations: z.array(annotationSchema).max(10),
  questionAsk: z.string(),
  choices: z
    .array(
      z.object({ label: z.string(), easy: z.string(), note: z.string() }),
    )
    .max(6),
  answerWhy: z.string().default(""),
  traps: z.array(z.string()).max(4),
  keywords: z.array(z.string()).max(6),
});
export type PhotoGen = z.infer<typeof photoSchema>;
