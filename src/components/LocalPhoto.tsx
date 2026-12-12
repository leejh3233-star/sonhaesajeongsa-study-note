import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import license from '../vendor/ocr/LICENSE.txt?raw'
import { readMaterialPhoto } from '../lib/materialOcr'

export function LocalPhoto({onText}:{onText:(text:string)=>void}) {
  const camera = useRef<HTMLInputElement>(null)
  const gallery = useRef<HTMLInputElement>(null)
  const running = useRef<AbortController|null>(null)
  const [photo,setPhoto] = useState<{url:string; file:File}|null>(null)
  const [reading,setReading] = useState(false)
  const [message,setMessage] = useState('')
  const [draft,setDraft] = useState('')
  const canRead = typeof Worker!=='undefined' && typeof WebAssembly!=='undefined' && typeof DecompressionStream!=='undefined'
  function stop() {
    running.current?.abort()
    running.current=null
  }
  useEffect(()=>()=>{stop()},[])
  useEffect(()=>()=>{if(photo) URL.revokeObjectURL(photo.url)},[photo])

  function select(e:ChangeEvent<HTMLInputElement>) {
    const file=e.target.files?.[0]
    e.target.value=''
    if(!file) return
    stop()
    setReading(false)
    if(!/^image\/(png|jpeg|webp|bmp|heic|heif|avif)$/i.test(file.type)||file.size>20*1024*1024) {
      setMessage('20MB 이하의 JPG나 PNG 사진을 선택해 주세요.')
      return
    }
    setMessage('')
    setPhoto({file,url:URL.createObjectURL(file)})
  }
  async function read() {
    if(!photo||reading) return
    stop()
    const controller=new AbortController()
    running.current=controller
    setReading(true)
    setMessage('이 기기에서 한글을 읽고 있어요.')
    const timer=window.setTimeout(()=>controller.abort(),60000)
    try {
      const text=await readMaterialPhoto(photo.file,controller.signal)
      if(running.current!==controller) return
      setDraft(prev=>prev.trim()?prev.trimEnd()+'\n'+text:text)
      setMessage('읽은 글을 아래에 넣었어요. 숫자와 날짜, ‘아니다’ 같은 표현을 원문과 비교해 주세요.')
    } catch {
      if(running.current===controller) setMessage(controller.signal.aborted
        ? '시간이 오래 걸려 중지했어요. 사진을 작게 잘라 다시 시도하거나 글자를 붙여 넣어 주세요.'
        : '글자를 읽지 못했어요. 한 문단만 선명하게 찍거나 사진 앱에서 글자를 복사해 붙여 넣어 주세요.')
    } finally {
      clearTimeout(timer)
      if(running.current===controller) {
        running.current=null
        setReading(false)
      }
    }
  }
  const button='rounded-xl bg-[var(--surface2)] text-[var(--accent)] font-bold px-3 py-2.5 disabled:opacity-50'
  const main='w-full rounded-xl bg-[var(--accent)] text-[var(--on-accent)] font-bold px-3 py-3 disabled:opacity-50'
  const hint='text-sm leading-relaxed text-[var(--dim)]'
  return <details className="my-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
    <summary className="cursor-pointer font-bold text-[var(--accent)]">사진에서 글자 읽기 · 기기에서 처리</summary>
    <div className="mt-3 grid min-w-0 grid-cols-1 gap-3">
      <p className={hint}>한글 인쇄물 한 문단을 똑바로 찍어 주세요. 사진은 이 기기에서만 처리해요. 손글씨와 표는 잘못 읽을 수 있어요.</p>
      {canRead?<div className="grid grid-cols-2 gap-2">
        <input ref={camera} type="file" accept="image/*" capture="environment" hidden aria-label="기기에서 읽을 사진 찍기" onChange={select}/>
        <input ref={gallery} type="file" accept="image/*" hidden aria-label="기기에서 읽을 사진 선택" onChange={select}/>
        <button type="button" className={button} disabled={reading} onClick={()=>camera.current?.click()}>사진 찍기</button>
        <button type="button" className={button} disabled={reading} onClick={()=>gallery.current?.click()}>사진 고르기</button>
      </div>:<p className={hint}>이 브라우저에서는 자동 인식이 어려워요. 사진 앱에서 글자를 길게 누르거나 텍스트 복사를 선택한 뒤 아래에 붙여 넣어 주세요.</p>}
      {photo&&<>
        <img className="w-full max-h-60 object-contain rounded-lg" src={photo.url} alt="글자를 비교할 원본 사진"/>
        <div className="flex gap-2">
          <button type="button" className={main} onClick={()=>{if(reading){stop();setReading(false);setMessage('인식을 중지했어요.')}else void read()}}>{reading?'읽기 중지':draft.trim()?'읽은 글 덧붙이기':'한글 읽기'}</button>
          {!reading&&<button type="button" className={button+' shrink-0'} onClick={()=>{setPhoto(null);setMessage('')}}>사진 닫기</button>}
        </div>
      </>}
      <p role="status" className={message?hint:'sr-only'}>{message}</p>
      <label className="block text-sm font-bold">읽은 글 확인·수정
        <textarea className="mt-2 w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface2)] p-3 text-base font-normal leading-relaxed" rows={4}
          value={draft} placeholder="사진에서 복사한 글을 붙여 넣어도 돼요." onChange={e=>setDraft(e.target.value)}/>
      </label>
      <p className={hint}>확인한 글은 지문 입력칸에 옮겨 이 브라우저에 저장돼요. 이름과 연락처 등은 먼저 지워 주세요.</p>
      <div className="flex gap-2">
        <button type="button" className={main} disabled={reading||!draft.trim()} onClick={()=>onText(draft.trim())}>이 글에서 용어 찾기</button>
        {!!draft&&<button type="button" disabled={reading} className={button+' shrink-0'} onClick={()=>{setDraft('');setMessage('')}}>글 지우기</button>}
      </div>
      <details className="min-w-0 text-xs text-[var(--dim)]">
        <summary className="cursor-pointer">한글 인식 도구와 이용 조건</summary>
        <pre className="mt-2 whitespace-pre-wrap break-all max-h-40 overflow-auto">{license}</pre>
      </details>
    </div>
  </details>
}
