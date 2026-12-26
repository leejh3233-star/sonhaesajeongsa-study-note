import { useState } from 'react'
import {Changes} from './learn/Changes'
import {referenceMaterials,normalizeRef as normalize} from './learn/authorityIndex'
import {referenceNote,spokenDate} from './learn/editionQuestions'
import {ReferenceExample} from './learn/JudgmentFlow'
import {ReadButton} from './learn/Voice'
import {TimingLink} from './learn/TimingLink'
import {moneyWords} from './components/moneyWords'
import { TRACK, courseName } from './course'

type Category = '전체' | '법령·기준' | '판례'
const categories: Category[] = ['전체', '법령·기준', '판례']
const local = (row: {track:string}) => row.track.split('·').includes(TRACK)
const materials=referenceMaterials.filter(local)

export function Reference() {
  const [category,setCategory] = useState<Category>('전체')
  const [query,setQuery] = useState('')
  const [limit,setLimit] = useState(5)
  const [expanded,setExpanded] = useState('')
  const words = query.trim().split(/\s+/).map(normalize).filter(Boolean)
  const hits = materials.filter(row => words.every(word => row.search.includes(word)))
  const byCategory = (cat:Category) => hits.filter(row => cat === '전체' || row.kind === cat)
  // Keep both kinds visible on the first screen, including upcoming changes.
  const decisions = byCategory('판례')
  const standards = byCategory('법령·기준').sort((a,b) =>
    Number(b.badge.includes('예정')) - Number(a.badge.includes('예정')))
  const rows = category === '전체'
    ? Array.from({ length: Math.max(decisions.length, standards.length) }, (_, i) =>
        [decisions[i], standards[i]].filter(Boolean)).flat()
    : category === '판례' ? decisions : standards
  function resetResults() {
    setLimit(5)
    setExpanded('')
  }
  return (
    <section aria-label="판례와 법령 공부" className="mt-4 min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-[var(--text)] [overflow-wrap:anywhere]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">판례와 법령 공부</h2>
        <span className="text-xs font-semibold text-[var(--dim)]">{courseName(TRACK)}</span>
      </div>
      {category!=='판례'&&<Changes query={query}/>}
      <input type="search" value={query} aria-label="쟁점, 조문, 사건번호 검색"
        placeholder="쟁점, 조문, 사건번호 검색"
        className="mt-3 h-11 w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface2)] px-3 text-base outline-offset-2"
        onChange={event => { setQuery(event.target.value); resetResults() }} />
      <div className="mt-3 flex flex-wrap gap-1.5">
        {categories.map(cat => <button key={cat} type="button" aria-pressed={cat === category}
          className={'rounded-full px-3 py-2 text-sm font-semibold ' + (cat === category
            ? 'bg-[var(--accent)] text-[var(--on-accent)]' : 'bg-[var(--surface2)] text-[var(--dim)]')}
          onClick={() => { setCategory(cat); resetResults() }}>
          {cat} {byCategory(cat).length}
        </button>)}
      </div>
      <span className="sr-only" role="status">{category} 검색 결과 {rows.length}건</span>
      <div className="mt-2 divide-y divide-[var(--border)]">
        {rows.slice(0,limit).map(row => {
          const open = row.id === expanded
          return <article key={row.id} data-ref-id={row.id}>
            <button type="button" aria-expanded={open} className="flex w-full items-center justify-between gap-2 py-3 text-left"
              onClick={() => setExpanded(open ? '' : row.id)}>
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--dim)]">
                  <span className="font-bold text-[var(--accent)]">{row.kind}</span>{row.subject}
                  {row.badge && <span className="rounded-md bg-amber-100 px-1.5 py-0.5 font-bold text-amber-900">{row.badge}</span>}
                </span>
                <span className="mt-1 block text-base font-semibold">{row.title}</span>
                <span className="mt-1 block text-xs leading-5 text-[var(--dim)]">{row.citation}{row.date && ' · ' + row.date}</span>
              </span>
              <span aria-hidden="true" className="shrink-0 text-xl text-[var(--dim)]">{open ? '−' : '+'}</span>
            </button>
            {open && <div className="sn-reference-note mb-3 rounded-xl bg-[var(--surface2)] p-3">
              <TimingLink note={referenceNote(row.id)}/>
              <ReadButton title="설명 듣기" text={[row.title,row.on?spokenDate(row.on)+' '+row.event:'',row.note,row.summary,row.caution].join('\n')}/>
              {row.note && <><h3 className="font-bold text-[var(--accent)]">쉽게 말하면</h3><p className="mt-1">{moneyWords(row.note)}</p></>}
              <h3 className="mt-3 font-bold">시험 핵심</h3>
              <p className="mt-1">{moneyWords(row.summary)}</p>
              {row.caution && <p className="mt-2 text-[var(--dim)]">{moneyWords(row.caution)}</p>}
              <ReferenceExample source={row.id}/>
              <a href={row.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-10 items-center font-bold text-[var(--accent)] underline underline-offset-4">
                {row.kind === '판례' ? '판결 자료 보기' : '근거 자료 원문'} ↗
              </a>
            </div>}
          </article>
        })}
      </div>
      {!rows.length && <div className="py-4 text-center text-sm">
        <p className="text-[var(--dim)]">일치하는 자료가 없어요.</p>
        <button type="button" className="mt-2 font-bold text-[var(--accent)]" onClick={() => {
          setQuery(''); setCategory('전체'); resetResults()
        }}>전체 자료 보기</button>
      </div>}
      {limit < rows.length && <button type="button" className="mt-1 w-full rounded-xl bg-[var(--surface2)] py-2.5 text-sm font-semibold"
        onClick={() => setLimit(n => n + 5)}>더 보기 · {limit} / {rows.length}</button>}
    </section>
  )
}

