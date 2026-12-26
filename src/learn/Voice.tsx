import {useEffect,useRef,useState} from 'react'
import {sayParts} from './say'
import {readStored,writeStored} from '../persist'
import './voice.css'

// 한 번에 한 소리만 사용한다. 탭 전환, 숨김, 다른 읽기 시작 때 대기 중인 안내까지 중단한다.
let activeStop:(()=>void)|null=null
export function silence(){
 const previous=activeStop
 activeStop=null
 previous?.()
}
export function claimSound(cancel:()=>void){
 silence()
 activeStop=cancel
 return ()=>{if(activeStop===cancel)activeStop=null}
}
export function useSoundBoundary(key:string){
 useEffect(()=>{
   const hide=()=>{if(document.hidden)silence()}
   window.addEventListener('pagehide',silence)
   document.addEventListener('visibilitychange',hide)
   return ()=>{
     window.removeEventListener('pagehide',silence)
     document.removeEventListener('visibilitychange',hide)
     silence()
   }
 },[key])
}
const speeds=[0.8,1,1.15]
function savedRate(){return readStored<number>('reader-rate',1,(v):v is number=>typeof v==='number'&&speeds.includes(v))}
let allowBrowser=false
type Phrase=string|number|(()=>void)
type Failure='unavailable'|'voice'|'play'|'timeout'|''
type Player={stop:()=>void}
function device(){
 try{
  const engine=window.speechSynthesis
  if(engine&&typeof window.SpeechSynthesisUtterance==='function')return engine
 }catch{}
}
export function useVoice(){
 const [busy,set]=useState(false)
 const [fail,error]=useState<Failure>('')
 const [allow,permit]=useState(false)
 const current=useRef<Player|null>(null)
 const [left,count]=useState(0)
 const stop=()=>current.current?.stop()
 useEffect(()=>()=>current.current?.stop(),[])
 function play(script:Phrase[],options?:{then?:()=>void;cancel?:()=>void;rate?:number}){
   stop()
   silence()
   const engine=device()
   if(!engine){error('unavailable');options?.cancel?.();return}
   let ended=false,utterance:SpeechSynthesisUtterance|null=null
   let timer:number|undefined,unlisten:(()=>void)|null=null
   const queue=script.flatMap<Phrase>(part=>typeof part==='string'?sayParts(part):[part])
   function finish(reason:'done'|'stop'|Failure){
     if(ended)return
     ended=true
     clearTimeout(timer)
     unlisten?.()
     if(utterance){
       utterance.onend=null;utterance.onerror=null;utterance.onstart=null
       if(reason!=='done')try{engine?.cancel()}catch{}
     }
     release()
     current.current=null
     count(0);set(false)
     if(reason==='done')options?.then?.()
     else{
       if(reason!=='stop')error(reason)
       options?.cancel?.()
     }
   }
   const cancel=()=>finish('stop')
   const release=claimSound(cancel)
   current.current={stop:cancel}
   set(true);error('')
   function begin(){
     if(!engine||ended)return
     clearTimeout(timer)
     unlisten?.()
     let voices:SpeechSynthesisVoice[]=[]
     try{voices=engine.getVoices()}catch{}
     const korean=voices.filter(v=>/^ko(?:[-_]|$)/i.test(v.lang))
     const local=korean.find(v=>v.localService)
     if(!local&&!allowBrowser){permit(false);finish('voice');return}
     if(!local&&allowBrowser)permit(true)
     const voice=local||korean[0]
     function next(){
       if(!engine||ended)return
       if(document.hidden){cancel();return}
       const part=queue.shift()
       if(part===undefined){finish('done');return}
       if(typeof part==='number'){
        const wait=(n:number)=>{
         if(ended)return
         count(n)
         if(n>0)timer=window.setTimeout(()=>wait(n-1),1000)
         else next()
        }
        wait(part)
        return
       }
       if(typeof part==='function'){part();next();return}
       try{
         const u=new SpeechSynthesisUtterance(part)
         utterance=u
         if(voice)u.voice=voice
         u.lang='ko-KR';u.rate=options?.rate??savedRate()
         u.onstart=()=>{
          if(ended||utterance!==u)return
          clearTimeout(timer)
          timer=window.setTimeout(()=>finish('timeout'),Math.max(25000,part.length*700))
         }
         u.onend=()=>{
           if(ended||utterance!==u)return
           clearTimeout(timer);utterance=null;next()
         }
         u.onerror=()=>{if(utterance===u)finish('play')}
         // 일부 브라우저는 콜백 없이 요청이 끝나므로 학습 화면을 무한 대기시키지 않는다.
         timer=window.setTimeout(()=>finish('timeout'),16000)
         if(engine.paused)engine.resume()
         engine.speak(u)
       }catch{finish('play')}
     }
     next()
   }
   try{
    if(engine.getVoices().length||allowBrowser)begin()
    else{
     // 첫 실행에 목록이 비어 있는 기기에서 로딩을 한 번 더 기다린다.
     engine.addEventListener('voiceschanged',begin,{once:true})
     unlisten=()=>engine.removeEventListener('voiceschanged',begin)
     timer=window.setTimeout(begin,1100)
    }
   }catch{finish('play')}
 }
 const notices={
  unavailable:'이 브라우저는 읽어 주기를 지원하지 않아요. 글을 가리고 말한 뒤 직접 확인할 수 있어요.',
  voice:'기기에 설치된 한국어 음성을 찾지 못했어요. 기기 설정에서 한국어 음성을 추가한 뒤 다시 눌러 보세요.',
  play:'음성을 재생하지 못했어요. 기기의 한국어 읽기 설정과 소리를 확인해 주세요. 글로도 계속할 수 있어요.',
  timeout:'기기가 읽기 요청에 응답하지 않았어요. 다시 누르거나 글로 계속해 주세요.',
 }
 const notice=<>
   {fail&&<div className="sn-sound-note" role="status">{notices[fail]}</div>}
   {(fail==='voice'||allow)&&<div className="sn-sound-note">
    <p>브라우저의 기본 음성은 기기에 따라 학습 문구를 온라인 음성 서비스로 보낼 수 있어요. 직접 쓴 내용은 읽지 않아요.</p>
    <button type="button" onClick={()=>{
      silence();allowBrowser=!allow;permit(!allow);error('')
    }}>{allow?'기기 음성만 사용':'이 창에서 기본 음성도 허용'}</button>
    {allow&&<span> 듣기를 다시 눌러 주세요.</span>}
   </div>}
 </>
 return {busy,play,stop,notice,left,failed:!!fail}
}
export function SoundIcon({playing=false}:{playing?:boolean}){
 return <svg viewBox="0 0 24 24" fill="none" width="22" height="22" aria-hidden="true">
  {playing?<rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/>:<g stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
   <path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/>
   <path d="M15.5 8.4a5 5 0 010 7.2M18.2 5a9 9 0 010 14"/>
  </g>}
 </svg>
}
export function SpeedSelect(){
 const [rate,set]=useState(savedRate)
 return <label className="sn-speed">속도 <select value={rate} aria-label="읽는 속도" onChange={e=>{
  silence();const n=Number(e.currentTarget.value)
  set(n);writeStored('reader-rate',n)
 }}>{speeds.map(n=><option key={n} value={n}>{n}배</option>)}</select></label>
}
// text는 미리 작성한 학습 자료만 받는다. 파일·직접 입력 답안·계정 정보는 전달하지 않는다.
export function ReadButton({text,title='핵심 듣기'}:{text:string;title?:string}){
 const voice=useVoice()
 useEffect(()=>()=>voice.stop(),[text])
 if(!text.trim())return null
 return <div className="sn-narration">
  <button className="sn-listen" type="button" aria-pressed={voice.busy} onClick={()=>voice.busy?voice.stop():voice.play([text])}>
   <SoundIcon playing={voice.busy}/>{voice.busy?'읽기 멈춤':title}
  </button>
  {voice.busy&&<SpeedSelect/>}
  {voice.notice}
 </div>
}
