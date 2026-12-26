import {useLayoutEffect,useRef,useState} from 'react'
import {QuestionView} from './QuestionView'
import {silence} from '../learn/Voice'
import {relatedChanges} from '../learn/amendments'
import {worked} from '../learn/library'
import './answer-tools.css'

type ExamItem={stage:1|2;year:number;subject:string;number:number;url:string}
function QuestionSheet({item,done}:{item:ExamItem;done:()=>void}){
 const dlg=useRef<HTMLDialogElement>(null)
 useLayoutEffect(()=>{
  const dialog=dlg.current!
  const hide=()=>dialog.close()
  dialog.showModal()
  window.addEventListener('popstate',hide)
  return ()=>{
   window.removeEventListener('popstate',hide)
   if(dialog.open)dialog.close()
  }
 },[])
 return <dialog ref={dlg} aria-label="풀던 문제 다시 보기" className="answer-sheet" onClose={e=>{if(!e.currentTarget.open)done()}}>
  <header>
   <b>제{item.year-1977}회 · {item.subject} {item.number}번</b>
   <button type="button" onClick={()=>dlg.current?.close()}>해설로</button>
  </header>
  <div className="answer-paper"><QuestionView {...item}/></div>
 </dialog>
}

// 답안·타이머와 현재 위치는 그대로 둔다. 시험지 영역만 새로 그려 닫은 뒤에도 읽던 줄이 남는다.
export function AnswerTools({id,ai,...item}:ExamItem&{id:string;ai:boolean}){
 const [visible,open]=useState(false)
 const frame=useRef<HTMLDivElement>(null)
 const button=useRef<HTMLButtonElement>(null)
 const available=typeof HTMLDialogElement!=='undefined'&&typeof HTMLDialogElement.prototype.showModal==='function'
 const row=worked[id]
 const waiting=useRef<(()=>void)|undefined>(undefined)
 useLayoutEffect(()=>()=>waiting.current?.(),[id])
 function move(selector:string){
  waiting.current?.()
  silence()
  const box=frame.current?.parentElement
  if(!selector||!box)return
  const end=selector==='last'
  let target=end?box.lastElementChild as HTMLElement:box.querySelector<HTMLElement>(selector)
  if(!target)return
  // 과목을 처음 여는 동안에는 도식이 아직 도착하지 않았을 수 있다.
  // 기다리던 도식이 도착하면 한 번만 펼친다. 다른 곳을 읽기 시작하면 이동하지 않는다.
  if(target.matches('.sn-lab-load')){
   const ready=box.querySelector<HTMLElement>('.sn-try,.sn-draw')
   if(ready)target=ready
   else if(!target.querySelector('button')){
    const events=['pointerdown','touchstart','wheel','keydown'] as const
    const stop=()=>{
     observer.disconnect()
     for(const name of events)window.removeEventListener(name,stop)
     waiting.current=undefined
    }
    const observer=new MutationObserver(()=>{
     if(box.querySelector('.sn-try,.sn-draw')){stop();move('.sn-try,.sn-draw')}
     else if(!box.querySelector('.sn-lab-load')||box.querySelector('.sn-lab-load button'))stop()
    })
    waiting.current=stop
    observer.observe(box,{childList:true,subtree:true})
    for(const name of events)window.addEventListener(name,stop,{once:true,passive:true})
   }
  }
  if(target instanceof HTMLDetailsElement){
   target.open=true
   target=target.querySelector('summary')||target
  }
  if(!target.matches('summary,button,a,select,textarea,input'))target.tabIndex=-1
  target.focus({preventScroll:true})
  target.scrollIntoView({block:end?'end':'start',behavior:'instant'})
 }
 return <div ref={frame} className="answer-tools">
   {available&&<button type="button" ref={button} onClick={()=>{silence();open(true)}} aria-haspopup="dialog">문제 다시 보기</button>}
   {visible&&<QuestionSheet item={item} done={()=>{open(false);button.current?.focus({preventScroll:true})}}/>}
   <select aria-label="풀이 위치 고르기" value="" onChange={e=>move(e.currentTarget.value)}>
    <option value="" disabled>바로 이동</option>
    <option value=".basicLesson">{item.stage===1?'정답과 설명':'예시 답안'}</option>
    {item.stage===2&&<option value=".sn-demand">답안 점검</option>}
    {item.stage===2&&<option value=".sn-editline">한 문장 첨삭</option>}
    <option value=".sn-path">풀이 흐름</option>
    <option value=".sn-try,.sn-draw,.sn-lab-load">그림 연습 열기</option>
    {row?.[10]&&<option value=".sn-change">풀이의 전제와 기준</option>}
    {relatedChanges(id).length>0&&<option value=".sn-changebox">개정과 판례</option>}
    {row&&<option value=".sn-unit-words">관련 용어 풀이</option>}
    {row?.[9]&&<option value=".sn-origin">문항 근거</option>}
    {ai&&<option value=".aiExtra">AI 추가 풀이</option>}
    <option value="last">해설 끝</option>
   </select>
  </div>
}
