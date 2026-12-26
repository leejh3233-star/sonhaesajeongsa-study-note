import {useState} from 'react'
import {Changes} from './Changes'
import edits from './edits.json'
import writing from '../writing.json'
import {AnswerText} from '../components/AnswerText'
import {normalizeWord} from '../lib/plain'
import {moneyText} from '../lib/money'
import {units} from './library'
import {FlowRow,UnitFigure,UnitSources,flowRows} from './Flow'

export const improvements:Record<string,string[]>=edits

export function Revision({rough,reason,polished}:{rough:string;reason?:string;polished:string}){
 return <div className="sn-correction">
   <div className="sn-retry"><b>✕　이대로 쓰면 틀리거나 부족해요</b><p>{moneyText(rough)}</p></div>
   {reason&&<div className="sn-why"><b>어디를 고칠까요?</b><p>{moneyText(reason)}</p></div>}
   <div className="sn-right"><b>✓　이렇게 고쳐 써요</b><p>{moneyText(polished)}</p></div>
 </div>
}

type Item=typeof writing[number]
function Coach({item,draft,short}:{item:Item;draft?:string;short:boolean}){
 const [id,cues,rough,reason,polished,url]=improvements[item.subject+'/'+item.title]
 const unit=units[id]
 const [index,move]=useState(0)
 const [show,toggle]=useState(false)
 const headings=new Set([...item.parts.map(p=>normalizeWord(p[0])),'서론','본론','결론'])
 const text=normalizeWord((draft||'').split('\n').filter(s=>!headings.has(normalizeWord(s.replace(/^\s*[ⅠⅡⅢ\d①-⑳]+[.)、\s]+/,'')))).join(' '))
 const outline=cues.split('>').map((title,i)=>({title,icon:flowRows(unit)[i].icon,caption:''}))
 return <details className="sn-coach" onToggle={e=>toggle(e.currentTarget.open)}>
  <summary>{short?'첨삭 예시와 그림':'예시 답안·첨삭 보기'}</summary>
  {show&&<div>
   <div className="sn-small">미리 작성한 학습용 예시예요. 공식 답안이나 내 답안의 채점 결과는 아니에요. 외부 전송 없이 볼 수 있어요.</div>
   <h4>답안의 흐름</h4>
   <FlowRow rows={outline} label="답안의 핵심 순서"/>
   {!short&&<div className="sn-sample">
     <h4>예시 답안</h4>
     {item.parts.map(([heading,cue,paragraph],i)=><div key={heading}>
      <b>{i+1}. {heading}</b><AnswerText text={paragraph}/>
      <details><summary>쉽게 읽기</summary><p>{moneyText(cue)}</p></details>
     </div>)}
   </div>}
   <h4>한 문장 첨삭</h4>
   <Revision rough={rough} reason={reason} polished={polished}/>
   <Changes id={id}/>
   {url&&<div className="sn-source"><a href={url} target="_blank" rel="noopener noreferrer">첨삭에 참고한 자료 ↗</a></div>}
   {text&&<details className="sn-checkwords"><summary>내 글과 핵심어 비교</summary>
    <p className="sn-small">표현이 달라 놓치거나 반대 뜻도 잡을 수 있어요. 예시와 뜻을 직접 비교해 보세요.</p>
    {item.parts.map(([heading,,,words])=>{
     const hit=words.split('|').find(word=>word.trim()&&text.includes(normalizeWord(word)))
     return <p key={heading}><b>{heading}</b><br/>{hit?'본문에서 찾음 · '+hit:'직접 확인 · '+words.split('|')[0]}</p>
    })}
   </details>}
   <details><summary>관련 그림 · {unit.title}</summary><UnitFigure compact unit={unit} index={index} select={move}/><UnitSources unit={unit}/></details>
  </div>}
 </details>
}
export function EssayCoach({subject,title,draft,short=false}:{subject:string;title:string;draft?:string;short?:boolean}){
 const item=writing.find(x=>x.subject===subject&&x.title===title)
 return item&&improvements[subject+'/'+title]?<Coach key={subject+'/'+title} item={item} draft={draft} short={short}/>:null
}
