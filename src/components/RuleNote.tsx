import {reviewDate, ruleFor, statusFor} from "../lib/verifiedRules";

export function RuleNote({note}: {note:ReturnType<typeof ruleFor>}) {
  if(!note)return <div className="text-sm text-[var(--dim)]">이 문항의 별도 개정 대조 자료는 없어요. 지문에 명시된 날짜와 약관을 먼저 확인하세요.</div>;
  return <section aria-label="개정 근거와 적용 시점" className="reviewNote space-y-2">
    <h4>{note.title}</h4>
    <div className="text-sm font-bold">{note.date} {statusFor(note)} · {reviewDate} 자료 확인</div>
    <p>{note.scope}</p><p>{note.change}</p>
    <div className="flex flex-col items-start text-sm font-bold">
      {note.sources.map(([title,href])=><a key={href} href={href} rel="noopener noreferrer" target="_blank">{title} ↗</a>)}
    </div>
  </section>;
}
