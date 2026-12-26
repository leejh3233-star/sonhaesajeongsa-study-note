import {useMemo,useState} from 'react'
import {plainMeaning,scene} from '../lib/plain'
import {moneyWords} from '../components/moneyWords'
import {ReadButton} from './Voice'
import {unitWords,extraWords} from './scopedTerms'
import type {Unit} from './library'

function Meanings({items,listen}:{items:string[][];listen:boolean}){
 return <>
  <dl>
   {items.map(([name,meaning])=><div key={name}>
    <dt>{name}</dt><dd>{moneyWords(meaning)}</dd>
   </div>)}
  </dl>
  {listen&&<ReadButton title="용어 듣기" text={items.map(([name,meaning])=>name+'. '+meaning).join('\n')}/>}
 </>
}
export function SearchWords({items,id,expanded,onChange}:{items:string[][];id:string;expanded:Set<string>;onChange?:()=>void}){
 const [open,show]=useState(()=>expanded.has(id))
 return <details className="sn-unit-words sn-hit" open={open} onToggle={e=>{
  const value=e.currentTarget.open
  if(value)expanded.add(id)
  else expanded.delete(id)
  onChange?.()
  show(value)
 }}>
  <summary>{open?'뜻 접기':'뜻 보기'} · {items.map(([name])=>name).join(' · ')}</summary>
  {open&&<Meanings items={items} listen/>}
 </details>
}
export function UnitWords({unit,book=false}:{unit:Unit;book?:boolean}){
 const [open,show]=useState(false)
 const items=unitWords[unit.id]??[]
 const entries=useMemo(()=>book&&open?extraWords(unit):[],[book,open,unit])
 if(!items.length&&!entries.length)return null
 return <details className="sn-words sn-unit-words" data-vocab={unit.id} onToggle={e=>show(e.currentTarget.open)}>
  <summary>{book?'이 단원의 용어':'관련 단원 용어'}{items.length?' · '+items.length+'개':''}</summary>
  {!!items.length&&<Meanings items={items} listen={open}/>}
  {!!entries.length&&<div className="sn-small">함께 보면 좋은 용어</div>}
  {entries.map(t=><details key={t.key}><summary>{t.term}</summary><p>{moneyWords(plainMeaning(t))}</p>
    {scene(t)&&<div className="sn-small">{moneyWords(scene(t)!)}</div>}
  </details>)}
 </details>
}
