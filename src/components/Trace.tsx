import {useRef,useState} from 'react'
import {isString,usePersistentState} from '../persist'

// 원문의 한 글자가 빠져도 나머지 전체가 틀린 것으로 보이지 않게 정렬한다.
function alignment(a:string,b:string,partial=false){
 const rows=[Uint16Array.from({length:b.length+1},(_,i)=>i)]
 for(let i=1;i<=a.length;i++){
   const x=rows[i-1], y=new Uint16Array(b.length+1)
   y[0]=i
   for(let j=1;j<=b.length;j++)y[j]=Math.min(x[j]+1,y[j-1]+1,x[j-1]+Number(a[i-1]!==b[j-1]))
   rows.push(y)
 }
 let i=a.length,j=b.length
 if(partial){
   j=Math.min(i,b.length)
   for(let k=0;k<=b.length;k++)if(rows[i][k]<rows[i][j])j=k
   return {position:j,expected:[],typed:[]}
 }
 const expected:boolean[]=[],typed:boolean[]=[]
 while(i||j){
   const same=i&&j&&a[i-1]===b[j-1]
   if(i&&j&&rows[i][j]===rows[i-1][j-1]+Number(!same)){
     typed[--i]=!same;expected[--j]=!same
   }else if(i&&rows[i][j]===rows[i-1][j]+1)typed[--i]=true
   else expected[--j]=true
 }
 return {expected,typed,position:b.length}
}
function colorText(s:string,flags:boolean[]){
 return s.split('').map((v,i)=>flags[i]?<mark key={i}>{v===' '?'␣':v}</mark>:v)
}
function Compare({answer,target}:{answer:string;target:string}){
 const diff=alignment(answer,target)
 return <div className="copyDiff" role="status">
   {answer===target?<b>띄어쓰기와 문장 부호까지 일치해요.</b>:<>
     <b>다른 부분을 표시했어요.</b>
     <p><small>예시 답안</small>{colorText(target,diff.expected)}</p>
     <p><small>내 문장</small>{colorText(answer,diff.typed)}</p>
     <span>␣는 공백이에요. 문장 대조 결과는 시험 점수가 아니에요.</span>
   </>}
 </div>
}

export function Trace({id,target,lead=false,term=false}:{id:string;target:string;lead?:boolean;term?:boolean}){
 const [text,set]=usePersistentState('writing:body:'+id+(lead?':lead':':trace'),'',isString)
 const [compose,composing]=useState(false)
 const [checked,check]=useState(false)
 const [undo,backup]=useState('')
 const [strong,setStrong]=usePersistentState('writing:ink','연하게',isString)
 const box=useRef<HTMLTextAreaElement>(null)
 const source=lead?(target.split(/\s/)[0]||'')+'…':target
 const consumed=lead&&text.length?source.length:source.startsWith(text)?text.length:
   compose?Math.min(text.length,source.length):alignment(text,source,true).position
 const exact=!!text&&!compose&&text===target
 function edit(s:string){set(s);check(false)}
 return <div className="tracer">
    <div className="labLine traceBar">
     <b>{lead?'첫 단어를 보고 문장 완성하기':term?'시험 표현을 따라 써 보세요':'옅은 문장 위에 입력해 보세요'}</b>
     <button type="button" onClick={()=>setStrong(strong==='연하게'?'진하게':'연하게')}>{strong==='연하게'?'더 진하게':'더 연하게'}</button>
    </div>
    <div className={'writingSheet '+(strong==='진하게'?'deep':'')}>
      <div className="copyGhost" aria-hidden="true"><span>{text}</span>{source.slice(consumed)}{'\u200b'}</div>
      <textarea ref={box} autoCapitalize="off" autoComplete="off" autoCorrect="off" spellCheck={false}
        aria-label={term?'시험 표현 따라 쓰기':lead?'첫 단어 보고 쓰기':'예시 답안 따라 쓰기'} maxLength={Math.max(target.length*3,250)}
        rows={2} value={text} onChange={e=>edit(e.currentTarget.value)}
        onCompositionStart={()=>{composing(true);check(false)}} onCompositionEnd={e=>{composing(false);edit(e.currentTarget.value)}}/>
    </div>
    <div className="labLine traceTools">
      <span aria-live="polite">{exact?'✓ 문장 일치':text.length+' / '+target.length+'자'}</span>
      {text?<button type="button" onClick={()=>{backup(text);edit('');box.current?.focus()}}>다시 쓰기</button>:
        undo?<button type="button" onClick={()=>edit(undo)}>되돌리기</button>:null}
      <button type="button" className="inkBtn" disabled={compose} onClick={()=>check(!checked)}>{checked?'비교 닫기':text?'문장 대조':'예시 확인'}</button>
    </div>
    {!compose&&checked&&(text?<Compare answer={text} target={target}/>:<p className="copyDiff">{target}</p>)}
 </div>
}
