// 기출 240문제 × 용어집 단어 출현 분석. 문제·용어집이 고정이라 한 번만
// 계산해 재사용한다. 원본 server/src/actions.ts의 examStatic()과 같다.
import {dictionary} from "./glossary"
import { EXAM_QUESTIONS } from "./questions";
import { TERMS } from "./catalog";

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
  const find=dictionary(TERMS)
  const hits=texts.map(text=>find(text))
  const termStats=TERMS.map(t=>({
    key:t.key, term:t.term,
    count:hits.reduce((n,q)=>n+(q.get(t)??0),0),
    questionCount:hits.filter(q=>q.has(t)).length
  })).filter(t=>t.count>0).sort((a,b)=>b.count-a.count)
  const termKeysById=new Map(EXAM_QUESTIONS.map((q,i)=>[q.id,[...hits[i].keys()].sort((a,b)=>b.term.length-a.term.length).map(t=>t.key)]))
  cache = { termStats, termKeysById };
  return cache;
}
