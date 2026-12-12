import {AnswerText} from "./AnswerText";

// 질문 끝의 요구만 읽는다. 지문 안의 '아닌 자', '다른 약정이 없는 경우'는 선택 지시가 아니다.
export function choiceGuide(stem?: string) {
  if (!stem) return;
  const questions = stem.split(/[?？]/);
  if (questions.length > 2) return;
  const s = questions[0].replace(/\s/g, "");
  if (/(?:옳지않은|틀린)것은(?:모두)?몇개인가$/.test(s)) {
    return {label:"틀린 설명의 개수", tip:"설명을 하나씩 읽고 틀린 말만 세어 보세요. 그 수와 같은 숫자가 적힌 보기를 골라요."};
  }
  if (/모두몇(?:개|명)인가$/.test(s)) {
    return {label:"조건에 맞는 수", tip:"먼저 조건에 맞는 항목을 하나씩 표시해요. 그 수를 세어 같은 숫자가 적힌 보기를 골라요."};
  }
  if (/(?:(?:모두|전부)(?:바르게|옳게)?(?:고른것은|고르면)|것으로만?묶인것은)$/.test(s)) {
    const negative = /(?:옳지않은|올바르지않은|틀린|잘못된|아닌|해당하지않[는은])것(?:을(?:모두|전부)|으로만?묶인)/.test(s);
    return negative
      ? {label:"조건에 맞지 않는 항목의 묶음", tip:"조건에 맞지 않는 항목을 모두 찾아요. 그 항목만 빠짐없이 모은 보기 하나를 골라요."}
      : {label:"조건에 맞는 항목의 묶음", tip:"조건에 맞는 항목을 모두 찾아요. 그 항목만 빠짐없이 모은 보기 하나를 골라요."};
  }
  if (/보기어려운것은$/.test(s)) {
    return {label:"조건에 맞지 않는 보기", tip:"‘보기 어려운 것’은 앞에서 말한 조건에 들어맞지 않는 보기를 뜻해요."};
  }
  if (/숫자를모두합한것으로옳은것은$/.test(s)) {
    return {label:"숫자의 합", tip:"괄호마다 숫자를 먼저 써요. 그 숫자를 전부 더한 값과 같은 보기를 골라요."};
  }
  if (/순서대로(?:바르게)?나열한것은$|순서대로들어갈숫자로옳은것은$/.test(s)) {
    return {label:"순서가 맞는 보기", tip:"첫 칸부터 하나씩 답을 써 봐요. 답이 전부 맞아도 순서가 바뀌면 틀려요."};
  }
  if (/만을바르게묶은것은$/.test(s)) {
    return {label:"조건에 맞는 항목의 묶음", tip:"항목을 하나씩 확인해요. 조건에서 벗어난 항목이 하나라도 들어간 보기는 빼요."};
  }
  if (/관련이가장깊은것은$|관계가가장깊은것은$/.test(s)) {
    return {label:"가장 관련이 큰 보기", tip:"질문 속 주제와 가장 직접적으로 이어지는 보기를 골라요."};
  }
  if (/거리가(?:가장)?먼(?:것|개념)은$/.test(s)) {
    return {label:"가장 관련이 적은 보기", tip:"‘거리가 먼 것’은 질문의 주제와 가장 관련이 적은 보기예요."};
  }
  if (/(?:기간|숫자|금액|주체|성격)이(?:서로)?다른것은$/.test(s)) {
    return {label:"나머지와 다른 보기", tip:"각 보기의 값을 비교해요. 나머지와 다른 하나를 찾아요."};
  }
  if (/(?:옳지않은|옳지아니한|올바르지않은|바르지않은|적절하지않은|적절치않은|틀린|잘못된)(?:것|설명)은$/.test(s)) {
    if (!/(?:설명|내용|진술)(?:으로|중|중에서|에서)?(?:가장)?.{1,7}것은$/.test(s) && !s.endsWith("설명은")) {
      return {label:"조건에 맞지 않는 보기", tip:"질문에서 정한 조건에 맞지 않는 보기를 골라요."};
    }
    return {label:"틀린 설명", tip:"틀린 설명을 골라야 맞아요. 정답으로 표시된 문장은 어디가 틀렸는지 확인해요."};
  }
  if (/(?:아닌|볼수없는|지않[는은]|지아니하는)(?:것은|경우는|항목은|자는|손해는)$/.test(s)) {
    return {label:"조건에서 빠지는 보기", tip:"문제에 나온 조건을 확인해요. 그 조건에 들어가지 않는 보기를 골라요."};
  }
  if (/(?:설명|내용)(?:으로|중)(?:가장)?(?:옳은|맞는|올바른|적절한)것은$/.test(s)) {
    return {label:"맞는 설명", tip:"이 문제에서는 내용이 맞는 설명을 골라요."};
  }
}

export function answerLabel(stem?: string) {
  const label = choiceGuide(stem)?.label;
  return label === "틀린 설명" || label === "맞는 설명" ? "시험 정답 · " + label : "시험 정답";
}

export function ChoiceGuide({stem}: {stem?: string}) {
  const guide = choiceGuide(stem);
  return guide ? <p className="mt-2 rounded-xl bg-[var(--tint)] p-3 text-sm">
    <b className="text-[var(--accent)]">고를 답 · {guide.label}</b><br/>{guide.tip}
  </p> : null;
}

const labels = ["틀린 예시", "틀린 이유", "맞는 설명"];
function partsOf(text: string) {
  const lines = text.split(/\r?\n|\s*→\s*(?=틀린 이유|맞는 설명)/).map(s => s.trim()).filter(Boolean);
  if (lines.length !== 3) return;
  const parts = lines.map((s, i) => {
    const match = s.match(/^(?:[-•]|\d[.)])?\s*\[?(틀린 예시|틀린 이유|맞는 설명)(?:\]|\s*[:：·]|\s)\s*(.*)$/);
    return match?.[1] === labels[i] ? match[2].trim() : "";
  });
  return parts.every(Boolean) ? parts : undefined;
}

export function TrapNotes({items}: {items: string[]}) {
  if (!items.length) return null;
  return <>
    <h3 className="mt-5 font-black">헷갈리는 부분 다시 보기</h3>
    <ul className="mt-2 grid gap-3">
      {items.map((text, i) => {
        const parts = partsOf(text);
        return <li key={i} className="grid min-w-0 gap-2 rounded-xl border border-[var(--border)] p-3 [overflow-wrap:anywhere]">
          {parts ? parts.map((part,j) => <div key={j}>
            <b className={j===2 ? "text-[var(--accent)]" : ""}>{labels[j]}</b>
            <AnswerText text={part}/>
          </div>) : <AnswerText text={text}/>}
        </li>;
      })}
    </ul>
  </>;
}
