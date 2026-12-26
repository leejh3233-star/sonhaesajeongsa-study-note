import {TimingLink} from "../learn/TimingLink";
import {reviewDate, ruleFor, statusFor} from "../lib/verifiedRules";

export function RuleNote({note}: {note:ReturnType<typeof ruleFor>}) {
  if(!note)return <div className="text-sm text-[var(--dim)]">이 문항의 별도 개정 대조 자료는 없어요. 지문에 명시된 날짜와 약관을 먼저 확인하세요.</div>;
  if(note.event==='대조')return <p className="sn-small">이 문항의 시점별 차이는 기본 해설에서 확인하세요. 자료 대조일 {reviewDate}</p>;
  return <section aria-label="개정 근거와 적용 시점" className="reviewNote space-y-2">
    <h4>{note.title}</h4>
    <div className="text-sm font-bold">{note.date} {statusFor(note)} · {note.checked??reviewDate} 기준</div>
    <p>{note.scope}</p><p>{note.change}</p>
    <TimingLink note={note}/>
    <div className="flex flex-col items-start text-sm font-bold">
      {note.sources.map(([title,href])=><a key={href} href={href} rel="noopener noreferrer" target="_blank">{title} ↗</a>)}
    </div>
  </section>;
}
