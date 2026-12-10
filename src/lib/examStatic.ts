// 기출 240문제 × 용어집 단어 출현 분석. 문제·용어집이 고정이라 한 번만
// 계산해 재사용한다. 원본 server/src/actions.ts의 examStatic()과 같다.
import { EXAM_QUESTIONS } from "../data/exams";
import { TERMS } from "../data/terms";

export interface TermStat {
  key: string;
  term: string;
  count: number;
  questionCount: number;
}

let cache: {
  termStats: TermStat[];
  termKeysById: Map<string, string[]>;
} | null = null;

export function examStatic() {
  if (cache) return cache;
  const texts = EXAM_QUESTIONS.map(
    (q) => `${q.stem} ${q.passage} ${q.choices.join(" ")}`,
  );
  const termStats = TERMS.map((t) => {
    const needle = t.term.split(" (")[0] ?? t.term;
    let count = 0;
    let questionCount = 0;
    for (const text of texts) {
      const hits = text.split(needle).length - 1;
      if (hits > 0) {
        count += hits;
        questionCount += 1;
      }
    }
    return { key: t.key, term: t.term, count, questionCount };
  })
    .filter((s) => s.count > 0)
    .sort((a, b) => b.count - a.count);
  const termKeysById = new Map(
    EXAM_QUESTIONS.map((q, i) => [
      q.id,
      TERMS.filter((t) =>
        (texts[i] ?? "").includes(t.term.split(" (")[0] ?? t.term),
      )
        .sort((a, b) => b.term.length - a.term.length)
        .slice(0, 14)
        .map((t) => t.key),
    ]),
  );
  cache = { termStats, termKeysById };
  return cache;
}
