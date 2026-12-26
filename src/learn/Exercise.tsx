import {useEffect,useReducer,useState} from 'react'
import {loadBook,type LabBook} from './PaperScenes'
import {TryLab} from './LabTools'

const loaded=new Map<string,LabBook>()
export function Exercise({unit,id}:{unit:string;id?:string}){
 const part=unit[0]
 const [failed,fail]=useState(''),[attempt,retry]=useReducer(n=>n+1,0)
 const [,refresh]=useReducer(n=>n+1,0)
 const book=loaded.get(part)
 useEffect(()=>{
  if(book||!loadBook[part])return
  let active=true
  loadBook[part]().then(next=>{
   loaded.set(part,next)
   if(active)refresh()
  },()=>{if(active)fail(part)})
  return ()=>{active=false}
 },[book,part,attempt])
 if(!book){
  if(failed===part)return <div className="sn-source sn-lab-load" role="status">
   <p>그림 연습을 불러오지 못했어요. 연결이 돌아온 뒤에도 열리지 않으면 작성 중인 글을 저장하고 새로고침하세요.</p>
   <button type="button" className="sn-link" onClick={()=>{fail('');retry()}}>그림 다시 불러오기</button>
  </div>
  return <p className="sn-meta sn-lab-load" role="status">그림 연습을 준비하고 있어요.</p>
 }
 const scene=id&&book.byQuestion[id]
 return <TryLab key={unit+'-'+(id||'chapter')} group={scene?book.paperScenes:book.exerciseSet}
   scene={scene||unit} unit={unit} id={id}/>
}
