// 원문 나누기·쉬운 말 조립 — 원본 server/src/actions.ts의 순수 함수들을
// 그대로 가져왔다. 서버가 하던 일을 이제 브라우저에서 한다.
import { TERMS } from "./catalog";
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
  "처음 듣는 성인도 이해할 수 있게 익숙한 말로 한 문장에 한 뜻만 담으세요. 독자의 나이나 학년은 언급하지 마세요.",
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

// ── 모범 답안 보기 좋게 나누기 ─────────────────────────────────────
// AI가 한 덩어리로 내놓은 모범 답안을 목차(Ⅰ. Ⅱ. 1. 2.) 기준으로 문단으로
// 나누고, 모범 목차와 대조해 소제목은 따로 떼어 굵게 보여준다. 화면에서
// 다시 나누므로, 이미 저장된 첨삭 기록도 바로 보기 좋아진다.
export interface ModelAnswerPara {
  text: string;
  heading?: boolean;
}

const ROMAN_FULL = ["Ⅰ", "Ⅱ", "Ⅲ", "Ⅳ", "Ⅴ", "Ⅵ"];
const ROMAN_LATIN = ["I", "II", "III", "IV", "V", "VI"];

function normalizeMarker(marker: string): string {
  const bare = marker.replace(".", "").trim();
  const idx = ROMAN_FULL.indexOf(bare);
  return idx >= 0 ? ROMAN_LATIN[idx] : bare;
}

function splitLeadingMarker(head: string): {
  marker: string;
  rest: string;
} | null {
  const m = head.match(
    /^(Ⅰ\.|Ⅱ\.|Ⅲ\.|Ⅳ\.|Ⅴ\.|Ⅵ\.|III\.|II\.|I\.|VI\.|IV\.|V\.|\d{1,2}\.)\s*/,
  );
  if (!m || m[1] === undefined) return null;
  return { marker: m[1], rest: head.slice(m[0].length) };
}

function commonPrefix(a: string, b: string): string {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return a.slice(0, i);
}

function longestSuffixPrefix(outline: string, body: string): string {
  let best = "";
  for (let i = 0; i < outline.length; i++) {
    const suffix = outline.slice(i);
    if (suffix.length <= best.length) continue;
    if (body.startsWith(suffix)) best = suffix;
  }
  return best;
}

// 소제목이 단어 중간에서 끊기지 않게 경계를 확인한다
function headingAtBoundary(
  heading: string,
  outlineText: string,
  rest: string,
  fromSuffix: boolean,
): boolean {
  if (heading.length < 5) return false;
  if (fromSuffix) {
    const before = outlineText[outlineText.length - heading.length - 1];
    if (before !== undefined && before !== " ") return false;
  } else {
    const afterOutline = outlineText[heading.length];
    if (afterOutline !== undefined && afterOutline !== " ") return false;
  }
  const afterRest = rest[heading.length];
  return afterRest === undefined || /[\s:·\-–—]/.test(afterRest);
}

export function splitModelAnswer(
  text: string,
  outline: string[] = [],
): ModelAnswerPara[] {
  const raw = text.replace(/\r\n?/g, "\n").trim();
  if (!raw) return [];
  const outlineByMarker = new Map<string, string>();
  for (const item of outline) {
    const s = splitLeadingMarker(item.trim());
    if (s) outlineByMarker.set(normalizeMarker(s.marker), s.rest.trim());
  }
  const blocks: string[] = [];
  for (const line of raw.split(/\n+/)) {
    const t = line.trim();
    if (!t) continue;
    // 선고일의 월과 일을 목차 번호로 오인하지 않도록 날짜 안의 점은 분리 대상에서 제외한다.
    const dated = t.replace(/\b\d{4}\.\s*\d{1,2}\.\s*\d{1,2}\.?/g, s=>s.replaceAll(".","\uE000"));
    for (const p of dated.split(
      // "II." 안의 두 번째 "I"처럼 표시 안에 겹친 짧은 표시 앞에서는
      // 나누지 않게, 앞 글자가 글자·숫자·점이 아닐 때만 나눈다
      /(?<![A-Za-z0-9ⅠⅡⅢⅣⅤⅥ.])(?=(?:Ⅰ\.|Ⅱ\.|Ⅲ\.|Ⅳ\.|Ⅴ\.|Ⅵ\.|III\.|II\.|I\.|VI\.|IV\.|V\.|\d{1,2}\.)\s)/,
    )) {
      const q = p.trim();
      if (q) blocks.push(q);
    }
  }
  const paras: ModelAnswerPara[] = [];
  for (const block of blocks) {
    const s = splitLeadingMarker(block);
    let body = block;
    if (s) {
      const outlineText = outlineByMarker.get(normalizeMarker(s.marker));
      if (outlineText) {
        const rest = s.rest;
        const prefix = commonPrefix(outlineText, rest);
        const suffix = longestSuffixPrefix(outlineText, rest);
        let heading = "";
        if (headingAtBoundary(prefix, outlineText, rest, false)) {
          heading = prefix;
        } else if (
          suffix.length >= 5 &&
          headingAtBoundary(suffix, outlineText, rest, true)
        ) {
          heading = suffix;
        }
        if (heading) {
          paras.push({ text: `${s.marker} ${heading}`, heading: true });
          const remain = rest
            .slice(heading.length)
            .replace(/^[:·\-–—\s]+/, "");
          if (!remain) continue;
          body = remain;
        }
      }
    }
    const sentences = splitSentences(body);
    const fixed: string[] = [];
    for (const sen of sentences) {
      const prev = fixed[fixed.length - 1];
      if (
        prev &&
        /^(Ⅰ|Ⅱ|Ⅲ|Ⅳ|Ⅴ|Ⅵ|I|II|III|IV|V|VI|\d{1,2})[.)]$/.test(prev)
      ) {
        fixed[fixed.length - 1] = `${prev} ${sen}`;
      } else {
        fixed.push(sen);
      }
    }
    let cur = "";
    for (const sen of fixed) {
      if (!cur) cur = sen;
      else if (cur.length + sen.length + 1 <= 150) cur = `${cur} ${sen}`;
      else {
        paras.push({ text: cur });
        cur = sen;
      }
    }
    if (cur) paras.push({ text: cur });
  }
  return paras.length ? paras.map(p=>({...p,text:p.text.replaceAll("\uE000",".")})) : [{ text: raw }];
}
