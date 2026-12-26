import {useReader} from './nav'
import {timingFor} from './editionQuestions'
import type {Note} from './amendments'

export function TimingLink({note}:{note?:Note}){
 const {go}=useReader()
 const code=note&&timingFor(note)
 if(!code)return null
 return <button className="sn-link" type="button" data-timing={code} onClick={()=>go('timing:'+code)}>
  한 문제로 확인하기　›
 </button>
}
