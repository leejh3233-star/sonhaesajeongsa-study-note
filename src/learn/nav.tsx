import {createContext,useContext,useEffect,useRef,useState} from 'react'
import {TRACK} from '../course'
import type {StudyTab} from '../jobs'
import {usePersistentState,isString} from '../persist'
type Jump=(tab:StudyTab,scroll?:"restore"|"top",y?:number,align?:()=>number|undefined)=>void
type Target={tab:StudyTab;page:string;y:number;track:string;fromBook:boolean;revealed?:boolean;attempted?:boolean;listenY?:number;guideY?:number;change?:string;timing?:string;timingY?:number;exam?:string;examChild?:boolean}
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
const practice=(page:string)=>/^(paper|series|pattern|timing|archive|resolve):/.test(page)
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
   attempted:tab==='learn'&&attemptedHere(page),revealed:!!root,listenY:anchor?anchor.getBoundingClientRect().top:undefined}
}
// 새 풀이와 이어 풀기를 구분한다. 답 번호는 현재 방문 기록에 남기지 않는다.
function attemptedHere(page:string){
 const t:Target|undefined=history.state?.studyReader
 return t?.track===TRACK&&t.tab==='learn'&&t.page===page&&t.attempted===true
}
export function useAttemptVisibility(page:string){
 const fresh=/^(archive|resolve):/.test(page)
 const [visible,show]=useState(()=>!fresh||attemptedHere(page))
 function mark(value:boolean){
  if(!fresh)return
  try{
   const t:Target|undefined=history.state?.studyReader
   const current=t?.track===TRACK&&t.tab==='learn'&&t.page===page?t:position('learn',page)
   history.replaceState({...history.state,studyReader:{...current,attempted:value}},'')
  }catch{}
  show(value)
 }
 return [visible,mark] as const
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
   if(!['timing:','archive:'].some(key=>page.startsWith(key)&&next.startsWith(key)))return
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

// 기출 탭에서는 한 시험 안의 이동은 교체하고, 목록에서 시험을 열 때만 브라우저 이력에 한 칸 더한다.
// 상위 useJourney가 스크롤을 복원하며 이 훅은 화면 종류와 문항만 바꾼다.
export function useExamPath(onChange:(screen:string)=>void){
 const {page}=useReader()
 const latest=useRef(onChange)
 latest.current=onChange
 useEffect(()=>{
  const pop=(e:PopStateEvent)=>{
   const t:Target|undefined=e.state?.studyReader
   if(t?.track===TRACK&&t.tab==='exam'&&typeof t.exam==='string')latest.current(t.exam)
  }
  window.addEventListener('popstate',pop)
  return ()=>window.removeEventListener('popstate',pop)
 },[])
 function open(screen:string){
  try{
   const list:Target={...position('exam',page),exam:'',examChild:false,fromBook:false}
   history.replaceState({...history.state,studyReader:list},'')
   history.pushState({studyReader:{...list,y:0,exam:screen,examChild:true}},'')
  }catch{}
 }
 function replace(screen:string){
  try{
   const t:Target|undefined=history.state?.studyReader
   if(t?.tab==='exam'&&t.track===TRACK&&t.examChild)
    history.replaceState({...history.state,studyReader:{...t,exam:screen,y:0}},'')
  }catch{}
 }
 function close(){
  const t:Target|undefined=history.state?.studyReader
  if(t?.tab==='exam'&&t.track===TRACK&&t.examChild&&history.length>1){history.back();return true}
  return false
 }
 return {open,replace,close}
}
