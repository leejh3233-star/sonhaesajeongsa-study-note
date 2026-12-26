import regions from "../examRegions.json";
import papers from "../papers.json";
import {answerMarks, firstAnswerKey} from "./answerKeys";
import {firstLesson, secondLesson} from "./basicLessons";
import {paperSolutions} from "./paperExamples";
import {EXAM_QUESTIONS} from "./questions";
import {checkVisits, reviewDate, rulesFor, statusFor, visitAnswer, type Ref} from "./verifiedRules";
import {paperDates} from "./answerContext";
import {questionRef} from "../learn/amendments";
import {worked} from "../learn/library";
import {wording} from "../learn/wording";

export type RegisteredEntry = {
  id: string;
  q: Ref;
  title: string;
  pages: number[];
  shared: number[];
  details: string;
};
export type PageExam = {label: string; body: string; context: string; intro: string; items: RegisteredEntry[]};
const byId = new Map(papers.map(p => [[p.subject, p.year, p.number].join("-"), p]));
const stems = new Map(EXAM_QUESTIONS.map(q => [q.id, q.stem]));

// 원문과 문제 지시는 전송하지 않는다. 앱이 작성한 해설에서 문장이 끝나는 곳까지만 가져온다.
function point(text: string) {
  const line = text.replace(/\s+/g, " ").trim();
  if (line.length <= 135) return line;
  return line.match(/^.{1,134}?[다요)][.!?](?=\s|$)/)?.[0] ?? "";
}

function first(q: Ref) {
  const round = q.year - 1977;
  const id = [round, q.subject, q.number].join("-");
  const key = firstAnswerKey(round, q.subject, q.number);
  let mark = "정답 미확인 · 비채점";
  if (key.kind === "graded") {
    mark = "확정답안 " + answerMarks(key.answers) + (key.answers.length > 1 ? " · 복수 정답 중 하나 인정" : "");
  } else if (key.kind === "accepted") {
    mark = "확정답안 전항 인정 · 모든 보기 인정 · 비채점";
  } else if (key.kind === "practice" && id === "48-손해사정이론-37") {
    mark = "확정답안 ① · 확률 합계 1.1로 앱에서는 개념 연습만 · 비채점";
  }
  const lesson = firstLesson(id);
  const items = lesson?.items ? "정답 보기의 구성 항목 · " + lesson.items : "";
  const topic = lesson && !lesson.individual ? "공통 개념 · " + lesson.title : "";
  return {
    title: mark,
    lines: [topic || stems.get(id), lesson?.note[0], lesson?.note[1], items],
    hint: [mark, key.kind !== "graded" && "점수·단일 정답을 정하지 마세요.", topic, items, point(lesson?.note[0] ?? "")],
  };
}

function second(q: Ref) {
  const paper = byId.get([q.subject, q.year, q.number].join("-"));
  if (!paper) return;
  const example = paperSolutions[paper.id];
  if (example) {
    return {
      title: paper.topic,
      lines: ["학습용 예시 답안", example.answer, "해설", example.explanation, "참고 · " + example.source],
      hint: [paper.topic, "학습용 예시", checkVisits(q) ? visitAnswer.replaceAll("\n", " ") : point(example.explanation) || example.source],
    };
  }
  const lesson = secondLesson(paper);
  const title = lesson?.individual ? "문항 풀이" : "공통 개념 · " + paper.group;
  return {
    title: paper.topic,
    lines: [title, lesson?.note[0], lesson?.note[1]],
    hint: [paper.topic, title, point(lesson?.note[0] ?? "")],
  };
}

// sheetId는 openMaterialPdf가 바이트를 검증한 등록 키다. 쪽 번호는 PDF의 첫 장부터 1로 센다.
export function pageExam(sheetId: string | undefined, page: number): PageExam | undefined {
  if (!sheetId || !Object.hasOwn(regions, sheetId)) return;
  const sheet = regions[sheetId as keyof typeof regions];
  if (!Number.isInteger(page) || page < 1 || page > sheet.pages) return;
  const [kind, subject, y] = sheetId.split("-");
  const stage = kind === "1" ? 1 : 2;
  const year = Number(y);
  const label = "제" + (year - 1977) + "회(" + year + "년) " + stage + "차 " + subject + " · " + page + "쪽";
  const items: RegisteredEntry[] = [];
  const body = [
    stage === 1 ? "보험개발원 확정답안과 대조했습니다. 아래 풀이는 앱에서 작성한 학습용 해설입니다."
      : "앱에서 만든 학습용 풀이입니다. 공식 모범답안과 채점 기준은 확인되지 않았습니다.",
    "시험에 나온 날짜와 약관을 먼저 확인하세요.",
  ];
  const intro=body[0]
  const more:string[][]=[];
  const context = [
    label + " 내장 기출 대조. 문항 번호별로만 참고하고 공통 예시의 수치를 대입하지 마세요.",
    "지문 속 계약·사고 시점과 당시 약관을 우선하고 후속 변경을 소급하지 마세요. 근거가 부족하면 판단을 보류하세요.",
    stage === 1 ? "확정표와 상충하면 불일치를 밝히고 비채점 문항을 채점하지 마세요."
      : "아래 주제와 풀이는 학습용입니다. 공식성이나 배점 기준을 주장하지 마세요.",
  ];
  let found = false;
  // 회계원리 첫 쪽 공통 유의사항 등 여러 문항에 같은 좌표로 붙는 자료를 본문과 구분한다.
  const copies = new Map<string, number>();
  for (const areas of sheet.items) {
    for (const area of new Set(areas.map(rect => rect.join(",")))) {
      copies.set(area, (copies.get(area) ?? 0) + 1);
    }
  }
  sheet.items.forEach((areas, index) => {
    const pages = [...new Set(areas.filter(rect => copies.get(rect.join(",")) === 1).map(rect => rect[0]))];
    if (!pages.includes(page)) return;
    // 공통 유의사항과 문항이 같은 쪽에 있어도 본문과 구분해 알려 준다.
    const shared = [...new Set(areas.filter(rect => (copies.get(rect.join(",")) ?? 0) > 1).map(rect => rect[0]))];
    const q: Ref = {stage, subject, year, number:index + 1};
    const item = stage === 1 ? first(q) : second(q);
    if (!item) return;
    found = true;
    const number = q.number + "번";
    const partial = pages.length > 1 ? "문항 일부 · " + pages.join("·") + "쪽" : "";
    const common = shared.length && "공통 자료 · " + shared.join("·") + "쪽";
    const id=questionRef(q),row=worked[id]
    const rules=rulesFor(q),dates=paperDates(id)
    const times=rules.map(rule=>[rule.title,rule.date,statusFor(rule)].join(" · "))
    const correct=row?.[7]?'바로잡은 표현 · '+row[7].replace(/\n/g,' '):''
    const word=wording[id]?.note
    const itemDates=dates.length?'문제 속 날짜 · '+dates.join(' / '):''
    const detail=[
      number + " · " + item.title,
      partial && partial + "을 함께 보세요. 아래는 전체 문항 기준입니다.",
      common && common + "도 확인하세요.",
      ...item.lines,
      word,correct,itemDates,
      ...rules.flatMap((r,i)=>["적용 시점 주의 · "+times[i],r.scope,r.change,(r.checked??reviewDate)+" 대조 · "+r.sources.map(([name])=>name).join(" / ")]),
    ].filter(Boolean).join("\n");
    body.push(detail);
    items.push({q,id,title:item.title,pages,shared,details:detail});
    context.push([
      number,
      partial && partial + "에 걸침. 누락된 조건을 추정하지 말고 전체 결론은 보류하세요.",
      common && common + (shared.every(n=>n===page) ? "의 조건도 함께 확인하세요." : "의 누락된 조건을 추정하지 마세요."),
      ...item.hint,
      times.length&&"시점 주의 "+times.join(" / "),
    ].filter(Boolean).join(" / "));
    more.push([itemDates,word??'',...rules.map(r=>r.scope),!partial?correct:''].filter(Boolean))
  });
  if (!found) return;
  // 여러 문항이 있는 쪽도 번호와 주의사항을 먼저 담는다. 긴 보충문은 문장 중간에 자르지 않는다.
  let size=context.join("\n").length
  for(let i=0;i<Math.max(...more.map(items=>items.length));i++){
    more.forEach((items,n)=>{
      const s=items[i]?.replace(/\s+/g," ")
      if(s&&size+s.length+3<2600){
        context[n+3]+=" / "+s
        size+=s.length+3
      }
    })
  }
  return {label, body:body.join("\n\n"), context:context.join("\n"), intro, items};
}
