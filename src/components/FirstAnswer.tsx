import { answerMarks, archivedSource, archivedNotice, firstSources, original47, type FirstKey } from "../lib/answerKeys";
import { useState } from "react";
import { EXAM_QUESTIONS, isAllAccepted, isConceptPractice } from "../lib/questions";
import { plainMeaning, readPassage } from "../lib/plain";
import { eligible } from "../course";
import { MUST_KNOW_ITEMS } from "../MustKnow";
import { FirstLesson } from "./BasicLesson";
import { PaperExplanation } from "./PaperExplanation";

export const correctionNotes:Record<string,[string,string]>={
 "49-보험업법-14":["제85조의4에 따르면 고충처리위원을 둔 경우 고객응대직원을 위한 전담 고충처리위원을 선임하거나 위촉해야 해요. 별도 기구까지 항상 둬야 한다는 표현을 확인하세요.","https://www.law.go.kr/LSW/lsSideInfoP.do?docCls=jo&joBrNo=04&joNo=0085&lsiSeq=265389&urlMode=lsScJoRltInfoR"],
 "49-보험업법-27":["제118조에서 매월의 업무보고서를 받는 곳은 금융위원회예요. 제출 기한은 다음 달 말일이에요.","https://www.law.go.kr/lsLawLinkInfo.do?chrClsCd=010202&lsJoLnkSeq=1000735046"],
 "49-보험업법-32":["제128조에서 금융감독원의 확인과 보험요율 산출기관 또는 독립계리업자의 검증확인서를 구분하세요.","https://law.go.kr/LSW/lsSideInfoP.do?docCls=jo&joBrNo=00&joNo=0128&lsiSeq=265389&urlMode=lsScJoRltInfoR"],
 "49-손해사정이론-35":["확정표 손해사정이론 열에서 ③을 확인했어요. 잔존물 관련 실무와 보험자가 대위로 취득하는 권리를 구분하세요. 공식 해설은 확인하지 못했어요.",firstSources(49)!.notice],
 "49-손해사정이론-37":["확정표 손해사정이론 열의 답은 ③이에요. 사고가 한 번 일어난 뒤에도 보장이 계속되는 계약을 떠올려 보세요(상법 제649조 제2항). 공식 해설은 확인하지 못했어요.",firstSources(49)!.notice]
}
export function ConceptNote({ id, expanded }: { id: string; expanded?: boolean }) {
  return (
    <details open={expanded} className="mt-4 rounded-2xl bg-[var(--surface2)] p-4">
      <summary className="cursor-pointer font-black text-[var(--accent)]">쉬운 말로 개념 보기</summary>
      {id === "49-보험계약법-40" ? (
        <div className="mt-2 space-y-2 leading-relaxed">
          <p>소멸시효를 볼 땐 ‘몇 년인가’와 ‘언제부터 세는가’를 따로 생각해요.</p>
          <p>보험금청구권의 시효는 3년이에요. 책임보험에서는 특별한 사정이 없다면 내가 남에게 물어줄 책임이 확정돼 보험금을 청구할 수 있게 된 때부터 세요.</p>
          <p>예를 들어 사고는 3월에 났지만 배상책임이 6월 화해로 처음 확정됐다면, 이 사례에서는 6월부터 세는 거예요.</p>
          <p className="flex flex-wrap gap-3 text-sm font-bold text-[var(--accent)]">
            <a href="https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1017094811" target="_blank" rel="noopener noreferrer" className="underline">상법 제662조</a>
            <a href="https://www.law.go.kr/precInfoP.do?precSeq=160791" target="_blank" rel="noopener noreferrer" className="underline">대법원 2002다30206 · 기산점</a>
          </p>
        </div>
      ) : (
        <p className="mt-2 leading-relaxed">
          시험지 사본의 확률 합이 1.1이라 비채점으로 두었어요. 확정표는 ①이지만 이 표를 정상적인 확률분포로 외우지 마세요. 정액공제는 약속한 금액만큼 내가 먼저 부담하는 방식이에요.
          400만 원을 공제한다면 손해가 100만 원일 때는 보험금이 없고, 500만 원이면 100만 원, 800만 원이면 400만 원이 남아요.
          이처럼 경우마다 지급액을 먼저 구한 뒤 각각의 확률을 곱해 더해요.
        </p>
      )}
    </details>
  );
}

export function AllAcceptedNote() {
  return (
    <div role="status" className="mt-4 rounded-2xl bg-[var(--surface2)] p-4 leading-relaxed">
      <p className="font-black">모든 보기가 정답으로 인정된 문항이에요.</p>
      <p className="mt-1">소득을 만 원 단위로 놓고 계산해 볼까요? 가입 전에는 0.4 × √100 + 0.6 × √900 = 22예요. 가입 후에는 사고가 나든 안 나든 소득이 400만 원이므로 효용은 √400 = 20이에요.</p>
    </div>
  );
}

type Question = (typeof EXAM_QUESTIONS)[number];
type Props = {
  year: number;
  round: number;
  subject: string;
  no: number;
  picked?: number;
  answer: FirstKey;
  seen: boolean;
  reviewing: boolean;
  onReveal: () => void;
  paragraphs?:string[];
};

const labels = ["①", "②", "③", "④"];
const subhead = "font-black text-[var(--accent)]";
const muted = "text-sm text-[var(--dim)]";

export function FirstSource({ round }: { round:number }) {
  const official = firstSources(round);
  if (!official) return null;
  const url = archivedSource(round);
  const notice = archivedNotice(round);
  const link = subhead + " inline-block py-2 underline underline-offset-4";
  return <div className={muted}>
    <div className="flex flex-wrap gap-x-4">
      <a href={official.notice} target="_blank" rel="noopener noreferrer" className={link}>제{round}회 보험개발원 확정 공지 ↗</a>
      <a href={official.papers} target="_blank" rel="noopener noreferrer" className={link}>시험지·확정답안 자료실 ↗</a>
    </div>
    {url && <details>
      <summary className="cursor-pointer py-2 font-bold">자료실이 열리지 않을 때</summary>
      <a href={url} target="_blank" rel="noopener noreferrer" className={link}>
        제{round}회 {round === 43 ? "보험개발원 확정답안" : "확정답안 사본"}{round === 47 && " · 확정 공지"} ↗
      </a>
      {round >= 39 && round <= 41 && <p>목록에서 {round+1977}년 제{round}회 1차 ZIP의 확정답안을 여세요.</p>}
      {round === 45 && <p>사본의 첨부 파일명은 ‘가답안’이지만 PDF 내용은 보험개발원 확정답안과 같아요.</p>}
      {notice && <div><a className={link} href={notice} target="_blank" rel="noopener noreferrer">정답 변경 공지 ↗</a></div>}
      {round === 47 && <div>가답안 전체가 그대로 확정됐어요. <a className={link} href={original47} target="_blank" rel="noopener noreferrer">과목별 정답표 ↗</a></div>}
    </details>}
  </div>;
}

// 번호가 명시된 교재 항목만 연결한다. 보증보험 문제에 생명보험 표준약관은 인용하지 않는다.
function relatedFacts(q:Question) {
  return MUST_KNOW_ITEMS.filter(item => item.key !== "mk-withdrawal90" &&
    [...item.source.matchAll(/제(48|49)회\s*(보험업법|보험계약법|손해사정이론)?\s*(\d+(?:·\d+)*)번/g)].some(
      ([,round,subject,numbers]) => Number(round) === q.round && (subject || item.subject) === q.subject
        && numbers.split("·").includes(String(q.no))
    )
  );
}

// 제시문과 정답 보기를 읽는 순서를 설명한다. 당시 문제의 판단을 현행 제도에 확대하지 않는다.
const readingTips:Record<string,string> = {
  "48-손해사정이론-2":"누가 위험을 떠안는지 보세요. 자가보험에서는 스스로 준비한 자금으로 손실을 감당해요. 다른 쪽에 위험의 일부를 넘기는 나머지 보기와 구별돼요.",
  "48-손해사정이론-3":"④의 교부·명시의무는 어떤 조건으로 계약하는지 알리는 절차예요. 사고를 이용해 이익을 얻으려는 유인을 막는다는 질문과 거리가 멀어요.",
  "48-손해사정이론-17":"낡은 물건을 새것으로 교체하는 장면을 떠올리세요. 대체에 드는 비용을 묻는데, ②는 새것으로 바꾸면서 생긴 이익만큼 차감하는 항목이에요.",
  "48-손해사정이론-21":"현물급여는 돈 대신 서비스나 물건을 받는 방식이에요. 이 문제는 국민연금에서 연금액을 돈으로 지급받는 점을 구별해요.",
  "48-손해사정이론-23":"③에서 5등급이라고 판단한 단서는 ‘일정 부분 다른 사람의 도움’뿐이에요. 이 표현이 5등급을 설명하는지 묻는 문제이며, ③은 잘못된 설명으로 고르는 보기예요.",
  "48-손해사정이론-26":"사고 한 건당 손해액은 90,000 − 10,000 = 80,000원이에요. 두 유형의 비중으로 평균을 내면 사고확률은 0.4 × 0.2 + 0.6 × 0.4 = 0.32예요. 손해율 100%가 되는 보험료는 80,000 × 0.32 = 25,600원이에요.",
  "48-손해사정이론-27":"미가입 시 기대효용은 A가 0.8 × 300 + 0.2 × 100 = 260, B가 0.6 × 300 + 0.4 × 100 = 220이에요. 전부보험에 들면 두 유형 모두 남는 자산은 90,000 − 22,000 = 68,000원이고 효용은 √68,000 ≈ 260.77이에요. 두 유형 모두 가입하는 쪽이 더 커요.",
  "48-손해사정이론-35":"사례에서 차남은 장남에게 전 재산이 넘어간 뒤 자신의 몫을 돌려달라고 해요. 상속인을 대신하는지보다 이미 넘어간 재산의 일부를 반환받으려는 목적에 주목하세요.",
  "49-손해사정이론-3":"손해를 물어 주는 책임과 범죄로 처벌받는 책임을 나누어 보세요. ③ 형사책임은 피해자의 손해를 배상하는 문제와 성격이 달라요.",
  "49-손해사정이론-8":"상품의 복잡성, 계약의 전문성, 원가의 미확정성은 소비자가 상품을 판단하기 어렵게 하는 요인이에요. ①은 보험에 대한 수요가 겉으로 드러나는지에 관한 표현이에요.",
  "49-손해사정이론-22":"만 원 단위로 계산해요. 필요한 가입금액은 10,000 × 80% = 8,000이고 가입 비율은 5,000 ÷ 8,000 = 0.625예요. 손해액마다 이 비율을 곱하면 지급액은 0, 750, 3,125, 3,750, 5,000이에요. 기댓값은 750 × 0.10 + 3,125 × 0.06 + 3,750 × 0.05 + 5,000 × 0.01 = 500만 원이에요.",
  "49-손해사정이론-23":"핵심은 이익을 언제 인식하느냐예요. ①은 이미 실현된 이익을 말하지만, ④는 앞으로 보험서비스를 제공하면서 인식할 이익을 말해요.",
  "49-손해사정이론-27":"①·②·④와 달리 ③ 국민건강보험은 사회보험이에요. 개인이 내는 보험료와 그 사람의 위험에 따른 예상 급부가 서로 대응하는지 비교하세요.",
  "49-손해사정이론-28":"물가 상승에 따른 가치 변화와 중간이자 공제를 나누어 보세요. 같은 이율에서 2년간 단리 5%의 할인 분모는 1.10, 복리 5%의 할인 분모는 1.1025예요. 같은 금액을 더 작은 수로 나누면 현재가치는 더 커져요.",
  "49-손해사정이론-29":"구직, 취업 촉진, 육아휴직을 먼저 묶어 보세요. 이 문제에서는 ④ 재활급여가 고용보험 급여에서 제외되는 항목이에요.",
  "49-손해사정이론-34":"두 보험의 가입금액을 합하면 4,000만 원이에요. 문제에서 비례분담한다고 했으니 실제 손해액 1,200만 원을 1,500 대 2,500으로 나눠요. A는 1,200 × 3/8 = 450만 원, B는 1,200 × 5/8 = 750만 원이에요.",
  "49-손해사정이론-40":"보험금액을 1억 원으로 둔 채 복구비가 1억 원에서 1억 2천만 원으로 올랐다고 해 보세요. 보장과 복구비의 차이가 2천만 원으로 커지므로 ‘축소’에 주의하세요.",
};

function StudyNotes({ question:q }: { question:Question }) {
  if (isConceptPractice(q.id) || q.id === "49-보험계약법-40") return <ConceptNote id={q.id} expanded />;
  if (isAllAccepted(q.id)) return <AllAcceptedNote />;
  const correction = correctionNotes[q.id];
  if (correction) return <div className="space-y-1">
    <h4 className={subhead}>확정답안 대조 · 학습 메모</h4>
    <p>{correction[0]}</p>
    <a href={correction[1]} target="_blank" rel="noopener noreferrer" className={subhead + " underline"}>근거 확인 ↗</a>
  </div>;
  const tip = readingTips[q.id];
  if (tip) return <div className="space-y-1">
    <h4 className={subhead}>풀이 포인트</h4>
    <p>{tip}</p>
  </div>;
  const facts = relatedFacts(q);
  if (facts.length) return <div className="space-y-3">
    <h4 className={subhead}>관련 교재 풀이</h4>
    {facts.map(item => <div key={item.key} className="space-y-1">
      <b>{item.title}</b>
      <p>{item.answer}</p>
      <p>{item.easy}</p>
      <p className={muted}>{item.trap}</p>
      <div className={muted}>{item.source}</div>
    </div>)}
  </div>;

  // 단어가 일치한다는 이유로 정답의 근거라고 단정하지 않는다.
  const focus = [q.stem, ...q.answers.map(n => q.choices[n - 1]), q.passage].join("\n");
  const words = [...readPassage(focus).keys()]
    .filter(t => eligible(t.subject))
    // ‘행해지지’ 안의 ‘해지’처럼 다른 단어의 일부인 짧은 용어는 거른다.
    .filter(t => t.term.length > 2 || focus.split(/[^가-힣A-Za-z0-9]+/).some(word => word.startsWith(t.term)))
    .sort((a,b) => Number(b.subject === q.subject) - Number(a.subject === q.subject) || b.term.length - a.term.length)
    .slice(0,2);
  return words.length ? <div className="space-y-2">
    <h4 className={subhead}>문제 속 용어 풀이</h4>
    {words.map(term => <p key={term.key}><b>{term.term}</b> · {plainMeaning(term)}</p>)}
  </div> : null;
}

// 원문을 다시 가져오지 않고 현재 시험지에서 이미 판독된 네 보기만 비교한다.
function ReadChoices({paragraphs,answers,picked}:{paragraphs?:string[];answers:readonly number[];picked?:number}){
  const lines=paragraphs?.filter(x=>/^[①②③④]/.test(x))??[]
  if(lines.map(s=>s[0]).join("")!=="①②③④" || lines.some(s=>s.length<2))return null
  const stem=paragraphs?.[0]?.replace(/\s/g,"")??""
  const negative=/(?:옳지않|틀린것|잘못된것|적절하지않|해당하지않|바르지않|아닌것|다른것|거리가먼)/.test(stem)
  return <div className="space-y-2">
    {negative&&<p className="font-bold text-[var(--accent)]">예외나 틀린 설명을 찾는 문제입니다. 정답 보기를 그대로 외우지 마세요.</p>}
    {answers.map(n=><p key={n}><b>정답 보기</b><br/>{lines[n-1]}</p>)}
    {picked&&!answers.includes(picked)&&<p><b>내가 고른 보기</b><br/>{lines[picked-1]}</p>}
  </div>
}

export function FirstAnswer({ year, round, subject, no, picked, answer, seen, reviewing, onReveal, paragraphs }: Props) {
  const [open,setOpen] = useState(false);
  const question = EXAM_QUESTIONS.find(q => q.round === round && q.subject === subject && q.no === no);
  const practice = answer.kind === "practice";
  const accepted = answer.kind === "accepted";
  const answers = answer.kind === "graded" ? answer.answers : undefined;
  const negative = question?.stem.match(/옳지 않은|올바르지 않은|틀린|적절하지 않은|잘못된|해당하지 않는|거리가 (?:가장 )?먼|아닌 것|맞지 않는|옳지 아니한|볼 수 없는|제공하지 않는/);
  return <div className="mt-3 min-w-0 [overflow-wrap:anywhere]">
    <button type="button" aria-expanded={open}
      className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl bg-[var(--tint)] px-3 py-2 font-black text-[var(--accent)]"
      onClick={() => {
        if (!open && !reviewing && !seen) onReveal();
        setOpen(!open);
      }}>
      {open ? "답안·해설 닫기" : "답안·해설 보기"}
      <span aria-hidden="true">{open ? "▲" : "▼"}</span>
    </button>
    {!open && seen && <div className={muted + " mt-1"}>시험 중 답안·해설을 확인했어요.</div>}
    {open && <section aria-label="1차 답안과 해설" className="mt-2 space-y-3 rounded-xl border border-[var(--border)] p-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-black" aria-live="polite">
        <span>내 답 {picked ? labels[picked - 1] : "미응답"}</span>
        <span className={subhead}>{practice ? "확정답안 ① · 개념 연습 · 비채점" : accepted ? "전항 인정 · 채점 제외" :
          answers ? "정답 " + answerMarks(answers) : "확정답안 미확인"}</span>
        {answers && picked && <span className={muted}>{answers.includes(picked) ? "맞았어요" : "오답"}</span>}
      </div>
      {answers && answers.length > 1 && <p className={muted}>복수 정답이에요. 인정된 보기 중 하나를 골랐다면 정답으로 계산해요.</p>}
      {answer.kind!=="unknown" && <FirstLesson id={[round,subject,no].join("-")} />}
      {!question&&answers&&<ReadChoices paragraphs={paragraphs} answers={answers} picked={picked}/>}
      {question ? <>
        {answers && <div className="space-y-2">
          {negative &&
            <div className={muted}>문제의 <b>‘{negative[0]}’</b>에 주의하며 보기를 비교해 보세요.</div>}
          {answers.map(n => <p key={n}><b className={subhead}>{labels[n - 1]} 정답 보기</b><br/>{question.choices[n - 1]}</p>)}
          {picked && !answers.includes(picked) && <p><b>{labels[picked - 1]} 내가 고른 보기</b><br/>{question.choices[picked - 1]}</p>}
        </div>}
        <div className={muted}>제{round}회 보험개발원 확정답안과 대조했어요. 아래 풀이는 학습용이에요.</div>
        <FirstSource round={round} />
        <StudyNotes question={question} />
      </> : answers || accepted ? <div className={muted}>
        {accepted ? "모든 보기를 인정한 문항이라 정답률에서 제외해요." :
          `제${round}회 손해사정사 정답표의 ${subject} 열에서 ${no}번을 확인하세요.`}
        {round === 39 && subject === "손해사정이론" && no === 40 && <p className="mt-2">
          보험개발원 자료실 한글 파일의 본문은 ③에서 끝나요. 앱 시험지와 별도 사본에는 ③ 500억 원, ④ 600억 원까지 있어요.
          확정답안은 ③이에요.
        </p>}
        <FirstSource round={round} />
      </div> : <div className={muted}>
        이 회차는 확정답안을 대조하지 못해 채점에서 제외해요.{" "}
        <a href="https://certi.kidi.or.kr/" target="_blank" rel="noopener noreferrer" className={subhead + " underline"}>보험개발원에서 확인 ↗</a>
      </div>}
      {!practice && !accepted && <PaperExplanation stage={1} subject={subject} year={year} number={no} />}
    </section>}
  </div>;
}
