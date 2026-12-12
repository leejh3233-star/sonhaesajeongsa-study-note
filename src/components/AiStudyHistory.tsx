import {useEffect, useId, useMemo, useRef, useState} from 'react'
import {listAiNotes, deleteAiNote, type AiNote} from '../lib/aiHistory'
import {dateOf} from '../lib/studyTime'
import {AnswerText} from './AnswerText'
import './aiStudyHistory.css'

const types: Record<AiNote['kind'], string> = {photo:'사진', text:'문장', pdf:'PDF', exam:'기출'}
const pageSize = 8
const clock = new Intl.DateTimeFormat('ko-KR', {timeZone:'Asia/Seoul', hour:'2-digit', minute:'2-digit', hourCycle:'h23'})
const normalize = (s: string) => s.normalize('NFC').toLowerCase().replace(/\s+/g, '')

function load() {
  try { return listAiNotes() }
  catch { return null }
}

export function AiStudyHistory() {
  const [notes, setNotes] = useState(load)
  const [expanded, setExpanded] = useState(true)
  const [search, setSearch] = useState('')
  const [kind, setKind] = useState('')
  const [day, setDay] = useState('')
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState<string | null>(null)
  const [confirm, setConfirm] = useState(false)
  const [failed, setFailed] = useState(false)
  const [notice, setNotice] = useState('')
  const result = useRef<HTMLDivElement>(null)
  const panel = useId()

  useEffect(() => {
    const refresh = () => setNotes(load())
    window.addEventListener('study-ai-history', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('study-ai-history', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  // 학습 시간과 마찬가지로 한국 날짜 기준으로 검색하고 표시한다.
  const rows = useMemo(() => (notes ?? []).map(note => {
    const time = Date.parse(note.createdAt)
    return {note, day:Number.isFinite(time) ? dateOf(time) : '', time}
  }), [notes])
  const filtered = useMemo(() => {
    const term = normalize(search)
    return rows.filter(row => {
      const n = row.note
      return (!day || row.day === day) && (!kind || n.kind === kind)
        && (!term || [n.title, n.subject, n.body].some(s => normalize(s).includes(term)))
    })
  }, [rows, day, kind, search])
  const total = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(total, page)
  const visible = filtered.slice((current-1) * pageSize, current * pageSize)

  function select(id: string | null) {
    setOpen(id)
    setConfirm(false)
    setFailed(false)
    setNotice('')
  }
  function changePage(next = 1) {
    select(null)
    setPage(next)
  }
  function navigate(next: number) {
    changePage(next)
    result.current?.focus()
    result.current?.scrollIntoView({block:'start'})
  }
  function remove(id: string) {
    try { deleteAiNote(id) }
    catch { setFailed(true); return }
    setNotes(load())
    changePage(visible.length === 1 ? Math.max(1, current-1) : current)
    setNotice('풀이 기록 1건을 삭제했어요.')
    result.current?.focus()
  }

  return <section className="aiHistory" aria-label="AI 풀이 학습 기록">
    <div className="ahRow">
      <h3 className="text-lg font-black">AI 풀이 학습 기록</h3>
      {!!rows.length && <button type="button" aria-expanded={expanded}
        onClick={() => { select(null); setExpanded(!expanded) }}>
        {expanded ? '기록 접기' : '기록 펼치기 · '+rows.length+'건'}
      </button>}
    </div>
    <div className="ahHint">
      저장한 풀이는 키 없이 다시 읽을 수 있어요. 해설 글은 이 브라우저와 학습 기록 백업에 남고, 계정을 연동하면 동기화돼요.
      원본 사진·PDF, API 키, 개인 첨삭은 이 목록에 담지 않아요.
    </div>
    {notes === null ? <div className="ahRow" role="alert">
      기록을 불러오지 못했어요.
      <button type="button" onClick={() => setNotes(load())}>다시 불러오기</button>
    </div> : !rows.length ? <p className="mt-3" role="status">
      {notice} 이 과정에 저장된 풀이가 없어요.
    </p> : expanded && <>
      <div className="ahFilters">
        <label>내용 검색
          <input type="search" placeholder="제목·과목·해설" value={search}
            onChange={e => { setSearch(e.target.value); changePage() }}/>
        </label>
        <label>풀이 날짜 · 한국 시간
          <input type="date" value={day} onChange={e => { setDay(e.target.value); changePage() }}/>
        </label>
        <label>풀이 종류
          <select value={kind} onChange={e => { setKind(e.target.value); changePage() }}>
            <option value="">전체 종류</option>
            {Object.entries(types).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </div>
      <div className="ahRow ahResults" ref={result} tabIndex={-1}>
        <span role="status">{notice} {filtered.length}건 · {total > 1 && current+' / '+total+'쪽 · '}최신순</span>
        {(kind || day || search) && <button type="button"
          onClick={() => { setDay(''); setKind(''); setSearch(''); changePage() }}>조건 초기화</button>}
      </div>
      {!filtered.length && <p>조건에 맞는 풀이가 없어요. 날짜나 검색어를 바꿔 보세요.</p>}
      {visible.map(({note, day, time}) => {
        const show = open === note.id
        return <div className="ahItem" key={note.id}>
          <button className="ahToggle" type="button" aria-expanded={show} aria-controls={show ? panel : undefined}
            onClick={() => select(show ? null : note.id)}>
            <span className="ahMeta">
              <b>{types[note.kind]}</b>
              {day ? <time dateTime={note.createdAt}>{day} · {clock.format(time)}</time> : '날짜 미상'}
              {note.subject && <span>{note.subject}</span>}
            </span>
            <strong>{note.title}</strong>
            <span aria-hidden="true">{show ? '▲' : '▼'}</span>
          </button>
          {show && <div className="ahBody" id={panel}>
            <AnswerText text={note.body}/>
            <div className="ahActions">
              {confirm ? <>
                <strong>이 풀이 기록 한 건을 삭제할까요?</strong>
                <p>여기서 삭제하면 연동 계정에는 다음 동기화 때 반영돼요. 기기 전용 지문 목록과 기출 화면의 사본, 이전 백업은 그대로 남아요.</p>
                {failed && <p role="alert">삭제하지 못했어요. 브라우저 저장 공간과 권한을 확인해 주세요.</p>}
                <div className="ahRow">
                  <button type="button" onClick={() => { setConfirm(false); setFailed(false) }}>취소</button>
                  <button type="button" className="ahConfirm" onClick={() => remove(note.id)}>삭제 확인</button>
                </div>
              </> : <button type="button" onClick={() => setConfirm(true)}>이 기록 삭제</button>}
            </div>
          </div>}
        </div>
      })}
      {total > 1 && <nav className="ahRow" aria-label="AI 풀이 기록 페이지">
        <button type="button" disabled={current === 1} onClick={() => navigate(current-1)}>이전</button>
        <span>{current} / {total}</span>
        <button type="button" disabled={current === total} onClick={() => navigate(current+1)}>다음</button>
      </nav>}
    </>}
  </section>
}
