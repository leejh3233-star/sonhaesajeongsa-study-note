
import {EssayCoach} from '../learn/EssayCoach'

export type PracticeTopic = {
  id: string;
  title: string;
  prompt: string;
  points: {heading: string; sentence: string}[];
  trap?: string;
  hint?: string;
};

type Props = {
  label: string;
  full?: string;
  guide: string;
  color?: string;
  topics: PracticeTopic[];
  subjectTerms: readonly {status: string}[];
  statusByKey: ReadonlyMap<string, string>;
  openTopic: string;
  onToggle: (id: string) => void;
  onMark: (key: string, status: "know" | "learning") => void;
  onWrite: (topic?: PracticeTopic) => void;
  onCards: () => void;
};

export function showEssay(section: HTMLElement | null) {
  // 주제 변경으로 새 답안란이 렌더링된 다음 이동한다. 모바일 키보드는 입력할 때만 연다.
  requestAnimationFrame(() => {
    section?.focus({preventScroll: true});
    section?.scrollIntoView({block: "start"});
  });
}

export function PracticeTopics({
  label, full, guide, color = "var(--accent)", topics, subjectTerms, statusByKey,
  openTopic, onToggle, onMark, onWrite, onCards,
}: Props) {
  const known = topics.filter(t => statusByKey.get("s2-" + t.id) === "know").length;
  const knownTerms = subjectTerms.filter(t => t.status === "know").length;
  return (
    <section className="topic-list mt-3 space-y-2" aria-label={label + " 핵심 목차"}>
      <div className="rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm">
        {full && full !== label && <div className="mb-1 text-sm font-bold text-[var(--dim)]">{full}</div>}
        <h3 className="text-lg font-black">
          📌 {label} 핵심 목차 {topics.length}주제
        </h3>
        <p className="mt-1 text-sm text-[var(--dim)]">{guide}</p>
        <div className="my-3 grid grid-cols-2 gap-2 text-center text-sm font-bold" aria-live="polite">
          <div className="rounded-xl bg-[var(--surface2)] px-1 py-2">
            <span className="block text-[var(--dim)]">핵심 목차 주제</span>
            <b>{known} / {topics.length}개 외움</b>
          </div>
          <div className="rounded-xl bg-[var(--surface2)] px-1 py-2">
            <span className="block text-[var(--dim)]">과목 용어</span>
            <b>{knownTerms} / {subjectTerms.length}개 외움</b>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-sm font-black">
          <button type="button" onClick={onCards} aria-label={label + " 용어 카드로 외우기 (" + subjectTerms.length + "개)"}
            className="min-h-11 grow rounded-xl bg-[var(--tint)] px-2 py-2 text-[var(--accent)]">용어 카드로 외우기</button>
          <button type="button" onClick={() => onWrite()} className="min-h-11 grow rounded-xl px-2 py-2"
            style={{background:color, color:color === "var(--accent)" ? "var(--on-accent)" : "white"}}>약술 바로 쓰기 ↓</button>
        </div>
      </div>
      {topics.map((t,i) => {
        const key = "s2-" + t.id;
        const status = statusByKey.get(key);
        const open = openTopic === t.id;
        return (
          <div key={t.id} className="topic-row scroll-mt-3 rounded-[var(--radius)] bg-[var(--surface)] shadow-sm">
            <button type="button" aria-expanded={open} className="flex w-full items-center gap-2 px-3 py-3.5 text-left"
              onClick={e => {
                const row = e.currentTarget;
                onToggle(open ? "" : t.id);
                // 위에 긴 답안이 접혀도 새로 고른 제목이 화면 밖으로 밀리지 않게 한다.
                if (!open) requestAnimationFrame(() => {
                  if (row.getBoundingClientRect().top < 0) row.scrollIntoView({block:"start"});
                });
              }}>
              <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--tint)] text-sm font-black text-[var(--accent)]">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-black">{t.title}</span>
                {!open && <span className="block truncate text-sm text-[var(--dim)]">{t.prompt}</span>}
              </span>
              {status === "know" && <span className="shrink-0 text-sm font-black text-[var(--accent)]">✓ 외움</span>}
              {status === "learning" && <span className="shrink-0 rounded-lg bg-[#ffedbf] px-1.5 py-1 text-xs font-bold text-[#674600]">복습</span>}
              <span aria-hidden className="text-xs text-[var(--dim)]">{open ? "▲" : "▼"}</span>
            </button>
            {open && <div className="px-4 pb-4">
              <p className="rounded-xl bg-[var(--surface2)] p-3"><b className="block">연습 문제</b>{t.prompt}</p>
              <p className="mt-3"><b>답에 넣을 내용</b><br/>굵은 말을 먼저 떠올리고, 그 뜻을 한 문장씩 써 보세요.</p>
              <ol className="mt-3 list-decimal space-y-3 pl-5 marker:font-black marker:text-[var(--accent)]">
                {t.points.map(({heading,sentence},index) => (
                  <li key={index}><b className="text-[var(--accent)]">{heading}</b><p>{sentence}</p></li>
                ))}
              </ol>
              <EssayCoach subject={label} title={t.title} short/>
              <p className="mt-3 rounded-xl p-3" style={{background:"color-mix(in srgb, var(--amber) 18%, transparent)"}}>
                {t.trap ? <><b className="block">시험의 함정 · 이렇게 구별해요</b>{t.trap}</> : <><b>쉽게 생각하기</b> · {t.hint}</>}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm font-black sm:grid-cols-3">
                {(["learning","know"] as const).map(s => (
                  <button key={s} type="button" aria-pressed={status === s} onClick={() => onMark(key,s)}
                    className="min-h-11 rounded-xl bg-[var(--surface2)] py-2.5 aria-pressed:bg-[var(--tint)] aria-pressed:text-[var(--accent)] aria-pressed:ring-2 aria-pressed:ring-inset aria-pressed:ring-[var(--accent)]">
                    {s === "learning" ? "헷갈려요" : "외웠어요"}
                  </button>
                ))}
                <button type="button" className="col-span-2 min-h-11 rounded-xl bg-[var(--accent)] py-2.5 text-[var(--on-accent)] sm:col-span-1"
                  onClick={() => onWrite(t)}>이 주제로 쓰기</button>
              </div>
            </div>}
          </div>
        );
      })}
    </section>
  );
}
