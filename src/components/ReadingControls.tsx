import {useEffect, useId, useLayoutEffect, useRef, useState} from 'react'
import {createPortal} from 'react-dom'
import '../reading.css'

// 과정별 진도와 분리하여 한 브라우저의 모든 과정에 같은 읽기 설정을 적용한다.
const storageKey='sonhae-study:reading:v1'
const sizes=['기본','크게','아주 크게']
const spacing=['보통','넉넉하게','아주 넓게']
const examples=[18,20,22]
const lines=[1.65,1.85,2.1]
type Options={size:number;gap:number}
const defaults:Options={size:0,gap:1}
function load():Options{
  try{
    const v=JSON.parse(localStorage.getItem(storageKey)||'null')
    if(v&&[0,1,2].includes(v.size)&&[0,1,2].includes(v.gap))return {size:v.size,gap:v.gap}
  }catch{/* 저장이 제한돼도 이 화면에서는 조절할 수 있다. */}
  return defaults
}

export function ReadingControls(){
  const dialog=useRef<HTMLDialogElement>(null)
  const openButton=useRef<HTMLButtonElement>(null)
  const id=useId()
  const [value,setValue]=useState(load)
  const [temporary,setTemporary]=useState(false)
  useLayoutEffect(()=>{
    document.documentElement.dataset.readSize=String(value.size)
    document.documentElement.dataset.readGap=String(value.gap)
  },[value])
  useEffect(()=>{
    function sync(event:StorageEvent){
      if(event.key===storageKey||event.key===null)setValue(load())
    }
    window.addEventListener('storage',sync)
    return ()=>window.removeEventListener('storage',sync)
  },[])
  function apply(v:Options){
    setValue(v)
    try{
      localStorage.setItem(storageKey,JSON.stringify(v))
      setTemporary(false)
    }catch{setTemporary(true)}
  }
  function setting(field:keyof Options,label:string,options:string[]){
    return <fieldset className="readChoice">
      <legend>{label}</legend>
      <div>{options.map((option,i)=><label key={option}>
        <input type="radio" name={id+field} value={i} checked={value[field]===i}
          onChange={()=>apply({...value,[field]:i})}/>
        <span>{option}</span>
      </label>)}</div>
    </fieldset>
  }
  return <>
    <button type="button" className="readTrigger" ref={openButton} aria-haspopup="dialog"
      aria-label="글자 크기와 줄 간격 설정" title="글자 크기와 줄 간격 설정"
      onClick={()=>dialog.current?.showModal()}><b aria-hidden="true">가</b>글자</button>
    {createPortal(<dialog ref={dialog} className="readDialog" aria-labelledby={id}
        onClose={()=>openButton.current?.focus({preventScroll:true})}
        onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}>
      <div className="readInside">
        <div className="readTop">
          <h2 id={id}>글자와 줄 간격</h2>
          <button type="button" aria-label="읽기 설정 닫기" onClick={()=>dialog.current?.close()}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2"><path d="M4 4L16 16M16 4L4 16"/></svg>
          </button>
        </div>
        <div className="readPreview">
          <strong>미리보기</strong>
          <p>보험료는 보험사에 내는 돈이에요.<br/>보험금은 약속한 일이 생기면 보험사에서 받는 돈이에요.</p>
        </div>
        {setting('size','본문 크기',sizes)}
        {setting('gap','줄 간격',spacing)}
        <p className="readNotice" role="status">
          {temporary?'브라우저에 저장할 수 없어 지금 화면에만 적용해요.':
            '이 브라우저의 모든 과정에 바로 적용돼요.'}
          <span className="sr-only">{examples[value.size]}픽셀, 줄 간격 {lines[value.gap]}배</span>
        </p>
        <div className="readActions">
          <button type="button" onClick={()=>apply(defaults)}>기본값 복원</button>
          <button type="button" onClick={()=>dialog.current?.close()}>완료</button>
        </div>
      </div>
    </dialog>,document.body)}
  </>
}
