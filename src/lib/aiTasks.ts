// AI 작업 실행 — 원본 server/src/actions.ts의 AI 액션(decodePassage,
// decodePhoto, breakdownQuestion, gradeSecondEssay)과 같은 프롬프트·같은
// 조립 방식을 쓰되, Muse 플랫폼 AI 대신 BYOK 프록시(/api/ai)를 부른다.
// 결과는 브라우저 localStorage에 저장한다.
import { EXAM_QUESTIONS } from "../data/exams";
import { callAi, type AiTask } from "./ai";
import {
  getCachedBreakdown,
  saveBreakdown,
  savePassage,
  saveSecondAttempt,
} from "./store";
import {
  breakdownGenSchema,
  decodeGenSchema,
  essayFeedbackSchema,
  photoSchema,
  type Breakdown,
  type BreakdownGen,
  type DecodeGen,
  type EssayFeedback,
  type Passage,
  type PhotoGen,
  type SecondAttempt,
} from "./schemas";
import {
  EASY_STYLE,
  assembleBreakdown,
  assembleDecode,
  assembleParts,
  bodyBeforeChoices,
  choiceOriginalFor,
  filledPartCount,
  glossaryFor,
  parseChoiceOriginals,
  parseDecodeGen,
  segmentText,
} from "./text";

// 조각 쉬운 말이 빠졌으면 한 번만 다시 시킨다 (평소에는 한 번으로 끝난다)
async function completeWithParts<T>(
  task: AiTask,
  prompt: string,
  system: string,
  segments: string[],
  parse: (raw: unknown) => T | null,
  getPartEasy: (r: T) => { n: number; easy: string }[],
): Promise<T> {
  const firstRaw = await callAi({ task, system, prompt });
  const first = parse(firstRaw);
  if (!first) throw new Error("AI 응답을 읽지 못했어요. 다시 눌러 주세요.");
  if (filledPartCount(segments, getPartEasy(first)) >= segments.length) {
    return first;
  }
  const retryRaw = await callAi({
    task,
    system,
    prompt: `${prompt}\n\n주의: partEasy에는 원문 조각 ${segments.length}개의 쉬운 말이 번호 순서대로 빠짐없이 들어가야 해요.`,
  });
  const retry = parse(retryRaw);
  if (!retry) return first;
  return filledPartCount(segments, getPartEasy(retry)) >=
    filledPartCount(segments, getPartEasy(first))
    ? retry
    : first;
}

// ── 문장 풀기 ─────────────────────────────────────────────────────
export async function decodePassageText(
  text: string,
  subject: string,
): Promise<Passage> {
  const trimmed = text.trim();
  if (trimmed.length < 10) {
    throw new Error("풀어 볼 문장을 조금 더 길게 붙여넣어 주세요.");
  }
  if (trimmed.length > 6000) {
    throw new Error("한 번에 6,000자까지 풀 수 있어요. 나눠서 붙여넣어 주세요.");
  }
  const segments = segmentText(bodyBeforeChoices(trimmed));
  const choiceOriginals = parseChoiceOriginals(trimmed);
  const choicesText = choiceOriginals.size
    ? `\n\n[보기]\n${[...choiceOriginals.entries()]
        .map(([mark, body]) => `${mark} ${body}`)
        .join("\n")}`
    : "";
  const gen = await completeWithParts<DecodeGen>(
    "decodeGen",
    `다음은 손해사정사 시험 수험서 또는 기출문제의 지문이에요${subject ? ` (과목: ${subject})` : ""}. 법률 말투 때문에 막히는 수험생을 위해, 책 옆에 필기하듯이 풀어 주세요.\n\n[원문 조각]\n${segments
      .map((s, i) => `${i + 1}. ${s}`)
      .join("\n")}${choicesText}${glossaryFor(trimmed)}`,
    [
      "당신은 손해사정사 수험생의 과외 선생님입니다.",
      EASY_STYLE,
      "partEasy에는 원문 조각 번호 순서대로, 각 조각만 쉬운 말로 바꿔 넣으세요. 화면에서 원문 조각 바로 아래에 그 쉬운 말이 나옵니다. 조각에 없는 내용을 섞지 마세요.",
      "조건, 예외(다만 뒤), 부정 표현, 숫자·기간, 주어는 절대 빠뜨리거나 뒤집지 마세요.",
      "원문에 없는 법률 내용을 만들어 단정하지 마세요. 보기의 정답 판단이 확실하지 않으면 note에 책·조문 확인이 필요하다고 적고 answerWhy는 비워 두세요.",
    ].join("\n"),
    segments,
    parseDecodeGen,
    (r) => r.partEasy,
  );
  const result = assembleDecode(gen, segments, choiceOriginals);
  return savePassage(trimmed, subject, result);
}

// ── 사진 풀기 ─────────────────────────────────────────────────────
export async function decodePhotoImage(args: {
  dataBase64: string;
  mimeType: string;
  subject: string;
}): Promise<Passage> {
  if (args.mimeType !== "image/jpeg" && args.mimeType !== "image/png") {
    throw new Error("사진 형식을 읽지 못했어요. 다시 찍어 올려 주세요.");
  }
  const raw = await callAi({
    task: "photo",
    system: [
      "당신은 손해사정사 수험생의 과외 선생님입니다.",
      EASY_STYLE,
      "사진 글자를 읽을 때 숫자·기간·부정 표현을 틀리지 마세요. 흐릿해서 확실하지 않은 부분은 extractedText에 [?]로 표시하세요.",
      "조건, 예외(다만 뒤), 부정 표현, 숫자·기간, 주어는 절대 빠뜨리거나 뒤집지 마세요.",
      "원문에 없는 법률 내용을 만들어 단정하지 마세요. 보기의 정답 판단이 확실하지 않으면 note에 책·조문 확인이 필요하다고 적고 answerWhy는 비워 두세요.",
      "parts는 읽어 낸 원문을 짧은 조각으로 나눠 original에 그대로 옮기고, easy에는 그 조각만 쉬운 말로 바꾸세요. 화면에서 원문 조각 바로 아래에 쉬운 말이 번갈아 나옵니다.",
    ].join("\n"),
    prompt: `이 사진은 손해사정사 시험 수험서 또는 기출문제 페이지예요${args.subject ? ` (과목: ${args.subject})` : ""}. 먼저 사진 속 글자를 정확히 읽어 extractedText에 옮기고, 법률 말투 때문에 막히는 수험생을 위해 책 옆에 필기하듯이 풀어 주세요. 사진에 여러 문제가 있으면 가장 중심이 되는 한 문제(또는 한 문단)를 골라 풀고, extractedText에는 읽은 전체를 옮기세요.`,
    image: { dataBase64: args.dataBase64, mimeType: args.mimeType },
  });
  const gen = photoSchema.safeParse(raw);
  if (!gen.success) {
    throw new Error("사진 풀이 결과를 읽지 못했어요. 다시 찍어 올려 주세요.");
  }
  const { extractedText, ...rest } = gen.data as PhotoGen;
  const choiceOriginals = parseChoiceOriginals(extractedText);
  const result = {
    oneLine: rest.oneLine,
    easyRewrite: rest.parts
      .map((p) => p.easy)
      .filter(Boolean)
      .join(" "),
    parts: rest.parts,
    annotations: rest.annotations,
    questionAsk: rest.questionAsk,
    choices: rest.choices.map((c, i) => ({
      label: c.label,
      original: choiceOriginalFor(c.label, i, choiceOriginals),
      easy: c.easy,
      note: c.note,
    })),
    answerWhy: rest.answerWhy,
    traps: rest.traps,
    keywords: rest.keywords,
  };
  return savePassage(
    extractedText || "(사진에서 읽은 글)",
    args.subject ? `${args.subject} · 사진` : "사진",
    result,
  );
}

// ── 기출문제 분해 ─────────────────────────────────────────────────
export async function breakdownQuestionText(
  questionId: string,
  refresh = false,
): Promise<{ breakdown: Breakdown; cached: boolean }> {
  const question = EXAM_QUESTIONS.find((q) => q.id === questionId);
  if (!question) throw new Error("문제를 찾지 못했어요.");
  if (!refresh) {
    const cached = getCachedBreakdown(questionId);
    if (cached) return { breakdown: cached, cached: true };
  }
  const labels = ["①", "②", "③", "④"];
  const segments = segmentText(
    question.passage
      ? `${question.stem}\n${question.passage}`
      : question.stem,
  );
  const gen = await completeWithParts<BreakdownGen>(
    "breakdownGen",
    `다음은 손해사정사 1차시험 실제 기출문제예요 (제${question.round}회 ${question.subject} ${question.no}번). 법률 말투 때문에 막히는 수험생을 위해 이 문제를 완전히 분해해 주세요.\n\n[문제 원문 조각]\n${segments
      .map((s, i) => `${i + 1}. ${s}`)
      .join("\n")}\n\n[보기]\n${question.choices
      .map((c, i) => `${labels[i]} ${c}`)
      .join("\n")}\n\n[공식 정답] ${question.answers
      .map((a) => labels[a - 1])
      .join(", ")}${question.answers.length > 1 ? " (복수정답·전원정답 처리된 문제예요)" : ""}${glossaryFor(
      `${question.stem} ${question.passage} ${question.choices.join(" ")}`,
    )}`,
    [
      "당신은 손해사정사 수험생의 과외 선생님입니다.",
      EASY_STYLE,
      "partEasy에는 문제 원문 조각 번호 순서대로, 각 조각만 쉬운 말로 바꿔 넣으세요. 화면에서 원문 조각 바로 아래에 그 쉬운 말이 나옵니다. 나중에 원문만 봐도 쉬운 뜻이 떠오르는 게 목표예요.",
      "choices는 보기 ①②③④ 순서대로, easy에는 그 보기만 쉬운 말로 바꾸세요.",
      "공식 정답이 주어졌으니 보기별 판단(verdict)과 answerWhy는 반드시 그 정답과 일치해야 합니다. '옳지 않은 것을 고르는 문제'처럼 뒤집어 묻는 문제면 그 점을 askEasy에서 먼저 쉽게 알려 주세요.",
      "조건, 예외(다만 뒤), 부정 표현, 숫자·기간은 절대 빠뜨리거나 뒤집지 마세요. 원문에 없는 법률 내용을 만들어 단정하지 마세요.",
    ].join("\n"),
    segments,
    (raw) => {
      const r = breakdownGenSchema.safeParse(raw);
      return r.success ? r.data : null;
    },
    (r) => r.partEasy,
  );
  const breakdown = assembleBreakdown(gen, segments, question.choices);
  saveBreakdown(questionId, breakdown);
  return { breakdown, cached: false };
}

// ── 2차 약술 첨삭 ─────────────────────────────────────────────────
export async function gradeEssay(args: {
  subject: string;
  topic: string;
  prompt: string;
  answer: string;
}): Promise<SecondAttempt> {
  const answer = args.answer.trim();
  if (answer.length < 20) {
    throw new Error("답안을 조금 더 써 주세요. 목차만이라도 적어 보세요.");
  }
  if (answer.length > 12000) {
    throw new Error("답안이 너무 길어요. 12,000자 안에서 써 주세요.");
  }
  const raw = await callAi({
    task: "essay",
    system: [
      "당신은 신체손해사정사 2차시험 채점과 첨삭을 돕는 과외 선생님입니다.",
      "2차는 논문형(약술형·주관식 풀이형)이고 과목마다 90분, 매 과목 40점 이상이 과락 기준입니다. 약술 한 문제는 보통 10점 안팎으로 봅니다.",
      "채점은 목차와 쟁점 중심으로 합니다. 핵심 요건, 숫자·기간·한도, 구별 포인트(예: 과실상계 선적용, 위자료 비공제, 상해 3요건)가 들어갔는지를 봅니다.",
      "답안에 없는 내용을 잘 썼다고 하지 마세요. 틀린 숫자·요건은 wrong에 바른 내용과 함께 적으세요. 확실하지 않은 법령·약관 내용은 단정하지 말고 확인이 필요하다고 적으세요.",
      "modelAnswer는 실제 답안지에 쓸 수 있는 약술 답안으로, 목차 번호(Ⅰ. Ⅱ. 1. 2.)를 붙이고 핵심을 빠짐없이 담되 장황하지 않게 쓰세요. 각 목차는 줄을 바꾸어 쓰고, 한 목차는 한두 문단으로 짧게 나누세요.",
      "설명은 쉬운 말로 하되, 시험 용어는 정확한 용어를 그대로 쓰세요.",
    ].join("\n"),
    prompt: `다음은 신체손해사정사 2차시험 ${args.subject} 과목 약술 연습 답안이에요.\n\n[주제] ${args.topic}${args.prompt ? `\n[문제] ${args.prompt}` : ""}\n\n[수험생 답안]\n${answer}${glossaryFor(`${answer} ${args.topic}`, 10)}`,
  });
  const feedback = essayFeedbackSchema.safeParse(raw);
  if (!feedback.success) {
    throw new Error("첨삭 결과를 읽지 못했어요. 다시 눌러 주세요.");
  }
  const parsed: EssayFeedback = feedback.data;
  return saveSecondAttempt({
    subject: args.subject,
    topic: args.topic,
    prompt: args.prompt,
    answer,
    feedback: parsed,
  });
}

// decodeGenSchema 재노출 (api.ts에서 쓰지 않지만, 타입 확인용)
export { decodeGenSchema };
export type { DecodeGen };
export { assembleParts };
