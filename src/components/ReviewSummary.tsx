import { useState } from 'react'
import { choices, courseName, eligible, label, TRACK } from '../course'
import { plainMeaning, scene } from '../lib/plain'
import { book, kday } from '../lib/review'
import type { Term } from '../lib/schemas'

function stats(cards: Term[]) {
  const correct = cards.reduce((sum, t) => sum + t.correct, 0)
  const attempts = correct + cards.reduce((sum, t) => sum + t.wrong, 0)
  const studied = cards.filter(t => t.status !== 'unstudied' || t.correct + t.wrong > 0).length
  const quiz = attempts
    ? `정답률 ${Number((100 * correct / attempts).toFixed(1))}% · ${attempts}회 중 ${correct}회 정답`
    : '아직 퀴즈 기록이 없어요.'
  return { studied, quiz }
}

export function ReviewSummary({ terms }: { terms: Term[] }) {
  const [selected, select] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  // Opening the panel reads the latest schedule, including a change of date in Korea.
  const today = kday()
  const reviews = book()
  const cards = terms.filter(t => eligible(t.subject))
  const due = cards.filter(t => reviews[t.key]?.due <= today).length
  const nextWeek = cards.filter(t => {
    const date = reviews[t.key]?.due
    return date > today && date <= today + 7
  }).length
  const total = stats(cards)

  const weak = cards.flatMap(t => {
    const review = reviews[t.key]
    const isDue = review?.due <= today
    // A correct quiz response can also set 'learning'. Don't treat that alone as a mistake.
    const reason = t.status === 'unknown' ? '몰라요'
      : t.status === 'learning' && review?.step === 0 && review.due > review.last ? '헷갈려요'
      : t.wrong > 0 && t.status !== 'know' ? `오답 ${t.wrong}회`
      : t.status === 'learning' && !review && !t.correct ? '학습 중' : ''
    return reason ? [{ t, isDue, reason }] : []
  }).sort((a,b) => Number(b.isDue) - Number(a.isDue) || b.t.wrong - a.t.wrong)
    .slice(0, 5)

  return <details className="outlineGuide [overflow-wrap:anywhere]"
    onToggle={e => { setOpen(e.currentTarget.open); select(null) }}>
    <summary className="cursor-pointer py-1">학습 요약 · 오늘 복습 {due}장</summary>
    {open && <div className="space-y-4 pb-3 pt-1 text-sm">
      <div className="rounded-xl bg-[var(--surface2)] p-3">
        <h3 className="font-bold">{courseName(TRACK)} · 공부한 카드 {total.studied} / {cards.length}장</h3>
        <div className="pt-1 text-[var(--dim)]">{total.quiz}</div>
        <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[var(--border)] pt-2">
          <div>오늘까지 복습<strong className="block text-lg text-[var(--accent)]">{due}장</strong></div>
          <div>내일부터 7일간<strong className="block text-lg">{nextWeek}장</strong></div>
        </div>
        <div className="mt-1 text-[var(--dim)]">오늘 분량에는 복습일이 지난 카드도 들어 있어요.</div>
      </div>
      <section className="space-y-3">
        <h3 className="font-bold">과목별 진도와 용어 퀴즈</h3>
        {choices.map(subject => {
          const rows = cards.filter(t => t.subject === subject.id)
          const { studied, quiz } = stats(rows)
          return <div key={subject.id}>
            <div className="flex flex-wrap justify-between gap-x-2">
              <b>{subject.label}</b><span>{studied} / {rows.length}장</span>
            </div>
            <div aria-hidden="true" className="my-1 h-1.5 overflow-hidden rounded-full bg-[var(--border)]">
              <div className="h-full rounded-full bg-[var(--accent)]"
                style={{ width: rows.length ? `${100 * studied / rows.length}%` : 0 }}/>
            </div>
            <div className="text-[var(--dim)]">{quiz}</div>
          </div>
        })}
        <div className="text-[var(--dim)]">진도는 직접 평가했거나 퀴즈를 푼 카드 수예요. 정답률은 반복 풀이도 포함해요.</div>
      </section>
      <section className="border-t border-[var(--border)] pt-3">
        <h3 className="font-bold">다시 떠올릴 용어{weak.length ? ` · ${weak.length}장` : ''}</h3>
        <div className="mt-1 text-[var(--dim)]">{weak.length
          ? '먼저 뜻을 떠올린 뒤 용어를 눌러 보세요. 복습일이 된 카드부터 최대 5장까지 보여요.'
          : '틀리거나 헷갈린 용어가 생기면 여기에 보여요.'}</div>
        {weak.map(({ t, isDue, reason }) => {
          const shown = selected === t.key
          return <div key={t.key} className="mt-2 rounded-xl bg-[var(--surface2)]">
            <button type="button" aria-expanded={shown}
              onClick={() => select(shown ? null : t.key)}
              className="flex w-full items-center justify-between gap-2 p-3 text-left">
              <span className="min-w-0"><strong className="block text-base">{t.term}</strong>
                <span className="text-[var(--dim)]">{label(t.subject)} · {reason}{isDue && ' · 오늘 복습'}</span>
              </span>
              <span className="shrink-0 font-bold text-[var(--accent)]">{shown ? '접기' : '뜻 보기'}</span>
            </button>
            {shown && <div className="px-3 pb-3 leading-relaxed">
              <div>{plainMeaning(t)}</div>
              {scene(t) && <div className="mt-2 text-[var(--dim)]"><b>예시</b> {scene(t)}</div>}
            </div>}
          </div>
        })}
      </section>
    </div>}
  </details>
}
