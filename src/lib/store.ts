import {eligible,prefix,SUBJECTS} from "../course"
import {unsafeReading} from "./aiHistory"
import {schedule,resetBook} from "./review"
// 공부 기록 저장소 — 원본은 서버 SQLite(app.db)에 있던 것을 브라우저
// localStorage로 옮겼다. Vercel에서는 서버 파일이 유지되지 않기 때문이다.
// 콘텐츠(용어 248+160개, 기출 240문제)는 번들에 들어 있는 데이터 파일이라
// 저장소가 아니라 코드에서 읽는다. 기본은 이 기기에 저장한다. 연동 시 허용한 항목만 계정별로 병합한다.
import { GROUP_DEFS, TERMS } from "./catalog";
import { EXAM_QUESTIONS, isConceptPractice } from "./questions";
import {studyEdition,breakdownIssue} from "./answerContext";
import { readStored, writeStored } from "../persist";
import { examStatic } from "./examStatic";
import {
  breakdownSchema,
  decodeResultSchema,
  essayFeedbackSchema,
  type Breakdown,
  type DashboardResponse,
  type DecodeResult,
  type EssayFeedback,
  type Passage,
  type SecondAttempt,
} from "./schemas";

export type Status = "unstudied" | "know" | "learning" | "unknown";

interface ProgressRow {
  termKey: string;
  status: Status;
  correct: number;
  wrong: number;
}
interface CustomTermRow {
  id: number;
  term: string;
  category: string;
  subject: string;
  groupName: string;
  easy: string;
  example: string;
  memory: string;
}
interface StudyDayRow {
  day: string;
  reviewed: number;
}
interface PassageRow {
  id: number;
  original?: string; // 이전 버전에서 저장한 행에만 있다.
  subject: string;
  resultJson: string;
  createdAt: string;
}
interface ExamAttemptRow {
  questionId: string;
  picked: number;
  correct: number;
  attempts: number;
}
interface BreakdownRow {
  questionId: string;
  resultJson: string;
  reviewedAt?: string;
}
function activeBreakdown(row:BreakdownRow){
  const q=EXAM_QUESTIONS.find(q=>q.id===row.questionId);
  // 2.6.0부터 모든 문항에 새 근거가 있다. 이전 생성본과 학습 기록을 삭제하지 않는다.
  return q && row.reviewedAt===studyEdition;
}
interface SecondAttemptRow {
  id: number;
  subject: string;
  topic: string;
  prompt: string;
  answer: string;
  feedbackJson: string;
  score: number;
  createdAt: string;
}

const K = {
  progress: "store:progress",
  customTerms: "store:custom-terms",
  studyDays: "store:study-days",
  passages: "store:passages",
  examAttempts: "store:exam-attempts",
  examBreakdowns: "store:exam-breakdowns:20261212",
  secondAttempts: "store:second-attempts",
  seq: "store:seq",
} as const;

function load<T>(key: string, fallback: T): T {
  return readStored<T>(key, fallback);
}
function save(key: string, value: unknown): void {
  writeStored(key, value);
}

function nextId(kind: "passage" | "customTerm" | "secondAttempt", floor = 0): number {
  const seq = load<Record<string, number>>(K.seq, {});
  const next = Math.max(seq[kind] ?? 0, floor) + 1;
  save(K.seq, { ...seq, [kind]: next });
  return next;
}

export function kstDay(offsetDays = 0): string {
  const now = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function bumpStudyDay(): void {
  const day = kstDay();
  const days = load<StudyDayRow[]>(K.studyDays, []);
  const row = days.find((d) => d.day === day);
  if (row) row.reviewed += 1;
  else days.push({ day, reviewed: 1 });
  save(K.studyDays, days);
}

// ── 대시보드 (용어 + 암기 상태 + 최근 7일) ────────────────────────
export function loadDashboard(): DashboardResponse {
  const progressRows = load<ProgressRow[]>(K.progress, []);
  const customRows = load<CustomTermRow[]>(K.customTerms, []).sort(
    (a, b) => a.id - b.id,
  );
  const dayRows = load<StudyDayRow[]>(K.studyDays, []);
  const byKey = new Map(progressRows.map((r) => [r.termKey, r]));

  const base = TERMS.map((t) => {
    const p = byKey.get(t.key);
    return {
      ...t,
      custom: false,
      customId: null as number | null,
      status: p?.status ?? ("unstudied" as Status),
      correct: p?.correct ?? 0,
      wrong: p?.wrong ?? 0,
    };
  });
  const custom = customRows.map((r) => {
    const key = `custom-${r.id}`;
    const p = byKey.get(key);
    const cat = ["contract", "people", "money", "accident", "ending", "system"].includes(r.category)
      ? (r.category as (typeof base)[number]["category"])
      : ("contract" as const);
    const subj = eligible(r.subject)?r.subject:SUBJECTS[0]!;
    return {
      key,
      term: r.term,
      category: cat,
      subject: subj,
      group: r.groupName?.trim() ? r.groupName : "내가 추가한 용어",
      easy: r.easy,
      example: r.example,
      memory: r.memory,
      custom: true,
      customId: r.id,
      status: p?.status ?? ("unstudied" as Status),
      correct: p?.correct ?? 0,
      wrong: p?.wrong ?? 0,
    };
  });
  const terms = [...base, ...custom];

  const dayMap = new Map(dayRows.map((d) => [d.day, d.reviewed]));
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const day = kstDay(i - 6);
    return { day, reviewed: dayMap.get(day) ?? 0 };
  });

  const groupOrder: {subject:string;group:string}[] = GROUP_DEFS.map((g) => ({
    subject: g.subject as string,
    group: g.group,
  }));
  const seenGroup = new Set(groupOrder.map((g) => `${g.subject}|${g.group}`));
  for (const t of terms) {
    const id = `${t.subject}|${t.group}`;
    if (!seenGroup.has(id)) {
      seenGroup.add(id);
      groupOrder.push({ subject: t.subject, group: t.group });
    }
  }
  const groupStats = groupOrder
    .map(({ subject, group }) => {
      const inGroup = terms.filter(
        (t) => t.subject === subject && t.group === group,
      );
      return {
        subject: subject as (typeof base)[number]["subject"],
        group,
        total: inGroup.length,
        know: inGroup.filter((t) => t.status === "know").length,
        learning: inGroup.filter((t) => t.status === "learning").length,
        unknown: inGroup.filter((t) => t.status === "unknown").length,
        unstudied: inGroup.filter((t) => t.status === "unstudied").length,
      };
    })
    .filter((g) => g.total > 0);

  return {
    terms,
    groupStats,
    stats: {
      total: terms.length,
      know: terms.filter((t) => t.status === "know").length,
      learning: terms.filter((t) => t.status === "learning").length,
      unknown: terms.filter((t) => t.status === "unknown").length,
      unstudied: terms.filter((t) => t.status === "unstudied").length,
      quizCorrect: terms.reduce((s, t) => s + t.correct, 0),
      quizWrong: terms.reduce((s, t) => s + t.wrong, 0),
      todayReviewed: dayMap.get(kstDay()) ?? 0,
      last7,
    },
  };
}

// ── 암기 상태 · 퀴즈 기록 ─────────────────────────────────────────
export function setStatus(termKey: string, status: Status): void {
  const rows = load<ProgressRow[]>(K.progress, []);
  const row = rows.find((r) => r.termKey === termKey);
  if (row) row.status = status;
  else rows.push({ termKey, status, correct: 0, wrong: 0 });
  save(K.progress, rows);
  schedule(termKey,status);
  if (status !== "unstudied") bumpStudyDay();
}

export function recordQuiz(termKey: string, correct: boolean): void {
  schedule(termKey,correct?"know":"unknown");
  const rows = load<ProgressRow[]>(K.progress, []);
  const row = rows.find((r) => r.termKey === termKey);
  if (row) {
    row.status = correct
      ? row.status === "unknown"
        ? "learning"
        : row.status
      : "learning";
    row.correct += correct ? 1 : 0;
    row.wrong += correct ? 0 : 1;
  } else {
    rows.push({
      termKey,
      status: "learning",
      correct: correct ? 1 : 0,
      wrong: correct ? 0 : 1,
    });
  }
  save(K.progress, rows);
  bumpStudyDay();
}

// ── 내가 추가한 용어 ──────────────────────────────────────────────
export function addCustomTerm(args: {
  term: string;
  category: string;
  subject: string;
  group: string;
  easy: string;
  example: string;
  memory: string;
}): number {
  const rows = load<CustomTermRow[]>(K.customTerms, []);
  const id = nextId("customTerm");
  rows.push({
    id,
    term: args.term,
    category: args.category,
    subject: args.subject,
    groupName: args.group.trim() ? args.group : "내가 추가한 용어",
    easy: args.easy,
    example: args.example,
    memory: args.memory,
  });
  save(K.customTerms, rows);
  return id;
}

export function deleteCustomTerm(id: number): void {
  save(
    K.customTerms,
    load<CustomTermRow[]>(K.customTerms, []).filter((r) => r.id !== id),
  );
  save(
    K.progress,
    load<ProgressRow[]>(K.progress, []).filter(
      (r) => r.termKey !== `custom-${id}`,
    ),
  );
}

// ── 문장·사진 풀이 기록 ───────────────────────────────────────────
// 현재 창의 원문 대조와 완료 알림에만 쓴다. 새로고침하면 요약본만 남는다.
const livePassages = new Map<number, Passage>();
let temporaryId = 0;

function readPassages(): PassageRow[] {
  const rows = JSON.parse(localStorage.getItem(prefix + K.passages) ?? "[]");
  if (!Array.isArray(rows)) {
    throw Error("기기의 이전 지문 기록을 읽지 못했어요.");
  }
  return rows;
}

function writePassages(rows: PassageRow[]) {
  const key = prefix + K.passages;
  const raw = JSON.stringify(rows);
  localStorage.setItem(key, raw);
  if (localStorage.getItem(key) !== raw) throw Error("기기의 지문 기록이 변경됐어요.");
}

export function savePassage(
  original: string,
  subject: string,
  result: DecodeResult,
): Passage {
  const createdAt = new Date().toISOString();
  // 원문 조각·보기 원문·지문 속 인용은 제외한다. 단어 복습과 풀이에 필요한 항목만 고른다.
  const resultJson = JSON.stringify({
    oneLine: result.oneLine, easyRewrite: result.easyRewrite, parts: [],
    annotations: result.annotations.map(({word, easy, category}) => ({word, easy, category, here:""})),
    questionAsk: result.questionAsk,
    choices: result.choices.map(({label, easy, note}, i) => ({
      label: /^[①-⑳⑴-⒇ㄱ-ㅎA-Za-z]$|^\(?\d{1,2}[.)]?$/.test(label.trim()) ? label.trim() : String(i+1),
      easy, note,
    })),
    answerWhy: result.answerWhy, traps: result.traps, keywords: result.keywords,
  });
  let id: number;
  try {
    const rows = readPassages();
    if (unsafeReading(subject + "\n" + resultJson, original)) {
      id = --temporaryId;
    } else {
      id = nextId("passage", rows.reduce((max, row) => Number.isSafeInteger(row?.id) ? Math.max(max, row.id) : max, 0));
      writePassages([...rows, {id, subject, resultJson, createdAt}]);
    }
  } catch {
    // 저장 실패가 이미 받은 AI 결과와 이전 지문을 없애지 않게 한다.
    id = --temporaryId;
    window.dispatchEvent(new Event("study-storage-full"));
  }
  const passage = {id, original, subject, createdAt, result};
  livePassages.set(id, passage);
  bumpStudyDay();
  return passage;
}

export function listPassages(): Passage[] {
  let rows: PassageRow[];
  try { rows = readPassages(); }
  catch { return [...livePassages.values()].reverse(); }
  const out = [...livePassages.values()].filter(p => p.id < 0);
  for (const row of rows) {
    if (!Number.isSafeInteger(row?.id) || typeof row.createdAt !== "string") continue;
    const current = livePassages.get(row.id);
    if (current && current.createdAt === row.createdAt) {
      out.push(current);
      continue;
    }
    try {
      const result = decodeResultSchema.safeParse(JSON.parse(row.resultJson));
      if (result.success) {
        out.push({
          id: row.id,
          original: row.original ?? "",
          subject: row.subject,
          createdAt: row.createdAt,
          result: result.data,
        });
      }
    } catch {
      // 깨진 기록은 건너뛴다
    }
  }
  return out.sort((a,b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id);
}

export function deletePassage(id: number): void {
  if (id >= 0) writePassages(readPassages().filter(r => r?.id !== id));
  livePassages.delete(id);
}

// ── 기출문제 ──────────────────────────────────────────────────────
export function getExamData() {
  const attemptRows = load<ExamAttemptRow[]>(K.examAttempts, []);
  const breakdownRows = load<BreakdownRow[]>(K.examBreakdowns, []);
  const attemptById = new Map(attemptRows.map((r) => [r.questionId, r]));
  const breakdownIds = new Set(breakdownRows.filter(activeBreakdown).map((r) => r.questionId));
  const { termStats, termKeysById } = examStatic();
  const questions = EXAM_QUESTIONS.map((q) => {
    const attempt = attemptById.get(q.id);
    return {
      ...q,
      picked: attempt?.picked ?? null,
      correct: attempt && !isConceptPractice(q.id) ? q.answers.includes(attempt.picked) : null,
      attempts: attempt?.attempts ?? 0,
      hasBreakdown: breakdownIds.has(q.id),
      termKeys: termKeysById.get(q.id) ?? [],
    };
  });
  return { questions, termStats };
}

export function recordExamAnswer(
  questionId: string,
  picked: number,
): boolean {
  const question = EXAM_QUESTIONS.find((q) => q.id === questionId);
  if (!question) throw new Error("문제를 찾지 못했어요.");
  if(isConceptPractice(questionId))throw Error("개념 연습 문제예요.");
  const correct = question.answers.includes(picked);
  const rows = load<ExamAttemptRow[]>(K.examAttempts, []);
  const row = rows.find((r) => r.questionId === questionId);
  if (row) {
    row.picked = picked;
    row.correct = correct ? 1 : 0;
    row.attempts += 1;
  } else {
    rows.push({ questionId, picked, correct: correct ? 1 : 0, attempts: 1 });
  }
  save(K.examAttempts, rows);
  bumpStudyDay();
  return correct;
}

export function getCachedBreakdown(questionId: string): Breakdown | null {
  const row = load<BreakdownRow[]>(K.examBreakdowns, []).find(
    (r) => r.questionId === questionId,
  );
  if (!row || !activeBreakdown(row)) return null;
  try {
    const parsed = breakdownSchema.safeParse(JSON.parse(row.resultJson));
    if (!parsed.success) return null;
    // 생성 때와 같은 범위만 검사한다. 원문 중 '현행'이란 단어로 저장된 해설이 사라지지 않게 한다.
    const {parts, choices, ...generated} = parsed.data;
    const aiFields = {...generated, parts:parts.map(p=>p.easy), choices:choices.map(({label,easy,verdict})=>({label,easy,verdict}))};
    const q=EXAM_QUESTIONS.find(q=>q.id===questionId)
    return !q||breakdownIssue({stage:1,year:q.year,subject:q.subject,number:q.no},parsed.data,aiFields)?null:parsed.data;
  } catch {
    return null;
  }
}

export function saveBreakdown(
  questionId: string,
  breakdown: Breakdown,
): void {
  const rows = load<BreakdownRow[]>(K.examBreakdowns, []);
  const row = rows.find((r) => r.questionId === questionId);
  const resultJson = JSON.stringify(breakdown);
  if (row) Object.assign(row,{resultJson,reviewedAt:studyEdition});
  else rows.push({ questionId, resultJson, reviewedAt:studyEdition });
  save(K.examBreakdowns, rows);
  bumpStudyDay();
}

export function resetExam(): void {
  save(K.examAttempts, []);
}

// ── 필수 암기 · 2차 진행 ──────────────────────────────────────────
export function getMustKnowProgress() {
  return {
    items: load<ProgressRow[]>(K.progress, [])
      .filter((r) => r.termKey.startsWith("mk-"))
      .map((r) => ({ key: r.termKey, status: r.status })),
  };
}

export function getSecondProgress() {
  return {
    items: load<ProgressRow[]>(K.progress, [])
      .filter((r) => r.termKey.startsWith("s2-"))
      .map((r) => ({ key: r.termKey, status: r.status })),
  };
}

// ── 2차 약술 기록 ─────────────────────────────────────────────────
export function saveSecondAttempt(args: {
  subject: string;
  topic: string;
  prompt: string;
  answer: string;
  feedback: EssayFeedback;
}): SecondAttempt {
  const rows = load<SecondAttemptRow[]>(K.secondAttempts, []);
  const id = nextId("secondAttempt");
  const score10 = Math.max(0, Math.min(10, args.feedback.score));
  const createdAt = new Date().toISOString();
  rows.push({
    id,
    subject: args.subject,
    topic: args.topic,
    prompt: args.prompt,
    answer: args.answer,
    feedbackJson: JSON.stringify({ ...args.feedback, score: score10 }),
    score: Math.round(score10 * 10),
    createdAt,
  });
  save(K.secondAttempts, rows);
  bumpStudyDay();
  return {
    id,
    subject: args.subject,
    topic: args.topic,
    prompt: args.prompt,
    answer: args.answer,
    score: score10,
    createdAt,
    feedback: { ...args.feedback, score: score10 },
  };
}

export function listSecondAttempts(): SecondAttempt[] {
  const rows = load<SecondAttemptRow[]>(K.secondAttempts, [])
    .sort((a, b) => b.id - a.id)
    .slice(0, 50);
  const out: SecondAttempt[] = [];
  for (const row of rows) {
    try {
      const feedback = essayFeedbackSchema.safeParse(
        JSON.parse(row.feedbackJson),
      );
      if (feedback.success) {
        out.push({
          id: row.id,
          subject: row.subject,
          topic: row.topic,
          prompt: row.prompt,
          answer: row.answer,
          score: row.score,
          createdAt: row.createdAt,
          feedback: feedback.data,
        });
      }
    } catch {
      // 깨진 기록은 건너뛴다
    }
  }
  return out;
}

export function deleteSecondAttempt(id: number): void {
  save(
    K.secondAttempts,
    load<SecondAttemptRow[]>(K.secondAttempts, []).filter((r) => r.id !== id),
  );
}

// ── 초기화 ────────────────────────────────────────────────────────
export function resetProgress(): void {
  resetBook();
  save(K.progress, []);
  save(K.studyDays, []);
}
