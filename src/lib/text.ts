// 원문 나누기·쉬운 말 조립 — 원본 server/src/actions.ts의 순수 함수들을
// 그대로 가져왔다. 서버가 하던 일을 이제 브라우저에서 한다.
import { TERMS } from "../data/terms";
import {
  breakdownGenSchema,
  decodeGenSchema,
  type Breakdown,
  type BreakdownGen,
  type DecodeGen,
  type DecodeResult,
  type PartEasy,
} from "./schemas";

// 풀이를 훨씬 쉽게 만들기 위한 공통 말투 규칙
export const EASY_STYLE = [
  "초등학교 3~4학년 아이에게 설명하듯, 짧은 문장으로 한 문장에 한 뜻만 담으세요.",
  "법률 말투('하여야 한다', '그러하지 아니하다' 등)는 쉬운 말로 바꾸고, 꼭 필요한 용어 뒤에는 괄호로 쉬운 뜻을 붙이세요. 예: 해지(계약을 끝내는 것).",
  "돈·약속·가게·학교 같은 일상 예시를 하나씩 드세요.",
  "쉬운 말에 원문에 없는 내용을 섞지 말고, 조건·숫자·부정 표현을 빠뜨리지 마세요.",
].join("\n");

function splitSentences(line: string): string[] {
  const out: string[] = [];
  let start = 0;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch !== "." && ch !== "?" && ch !== "!") continue;
    const next = line[i + 1];
    // 소수점(1.5)처럼 바로 뒤에 글자가 붙은 마침표는 문장 끝이 아니다
    if (
      next !== undefined &&
      next !== " " &&
      next !== '"' &&
      next !== "”" &&
      next !== ")"
    )
      continue;
    const piece = line.slice(start, i + 1).trim();
    if (piece) out.push(piece);
    start = i + 1;
  }
  const rest = line.slice(start).trim();
  if (rest) out.push(rest);
  // "ㄱ." "1." 같은 목록 표시만 떨어진 조각은 다음 조각과 붙인다
  const merged: string[] = [];
  for (const s of out) {
    const prev = merged[merged.length - 1];
    if (prev && /^([ㄱ-ㅎ]|[가-힣]|\d{1,2})[.)]$/.test(prev)) {
      merged[merged.length - 1] = `${prev} ${s}`;
    } else {
      merged.push(s);
    }
  }
  return merged;
}

function splitLong(s: string): string[] {
  if (s.length <= 120) return [s];
  const pieces = s.split(/(?<=,)\s+/);
  if (pieces.length < 2) return [s];
  const out: string[] = [];
  let cur = "";
  for (const p of pieces) {
    if (!cur) cur = p;
    else if (cur.length + p.length + 1 <= 100) cur = `${cur} ${p}`;
    else {
      out.push(cur);
      cur = p;
    }
  }
  if (cur) out.push(cur);
  return out;
}

export function segmentText(text: string): string[] {
  const chunks: string[] = [];
  for (const rawLine of text.split(/\n+/)) {
    const line = rawLine.trim();
    if (!line) continue;
    for (const s of splitSentences(line)) chunks.push(...splitLong(s));
  }
  const merged: string[] = [];
  for (const c of chunks) {
    const prev = merged[merged.length - 1];
    if (
      prev &&
      (prev.length < 18 || c.length < 12) &&
      prev.length + c.length < 170
    ) {
      merged[merged.length - 1] = `${prev} ${c}`;
    } else {
      merged.push(c);
    }
  }
  // 조각이 너무 많으면 가장 짧은 이웃 쌍부터 합친다
  while (merged.length > 12) {
    let best = 0;
    let bestLen = Infinity;
    for (let i = 0; i < merged.length - 1; i++) {
      const len = (merged[i]?.length ?? 0) + (merged[i + 1]?.length ?? 0);
      if (len < bestLen) {
        bestLen = len;
        best = i;
      }
    }
    merged.splice(best, 2, `${merged[best] ?? ""} ${merged[best + 1] ?? ""}`);
  }
  return merged.length ? merged : [text.trim()];
}

export const CHOICE_MARKS = ["①", "②", "③", "④", "⑤"];

// 보기 원문은 AI가 다시 쓰지 않고 원문에서 그대로 떼어 온다
export function parseChoiceOriginals(text: string): Map<string, string> {
  const map = new Map<string, string>();
  const hits: { mark: string; index: number }[] = [];
  for (const mark of CHOICE_MARKS) {
    const idx = text.indexOf(mark);
    if (idx >= 0) hits.push({ mark, index: idx });
  }
  hits.sort((a, b) => a.index - b.index);
  hits.forEach((h, i) => {
    const end = hits[i + 1]?.index ?? text.length;
    const body = text.slice(h.index + 1, end).trim();
    if (body) map.set(h.mark, body);
  });
  return map;
}

export function choiceOriginalFor(
  label: string,
  index: number,
  originals: Map<string, string>,
): string {
  const digit = label.match(/\d/)?.[0];
  const mark = CHOICE_MARKS.includes(label)
    ? label
    : digit
      ? CHOICE_MARKS[Number(digit) - 1]
      : undefined;
  return (
    (mark ? originals.get(mark) : undefined) ??
    [...originals.values()][index] ??
    ""
  );
}

// 보기가 붙어 있으면 보기 앞부분만 조각으로 나눈다 (보기는 따로 푼다)
export function bodyBeforeChoices(text: string): string {
  let first = -1;
  for (const mark of CHOICE_MARKS) {
    const idx = text.indexOf(mark);
    if (idx >= 0 && (first < 0 || idx < first)) first = idx;
  }
  return first > 0 ? text.slice(0, first).trim() : text;
}

export function glossaryFor(text: string, limit = 8): string {
  const matched = TERMS.filter((t) =>
    text.includes(t.term.split(" (")[0] ?? t.term),
  ).slice(0, limit);
  return matched.length
    ? `\n\n참고 용어집(같은 단어는 이 풀이와 어긋나지 않게):\n${matched
        .map((t) => `- ${t.term}: ${t.easy}`)
        .join("\n")}`
    : "";
}

export function assembleParts(segments: string[], partEasy: PartEasy) {
  const byN = new Map(partEasy.map((p) => [p.n, p.easy]));
  return segments.map((original, i) => ({
    original,
    easy: byN.get(i + 1) ?? partEasy[i]?.easy ?? "",
  }));
}

export function filledPartCount(
  segments: string[],
  partEasy: PartEasy,
): number {
  return assembleParts(segments, partEasy).filter((p) => p.easy.trim())
    .length;
}

export function assembleDecode(
  gen: DecodeGen,
  segments: string[],
  choiceOriginals: Map<string, string>,
): DecodeResult {
  const parts = assembleParts(segments, gen.partEasy);
  return {
    oneLine: gen.oneLine,
    easyRewrite: parts
      .map((p) => p.easy)
      .filter(Boolean)
      .join(" "),
    parts,
    annotations: gen.annotations,
    questionAsk: gen.questionAsk,
    choices: gen.choices.map((c, i) => ({
      label: c.label,
      original: choiceOriginalFor(c.label, i, choiceOriginals),
      easy: c.easy,
      note: c.note,
    })),
    answerWhy: gen.answerWhy,
    traps: gen.traps,
    keywords: gen.keywords,
  };
}

export function assembleBreakdown(
  gen: BreakdownGen,
  segments: string[],
  choices: string[],
): Breakdown {
  const labels = ["①", "②", "③", "④"];
  const parts = assembleParts(segments, gen.partEasy);
  return {
    askEasy: gen.askEasy,
    parts,
    stemEasy: parts
      .map((p) => p.easy)
      .filter(Boolean)
      .join(" "),
    choices: choices.map((original, i) => ({
      label: labels[i] ?? `${i + 1}`,
      original,
      easy: gen.choices[i]?.easy ?? "",
      verdict: gen.choices[i]?.verdict ?? "",
    })),
    answerWhy: gen.answerWhy,
    memoryPoint: gen.memoryPoint,
    traps: gen.traps,
  };
}

// AI 응답(JSON) 검증 — 모양이 안 맞으면 null을 돌려주고 다시 시도한다
export function parseDecodeGen(raw: unknown): DecodeGen | null {
  const r = decodeGenSchema.safeParse(raw);
  return r.success ? r.data : null;
}
export function parseBreakdownGen(raw: unknown): BreakdownGen | null {
  const r = breakdownGenSchema.safeParse(raw);
  return r.success ? r.data : null;
}
