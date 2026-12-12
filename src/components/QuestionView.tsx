import {useEffect, useRef, useState} from 'react'
import type {PDFDocumentProxy, RenderTask} from 'pdfjs-dist'
import {openSheet, regions, type Sheet} from '../lib/paperReader'
import {readPaper} from '../lib/readPaper'
import './question.css'

type Props = {stage:1|2; year:number; subject:string; number:number; url:string; onRead?:(data:{key:string;paragraphs:string[]})=>void}
type Loaded = {pdf:PDFDocumentProxy; paragraphs:string[]}

function Fragment({doc,rect,label,fail}: {doc:PDFDocumentProxy; rect:number[]; label:string; fail:()=>void}) {
  const ref=useRef<HTMLCanvasElement>(null)
  const [painted,setPainted]=useState(false)
  const [n,x,y,right,bottom]=rect
  const width=right-x,height=bottom-y
  useEffect(()=>{
    let stopped=false,render: RenderTask|undefined
    doc.getPage(n).then(async page=>{
      if(stopped || !ref.current)return
      const scale=Math.min(4.5,1550/width,2950/height)
      const canvas=ref.current
      canvas.width=Math.ceil(scale*width)
      canvas.height=Math.ceil(scale*height)
      const viewport=page.getViewport({scale,offsetX:-x*scale,offsetY:-y*scale})
      render=page.render({viewport,canvas,background:"white"})
      await render.promise
      if(!stopped)setPainted(true)
    }).catch(()=>{if(!stopped) fail()})
    return ()=>{stopped=true;render?.cancel()}
  },[doc,rect,fail,height,n,width,x,y])
  return <div className="q-fragment" style={{aspectRatio:width+'/'+height}}>
    {!painted&&<span role="status">문제 표시 중…</span>}
    <canvas ref={ref} role="img" aria-label={label} data-painted={painted} />
  </div>
}

export function QuestionView(props:Props){
  const sheet=regions[[props.stage,props.subject,props.year].join('-')]
  if (!sheet?.items[props.number-1]) return <p role="alert">이 번호의 위치를 확인할 수 없어요. 시험지 PDF를 확인해 주세요.</p>
  return <Reader {...props} sheet={sheet} key={sheet.sha+'-'+props.number}/>
}

function Reader({sheet,subject,year,stage,number:no,url,onRead}:Props & {sheet:Sheet}){
  const [value,setValue]=useState<Loaded>()
  const [error,setError]=useState('')
  const [attempt,retry]=useState<{file?:File}>({})
  const [zoom,setZoom]=useState(100)
  const [original,setOriginal]=useState(sheet.original.includes(no))
  const [failed,markFailed]=useState(false)
  const rects=sheet.items[no-1]
  const common=rects.length>1 && (subject==='회계원리' || (subject==='손해사정이론' && year===2025 && (no===26 || no===27)))
  const sourcePages=[...new Set(rects.map(r=>r[0]))].join('·')
  const incomplete=(year===2024&&['보험업법','손해사정이론'].includes(subject))||
    (year===2021&&subject==='책임·근재')||(year===2025&&subject==='책임·화재·기술')
  const handleFailure=useRef(()=>markFailed(true))
  const frame=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    let stopped=false
    setError('');markFailed(false);setValue(undefined)
    openSheet(sheet,attempt.file).then(async pdf=>{
      if(stopped)return
      const paragraphs=incomplete ? [] : await readPaper(pdf,rects,stage,no).catch(()=>[])
      if(!stopped){
        setValue({pdf,paragraphs})
        onRead?.({key:[year,subject,no].join("-"),paragraphs})
      }
    }).catch((e:Error)=>{if(!stopped)setError(e.message || 'load')})
    return ()=>{stopped=true}
  },[sheet,rects,stage,no,attempt,incomplete,year,subject,onRead])
  const showImage=original||!value?.paragraphs.length
  const action=(level:number)=>{
    setZoom(level)
    if(level===100)frame.current?.scrollTo({left:0})
  }
  if(error||failed)return <div className="q-error" role="alert">
    <strong>{error==='different'?'시험지 파일이 일치하지 않아요.':failed?'문제를 표시하지 못했어요.':'이 시험지를 불러오지 못했어요.'}</strong>
    <p>{error==='file'?'이 단일 파일에는 해당 시험지가 없어요.':'인터넷 연결을 확인하고 다시 시도해 주세요.'} 아래에서 같은 회차와 과목의 PDF를 선택해도 돼요. 파일은 이 기기에서만 읽어요.</p>
    <div className="q-tools">
      <button onClick={()=>retry({})} type="button">다시 불러오기</button>
      <a href={url} target="_blank" rel="noopener noreferrer">{url.endsWith(".pdf")?"원본 PDF":"보험개발원 원본 자료실"} ↗</a>
    </div>
    <input aria-label="이 기기에서 시험지 선택" type="file" accept=".pdf,application/pdf" onChange={e=>{
      const file=e.target.files?.[0]
      if(file){e.target.value='';retry({file})}
    }}/>
  </div>
  if(!value)return <div className="q-wait" role="status">시험지에서 {no}번 문제를 불러오고 있어요…</div>
  return <article className="q-view" aria-label={no+"번 문제 본문"}>
    <div className="q-tools">
      {value.paragraphs.length>0 ? <div role="group" aria-label="문제 보기 방식">
        <button type="button" aria-pressed={!showImage} onClick={()=>setOriginal(false)}>글자 보기</button>
        <button type="button" aria-pressed={showImage} onClick={()=>setOriginal(true)}>원본 보기</button>
      </div>:<b>문제 원본</b>}
      <small>시험지 {sourcePages}쪽</small>
    </div>
    {showImage?<div>
      <div className="q-controls">
        <button type="button" disabled={zoom<=100} onClick={()=>action(zoom-50)} aria-label="문제 축소">−</button>
        <button type="button" onClick={()=>action(100)} aria-label="화면 폭에 맞추기">{zoom}% · 폭 맞춤</button>
        <button type="button" disabled={zoom>=350} onClick={()=>action(zoom+50)} aria-label="문제 확대">＋</button>
      </div>
      <div className="q-frame" ref={frame} tabIndex={0} aria-label="문제 원본 영역">
        <div style={{width:zoom+'%'}}>
          {rects.map((r,i)=><div key={i}>
            {(common||i>0)&&<div className="q-continued">{common&&i===0?'공통 조건':common&&i===1?no+'번 문제':'이어서 · '+r[0]+'쪽'}</div>}
            <Fragment doc={value.pdf} rect={r} label={year+'년 '+subject+' '+no+'번 '+(i+1)+'번째 부분'} fail={handleFailure.current}/>
          </div>)}
        </div>
      </div>
      {zoom>100&&<small>좌우로 밀어 전체 내용을 확인하세요.</small>}
    </div>:<div className="q-words">
      {sheet.original.includes(no)&&<div className="q-note">표·도형·수식은 글자로 옮기면서 달라질 수 있어요. 원본 보기를 함께 확인하세요.</div>}
      {value.paragraphs.map((line,i)=><p key={i} className={/^[①②③④]/.test(line)?'q-option':''}>{line}</p>)}
    </div>}
    {showImage&&value.paragraphs.length>0&&<div className="sr-only">{value.paragraphs.join('\n')}</div>}
  </article>
}
