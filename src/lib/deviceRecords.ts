import {backupStore as store} from '../components/StudyBackup'
import {courseName, tracks, type Track} from '../course'
import {aiHistoryKey} from './aiHistory'

type Backup = ReturnType<typeof store.collect>
type Value = string | number | Record<string, unknown>
type Group = {kind:'rows'|'review'|'scalar'; rows:Map<string,Value>}
type Course = Map<string,Group>
type Book = Map<Track,Course>
const custom = 'store:custom-terms', progress = 'store:progress', time = 'store:study-time'
const same = (a:unknown,b:unknown) => JSON.stringify(a) === JSON.stringify(b)
const compare = (a:string,b:string) => a < b ? -1 : a > b ? 1 : 0
const union = <V,>(...maps:(Map<string,V>|undefined)[]) => new Set(maps.flatMap(m => m ? [...m.keys()] : []))

// 수집·검증을 통과한 항목만 행으로 나눈다. 저장소의 키 순서는 기기마다 다를 수 있다.
function unpack(data:Backup):Book {
  const book:Book = new Map(tracks.map(t => [t,new Map()]))
  for (const [track,name,value] of data.records) {
    if (!value) continue
    const rows = new Map<string,Value>()
    if (Array.isArray(value)) {
      for (const row of value) {
        const id = typeof row === 'string' ? row : row.id ?? row.termKey ?? row.questionId ?? row.day
        rows.set(String(id),row)
      }
      book.get(track)!.set(name,{kind:'rows',rows})
    } else if (name === 'review') {
      book.get(track)!.set(name,{kind:'review',rows:new Map(Object.entries(value as Record<string,Value>))})
    } else {
      rows.set('',value as Value)
      book.get(track)!.set(name,{kind:'scalar',rows})
    }
  }
  return book
}
function pack(book:Book):Backup {
  const records:Backup['records'] = []
  for (const [track,course] of book) {
    for (const [name,group] of [...course].sort(([a],[b]) => compare(a,b))) {
      const rows = [...group.rows].sort(([a],[b]) => compare(a,b))
      if (!rows.length) continue
      const value = group.kind === 'review' ? Object.fromEntries(rows)
        : group.kind === 'rows' ? rows.map(([,row]) => row) : rows[0][1]
      records.push([track,name,value])
    }
  }
  return {app:'sonhae-study',version:1,savedAt:'1970-01-01T00:00:00.000Z',records}
}
function bounded(raw:string) {
  if (!raw || raw.length > store.limit || new TextEncoder().encode(raw).length > store.limit) throw Error('invalid')
  return raw
}
function decode(raw:string) {
  return unpack(store.validate(store.parse(bounded(raw))))
}

// 삭제된 개인 용어에 남아 있는 복습일이 다른 기기의 같은 번호에 붙지 않도록 한다.
function clean(book:Book) {
  for (const course of book.values()) {
    const terms = course.get(custom)?.rows
    for (const name of [progress,'review']) {
      const rows = course.get(name)?.rows
      if (rows) for (const id of rows.keys()) {
        if (id.startsWith('custom-') && !terms?.has(id.slice(7))) rows.delete(id)
      }
    }
  }
  return book
}
export function collectSync():string {
  return bounded(JSON.stringify(pack(clean(unpack(store.collect())))))
}

// 직접 교체와 병합 모두 전체 검증을 마친 뒤에만 기록한다. 실패하면 순번까지 되돌린다.
function write(book:Book, previous:Backup, raw:Map<string,string>) {
  const fresh = store.validate(pack(clean(book)))
  bounded(JSON.stringify(fresh))
  const target = new Map<string,string>()
  const edits:Parameters<typeof store.commit>[0] = []
  for (const [track,name,value] of fresh.records) {
    const prefix = store.base(track)
    target.set(prefix+name,JSON.stringify(value))
    if (name !== custom) continue
    const key = prefix + 'store:seq'
    const before = localStorage.getItem(key)
    const seq = store.check(store.sequence,store.parse(before ?? '{}'))
    const highest = (value as {id:number}[]).reduce((n,t) => Math.max(n,t.id),seq.customTerm ?? 0)
    if (highest !== seq.customTerm) edits.push({key,before,after:JSON.stringify({...seq,customTerm:highest})})
  }
  const old = new Map(pack(unpack(previous)).records.map(([t,k,v]) => [store.base(t)+k,JSON.stringify(v)]))
  for (const key of union(old,target)) {
    if (old.get(key) === target.get(key)) continue
    edits.push({key,before:raw.get(key) ?? null,after:target.get(key) ?? null})
  }
  // 공간이 부족할 때 삭제·축소를 먼저 처리한다. 백업 복원은 기존 추가 전용 방식을 쓴다.
  const growth = (edit:typeof edits[number]) => (edit.after?.length ?? 0) - (edit.before?.length ?? 0)
  store.commit(edits.sort((a,b) => growth(a)-growth(b)))
  return edits.length > 0
}
export function applySync(remote:string):void {
  const incoming = decode(remote)
  const raw = new Map<string,string>()
  const current = store.collect(raw)
  write(incoming,current,raw)
}

function family(course:Course,id:string) {
  const key = 'custom-' + id
  return [course.get(custom)?.rows.get(id),course.get(progress)?.rows.get(key),course.get('review')?.rows.get(key)]
}

function groupLabel(name:string) {
  if(name===custom)return '내 용어'
  if(name===aiHistoryKey)return 'AI 풀이 글'
  if(name===time)return '학습 시간'
  if(name==='study:mocks')return '1차 실전 모의고사'
  if(name.startsWith('study:essay:'))return '2차 제출 답안과 자기채점'
  if(name.startsWith('study:'))return '기출 재도전과 복습 일정'
  if(name.startsWith('book:'))return '이론서 진도와 연습'
  if(name==='review'||name.endsWith(':review'))return '복습'
  if(name.startsWith('first:')||name.startsWith('papers:')||name==='store:exam-attempts')return '기출 응답'
  if(name.startsWith('store:'))return '학습 진도'
  if(name.startsWith('game:'))return '게임 기록'
  return '약술 답안'
}

export function mergeSync(remote:string,base:string|null,preferRemote=false) {
  const incoming = clean(decode(remote))
  const ancestor = base === null ? undefined : clean(decode(base))
  const raw = new Map<string,string>()
  const current = store.collect(raw)
  const local = clean(unpack(current))
  let conflicts = 0
  const groups=new Map<string,number>()
  for (const [track,left] of local) {
    const right = incoming.get(track)!, old = ancestor?.get(track) ?? new Map<string,Group>()
    function pick(l:unknown,r:unknown,b:unknown,name:string) {
      if (same(l,r) || same(r,b)) return left
      if (same(l,b)) return right
      conflicts++
      const label=courseName(track)+' · '+groupLabel(name)
      groups.set(label,(groups.get(label)??0)+1)
      return preferRemote ? right : left
    }
    // 서로 다른 용어가 같은 번호를 쓸 때, 삭제와 진도 변경이 겹칠 때는 세 행을 함께 선택한다.
    const owner = new Map<string,Course>()
    for (const id of union(left.get(custom)?.rows,right.get(custom)?.rows)) {
      const l = family(left,id), r = family(right,id)
      if (!same(l[0],r[0])) owner.set('custom-'+id,pick(l,r,family(old,id),custom))
    }
    for (const name of union(left,right)) {
      const a = left.get(name), b = right.get(name)
      const rows = new Map<string,Value>()
      for (const id of union(a?.rows,b?.rows)) {
        const l = a?.rows.get(id), r = b?.rows.get(id)
        const preferred = name === custom ? owner.get('custom-'+id)
          : name === progress || name === 'review' ? owner.get(id) : undefined
        let result:Value|undefined
        if (preferred) result = preferred.get(name)?.rows.get(id)
        else if (name === time && typeof l === 'object' && typeof r === 'object' && !l.manual && !r.manual) {
          result = Number(l.ms) >= Number(r.ms) ? l : r
        } else if (name.startsWith('game:best-') && typeof l === 'number' && typeof r === 'number') {
          result = Math.max(l,r)
        } else {
          result = pick(l,r,old.get(name)?.rows.get(id),name) === left ? l : r
        }
        if (result !== undefined) rows.set(id,result)
      }
      left.set(name,{kind:(a ?? b)!.kind,rows})
    }
  }
  return {changed:write(local,current,raw),conflicts,groups}
}
