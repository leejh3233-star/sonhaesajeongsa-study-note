import {useEffect,useRef,useState} from 'react'
import {claimSound,silence} from './Voice'

// 허락한 뒤 한 문항에서만 비교한다. 녹음과 녹취문은 저장소·동기화·AI에 넣지 않는다.
type Stage='ready'|'asking'|'record'|'replay'|'error'
export function Echo(){
 const [stage,change]=useState<Stage>('ready')
 const [seconds,tick]=useState(0)
 const [playing,play]=useState(false)
 const stopRef=useRef<()=>void>(()=>{})
 const endRef=useRef<()=>void>(()=>{})
 const audio=useRef<HTMLAudioElement>(null)
 const enabled=typeof window!=='undefined'&&window.isSecureContext&&
   typeof window.MediaRecorder!=='undefined'&&!!navigator.mediaDevices?.getUserMedia
 useEffect(()=>()=>{
   stopRef.current()
 },[])
 async function record(){
   silence()
   if(!enabled)return
   let current=true
   let stream:MediaStream|undefined,recorder:MediaRecorder|undefined,link='',timer=0
   const chunks:Blob[]=[]
   const release=claimSound(clear)
   function stop(){
     clearInterval(timer)
     if(recorder&&recorder.state!=='inactive'){
      try{recorder.stop()}catch{}
     }
     if(stream)for(const t of stream.getTracks())t.stop()
   }
   function clear(){
     if(!current)return
     current=false
     stop()
     release()
     if(audio.current){
      audio.current.pause()
      audio.current.removeAttribute('src')
     }
     if(link)URL.revokeObjectURL(link)
     chunks.length=0
     stopRef.current=()=>{}
     endRef.current=()=>{}
     play(false);tick(0);change('ready')
   }
   function problem(){if(current){clear();change('error')}}
   stopRef.current=clear
   endRef.current=stop
   change('asking')
   try{
     stream=await navigator.mediaDevices.getUserMedia({audio:true})
     if(!current){stop();return}
     if(document.hidden){clear();return}
     const formats=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus']
     const mimeType=formats.find(f=>MediaRecorder.isTypeSupported?.(f)&&audio.current?.canPlayType(f))
     recorder=new MediaRecorder(stream,mimeType?{mimeType}:undefined)
     recorder.ondataavailable=e=>{if(current&&e.data.size)chunks.push(e.data)}
     recorder.onerror=problem
     recorder.onstop=()=>{
       if(!current)return
       stop()
       if(!chunks.length||!audio.current){problem();return}
       try{
        const blob=new Blob(chunks,{type:chunks[0].type||recorder?.mimeType||'audio/webm'})
        link=URL.createObjectURL(blob)
        audio.current.src=link
        change('replay')
       }catch{problem()}
     }
     recorder.start()
     change('record')
     const start=Date.now()
     timer=window.setInterval(()=>{
      const t=Math.floor((Date.now()-start)/1000)
      if(current)tick(Math.min(30,t))
      if(t>=30)stop()
     },200)
   }catch{if(!current)stop();else problem()}
 }
 return <details className="sn-echo" onToggle={e=>{if(!e.currentTarget.open)stopRef.current()}}>
   <summary>내 목소리로 비교하기{stage==='record'?' · 녹음 중':''}</summary>
   <p>마이크 없이 말해도 돼요. 녹음은 30초까지 이 화면에서만 들을 수 있어요. 닫거나 다음 문제로 가면 지워요. 다른 소리를 재생하거나 화면을 떠날 때도 지워요.</p>
   {!enabled&&<p>여기서는 녹음을 사용할 수 없어요. 보안 연결과 브라우저의 녹음 지원을 확인해 주세요.</p>}
   <audio hidden ref={audio} onEnded={()=>play(false)} onPause={()=>play(false)}/>
   <div className="sn-voice-actions">
    {enabled&&(stage==='ready'||stage==='error')&&<button type="button" onClick={()=>void record()}>마이크 켜고 녹음</button>}
    {stage==='asking'&&<button type="button" onClick={()=>stopRef.current()}>마이크 요청 취소</button>}
    {stage==='record'&&<button type="button" className="on" onClick={()=>endRef.current()}>녹음 끝내기 · {seconds}초</button>}
    {stage==='replay'&&<>
      <button type="button" onClick={async()=>{
       const player=audio.current
       if(!player)return
       if(playing){player.pause();return}
       const source=player.getAttribute('src')
       try{
        await player.play()
        if(player.getAttribute('src')===source)play(true)
       }catch{
        if(player.getAttribute('src')===source){stopRef.current();change('error')}
       }
      }}>{playing?'일시 정지':'내 답 듣기'}</button>
      <button type="button" onClick={()=>stopRef.current()}>녹음 지우기</button>
    </>}
   </div>
   {stage==='error'&&<p role="alert">녹음하거나 재생하지 못했어요. 기기의 마이크 설정을 확인하거나 소리 내어 연습해요.</p>}
 </details>
}
