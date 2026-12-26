import {createContext,useContext,useEffect,useRef,useState} from 'react'
import {TRACK} from '../course'
import type {StudyTab} from '../jobs'
import {usePersistentState,isString} from '../persist'
type Jump=(tab:StudyTab,scroll?:"restore"|"top",y?:number,align?:()=>number|undefined)=>void
type Target={tab:StudyTab;page:string;y:number;track:string;fromBook:boolean;revealed?:boolean;listenY?:number;guideY?:number;change?:string;timing?:string;timingY?:number}
export const ReaderContext=createContext<{go:(page:string)=>void;step:(page:string)=>void;page:string;back:()=>void}>({go:()=>{},step:()=>{},page:'shelf',back:()=>{}})
export const useReader=()=>useContext(ReaderContext)
const currentY=()=>document.querySelector<HTMLElement>('[data-generated-space-root]')?.scrollTop??window.scrollY
const activeGuide=()=>document.querySelector<HTMLDialogElement>('dialog.wordGuide[open]')
function returnToGuide(y:number){
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  const dialog=document.querySelector<HTMLDialogElement>('dialog.wordGuide:not([open])')
  if(!dialog||dialog.closest('[hidden]'))return
  dialog.showModal()
  dialog.querySelector('.guideBody')?.scrollTo(0,y)
 }))
}
const practice=(page:string)=>/^(paper|series|pattern|timing):/.test(page)
function timingLink(id:string){
 const nodes=document.querySelectorAll<HTMLElement>('[data-timing]')
 return [...nodes].find(n=>n.dataset.timing===id&&n.getClientRects().length)
}
function position(tab:StudyTab,page:string,to?:string):Target{
 const root=tab==='learn'&&practice(page)?document.querySelector<HTMLElement>(page.startsWith('timing:')?'.sn-reader [data-time-result]':'.sn-reader .answer-tools'):null
 const code=to?.startsWith('timing:')?to.split(':')[1]:undefined
 const trigger=code?timingLink(code):undefined
 const change=trigger?.closest('.sn-datecard[open]')?code:undefined
 const anchor=to?.startsWith('say:')&&root?.parentElement?.querySelector('.sn-quick>.sn-pocket-slim')
 return {tab,page,change,timing:trigger?.dataset.timing,timingY:trigger?.getBoundingClientRect().top,y:currentY(),track:TRACK,fromBook:!!history.state?.studyReader?.fromBook,
   guideY:activeGuide()?.querySelector('.guideBody')?.scrollTop,
   revealed:!!root,listenY:anchor?anchor.getBoundingClientRect().top:undefined}
}
// 연습장에서 내비게이션으로 돌아온 경우에만 사용한다. 모의시험을 열 때는 답을 가린다.
export function useAnswerPanel(readerPage?:string,initiallyOpen=false){
 const [open,setOpen]=useState(()=>{
  if(!readerPage||!practice(readerPage))return initiallyOpen
  const state:Target|undefined=history.state?.studyReader
  return state?.track===TRACK&&state.tab==='learn'&&state.page===readerPage&&state.revealed===true
 })
 function toggle(value:boolean){
  if(readerPage&&practice(readerPage)){
   try{
    const entry={...position('learn',readerPage),revealed:value}
    history.replaceState({...history.state,studyReader:entry},'')
   }catch{}
  }
  setOpen(value)
 }
 return [open,toggle] as const
}
function alignToListen(top:number){
 // 그림이나 첨삭을 접은 뒤에는 문서의 길이가 달라진다. 방금 누른 버튼의 위치를 기준으로 복귀한다.
 return ()=>{
  const button=document.querySelector<HTMLElement>('.sn-reader .sn-quick>.sn-pocket-slim')
  if(!button)return
  return currentY()+button.getBoundingClientRect().top-top
 }
}
// 한 기록에는 학습 화면과 위치만 둔다. 답안이나 API 키는 방문 기록에 넣지 않는다.
function alignToTiming(id:string,y:number){
 // 자료·약관을 펼쳐 놓았던 높이가 달라질 수 있다. 연습을 연 버튼을 같은 위치로 돌린다.
 return ()=>{
  const button=timingLink(id)
  if(button)return currentY()+button.getBoundingClientRect().top-y
 }
}
export function useJourney(tab:StudyTab,jump:Jump){
 const [page,setPage]=usePersistentState('book:page','shelf',isString)
 const here=useRef({tab,page,jump})
 here.current={tab,page,jump}
 useEffect(()=>{
   function onBack(ev:PopStateEvent){
     const next:Target|undefined=ev.state?.studyReader
     if(next?.track!==TRACK||typeof next.page!=='string'||!Number.isFinite(next.y))return
     activeGuide()?.close()
     setPage(next.page)
     const align=typeof next.timing==='string'&&typeof next.timingY==='number'&&Number.isFinite(next.timingY)?alignToTiming(next.timing,next.timingY):
       next.revealed&&typeof next.listenY==='number'&&Number.isFinite(next.listenY)?alignToListen(next.listenY):undefined
     here.current.jump(next.tab,'restore',next.y,align)
     if(next.guideY!=null&&Number.isFinite(next.guideY))returnToGuide(next.guideY)
   }
   window.addEventListener('popstate',onBack)
   return ()=>window.removeEventListener('popstate',onBack)
 },[])
 function go(next:string){
   if(tab==='learn'&&page===next&&!activeGuide()){jump('learn','top',0);return}
   try{
     const prev=position(tab,page,next)
     history.replaceState({...history.state,studyReader:prev},'')
     history.pushState({studyReader:{tab:'learn',page:next,y:0,track:TRACK,fromBook:true}},'')
   }catch{}
   activeGuide()?.close()
   setPage(next)
   jump('learn','top',0)
 }
 // 한 세트 안에서 다음 문제로 넘어가도 뒤로 가기는 연습을 시작한 자리로 간다.
 function step(next:string){
   if(!page.startsWith('timing:')||!next.startsWith('timing:'))return
   try{
     const entry={tab:'learn',page:next,y:0,track:TRACK,fromBook:!!history.state?.studyReader?.fromBook}
     history.replaceState({...history.state,studyReader:entry},'')
   }catch{}
   setPage(next)
   jump('learn','top',0)
 }
 function back(){
   const here=history.state?.studyReader as Target|undefined
   if(here?.fromBook&&here.track===TRACK&&history.length>1){history.back();return}
   if(page==='shelf'){jump('today','restore');return}
   setPage('shelf');jump('learn','top',0)
 }
 return {page,go,step,back}
}
