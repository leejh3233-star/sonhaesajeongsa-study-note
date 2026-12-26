import {useLayoutEffect,useRef,useState,type ComponentPropsWithoutRef} from 'react'
import {createPortal} from 'react-dom'
import './graphic.css'

type Drawing=ComponentPropsWithoutRef<'svg'>
const ratios=[1,1.5,2,3]
function FullDrawing({drawing,done}:{drawing:Drawing;done:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 const [,,dw,dh]=String(drawing.viewBox||'0 0 320 180').split(/\s+/).map(Number)
 const frame=useRef<HTMLDivElement>(null)
 const [zoom,set]=useState(0)
 const drag=useRef<number[]>([])
 const [box,track]=useState({left:'0%',top:'0%',width:'100%',height:'100%'})
 function map(){
   const view=frame.current,plot=view?.querySelector('svg')
   if(!view||!plot)return
   const el=plot.getBoundingClientRect(),viewport=view.getBoundingClientRect()
   if(!el.width||!el.height)return
   track({left:Math.max(0,viewport.left-el.left)/el.width*100+'%',top:Math.max(0,viewport.top-el.top)/el.height*100+'%',
    width:Math.min(1,viewport.width/el.width)*100+'%',height:Math.min(1,viewport.height/el.height)*100+'%'})
 }
 useLayoutEffect(()=>{
   const d=ref.current!
   d.showModal()
   // 안드로이드 뒤로가기와 Esc는 네이티브 dialog의 cancel로 닫는다.
   const close=()=>d.close()
   window.addEventListener('popstate',close)
   return ()=>{window.removeEventListener('popstate',close);if(d.open)d.close()}
 },[])
 const center=useRef([.5,.5])
 useLayoutEffect(()=>{
   const el=frame.current!
   el.scrollLeft=el.scrollWidth*center.current[0]-el.clientWidth/2
   el.scrollTop=el.scrollHeight*center.current[1]-el.clientHeight/2
   map()
   const resize=new ResizeObserver(map)
   resize.observe(el)
   return ()=>resize.disconnect()
 },[zoom])
 function change(i:number){
  const r=frame.current!
  center.current=[(r.scrollLeft+r.clientWidth/2)/r.scrollWidth,(r.scrollTop+r.clientHeight/2)/r.scrollHeight]
  set(i)
 }
 return <dialog ref={ref} className="sn-viewer" aria-label="학습 그림 크게 보기" onClose={e=>{if(!e.currentTarget.open)done()}}>
   <div className="sn-zoom-bar">
    <button type="button" aria-label="그림 축소" disabled={!zoom} onClick={()=>change(zoom-1)}>−</button>
    <output aria-label="그림 배율">{ratios[zoom]*100}%</output>
    <button type="button" aria-label="그림 확대" disabled={zoom===ratios.length-1} onClick={()=>change(zoom+1)}>＋</button>
    <button type="button" onClick={()=>ref.current?.close()}>닫기</button>
   </div>
   <div ref={frame} className="sn-pan" role="region" aria-label="손가락이나 방향키로 이동" tabIndex={0} onScroll={map}
    onPointerDown={e=>{
      if(e.pointerType!=='mouse'||e.button!==0)return
      const el=e.currentTarget
      drag.current=[e.clientX,e.clientY,el.scrollLeft,el.scrollTop]
      el.setPointerCapture(e.pointerId)
    }}
    onPointerMove={e=>{
      const el=e.currentTarget
      if(!drag.current.length||!el.hasPointerCapture(e.pointerId))return
      const [x,y,u,v]=drag.current
      el.scrollLeft=u+x-e.clientX
      el.scrollTop=v+y-e.clientY
    }}
    onLostPointerCapture={()=>{drag.current=[]}}>
    <div style={{width:ratios[zoom]*100+'%'}}><svg {...drawing}/></div>
   </div>
   <div className="sn-pan-note">
     {zoom>0&&<button className="sn-map" style={{width:Math.max(52,Math.min(162,88*dw/dh))}} type="button" title="전체에서 원하는 곳을 누르세요" aria-label="그림의 중심으로 이동" onClick={e=>{
       const el=frame.current!,piece=e.currentTarget.getBoundingClientRect()
       const x=e.detail?(e.clientX-piece.left)/piece.width:.5
       const y=e.detail?(e.clientY-piece.top)/piece.height:.5
       el.scrollLeft=x*el.scrollWidth-el.clientWidth/2
       el.scrollTop=y*el.scrollHeight-el.clientHeight/2
     }}><svg {...drawing} aria-hidden={true}/><i style={box}/></button>}
     <span>{zoom?'그림을 밀거나 작은 그림에서 볼 곳을 눌러요.':'＋를 눌러 더 크게 볼 수 있어요.'}</span>
   </div>
 </dialog>
}
// 확대창의 드래그와 축소 지도가 본문 선택을 바꾸지 않도록 터치 영역은 본문에만 둔다.
export function StudyGraphic({touchLayer,...props}:Drawing&{touchLayer?:Drawing['children']}){
 const [open,set]=useState(false)
 const opener=useRef<HTMLButtonElement>(null)
 return <>
  <svg {...props}>{props.children}{touchLayer}</svg>
  <button ref={opener} type="button" className="sn-enlarge" aria-haspopup="dialog" onClick={()=>set(true)}>
    <span aria-hidden="true">＋</span>그림 크게 보기
  </button>
  {open&&createPortal(<FullDrawing drawing={props} done={()=>{set(false);opener.current?.focus({preventScroll:true})}}/>,document.body)}
 </>
}
